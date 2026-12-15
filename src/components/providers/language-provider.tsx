"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  dictionaries,
  type SupportedLanguage,
  type TranslationDictionary,
} from "@/lib/i18n/dictionaries";

interface LanguageContextValue {
  lang: SupportedLanguage;
  setLang: (lang: SupportedLanguage) => void;
  t: TranslationDictionary;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => {},
  t: dictionaries.en,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<SupportedLanguage>("en");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("namma_auto_lang");
      if (saved === "en" || saved === "kn") {
        setLangState(saved);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const setLang = (next: SupportedLanguage) => {
    setLangState(next);
    try {
      window.localStorage.setItem("namma_auto_lang", next);
      document.documentElement.lang = next;
    } catch {
      // Ignore storage access errors
    }
  };

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang,
        t: dictionaries[lang],
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
