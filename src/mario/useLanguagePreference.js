import { useEffect, useState } from "react";
import { getCopy } from "./i18n";
import { LANGUAGES, localeMeta } from "../data/resume";

const storageKey = "cv-language";

function readLanguage() {
  const requested = new URLSearchParams(window.location.search).get("lang");
  if (LANGUAGES.includes(requested)) return requested;
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (LANGUAGES.includes(saved)) return saved;
  } catch {
    // Storage may be disabled; the URL still carries the current preference.
  }
  return "en";
}

export default function useLanguagePreference() {
  const [language, setLanguage] = useState(readLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = localeMeta[language].dir;
    document.title = getCopy(language).pageTitle;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", getCopy(language).pageDescription);
    try {
      window.localStorage.setItem(storageKey, language);
    } catch {
      // Keep language switching available when browser storage is blocked.
    }
    const url = new URL(window.location.href);
    if (url.searchParams.get("lang") !== language) {
      url.searchParams.set("lang", language);
      window.history.replaceState(window.history.state, "", url);
    }
  }, [language]);

  useEffect(() => {
    const syncStorage = (event) => {
      if (event.key === storageKey || event.key === null)
        setLanguage(LANGUAGES.includes(event.newValue) ? event.newValue : "en");
    };
    const syncHistory = () => setLanguage(readLanguage());
    window.addEventListener("storage", syncStorage);
    window.addEventListener("popstate", syncHistory);
    return () => {
      window.removeEventListener("storage", syncStorage);
      window.removeEventListener("popstate", syncHistory);
    };
  }, []);

  return [language, setLanguage];
}
