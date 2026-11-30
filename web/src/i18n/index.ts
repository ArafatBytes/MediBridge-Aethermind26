import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { useSettings } from '@/state/settings'
import { bn } from './bn'
import { en } from './en'

void i18n.use(initReactI18next).init({
  resources: {
    bn: { translation: bn },
    en: { translation: en },
  },
  lng: useSettings.getState().language,
  fallbackLng: 'bn',
  interpolation: { escapeValue: false },
})

export default i18n
