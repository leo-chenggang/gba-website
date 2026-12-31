import { cn } from './messages/cn'
import { tw } from './messages/tw'
import { en } from './messages/en'

// 三语统一字典入口（05 §四）
// lang Cookie 白名单校验：cn | tw | en，非法值回退 cn
export type Lang = 'cn' | 'tw' | 'en'

const LANGS: readonly Lang[] = ['cn', 'tw', 'en']

export function normalizeLang(lang: string | undefined | null): Lang {
  return (LANGS as readonly string[]).includes(lang as string) ? (lang as Lang) : 'cn'
}

export type MessageKey = keyof typeof cn

export function t(lang: Lang, key: MessageKey): string {
  if (lang === 'tw') return tw[key] ?? cn[key]
  if (lang === 'en') return en[key] ?? cn[key]
  return cn[key]
}
