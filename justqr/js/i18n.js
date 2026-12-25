let translations = { en: {} };

export const ready = Promise.all(
  ["en", "hu"].map(async (lang) => {
    const response = await fetch(`./i18n/${lang}.json`);

    if (!response.ok)
      throw new Error(`Could not load ${lang} translations`);

    return [lang, await response.json()];
  }),
).then((entries) => {
  translations = Object.fromEntries(entries);
}).catch(() => { });

const preferences =
  Array.isArray(navigator.languages) && navigator.languages.length
    ? navigator.languages
    : [navigator.language || "en"];

let savedLanguage;
try {
  savedLanguage = localStorage.getItem("justqr-language");
} catch { }

export let language =
  savedLanguage === "hu" || savedLanguage === "en"
    ? savedLanguage
    : preferences
      .map((value) => String(value).toLowerCase().split("-")[0])
      .find((value) => value === "hu" || value === "en") || "en";

export const getTranslation = (key) =>
  translations[language]?.[key] || translations.en?.[key] || key;

document.documentElement.lang = language;

export function setLanguage(nextLanguage) {
  if (nextLanguage !== "en" && nextLanguage !== "hu")
    return;

  language = nextLanguage;
  document.documentElement.lang = language;

  try {
    localStorage.setItem("justqr-language", language);
  } catch { }
}
