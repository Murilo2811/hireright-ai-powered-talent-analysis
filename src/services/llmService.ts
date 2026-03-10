
import {
    RecruiterAnalysisResult,
    PreliminaryDecisionResult,
    ConsistencyAnalysisResult,
    RewrittenResumeResult,
    LlmConfig,
    GeminiInput,
    LLMService,
} from '../types';
import { GeminiService } from './geminiService';
import { OpenAIService } from './openaiService';
import { AnthropicService } from './anthropicService';
import { GroqService } from './groqService';

/**
 * Factory to retrieve the appropriate LLM service based on user configuration.
 */
export const getLlmService = (config: LlmConfig): LLMService => {
    switch (config.provider) {
        case 'gemini':
            if (!process.env.API_KEY) throw new Error('error.geminiKeyMissing');
            return new GeminiService(config.model);
        case 'openai':
            if (!config.apiKeys.openai) throw new Error('error.openaiKeyMissing');
            return new OpenAIService(config.model, config.apiKeys.openai);
        case 'anthropic':
            if (!config.apiKeys.anthropic) throw new Error('error.anthropicKeyMissing');
            return new AnthropicService(config.model, config.apiKeys.anthropic);
        case 'groq':
             if (!config.apiKeys.groq) throw new Error('error.groqKeyMissing');
            return new GroqService(config.model, config.apiKeys.groq);
        default:
            if (!process.env.API_KEY) throw new Error('error.geminiKeyMissing');
            return new GeminiService(config.model);
    }
};
