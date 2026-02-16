import { defaultLang, type Language } from "./config";
import en from "./locales/en.json";
import ar from "./locales/ar.json";

const translations = { en, ar } as const;

type TranslationKey = keyof typeof en;

// Get all translations for a language
export function getTranslations(lang: Language) {
    return translations[lang] ?? translations[defaultLang];
}

// Get a specific translation by key path (e.g., "nav.home")
export function t(lang: Language, keyPath: string): string {
    const keys = keyPath.split(".");
    let result: unknown = translations[lang] ?? translations[defaultLang];

    for (const key of keys) {
        if (result && typeof result === "object" && key in result) {
            result = (result as Record<string, unknown>)[key];
        } else {
            // Fallback to default language
            result = translations[defaultLang];
            for (const k of keys) {
                if (result && typeof result === "object" && k in result) {
                    result = (result as Record<string, unknown>)[k];
                } else {
                    return keyPath; // Return key if not found
                }
            }
            break;
        }
    }

    return typeof result === "string" ? result : keyPath;
}

// Create a translator function for a specific language
export function useTranslations(lang: Language) {
    return (keyPath: string) => t(lang, keyPath);
}
