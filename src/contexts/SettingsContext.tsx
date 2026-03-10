import React, { createContext, useContext, useState, useEffect } from 'react';
import { SettingsState, DEFAULT_SETTINGS } from '../types/Settings';

interface SettingsContextType {
    settings: SettingsState;
    updateSettings: (newSettings: Partial<SettingsState>) => void;
    isSettingsOpen: boolean;
    setIsSettingsOpen: (isOpen: boolean) => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [settings, setSettings] = useState<SettingsState>(() => {
        if (typeof window !== 'undefined') {
            const stored = localStorage.getItem('hireright_settings');
            if (stored) {
                try {
                    const parsed = JSON.parse(stored);
                    // Deep merge: ensure all default providers are always present
                    // (handles the case where new providers are added after the user already has stored settings)
                    return {
                        ...DEFAULT_SETTINGS,
                        ...parsed,
                        providers: {
                            ...DEFAULT_SETTINGS.providers,
                            ...parsed.providers,
                        }
                    };
                } catch (e) {
                    console.error('Failed to parse settings', e);
                }
            }
        }
        return DEFAULT_SETTINGS;
    });

    const [isSettingsOpen, setIsSettingsOpen] = useState(false);

    useEffect(() => {
        localStorage.setItem('hireright_settings', JSON.stringify(settings));
    }, [settings]);

    const updateSettings = (newSettings: Partial<SettingsState>) => {
        setSettings((prev) => ({ ...prev, ...newSettings }));
    };

    return (
        <SettingsContext.Provider value={{ settings, updateSettings, isSettingsOpen, setIsSettingsOpen }}>
            {children}
        </SettingsContext.Provider>
    );
};

export const useSettings = () => {
    const context = useContext(SettingsContext);
    if (context === undefined) {
        throw new Error('useSettings must be used within a SettingsProvider');
    }
    return context;
};
