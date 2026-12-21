import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { resources, SUPPORTED_LANGUAGES } from "./translations";

const RTL_LANGS = new Set(["ar", "ur", "he", "fa"]);

export const isRtl = (lng: string) => RTL_LANGS.has(lng.split("-")[0]);

export const i18nReady = i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: "en",
    // The resources are bundled locally; initialize synchronously so lazy-loaded
    // pages never render translation keys before the English dictionary is ready.
    initImmediate: false,
    returnNull: false,
    returnEmptyString: false,
    supportedLngs: SUPPORTED_LANGUAGES.map((l) => l.code),
    nonExplicitSupportedLngs: true,
    load: "languageOnly",
    interpolation: { escapeValue: false },
    detection: {
      order: ["localStorage", "navigator", "htmlTag"],
      caches: ["localStorage"],
      lookupLocalStorage: "zenqr_lang",
    },
    react: { useSuspense: false },
  });

const applyDir = (lng: string) => {
  const dir = isRtl(lng) ? "rtl" : "ltr";
  if (typeof document !== "undefined") {
    document.documentElement.lang = lng;
    document.documentElement.dir = dir;
  }
};

applyDir(i18n.language || "en");
i18n.on("languageChanged", applyDir);

export default i18n;
