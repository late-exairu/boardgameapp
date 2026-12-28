import { describe, expect, it } from 'vitest';
import type { GameResponse } from '../../api/types';
import { filterAndSortGames, formatPlayers } from './format';

describe('formatPlayers', () => {
  it('formats ranges, a single count and missing values', () => {
    expect(formatPlayers({ minPlayers: 1, maxPlayers: 4 })).toBe('1–4');
    expect(formatPlayers({ minPlayers: 2, maxPlayers: 2 })).toBe('2');
    expect(formatPlayers({ minPlayers: 3 })).toBe('3+');
    expect(formatPlayers({ maxPlayers: 5 })).toBe('≤5');
    expect(formatPlayers({})).toBeNull();
  });
});

describe('filterAndSortGames', () => {
  const games: GameResponse[] = [
    { id: 1, title: 'Wingspan' },
    { id: 2, title: 'azul' },
    { id: 3, title: 'Catan' },
  ];

  it('keeps the backend order for "recent" and sorts by title for "title"', () => {
    expect(filterAndSortGames(games, '', 'recent').map((g) => g.id)).toEqual([1, 2, 3]);
    expect(filterAndSortGames(games, '', 'title').map((g) => g.title)).toEqual(['azul', 'Catan', 'Wingspan']);
  });

  it('filters by part of the title, ignoring case and spaces', () => {
    expect(filterAndSortGames(games, '  AN ', 'recent').map((g) => g.title)).toEqual(['Wingspan', 'Catan']);
  });
});
