import React, { useState } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { SettingsState, LLMProvider, DEFAULT_SETTINGS } from '../types/Settings';

const EyeIcon = ({ show }: { show: boolean }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {show
            ? <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>
            : <><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" /></>
        }
    </svg>
);

const PROVIDER_OPTIONS: { id: LLMProvider; label: string; models: string[]; docsUrl: string }[] = [
    {
        id: 'gemini',
        label: 'Google Gemini',
        models: ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-1.5-flash', 'gemini-1.5-pro'],
        docsUrl: 'https://aistudio.google.com/app/apikey'
    },
    {
        id: 'openai',
        label: 'OpenAI',
        models: ['gpt-4o-mini', 'gpt-4o', 'gpt-4-turbo', 'o1-mini'],
        docsUrl: 'https://platform.openai.com/api-keys'
    },
    {
        id: 'anthropic',
        label: 'Anthropic Claude',
        models: ['claude-3-5-haiku-latest', 'claude-3-5-sonnet-latest', 'claude-3-opus-latest'],
        docsUrl: 'https://console.anthropic.com/settings/keys'
    },
    {
        id: 'deepseek',
        label: 'DeepSeek',
        models: ['deepseek-chat', 'deepseek-reasoner'],
        docsUrl: 'https://platform.deepseek.com/api_keys'
    }
];

export const SettingsModal: React.FC = () => {
    const { settings, updateSettings, isSettingsOpen, setIsSettingsOpen } = useSettings();
    const [localSettings, setLocalSettings] = useState<SettingsState>(settings);
    const [showKeys, setShowKeys] = useState<Record<LLMProvider, boolean>>({ gemini: false, openai: false, anthropic: false, deepseek: false });

    React.useEffect(() => {
        if (isSettingsOpen) setLocalSettings(settings);
    }, [isSettingsOpen]);  // eslint-disable-line react-hooks/exhaustive-deps

    if (!isSettingsOpen) return null;

    const setProvider = (provider: LLMProvider) => {
        setLocalSettings(prev => ({ ...prev, activeProvider: provider }));
    };

    const setApiKey = (provider: LLMProvider, key: string) => {
        setLocalSettings(prev => ({
            ...prev,
            providers: { ...prev.providers, [provider]: { ...prev.providers[provider], apiKey: key } }
        }));
    };

    const setModel = (provider: LLMProvider, model: string) => {
        setLocalSettings(prev => ({
            ...prev,
            providers: { ...prev.providers, [provider]: { ...prev.providers[provider], model } }
        }));
    };

    const handleSave = () => {
        updateSettings(localSettings);
        setIsSettingsOpen(false);
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={(e) => { if (e.target === e.currentTarget) setIsSettingsOpen(false); }}
        >
            <div className="w-full max-w-lg bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                    <div>
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white">AI Provider Settings</h2>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Keys are stored locally in your browser only.</p>
                    </div>
                    <button
                        onClick={() => setIsSettingsOpen(false)}
                        className="p-2 rounded-lg text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                    </button>
                </div>

                {/* Active Provider Tabs */}
                <div className="px-6 pt-4">
                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Active Provider</p>
                    <div className="flex gap-2 p-1 bg-gray-100 dark:bg-gray-800 rounded-xl">
                        {PROVIDER_OPTIONS.map(p => (
                            <button
                                key={p.id}
                                onClick={() => setProvider(p.id)}
                                className={`flex-1 py-2 px-3 text-xs font-semibold rounded-lg transition-all ${localSettings.activeProvider === p.id
                                    ? 'bg-cyan-600 text-white shadow-sm'
                                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                                    }`}
                            >
                                {p.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Scrollable provider config */}
                <div className="overflow-y-auto flex-1 px-6 py-4 space-y-5">
                    {PROVIDER_OPTIONS.map(p => (
                        <div
                            key={p.id}
                            className={`rounded-xl border p-4 transition-all ${localSettings.activeProvider === p.id
                                ? 'border-cyan-500/50 bg-cyan-50/50 dark:bg-cyan-900/10'
                                : 'border-gray-200 dark:border-gray-700 opacity-60'
                                }`}
                        >
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-2">
                                    {localSettings.activeProvider === p.id && (
                                        <span className="w-2 h-2 rounded-full bg-cyan-500 inline-block"></span>
                                    )}
                                    <span className="text-sm font-bold text-gray-800 dark:text-gray-100">{p.label}</span>
                                </div>
                                <a href={p.docsUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-cyan-600 dark:text-cyan-400 hover:underline">
                                    Get API Key →
                                </a>
                            </div>

                            {/* API Key */}
                            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">API Key</label>
                            <div className="relative mb-3">
                                <input
                                    type={showKeys[p.id] ? 'text' : 'password'}
                                    value={localSettings.providers[p.id]?.apiKey || ''}
                                    onChange={e => setApiKey(p.id, e.target.value)}
                                    placeholder={`Paste your ${p.label} API Key`}
                                    className="w-full pr-10 pl-3 py-2 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors font-mono"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowKeys(prev => ({ ...prev, [p.id]: !prev[p.id] }))}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                                >
                                    <EyeIcon show={showKeys[p.id]} />
                                </button>
                            </div>

                            {/* Model */}
                            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Model</label>
                            <select
                                value={localSettings.providers[p.id]?.model || ''}
                                onChange={e => setModel(p.id, e.target.value)}
                                className="w-full px-3 py-2 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
                            >
                                {p.models.map(m => (<option key={m} value={m}>{m}</option>))}
                            </select>
                        </div>
                    ))}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-gray-200 dark:border-gray-700">
                    <button onClick={() => setLocalSettings(DEFAULT_SETTINGS)} className="text-xs text-gray-500 hover:text-red-500 dark:text-gray-400 dark:hover:text-red-400 transition-colors">
                        Reset to defaults
                    </button>
                    <div className="flex gap-3">
                        <button onClick={() => setIsSettingsOpen(false)} className="px-4 py-2 text-sm font-medium rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                            Cancel
                        </button>
                        <button onClick={handleSave} className="px-5 py-2 text-sm font-bold rounded-lg bg-cyan-600 text-white hover:bg-cyan-700 transition-colors shadow-sm">
                            Save & Apply
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
