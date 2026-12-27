import { Wrestler } from '../data/wrestlers';

export type StatKey = 'matchCount' | 'heightCm' | 'chestInches' | 'bicepsInches' | 'weightKg' | 'rank';
export type Winner = 'player' | 'ai' | 'tie';

export interface StatOption {
  key: StatKey;
  label: string;
  unit: string;
  lowerIsBetter: boolean;
}

export const STAT_OPTIONS: StatOption[] = [
  { key: 'matchCount', label: 'Matches', unit: '', lowerIsBetter: false },
  { key: 'heightCm', label: 'Height', unit: 'cm', lowerIsBetter: false },
  { key: 'chestInches', label: 'Chest', unit: 'in', lowerIsBetter: false },
  { key: 'bicepsInches', label: 'Biceps', unit: 'in', lowerIsBetter: false },
  { key: 'weightKg', label: 'Weight', unit: 'kg', lowerIsBetter: false },
  { key: 'rank', label: 'Card rank', unit: '', lowerIsBetter: true },
];

export function shuffleDeck<T>(items: T[], random = Math.random): T[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

export function getStatValue(wrestler: Wrestler, key: StatKey): number | null {
  const value = wrestler[key];
  return typeof value === 'number' ? value : null;
}

export function availableStats(playerCard: Wrestler, aiCard: Wrestler): StatOption[] {
  return STAT_OPTIONS.filter((option) => {
    const playerValue = getStatValue(playerCard, option.key);
    const aiValue = getStatValue(aiCard, option.key);
    return playerValue !== null && aiValue !== null;
  });
}

export function compareStats(
  playerCard: Wrestler,
  aiCard: Wrestler,
  key: StatKey,
): Winner {
  const playerValue = getStatValue(playerCard, key);
  const aiValue = getStatValue(aiCard, key);
  if (playerValue === null || aiValue === null) return 'tie';

  const lowerIsBetter = key === 'rank';
  if (playerValue === aiValue) return 'tie';
  if (lowerIsBetter) return playerValue < aiValue ? 'player' : 'ai';
  return playerValue > aiValue ? 'player' : 'ai';
}

export function chooseAiStat(
  aiCard: Wrestler,
  playerCard: Wrestler,
  difficulty: 'Easy' | 'Medium' | 'Hard',
  random = Math.random,
): StatOption | null {
  const options = availableStats(playerCard, aiCard);
  if (options.length === 0) return null;
  if (difficulty === 'Easy') return options[Math.floor(random() * options.length)];

  const strongest = options.map((option) => {
    const aiValue = getStatValue(aiCard, option.key);
    const playerValue = getStatValue(playerCard, option.key);
    if (aiValue === null || playerValue === null) return { option, score: -Infinity };
    const score = option.lowerIsBetter
      ? playerValue - aiValue
      : aiValue - playerValue;
    return { option, score };
  });
  const sorted = strongest.sort((a, b) => b.score - a.score);
  if (difficulty === 'Hard') return sorted[0].option;
  const sample = random() < 0.65 ? sorted[0] : sorted[Math.floor(random() * sorted.length)];
  return sample.option;
}
