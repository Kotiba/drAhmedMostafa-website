// i18n configuration for Dr. Ahmed Mostafa website
export const languages = {
    en: "English",
    ar: "العربية",
} as const;

export type Language = keyof typeof languages;

// Arabic-first: Arabic is the default locale and is served UNPREFIXED at the
// site root (`/`, `/about`, …). English is served under an `/en` prefix.
// This must stay in sync with `astro.config.mjs` i18n settings
// (`defaultLocale: "ar"`, `routing.prefixDefaultLocale: false`).
export const defaultLang: Language = "ar";

// Get language from URL path. The default (Arabic) has no prefix, so any path
// whose first segment isn't a known locale is treated as the default language.
export function getLangFromUrl(url: URL): Language {
    const [, lang] = url.pathname.split("/");
    if (lang in languages) return lang as Language;
    return defaultLang;
}

// Get alternate language for switcher
export function getAlternateLang(lang: Language): Language {
    return lang === "en" ? "ar" : "en";
}

// Build a locale-aware internal URL.
//   localizedUrl("ar", "/about") -> "/about"      (default locale, no prefix)
//   localizedUrl("en", "/about") -> "/en/about"
//   localizedUrl("ar")           -> "/"           (home)
//   localizedUrl("en")           -> "/en"
export function localizedUrl(lang: Language, path: string = "/"): string {
    const clean = !path || path === "/" ? "/" : path.startsWith("/") ? path : `/${path}`;
    const prefix = lang === defaultLang ? "" : `/${lang}`;
    if (clean === "/") return prefix || "/";
    return `${prefix}${clean}`;
}

// Get the alternate URL for language switching, accounting for the unprefixed
// default locale.
export function getAlternateUrl(url: URL, targetLang: Language): string {
    const currentLang = getLangFromUrl(url);
    let path = url.pathname;
    // Strip the current locale prefix (only present for non-default locales).
    if (currentLang !== defaultLang) {
        path = path.replace(new RegExp(`^/${currentLang}(?=/|$)`), "");
    }
    return localizedUrl(targetLang, path || "/");
}

// Check if language is RTL
export function isRTL(lang: Language): boolean {
    return lang === "ar";
}

// Get direction for HTML dir attribute
export function getDirection(lang: Language): "ltr" | "rtl" {
    return isRTL(lang) ? "rtl" : "ltr";
}
