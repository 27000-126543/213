export type ElementType = 'fire' | 'frost' | 'nature' | 'shadow';

export interface ElementTypeConfig {
  id: ElementType;
  name: string;
  color: string;
  colorLight: string;
  colorDark: string;
  glow: string;
  icon: string;
  bgGradient: string;
}

export interface ResearchTable {
  level: number;
  progress: number;
  maxProgress: number;
  successRate: number;
  currentResearch: ResearchTask | null;
  isResearching: boolean;
}

export interface ResearchTask {
  id: string;
  name: string;
  elementType: ElementType;
  requiredFragments: number;
  requiredEssence: number;
  baseDifficulty: number;
  rewardRecipeId: string;
  description: string;
  timeRemaining: number;
  totalTime: number;
  investedFragments: number;
  investedEssence: number;
}

export interface CultivationRoom {
  level: number;
  temperature: number;
  humidity: number;
  magicConcentration: number;
  currentCultivation: CultivationTask | null;
  isCultivating: boolean;
}

export interface CultivationTask {
  id: string;
  recipeId: string;
  recipeName: string;
  elementType: ElementType;
  optimalTemp: number;
  optimalHumidity: number;
  baseQuality: number;
  timeRemaining: number;
  totalTime: number;
}

export interface EnergyCore {
  level: number;
  currentEnergy: number;
  maxEnergy: number;
  passiveRate: number;
}

export interface ElementZone {
  type: ElementType;
  researchTable: ResearchTable;
  cultivationRoom: CultivationRoom;
  energyCore: EnergyCore;
  unlocked: boolean;
}

export interface Creature {
  id: string;
  name: string;
  elementType: ElementType;
  quality: number;
  isMutated: boolean;
  skills: CreatureSkill[];
  combatPower: number;
  level: number;
  avatar: string;
}

export interface CreatureSkill {
  name: string;
  damage: number;
  cooldown: number;
  element: ElementType;
  isMutated: boolean;
}

export interface Recipe {
  id: string;
  name: string;
  elementType: ElementType;
  description: string;
  requiredEssence: number;
  baseQuality: number;
  optimalTemp: number;
  optimalHumidity: number;
  cultivationTime: number;
  isUnlocked: boolean;
}

export interface MarketListing {
  id: string;
  itemType: 'fragment' | 'recipe' | 'creature';
  itemName: string;
  element: ElementType;
  price: number;
  suggestedMin: number;
  suggestedMax: number;
  sellerId: string;
  sellerName: string;
  quantity: number;
  quality?: number;
  isMutated?: boolean;
  creatureId?: string;
  listedAt: number;
}

export interface Transaction {
  id: string;
  itemType: 'fragment' | 'recipe' | 'creature';
  itemName: string;
  price: number;
  buyerName: string;
  sellerName: string;
  timestamp: number;
  isRare: boolean;
}

export interface ArenaPlayer {
  id: string;
  name: string;
  combatPower: number;
  element: ElementType;
  health: number;
  maxHealth: number;
  resistances: Record<ElementType, number>;
  skills: ArenaSkill[];
  avatar: string;
}

export interface ArenaSkill {
  name: string;
  damage: number;
  cooldown: number;
  currentCooldown: number;
  element: ElementType;
}

export interface ArenaMatch {
  id: string;
  player1: ArenaPlayer;
  player2: ArenaPlayer;
  round: number;
  isFinished: boolean;
  winner?: string;
  rewards: ArenaReward;
  battleLog: BattleLogEntry[];
}

export interface BattleLogEntry {
  round: number;
  p1Skill: string;
  p1Damage: number;
  p2Skill: string;
  p2Damage: number;
}

export interface ArenaReward {
  points: number;
  materials: string[];
}

export interface GuildMember {
  id: string;
  name: string;
  contribution: number;
  rank: string;
  avatar: string;
}

export interface Guild {
  id: string;
  name: string;
  sanctuaryLevel: number;
  members: GuildMember[];
  upgradeProgress: number;
  upgradeRequirements: GuildUpgradeReq;
  bonusResearchSpeed: number;
  bonusCultivationRate: number;
}

export interface GuildUpgradeReq {
  fireFragments: number;
  frostFragments: number;
  natureFragments: number;
  shadowFragments: number;
  gold: number;
}

export interface ElementStorm {
  id: string;
  type: ElementType;
  name: string;
  description: string;
  affectedZones: ElementType[];
  productionBoost: number;
  creatureBonus: number;
  startTime: number;
  endTime: number;
}

export interface LeaderboardEntry {
  rank: number;
  playerId: string;
  playerName: string;
  avatar: string;
  value: number;
  element: ElementType;
}

export interface PlayerState {
  id: string;
  name: string;
  avatar: string;
  level: number;
  gold: number;
  fragments: Record<ElementType, number>;
  essence: Record<ElementType, number>;
  totalCombatPower: number;
  arenaRating: number;
  arenaWins: number;
  arenaLosses: number;
}

export interface GameNotification {
  id: string;
  type: 'success' | 'failure' | 'info' | 'mutation' | 'trade' | 'arena';
  title: string;
  message: string;
  timestamp: number;
}

export interface OpponentTemplate {
  id: string;
  name: string;
  avatar: string;
  element: ElementType;
  combatPower: number;
  skills: { name: string; damage: number; cooldown: number; element: ElementType }[];
}

export interface GameState {
  player: PlayerState;
  zones: Record<ElementType, ElementZone>;
  creatures: Creature[];
  recipes: Recipe[];
  market: MarketListing[];
  transactions: Transaction[];
  arena: {
    isOpen: boolean;
    currentMatch: ArenaMatch | null;
    isMatching: boolean;
    matchHistory: ArenaMatch[];
  };
  guild: Guild | null;
  currentStorm: ElementStorm | null;
  stormCooldown: number;
  leaderboard: {
    towerLevel: LeaderboardEntry[];
    creatureCollection: LeaderboardEntry[];
    arenaWinRate: LeaderboardEntry[];
  };
  announcements: string[];
  notifications: GameNotification[];
}
