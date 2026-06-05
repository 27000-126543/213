import { ElementType } from '@/types';

export function calcResearchSuccessRate(
  tableLevel: number,
  fragmentInput: number,
  fragmentRequired: number,
  essenceInput: number,
  essenceRequired: number,
  guildBonus: number
): number {
  const base = 30 + tableLevel * 5;
  const fragmentBonus = Math.min((fragmentInput / fragmentRequired) * 20, 20);
  const essenceBonus = Math.min((essenceInput / essenceRequired) * 15, 15);
  const guild = guildBonus * 3;
  return Math.min(base + fragmentBonus + essenceBonus + guild, 95);
}

export function calcCultivationQuality(
  baseQuality: number,
  actualTemp: number,
  optimalTemp: number,
  actualHumidity: number,
  optimalHumidity: number,
  magicConcentration: number
): number {
  const tempMatch = 1 - Math.abs(actualTemp - optimalTemp) / 100;
  const humidMatch = 1 - Math.abs(actualHumidity - optimalHumidity) / 100;
  const concBonus = (magicConcentration / 100) * 0.5;
  const quality = baseQuality * (0.5 + tempMatch * 0.2 + humidMatch * 0.2 + concBonus * 0.1);
  return Math.max(1, Math.min(5, quality));
}

export function calcMutationProbability(
  quality: number,
  guildLevel: number
): number {
  let prob = 5;
  if (quality > 4) prob += 10;
  prob += guildLevel * 2;
  return Math.min(prob, 30);
}

export function calcMatchRange(combatPower: number, expanded: boolean = false): { min: number; max: number } {
  const range = expanded ? 0.2 : 0.1;
  return {
    min: Math.floor(combatPower * (1 - range)),
    max: Math.ceil(combatPower * (1 + range)),
  };
}

export function calcSuggestedPrice(avgPrice: number): { min: number; max: number } {
  return {
    min: Math.floor(avgPrice * 0.7),
    max: Math.ceil(avgPrice * 1.3),
  };
}

export function calcCombatPower(creatures: { combatPower: number; level: number }[]): number {
  if (creatures.length === 0) return 0;
  return creatures.reduce((sum, c) => sum + c.combatPower * (1 + c.level * 0.1), 0);
}

export function getElementEmoji(type: ElementType): string {
  const map: Record<ElementType, string> = {
    fire: '🔥',
    frost: '❄️',
    nature: '🌿',
    shadow: '🌑',
  };
  return map[type];
}

export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function randomFloat(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

export function formatNumber(n: number): string {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
  return n.toFixed(0);
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function qualityToStars(quality: number): string {
  const full = Math.floor(quality);
  const half = quality - full >= 0.5 ? 1 : 0;
  return '★'.repeat(full) + (half ? '☆' : '') + '☆'.repeat(Math.max(0, 5 - full - half));
}
