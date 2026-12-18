import { uk } from './uk';

// All dot-paths to strings, e.g. "nav.home" — so a typo in a key is a compile error.
type LeafKeys<T, Prefix extends string = ''> = {
  [K in keyof T & string]: T[K] extends string ? `${Prefix}${K}` : LeafKeys<T[K], `${Prefix}${K}.`>;
}[keyof T & string];

export type TranslationKey = LeafKeys<typeof uk>;

const dictionary: typeof uk = uk;

export function t(key: TranslationKey): string {
  const value = key
    .split('.')
    .reduce<unknown>(
      (node, part) => (node && typeof node === 'object' ? (node as Record<string, unknown>)[part] : undefined),
      dictionary,
    );
  return typeof value === 'string' ? value : key;
}
