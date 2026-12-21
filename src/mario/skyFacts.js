import { getCopy } from "./i18n.js";
import { resume, pick } from "../data/resume.js";

export function skyFacts(entry) {
  const facts = [];
  if (entry.description) facts.push({ text: entry.description });
  for (const text of entry.bullets || []) facts.push({ text });
  for (const detail of entry.details || [])
    facts.push({
      title: detail.label,
      text: detail.context,
      ...(detail.source ? { source: detail.source } : {}),
    });
  for (const title of entry.tags || []) facts.push({ title });
  if (entry.note) facts.push({ text: entry.note });
  for (const link of entry.links || [])
    facts.push({ href: link.href, label: link.label });
  // Keep the original wording, but divide long passages into readable leaves.
  return (facts.length ? facts : [{ text: entry.subtitle }]).flatMap((fact) => {
    if (!fact.text || fact.text.length <= 105) return [fact];
    const parts = [];
    let current = "";
    for (const word of fact.text.split(/\s+/)) {
      if (current && current.length + word.length + 1 > 105) {
        parts.push({ ...fact, text: current });
        current = "";
      }
      current += (current ? " " : "") + word;
    }
    if (current) parts.push({ ...fact, text: current });
    return parts;
  });
}
export function getLanguageEntry(language = "en") {
  const p = (value) => pick(value, language);
  const words = getCopy(language);
  return {
    title: words.languagesConnect,
    subtitle: resume.spokenLanguages.map((item) => p(item.name)).join(" · "),
    meta: words.vaultMeta,
    details: resume.spokenLanguages.map((item) => ({
      label: p(item.name),
      context: p(item.level),
    })),
  };
}
export const languageEntry = getLanguageEntry();
