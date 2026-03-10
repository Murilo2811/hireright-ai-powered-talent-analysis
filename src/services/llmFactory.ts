import OpenAI from 'openai';
import { GoogleGenAI } from '@google/genai';
import Anthropic from '@anthropic-ai/sdk';
import { GeminiInput, RecruiterAnalysisResult, PreliminaryDecisionResult, ConsistencyAnalysisResult, RewrittenResumeResult } from '../types';
import { SettingsState } from '../types/Settings';
import {
    recruiterAnalysisSchema,
    preliminaryDecisionSchema,
    consistencyAnalysisSchema,
    rewrittenResumeSchema,
    toGeminiSchema
} from './schemas';

// Helpers
export const buildContentText = (input: GeminiInput): string => {
    if (input.format === 'file' && typeof input.content !== 'string') {
        return `[File Content Omitted in Text Fallback - Ensure you are passing raw text]`;
    }
    return input.content as string;
};

const buildGeminiInlineData = (input: GeminiInput) => {
    if (input.format === 'file' && typeof input.content !== 'string') {
        return { inlineData: input.content };
    }
    return { text: input.content as string };
}

// --- GEMINI PROVIDER ---
export class GeminiProvider {
    private ai: GoogleGenAI;
    private model: string;

    constructor(apiKey: string, model: string) {
        this.ai = new GoogleGenAI({ apiKey: apiKey || 'missing_key' });
        this.model = model;
    }

    async generateObject<T>(systemInstruction: string, promptParts: any[], schema: any): Promise<T> {
        const response = await this.ai.models.generateContent({
            model: this.model,
            contents: { parts: promptParts },
            config: {
                systemInstruction,
                temperature: 0.1,
                responseMimeType: "application/json",
                responseSchema: toGeminiSchema(schema),
            },
        });
        const rawText = response.text ?? '';
        if (!rawText) throw new Error('Gemini API returned an empty response.');
        return JSON.parse(rawText.trim()) as T;
    }
}

// --- OPENAI PROVIDER ---
export class OpenAIProvider {
    private openai: OpenAI;
    private model: string;

    constructor(apiKey: string, model: string) {
        this.openai = new OpenAI({ apiKey: apiKey || 'missing_key', dangerouslyAllowBrowser: true });
        this.model = model;
    }

    async generateObject<T>(systemInstruction: string, promptText: string, schemaName: string, schema: any): Promise<T> {
        // OpenAI structured outputs support JSON Schema
        const response = await this.openai.chat.completions.create({
            model: this.model,
            temperature: 0.2,
            messages: [
                { role: 'system', content: systemInstruction },
                { role: 'user', content: promptText }
            ],
            response_format: {
                type: "json_schema",
                json_schema: {
                    name: schemaName,
                    strict: true,
                    schema: schema
                }
            }
        });

        const content = response.choices[0].message.content;
        if (!content) throw new Error("OpenAI API returned empty response.");
        return JSON.parse(content) as T;
    }
}

// --- DEEPSEEK PROVIDER (OpenAI-compatible) ---
export class DeepSeekProvider {
    private openai: OpenAI;
    private model: string;

    constructor(apiKey: string, model: string) {
        this.openai = new OpenAI({
            apiKey: apiKey || 'missing_key',
            baseURL: 'https://api.deepseek.com/v1',
            dangerouslyAllowBrowser: true,
        });
        this.model = model;
    }

    async generateObject<T>(systemInstruction: string, promptText: string): Promise<T> {
        console.log(`[DeepSeek] Calling model: ${this.model}`);
        try {
            const response = await this.openai.chat.completions.create({
                model: this.model,
                temperature: 0.2,
                response_format: { type: 'json_object' },
                messages: [
                    { role: 'system', content: systemInstruction + '\n\nCRITICAL: Your response MUST be a valid JSON object. Do NOT wrap in markdown code blocks.' },
                    { role: 'user', content: promptText }
                ],
            });
            const content = response.choices[0].message.content ?? '';
            console.log(`[DeepSeek] Response length: ${content.length} chars`);
            if (!content) throw new Error('DeepSeek API returned an empty response.');
            const cleaned = content.replace(/```json/g, '').replace(/```/g, '').trim();
            return JSON.parse(cleaned) as T;
        } catch (e: any) {
            console.error(`[DeepSeek] Error:`, e?.message || e);
            if (e?.status === 401 || e?.message?.includes('401')) {
                throw new Error('DeepSeek API Key is invalid or expired. Please check your key at platform.deepseek.com/api_keys');
            }
            throw e;
        }
    }
}

// --- ANTHROPIC PROVIDER ---
export class AnthropicProvider {
    private anthropic: Anthropic;
    private model: string;

    constructor(apiKey: string, model: string) {
        this.anthropic = new Anthropic({ apiKey: apiKey || 'missing_key', dangerouslyAllowBrowser: true });
        this.model = model;
    }

