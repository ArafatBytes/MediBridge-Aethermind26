import 'i18next'
import type { bn } from './bn'

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation'
    resources: { translation: typeof bn }
  }
}
