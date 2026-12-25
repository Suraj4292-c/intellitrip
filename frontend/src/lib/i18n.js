import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import hi from '../locales/hi.json';
import mr from '../locales/mr.json';

export const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'mr', label: 'मराठी' },
];

// The English sentence is the key, so anything without a translation still reads properly.
// English needs one entry: i18next does not treat a language with no texts as available.
i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: { en: { translation: { IntelliTrip: 'IntelliTrip' } }, hi: { translation: hi }, mr: { translation: mr } },
    fallbackLng: 'en',
    supportedLngs: LANGUAGES.map((l) => l.code),
    load: 'languageOnly',
    keySeparator: false,
    nsSeparator: false,
    interpolation: { escapeValue: false },
    detection: { order: ['localStorage', 'navigator'], caches: ['localStorage'], lookupLocalStorage: 'intellitrip_language' },
  });

const setHtmlLang = (language) => {
  document.documentElement.lang = language;
};
setHtmlLang(i18n.resolvedLanguage || 'en');
i18n.on('languageChanged', setHtmlLang);

export default i18n;
