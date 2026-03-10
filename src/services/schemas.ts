/**
 * Schemas defined as plain JSON Schema objects.
 * These are provider-agnostic and converted per-provider in llmFactory.ts.
 */

// --- Plain JSON Schema (used for OpenAI structured outputs and prompt descriptions) ---

export const matchedItemSchema = {
    type: 'object',
    properties: {
        item: { type: 'string', description: 'The specific responsibility or skill from the job description.' },
        status: { type: 'string', enum: ['Match', 'Partial', 'No Match'], description: "The match status." },
        explanation: { type: 'string', description: 'A brief, factual explanation for this status, referencing specific parts of the resume.' },
    },
    required: ['item', 'status', 'explanation'],
    additionalProperties: false,
};

export const sectionMatchSchema = {
    type: 'object',
    properties: {
        items: { type: 'array', items: matchedItemSchema },
        score: { type: 'number', description: 'A score from 0 to 100 representing the match for this section.' },
    },
    required: ['items', 'score'],
    additionalProperties: false,
};

export const analysisWithScoreSchema = {
    type: 'object',
    properties: {
        analysis: { type: 'string', description: 'The detailed analysis text.' },
        score: { type: 'number', description: 'A score from 0 to 100 for this analysis.' },
    },
    required: ['analysis', 'score'],
    additionalProperties: false,
};

export const recruiterAnalysisSchema = {
    type: 'object',
    properties: {
        jobTitle: { type: 'string', description: 'The job title from the job description.' },
        summary: { type: 'string', description: "A concise summary of the candidate's fit for the role." },
        keyResponsibilitiesMatch: sectionMatchSchema,
        requiredSkillsMatch: sectionMatchSchema,
        niceToHaveSkillsMatch: sectionMatchSchema,
        companyCultureFit: analysisWithScoreSchema,
        salaryAndBenefits: { type: 'string', description: 'Analysis of salary expectations and benefits.' },
        redFlags: { type: 'array', items: { type: 'string' }, description: 'List of serious concerns. Do NOT flag present employment dates.' },
        interviewQuestions: { type: 'array', items: { type: 'string' }, description: 'Suggested interview questions based on compatibility gaps.' },
        overallFitScore: { type: 'number', description: 'Overall fit score from 0 to 100.' },
        fitExplanation: { type: 'string', description: 'Detailed explanation for the overall fit score.' },
        compatibilityGaps: { type: 'array', items: { type: 'string' }, description: 'Specific gaps between the resume and job requirements.' },
    },
    required: [
        'jobTitle', 'summary', 'keyResponsibilitiesMatch', 'requiredSkillsMatch',
        'niceToHaveSkillsMatch', 'companyCultureFit', 'salaryAndBenefits', 'redFlags',
        'interviewQuestions', 'overallFitScore', 'fitExplanation', 'compatibilityGaps'
    ],
    additionalProperties: false,
};

export const preliminaryDecisionSchema = {
    type: 'object',
    properties: {
        decision: { type: 'string', enum: ['Recommended for Interview', 'Not Recommended'] },
        pros: { type: 'array', items: { type: 'string' }, description: 'Strongest points in favor of interviewing.' },
        cons: { type: 'array', items: { type: 'string' }, description: 'Most significant drawbacks.' },
        explanation: { type: 'string', description: 'Concise justification for the decision.' }
    },
    required: ['decision', 'pros', 'cons', 'explanation'],
    additionalProperties: false,
};

export const gapResolutionItemSchema = {
    type: 'object',
    properties: {
        gap: { type: 'string', description: 'The specific compatibility gap.' },
        resolution: { type: 'string', description: "Candidate's response addressing the gap." },
        isResolved: { type: 'boolean', description: 'True if the gap was satisfactorily resolved.' }
    },
    required: ['gap', 'resolution', 'isResolved'],
    additionalProperties: false,
};

