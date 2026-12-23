import { en } from './en';

// All dot-paths to strings, e.g. "nav.home" — so a typo in a key is a compile error.
type LeafKeys<T, Prefix extends string = ''> = {
  [K in keyof T & string]: T[K] extends string ? `${Prefix}${K}` : LeafKeys<T[K], `${Prefix}${K}.`>;
}[keyof T & string];

export type TranslationKey = LeafKeys<typeof en>;

/** Shape of a translation file; other languages may be incomplete while they are being filled in. */
export type Dictionary = DeepPartialStrings<typeof en>;
type DeepPartialStrings<T> = { [K in keyof T]?: T[K] extends string ? string : DeepPartialStrings<T[K]> };

// English is the source language (texts come from the Figma design).
const dictionary: typeof en = en;

export function t(key: TranslationKey): string {
  const value = key
    .split('.')
    .reduce<unknown>(
      (node, part) => (node && typeof node === 'object' ? (node as Record<string, unknown>)[part] : undefined),
      dictionary,
    );
  return typeof value === 'string' ? value : key;
}
