import { describe, expect, it } from 'vitest';
import { Wrestler, validateDatabase, wrestlers } from '../data/wrestlers';
import { compareStats, shuffleDeck } from './game.logic';

function card(overrides: Partial<Wrestler>): Wrestler {
  return {
    id: 'test',
    name: 'Test Wrestler',
    aliases: [],
    categories: ['Modern WWE'],
    debutYear: null,
    heightCm: null,
    weightKg: null,
    chestInches: null,
    bicepsInches: null,
    matchCount: null,
    rank: 10,
    imageUrl: null,
    imagePosition: 'center',
    imageSourceUrl: null,
    imageLicenseUrl: null,
    imageAuthor: null,
    imageLicense: null,
    biography: null,
    statisticsEstimated: true,
    rarity: 'Superstar',
    achievements: [],
    sources: {
      height: null,
      weight: null,
      chest: null,
      biceps: null,
      matchCount: null,
      biography: null,
    },
    ...overrides,
  };
}

describe('Top Trumps game logic', () => {
  it('contains a unique, validated wrestler database', () => {
    const report = validateDatabase(wrestlers);
    expect(report.total).toBeGreaterThan(100);
    expect(report.duplicateIds).toBe(0);
    expect(report.missingEraCategories).toBe(0);
    expect(report.verifiedImages).toBe(report.total);
    expect(report.missingImages).toBe(0);
    expect(wrestlers.every((wrestler) => wrestler.statisticsEstimated)).toBe(true);
    expect(wrestlers.every((wrestler) => wrestler.imageUrl && wrestler.imageSourceUrl)).toBe(true);
  });

  it('uses higher values for standard statistics', () => {
    expect(compareStats(card({ heightCm: 200 }), card({ heightCm: 180 }), 'heightCm')).toBe('player');
  });

  it('uses lower rank values as better', () => {
    expect(compareStats(card({ rank: 3 }), card({ rank: 20 }), 'rank')).toBe('player');
  });

  it('returns a tie for equal or unavailable values', () => {
    expect(compareStats(card({ weightKg: 100 }), card({ weightKg: 100 }), 'weightKg')).toBe('tie');
    expect(compareStats(card({ bicepsInches: null }), card({ bicepsInches: 18 }), 'bicepsInches')).toBe('tie');
  });

  it('returns a shuffled copy', () => {
    const source = [1, 2, 3, 4];
    const shuffled = shuffleDeck(source, () => 0.25);
    expect(shuffled).not.toBe(source);
    expect([...shuffled].sort()).toEqual(source);
  });
});