export const consistencyAnalysisSchema = {
    type: 'object',
    properties: {
        consistencyScore: { type: 'number', description: 'Percentage (0-100) measuring interview-resume alignment.' },
        summary: { type: 'string', description: 'Concise narrative summary of the consistency analysis.' },
        recommendation: { type: 'string', enum: ['Strong Fit', 'Partial Fit', 'Weak Fit'] },
        softSkillsAnalysis: {
            type: 'object',
            properties: {
                items: { type: 'string', description: 'Analysis of soft skills demonstrated (communication, problem-solving, etc.).' },
                score: { type: 'number' }
            },
            required: ['items', 'score'],
            additionalProperties: false,
        },
        inconsistencies: {
            type: 'object',
            properties: {
                items: { type: 'array', items: { type: 'string' }, description: 'List of discrepancies between resume and interview.' },
                score: { type: 'number' }
            },
            required: ['items', 'score'],
            additionalProperties: false,
        },
        missingFromInterview: {
            type: 'object',
            properties: {
                items: { type: 'array', items: { type: 'string' }, description: 'Resume points not discussed in the interview.' },
                score: { type: 'number' }
            },
            required: ['items', 'score'],
            additionalProperties: false,
        },
        newInInterview: {
            type: 'object',
            properties: {
                items: { type: 'array', items: { type: 'string' }, description: 'New skills/experiences revealed in the interview not on the resume.' },
                score: { type: 'number' }
            },
            required: ['items', 'score'],
            additionalProperties: false,
        },
        gapResolutions: {
            type: 'object',
            properties: {
                items: { type: 'array', items: gapResolutionItemSchema },
                score: { type: 'number', description: 'Percentage of gaps successfully resolved.' }
            },
            required: ['items', 'score'],
            additionalProperties: false,
        },
        prosForHiring: { type: 'array', items: { type: 'string' }, description: 'Reasons to hire, based on resume + interview.' },
        consForHiring: { type: 'array', items: { type: 'string' }, description: 'Reasons NOT to hire, based on resume + interview.' },
        updatedOverallFitScore: { type: 'number', description: 'Initial fit score, recalculated including interview performance (0-100).' },
        hiringDecision: { type: 'string', enum: ['Recommended for Hire', 'Not Recommended'] },
        preliminaryHiringDecision: { type: 'string', enum: ['Likely Hire', 'Unlikely Hire', 'More Information Needed'] },
    },
    required: [
        'consistencyScore', 'summary', 'recommendation', 'softSkillsAnalysis', 'inconsistencies',
        'missingFromInterview', 'newInInterview', 'gapResolutions', 'prosForHiring', 'consForHiring',
        'updatedOverallFitScore', 'hiringDecision', 'preliminaryHiringDecision'
    ],
    additionalProperties: false,
};

export const rewrittenResumeSchema = {
    type: 'object',
    properties: {
        rewrittenResume: { type: 'string', description: 'The full text of the rewritten resume in Markdown format.' }
    },
    required: ['rewrittenResume'],
    additionalProperties: false,
};

// --- Gemini-specific converter ---
// The Gemini SDK requires the proprietary `Type` enum instead of plain strings.
// We convert the JSON Schema lazily, only when calling Gemini.

import { Type } from '@google/genai';

type GeminiType = typeof Type[keyof typeof Type];

const JS_TYPE_TO_GEMINI: Record<string, GeminiType> = {
    object: Type.OBJECT,
    string: Type.STRING,
    number: Type.NUMBER,
    boolean: Type.BOOLEAN,
    array: Type.ARRAY,
    integer: Type.INTEGER,
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function toGeminiSchema(node: any): any {
    if (!node || typeof node !== 'object') return node;

    const result: Record<string, unknown> = {};

    if (node.type && typeof node.type === 'string') {
        result.type = JS_TYPE_TO_GEMINI[node.type] ?? node.type;
    }
    if (node.enum) result.enum = node.enum;
    if (node.description) result.description = node.description;

    if (node.properties) {
        result.properties = Object.fromEntries(
            Object.entries(node.properties).map(([k, v]) => [k, toGeminiSchema(v)])
        );
    }
    if (node.items) result.items = toGeminiSchema(node.items);
    if (node.required) result.required = node.required;

    return result;
}