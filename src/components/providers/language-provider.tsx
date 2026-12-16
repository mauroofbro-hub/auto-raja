"use client";

import React, { createContext, useContext, useState } from "react";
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

function getInitialLang(): SupportedLanguage {
  if (typeof window === "undefined") return "en";
  try {
    const saved = window.localStorage.getItem("namma_auto_lang");
    if (saved === "en" || saved === "kn") return saved;
  } catch {
    // Ignore storage errors
  }
  return "en";
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<SupportedLanguage>(getInitialLang);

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
