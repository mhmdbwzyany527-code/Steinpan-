import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { translations, Language } from '../lib/translations';

type TranslationKey = keyof typeof translations.en;
type Theme = 'light' | 'dark' | 'green';

interface LanguageContextType {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: TranslationKey) => string;
  dir: 'ltr' | 'rtl';
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const getInitialTheme = (): Theme => {
  try {
    const savedTheme = localStorage.getItem('steinpan-theme');
    if (savedTheme === 'light' || savedTheme === 'dark' || savedTheme === 'green') {
      return savedTheme;
    }
  } catch (error) {
    console.error("Could not get theme from localStorage", error);
  }
  // Default to dark mode if no valid theme is found or on error
  return 'dark';
};

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>('en');
  const [theme, setThemeState] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    // Load saved language
    const savedLang = localStorage.getItem('steinpan-lang') as Language;
    if (savedLang && translations[savedLang]) {
      setLanguageState(savedLang);
    }
    // Theme is now handled by the initial state, so no need to load it in useEffect
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('steinpan-lang', lang);
  };
  
  const setTheme = (theme: Theme) => {
    setThemeState(theme);
    localStorage.setItem('steinpan-theme', theme);
  };

  const dir = language === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
      document.documentElement.lang = language;
      document.documentElement.dir = dir;
  }, [language, dir]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'green');
    if (theme === 'dark') {
        root.classList.add('dark');
    } else if (theme === 'green') {
        root.classList.add('green');
    }
  }, [theme]);

  const t = (key: TranslationKey): string => {
    return translations[language]?.[key] || translations.en[key];
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, dir, theme, setTheme }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};