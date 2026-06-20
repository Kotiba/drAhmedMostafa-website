// Re-export all i18n utilities
export {
    languages,
    defaultLang,
    getLangFromUrl,
    getAlternateLang,
    getAlternateUrl,
    localizedUrl,
    isRTL,
    getDirection
} from "./config";
export type { Language } from "./config";

export { getTranslations, t, useTranslations } from "./utils";