    async generateObject<T>(systemInstruction: string, promptText: string): Promise<T> {
        // Anthropic does not have a formal "json_schema" response_format yet.
        // Easiest reliable way is to ask for strict JSON.
        const prompt = `
      ${promptText}
      
      CRITICAL REQUIREMENT:
      Return ONLY a valid raw JSON object matching the requested schema.
      Do not include any markdown formatting like \`\`\`json or trailing text. 
      `;

        const response = await this.anthropic.messages.create({
            model: this.model,
            system: systemInstruction,
            max_tokens: 8000,
            temperature: 0.2,
            messages: [{ role: 'user', content: prompt }]
        });

        const text = (response.content[0] as any).text;

        // Cleanup markdown artifacts if Claude fails to be completely raw
        const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(cleaned) as T;
    }
}

// --- ORCHESTRATOR / FACTORY ---

export class LLMOrchestrator {
    private settings: SettingsState;

    constructor(settings: SettingsState) {
        this.settings = settings;
    }

    private validateKey() {
        const { activeProvider, providers } = this.settings;
        if (!providers[activeProvider].apiKey) {
            throw new Error(`API Key for ${activeProvider} is missing. Please configure it in Settings.`);
        }
    }

    async analyzeForRecruiter(jobInput: GeminiInput, resumeInput: GeminiInput, language: string): Promise<RecruiterAnalysisResult> {
        this.validateKey();
        const system = `You are a meticulous and skeptical expert HR recruiter. Your task is to provide an unbiased, strictly factual analysis of a candidate's resume against a job description. Your output must be in JSON and conform to the provided schema. The analysis language should be: ${language}.`;

        // Construct Unified string prompt
        const jobText = buildContentText(jobInput);
        const resumeText = buildContentText(resumeInput);
        const instructions = `**Analysis Task & Guidelines:**\n- **Strict Adherence:** Base analysis *only* on provided text. Do not invent info.\n- **Scoring:** 'Match', 'Partial', or 'No Match'.\n- **Date Interpretation:** 'Present' or current month is valid. Flag future dates or >6mo gaps.\n- **Red Flags:** Major skill gaps or concerning timelines.`;
        const fullTextPrompt = `${instructions}\n\nJob Description:\n${jobText}\n\nCandidate's Resume:\n${resumeText}`;

        const { activeProvider, providers } = this.settings;

        if (activeProvider === 'gemini') {
            const gemini = new GeminiProvider(providers.gemini.apiKey, providers.gemini.model);
            const parts = [
                { text: instructions },
                { text: "Job Description:" }, buildGeminiInlineData(jobInput),
                { text: "Candidate's Resume:" }, buildGeminiInlineData(resumeInput)
            ];
            return gemini.generateObject<RecruiterAnalysisResult>(system, parts, recruiterAnalysisSchema);
        } else if (activeProvider === 'openai') {
            const oai = new OpenAIProvider(providers.openai.apiKey, providers.openai.model);
            return oai.generateObject<RecruiterAnalysisResult>(system, fullTextPrompt, "RecruiterAnalysis", recruiterAnalysisSchema);
        } else if (activeProvider === 'deepseek') {
            const ds = new DeepSeekProvider(providers.deepseek.apiKey, providers.deepseek.model);
            return ds.generateObject<RecruiterAnalysisResult>(system, fullTextPrompt);
        } else {
            const anthro = new AnthropicProvider(providers.anthropic.apiKey, providers.anthropic.model);
            return anthro.generateObject<RecruiterAnalysisResult>(system, fullTextPrompt);
        }
    }

    async generatePreliminaryDecision(analysisResult: RecruiterAnalysisResult, language: string): Promise<PreliminaryDecisionResult> {
        this.validateKey();
        const system = `You are a decisive HR manager. Your task is to make a clear "Recommended for Interview" or "Not Recommended" decision based *only* on the provided analysis report. Your output must be in JSON and conform to the provided schema. The response language must be ${language}.`;
        const prompt = `Based on the following recruitment analysis, make a preliminary decision. Provide a balanced list of pros and cons that directly support your final decision, and a concise explanation.\n\n**Analysis Report:**\n${JSON.stringify(analysisResult, null, 2)}`;

        const { activeProvider, providers } = this.settings;

        if (activeProvider === 'gemini') {
            const gemini = new GeminiProvider(providers.gemini.apiKey, providers.gemini.model);
            return gemini.generateObject<PreliminaryDecisionResult>(system, [{ text: prompt }], preliminaryDecisionSchema);
        } else if (activeProvider === 'openai') {
            const oai = new OpenAIProvider(providers.openai.apiKey, providers.openai.model);
            return oai.generateObject<PreliminaryDecisionResult>(system, prompt, "PreliminaryDecision", preliminaryDecisionSchema);
        } else if (activeProvider === 'deepseek') {
            const ds = new DeepSeekProvider(providers.deepseek.apiKey, providers.deepseek.model);
            return ds.generateObject<PreliminaryDecisionResult>(system, prompt);
        } else {
            const anthro = new AnthropicProvider(providers.anthropic.apiKey, providers.anthropic.model);
            return anthro.generateObject<PreliminaryDecisionResult>(system, prompt);
        }
    }

