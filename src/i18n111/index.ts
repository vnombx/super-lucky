import { createI18n } from 'vue-i18n'
import { messages, supportedLocales, type LocaleTag } from './messages'

const stored = typeof localStorage !== 'undefined' ? localStorage.getItem('super-lucky-locale') : null
const fallback: LocaleTag = 'zh-CN'

export type { LocaleTag }
export { supportedLocales }

function normalizeLocale(tag: string | null): LocaleTag {
  if (tag && supportedLocales.includes(tag as LocaleTag)) return tag as LocaleTag
  if (typeof navigator !== 'undefined') {
    const lang = navigator.language || (navigator as Navigator & { userLanguage?: string }).userLanguage || ''
    if (lang.startsWith('zh')) {
      if (lang.includes('TW') || lang.includes('HK')) return 'zh-TW'
      return 'zh-CN'
    }
    if (lang.startsWith('en')) return 'en'
  }
  return fallback
}

export const i18n = createI18n({
  legacy: false,
  locale: normalizeLocale(stored),
  fallbackLocale: fallback,
  messages: messages as never,
  globalInjection: true,
})

export function setLocale(locale: LocaleTag) {
  const g = i18n.global as unknown as { locale: { value: LocaleTag } }
  g.locale.value = locale
  localStorage.setItem('super-lucky-locale', locale)
}
