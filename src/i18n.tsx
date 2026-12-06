import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Locale, SiteContent } from "./content/types";
import { siteContent } from "./content";

const STORAGE_KEY = "popopx-embedded-locale";

interface I18nValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: SiteContent;
}

const I18nContext = createContext<I18nValue | null>(null);

function initialLocale(): Locale {
  if (typeof window === "undefined") return "en";
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (saved === "en" || saved === "zh") return saved;
  return navigator.language.toLowerCase().startsWith("zh") ? "zh" : "en";
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage can be unavailable in private contexts */
    }
  }, []);

  useEffect(() => {
    const content = siteContent[locale];
    document.documentElement.lang = locale === "zh" ? "zh-Hans" : "en";
    document.title = content.meta.title;
    const description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute("content", content.meta.description);
  }, [locale]);

  const value = useMemo(
    () => ({ locale, setLocale, t: siteContent[locale] }),
    [locale, setLocale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useSite(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useSite must be used inside I18nProvider");
  return ctx;
}