    async analyzeInterviewConsistency(jobInput: GeminiInput, resumeInput: GeminiInput, interviewTranscript: string, compatibilityGaps: string[], language: string): Promise<ConsistencyAnalysisResult> {
        this.validateKey();
        const system = `You are an expert HR analyst assessing the consistency between a candidate's resume, their interview, and the job description. You must be objective and critical. Your output must be in JSON and conform to the provided schema. The analysis language should be: ${language}.`;

        const instructions = `**Analysis Task & Guidelines:**\nConduct a deep analysis computing Gap Resolutions, Consistency Score, Inconsistencies, Soft Skills, New Info, Pros/Cons, Updated Fit Score, and a Final Decision.`;
        const jobText = buildContentText(jobInput);
        const resumeText = buildContentText(resumeInput);
        const prompt = `${instructions}\n\nJob:\n${jobText}\n\nResume:\n${resumeText}\n\nInterview Transcript:\n${interviewTranscript}\n\nPrior Gaps:\n- ${compatibilityGaps.join('\n- ')}`;

        const { activeProvider, providers } = this.settings;

        if (activeProvider === 'gemini') {
            const gemini = new GeminiProvider(providers.gemini.apiKey, providers.gemini.model);
            const parts = [
                { text: instructions },
                { text: "Job Description:" }, buildGeminiInlineData(jobInput),
                { text: "Resume:" }, buildGeminiInlineData(resumeInput),
                { text: `Interview Transcript:\n${interviewTranscript}` },
                { text: `Prior Gaps:\n- ${compatibilityGaps.join('\n- ')}` }
            ];
            return gemini.generateObject<ConsistencyAnalysisResult>(system, parts, consistencyAnalysisSchema);
        } else if (activeProvider === 'openai') {
            const oai = new OpenAIProvider(providers.openai.apiKey, providers.openai.model);
            return oai.generateObject<ConsistencyAnalysisResult>(system, prompt, "ConsistencyAnalysis", consistencyAnalysisSchema);
        } else if (activeProvider === 'deepseek') {
            const ds = new DeepSeekProvider(providers.deepseek.apiKey, providers.deepseek.model);
            return ds.generateObject<ConsistencyAnalysisResult>(system, prompt);
        } else {
            const anthro = new AnthropicProvider(providers.anthropic.apiKey, providers.anthropic.model);
            return anthro.generateObject<ConsistencyAnalysisResult>(system, prompt);
        }
    }

    async rewriteResumeForJob(jobInput: GeminiInput, resumeInput: GeminiInput, language: string): Promise<RewrittenResumeResult> {
        this.validateKey();
        const system = `You are an expert resume writer. Your task is to rewrite a resume to better align with a specific job description, without fabricating information. Maintain a professional tone. The output language should be: ${language}. Your output must be in JSON and conform to the provided schema.`;

        const instructions = `Rewrite the provided resume using **Markdown formatting**. Use bold and italics strictly for layout. CRITICAL: Do NOT add any new skills or experiences that are not present in the original resume. Output must be a single Markdown string in JSON.`;
        const jobText = buildContentText(jobInput);
        const resumeText = buildContentText(resumeInput);
        const prompt = `${instructions}\n\nTarget Job:\n${jobText}\n\nOriginal Resume:\n${resumeText}`;

        const { activeProvider, providers } = this.settings;

        if (activeProvider === 'gemini') {
            const gemini = new GeminiProvider(providers.gemini.apiKey, providers.gemini.model);
            const parts = [
                { text: "Original Resume:" }, buildGeminiInlineData(resumeInput),
                { text: "Target Job Description:" }, buildGeminiInlineData(jobInput),
                { text: instructions }
            ];
            return gemini.generateObject<RewrittenResumeResult>(system, parts, rewrittenResumeSchema);
        } else if (activeProvider === 'openai') {
            const oai = new OpenAIProvider(providers.openai.apiKey, providers.openai.model);
            return oai.generateObject<RewrittenResumeResult>(system, prompt, "RewrittenResume", rewrittenResumeSchema);
        } else if (activeProvider === 'deepseek') {
            const ds = new DeepSeekProvider(providers.deepseek.apiKey, providers.deepseek.model);
            return ds.generateObject<RewrittenResumeResult>(system, prompt);
        } else {
            const anthro = new AnthropicProvider(providers.anthropic.apiKey, providers.anthropic.model);
            return anthro.generateObject<RewrittenResumeResult>(system, prompt);
        }
    }
}
