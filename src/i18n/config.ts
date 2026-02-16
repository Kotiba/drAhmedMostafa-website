// i18n configuration for Dr. Ahmed Mostafa website
export const languages = {
    en: "English",
    ar: "العربية",
} as const;

export type Language = keyof typeof languages;

export const defaultLang: Language = "en";

// Get language from URL path
export function getLangFromUrl(url: URL): Language {
    const [, lang] = url.pathname.split("/");
    if (lang in languages) return lang as Language;
    return defaultLang;
}

// Get alternate language for switcher
export function getAlternateLang(lang: Language): Language {
    return lang === "en" ? "ar" : "en";
}

// Get the alternate URL for language switching
export function getAlternateUrl(url: URL, targetLang: Language): string {
    const currentLang = getLangFromUrl(url);
    const path = url.pathname.replace(`/${currentLang}`, `/${targetLang}`);
    return path || `/${targetLang}`;
}

// Check if language is RTL
export function isRTL(lang: Language): boolean {
    return lang === "ar";
}

// Get direction for HTML dir attribute
export function getDirection(lang: Language): "ltr" | "rtl" {
    return isRTL(lang) ? "rtl" : "ltr";
}
