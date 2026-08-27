import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { I18nManager } from 'react-native';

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
};

export const supportedLanguages = Object.keys(resources);

i18n.use(initReactI18next).init({
  resources,
  lng: 'en',
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

export const changeAppLanguage = (lang: string) => {
  i18n.changeLanguage(lang);
  const isRTL = lang === 'ar';
  if (I18nManager.isRTL !== isRTL) {
    I18nManager.allowRTL(isRTL);
    I18nManager.forceRTL(isRTL);
  }
};

export default i18n;
