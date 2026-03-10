export type LLMProvider = 'gemini' | 'openai' | 'anthropic' | 'deepseek';

export interface ProviderSettings {
    gemini: {
        apiKey: string;
        model: string;
    };
    openai: {
        apiKey: string;
        model: string;
    };
    anthropic: {
        apiKey: string;
        model: string;
    };
    deepseek: {
        apiKey: string;
        model: string;
    };
}

export interface SettingsState {
    activeProvider: LLMProvider;
    providers: ProviderSettings;
}

export const DEFAULT_SETTINGS: SettingsState = {
    activeProvider: 'gemini',
    providers: {
        gemini: {
            apiKey: '',
            model: 'gemini-2.5-flash',
        },
        openai: {
            apiKey: '',
            model: 'gpt-4o-mini',
        },
        anthropic: {
            apiKey: '',
            model: 'claude-3-5-haiku-latest',
        },
        deepseek: {
            apiKey: '',
            model: 'deepseek-chat',
        }
    }
};
