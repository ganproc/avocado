import i18n from "i18next";
import { initReactI18next, useTranslation } from "react-i18next";
import { ar } from "./ar";
import { en } from "./en";
import { setFormatLocale } from "../domain/format";

export const LOCALES = ["en", "ar"] as const;
export type Locale = (typeof LOCALES)[number];

const STORAGE_KEY = "avocado.locale";

export function isLocale(value: string | undefined): value is Locale {
  return value === "en" || value === "ar";
}

function storedLocale(): Locale | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return isLocale(value ?? undefined) ? (value as Locale) : null;
  } catch {
    return null;
  }
}

function requestedLocale(): Locale | null {
  const param = new URLSearchParams(window.location.search).get("lang");
  return isLocale(param ?? undefined) ? (param as Locale) : null;
}

function initialLocale(): Locale {
  const requested = requestedLocale();
  if (requested) return requested;
  const stored = storedLocale();
  if (stored) return stored;
  return window.navigator.language?.toLowerCase().startsWith("ar") ? "ar" : "en";
}

/** Arabic reads right to left; English is the only left-to-right locale here. */
export function directionOf(locale: Locale): "rtl" | "ltr" {
  return locale === "ar" ? "rtl" : "ltr";
}

function applyLocale(locale: Locale) {
  document.documentElement.lang = locale;
  document.documentElement.dir = directionOf(locale);
  setFormatLocale(locale);
}

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    ar: { translation: ar },
  },
  lng: initialLocale(),
  fallbackLng: "en",
  interpolation: { escapeValue: false },
  returnNull: false,
});

const startLocale: Locale = isLocale(i18n.language) ? i18n.language : "en";
applyLocale(startLocale);

i18n.on("languageChanged", (language) => {
  const locale: Locale = isLocale(language) ? language : "en";
  applyLocale(locale);
  try {
    window.localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    // A blocked storage must not break the switch.
  }
});

export function useLocale() {
  const { i18n: instance } = useTranslation();
  const locale: Locale = isLocale(instance.language) ? instance.language : "en";
  return {
    locale,
    dir: directionOf(locale),
    setLocale: (next: Locale) => void instance.changeLanguage(next),
  };
}

export default i18n;
