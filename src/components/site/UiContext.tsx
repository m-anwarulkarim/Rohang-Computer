import { createContext, useContext, useEffect, useState, ReactNode } from "react";

type Theme = "light" | "dark";
type Lang = "en" | "bn";

type Ctx = {
  theme: Theme;
  toggleTheme: () => void;
  lang: Lang;
  toggleLang: () => void;
  setLang: (l: Lang) => void;
};

const UiContext = createContext<Ctx | null>(null);

export function UiProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window === "undefined") return "light";
    return (localStorage.getItem("rc-theme-v2") as Theme) || "light";
  });
  const [lang, setLangState] = useState<Lang>(() => {
    if (typeof window === "undefined") return "en";
    return (localStorage.getItem("rc-lang") as Lang) || "bn";
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    localStorage.setItem("rc-theme-v2", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("rc-lang", lang);
    document.documentElement.lang = lang === "bn" ? "bn" : "en";
  }, [lang]);

  return (
    <UiContext.Provider
      value={{
        theme,
        toggleTheme: () => setTheme((t) => (t === "dark" ? "light" : "dark")),
        lang,
        toggleLang: () => setLangState((l) => (l === "en" ? "bn" : "en")),
        setLang: setLangState,
      }}
    >
      {children}
    </UiContext.Provider>
  );
}

export function useUi() {
  const ctx = useContext(UiContext);
  if (!ctx) throw new Error("useUi must be used inside UiProvider");
  return ctx;
}

// Helper for inline bilingual strings
export function t(en: string, bn: string, lang: Lang) {
  return lang === "bn" ? bn : en;
}
