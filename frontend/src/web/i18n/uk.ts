import type { Dictionary } from '.';

// Not wired in yet: English (en.ts) is the active language. Fill in and switch when needed.
export const uk: Dictionary = {
  app: {
    name: 'TurnMemo',
  },
  nav: {
    ariaLabel: 'Основна навігація',
    home: 'Головна',
    collection: 'Колекція',
    sessions: 'Сесії',
    profile: 'Профіль',
  },
  pages: {
    placeholder: 'Сторінка в розробці.',
    home: { title: 'Головна' },
    games: { title: 'Каталог ігор' },
    sessions: { title: 'Ігрові сесії' },
    statistics: { title: 'Статистика' },
    profile: { title: 'Профіль' },
    notFound: {
      title: 'Сторінку не знайдено',
      backHome: 'На головну',
    },
  },
};
