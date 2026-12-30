import { en } from './en';
import { ne } from './ne';
import type { Language } from '../enums';

export { en, ne };
export type { Strings } from './en';

export const strings = { en, ne } as const;

/** Look up a dotted key, e.g. t('ne', 'common.online'). Falls back to English. */
export function t(lang: Language, key: string): string {
  const read = (root: unknown): string | undefined =>
    key.split('.').reduce<unknown>(
      (o, k) => (o && typeof o === 'object' ? (o as Record<string, unknown>)[k] : undefined),
      root,
    ) as string | undefined;
  return read(strings[lang]) ?? read(strings.en) ?? key;
}

/** Format NPR the Nepali way: रु 1,400 (en-IN grouping is close; swap if you prefer). */
export function formatNpr(amount: number, lang: Language = 'en'): string {
  const n = Math.round(amount).toLocaleString('en-IN');
  return lang === 'ne' ? `रु ${n}` : `Rs ${n}`;
}
