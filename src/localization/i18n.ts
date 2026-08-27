import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';

import en from './translations/en.json';
import es from './translations/es.json';
import pt from './translations/pt.json';
import ja from './translations/ja.json';
import zh from './translations/zh.json';
import ru from './translations/ru.json';
import de from './translations/de.json';
import it from './translations/it.json';
import fr from './translations/fr.json';
import ar from './translations/ar.json';

export const resources = {
  en: { translation: en },
  es: { translation: es },
  pt: { translation: pt },
  ja: { translation: ja },
  zh: { translation: zh },
  ru: { translation: ru },
  de: { translation: de },
  it: { translation: it },
  fr: { translation: fr },
  ar: { translation: ar },
} as const;

export const supportedLanguages = Object.keys(resources);

export const rtlLanguages = ['ar'];

const deviceLanguage = Localization.getLocales()[0]?.languageCode ?? 'en';
const initialLanguage = supportedLanguages.includes(deviceLanguage) ? deviceLanguage : 'en';

i18n.use(initReactI18next).init({
  resources,
  lng: initialLanguage,
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
  compatibilityJSON: 'v3',
});

export default i18n;
