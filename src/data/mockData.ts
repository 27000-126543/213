import { ElementType, ElementTypeConfig, OpponentTemplate } from '@/types';

export const ELEMENT_CONFIGS: Record<ElementType, ElementTypeConfig> = {
  fire: {
    id: 'fire',
    name: '火焰',
    color: '#ff4d2a',
    colorLight: '#ff7a5c',
    colorDark: '#cc3d22',
    glow: '0 0 20px rgba(255,77,42,0.5)',
    icon: 'Flame',
    bgGradient: 'linear-gradient(135deg, #1a0500 0%, #2d0a00 50%, #1a0500 100%)',
  },
  frost: {
    id: 'frost',
    name: '冰霜',
    color: '#00d4ff',
    colorLight: '#5ce5ff',
    colorDark: '#00a8cc',
    glow: '0 0 20px rgba(0,212,255,0.5)',
    icon: 'Snowflake',
    bgGradient: 'linear-gradient(135deg, #000a1a 0%, #001a2d 50%, #000a1a 100%)',
  },
  nature: {
    id: 'nature',
    name: '自然',
    color: '#2aff6e',
    colorLight: '#5cff8c',
    colorDark: '#22cc58',
    glow: '0 0 20px rgba(42,255,110,0.5)',
    icon: 'Leaf',
    bgGradient: 'linear-gradient(135deg, #001a0a 0%, #002d15 50%, #001a0a 100%)',
  },
  shadow: {
    id: 'shadow',
    name: '暗影',
    color: '#a855f7',
    colorLight: '#c084fc',
    colorDark: '#8636d6',
    glow: '0 0 20px rgba(168,85,247,0.5)',
    icon: 'Moon',
    bgGradient: 'linear-gradient(135deg, #0a0015 0%, #15002d 50%, #0a0015 100%)',
  },
};

export const RECIPE_DATABASE = [
  { id: 'fire-1', name: '炎灵召唤', elementType: 'fire' as ElementType, description: '召唤基础火焰元素灵体', requiredEssence: 50, baseQuality: 2, optimalTemp: 80, optimalHumidity: 20, cultivationTime: 120, isUnlocked: true },
  { id: 'fire-2', name: '熔岩巨兽', elementType: 'fire' as ElementType, description: '培育高阶熔岩元素生物', requiredEssence: 200, baseQuality: 4, optimalTemp: 95, optimalHumidity: 10, cultivationTime: 300, isUnlocked: false },
  { id: 'fire-3', name: '火焰融合体', elementType: 'fire' as ElementType, description: '融合双火焰元素创造变异体', requiredEssence: 350, baseQuality: 5, optimalTemp: 90, optimalHumidity: 15, cultivationTime: 480, isUnlocked: false },
  { id: 'frost-1', name: '冰晶精灵', elementType: 'frost' as ElementType, description: '召唤基础冰霜元素灵体', requiredEssence: 50, baseQuality: 2, optimalTemp: 20, optimalHumidity: 80, cultivationTime: 120, isUnlocked: true },
  { id: 'frost-2', name: '暴风雪兽', elementType: 'frost' as ElementType, description: '培育高阶冰霜元素生物', requiredEssence: 200, baseQuality: 4, optimalTemp: 5, optimalHumidity: 95, cultivationTime: 300, isUnlocked: false },
  { id: 'frost-3', name: '冰霜融合体', elementType: 'frost' as ElementType, description: '融合双冰霜元素创造变异体', requiredEssence: 350, baseQuality: 5, optimalTemp: 10, optimalHumidity: 90, cultivationTime: 480, isUnlocked: false },
  { id: 'nature-1', name: '藤蔓守卫', elementType: 'nature' as ElementType, description: '召唤基础自然元素灵体', requiredEssence: 50, baseQuality: 2, optimalTemp: 50, optimalHumidity: 60, cultivationTime: 120, isUnlocked: true },
  { id: 'nature-2', name: '古树巨灵', elementType: 'nature' as ElementType, description: '培育高阶自然元素生物', requiredEssence: 200, baseQuality: 4, optimalTemp: 45, optimalHumidity: 75, cultivationTime: 300, isUnlocked: false },
  { id: 'nature-3', name: '自然融合体', elementType: 'nature' as ElementType, description: '融合双自然元素创造变异体', requiredEssence: 350, baseQuality: 5, optimalTemp: 48, optimalHumidity: 65, cultivationTime: 480, isUnlocked: false },
  { id: 'shadow-1', name: '暗影幽灵', elementType: 'shadow' as ElementType, description: '召唤基础暗影元素灵体', requiredEssence: 50, baseQuality: 2, optimalTemp: 30, optimalHumidity: 40, cultivationTime: 120, isUnlocked: true },
  { id: 'shadow-2', name: '虚空猎手', elementType: 'shadow' as ElementType, description: '培育高阶暗影元素生物', requiredEssence: 200, baseQuality: 4, optimalTemp: 15, optimalHumidity: 30, cultivationTime: 300, isUnlocked: false },
  { id: 'shadow-3', name: '暗影融合体', elementType: 'shadow' as ElementType, description: '融合双暗影元素创造变异体', requiredEssence: 350, baseQuality: 5, optimalTemp: 20, optimalHumidity: 35, cultivationTime: 480, isUnlocked: false },
];

export const RESEARCH_TASKS = [
  { id: 'rt-fire-1', name: '火焰亲和研究', elementType: 'fire' as ElementType, requiredFragments: 30, requiredEssence: 20, baseDifficulty: 1, rewardRecipeId: 'fire-2', description: '研究火焰高阶亲和力，解锁熔岩巨兽配方', totalTime: 180 },
  { id: 'rt-fire-2', name: '元素融合·火', elementType: 'fire' as ElementType, requiredFragments: 80, requiredEssence: 60, baseDifficulty: 3, rewardRecipeId: 'fire-3', description: '研究火焰元素融合技术，解锁火焰融合体配方', totalTime: 360 },
  { id: 'rt-frost-1', name: '冰霜亲和研究', elementType: 'frost' as ElementType, requiredFragments: 30, requiredEssence: 20, baseDifficulty: 1, rewardRecipeId: 'frost-2', description: '研究冰霜高阶亲和力，解锁暴风雪兽配方', totalTime: 180 },
  { id: 'rt-frost-2', name: '元素融合·冰', elementType: 'frost' as ElementType, requiredFragments: 80, requiredEssence: 60, baseDifficulty: 3, rewardRecipeId: 'frost-3', description: '研究冰霜元素融合技术，解锁冰霜融合体配方', totalTime: 360 },
  { id: 'rt-nature-1', name: '自然亲和研究', elementType: 'nature' as ElementType, requiredFragments: 30, requiredEssence: 20, baseDifficulty: 1, rewardRecipeId: 'nature-2', description: '研究自然高阶亲和力，解锁古树巨灵配方', totalTime: 180 },
  { id: 'rt-nature-2', name: '元素融合·木', elementType: 'nature' as ElementType, requiredFragments: 80, requiredEssence: 60, baseDifficulty: 3, rewardRecipeId: 'nature-3', description: '研究自然元素融合技术，解锁自然融合体配方', totalTime: 360 },
  { id: 'rt-shadow-1', name: '暗影亲和研究', elementType: 'shadow' as ElementType, requiredFragments: 30, requiredEssence: 20, baseDifficulty: 1, rewardRecipeId: 'shadow-2', description: '研究暗影高阶亲和力，解锁虚空猎手配方', totalTime: 180 },
  { id: 'rt-shadow-2', name: '元素融合·影', elementType: 'shadow' as ElementType, requiredFragments: 80, requiredEssence: 60, baseDifficulty: 3, rewardRecipeId: 'shadow-3', description: '研究暗影元素融合技术，解锁暗影融合体配方', totalTime: 360 },
];

export const CREATURE_NAMES: Record<ElementType, string[]> = {
  fire: ['小火灵', '炎魔幼崽', '赤焰蛇', '烈焰凤凰雏', '熔岩蠕虫'],
  frost: ['冰晶蝶', '霜狼幼崽', '雪域精灵', '冰封水母', '极光猫'],
  nature: ['花灵', '蘑菇精', '树苗守卫', '藤蔓精灵', '绿苔龟'],
  shadow: ['暗影蝙蝠', '虚空猫', '夜行者', '影织蛛', '冥界蛇'],
};

export const MUTATED_SKILL_NAMES: Record<ElementType, string[]> = {
  fire: ['陨石坠落', '地狱之焰', '烈焰风暴', '灼烧之环'],
  frost: ['绝对零度', '冰封世界', '暴风雪', '霜冻新星'],
  nature: ['生命绽放', '荆棘之墙', '大地震击', '再生之雨'],
  shadow: ['虚空裂隙', '暗影吞噬', '灵魂抽取', '虚空之门'],
};

export const MARKET_PRICE_HISTORY = [
  { day: '周一', fire: 120, frost: 95, nature: 110, shadow: 130 },
  { day: '周二', fire: 115, frost: 100, nature: 105, shadow: 125 },
  { day: '周三', fire: 130, frost: 90, nature: 115, shadow: 140 },
  { day: '周四', fire: 125, frost: 105, nature: 100, shadow: 135 },
  { day: '周五', fire: 118, frost: 98, nature: 108, shadow: 128 },
  { day: '周六', fire: 135, frost: 110, nature: 120, shadow: 145 },
  { day: '周日', fire: 122, frost: 102, nature: 112, shadow: 132 },
];

export const MOCK_GUILD_MEMBERS = [
  { id: 'gm-1', name: '星辰法师', contribution: 2580, rank: '会长', avatar: '🧙' },
  { id: 'gm-2', name: '烈焰行者', contribution: 1920, rank: '副会长', avatar: '🔥' },
  { id: 'gm-3', name: '冰霜贤者', contribution: 1650, rank: '长老', avatar: '❄️' },
  { id: 'gm-4', name: '暗夜猎手', contribution: 1200, rank: '精英', avatar: '🌑' },
  { id: 'gm-5', name: '自然之子', contribution: 980, rank: '精英', avatar: '🌿' },
  { id: 'gm-6', name: '元素学徒', contribution: 540, rank: '成员', avatar: '✨' },
  { id: 'gm-7', name: '新手法师', contribution: 220, rank: '成员', avatar: '🌟' },
];

export const MOCK_LEADERBOARD = {
  towerLevel: [
    { rank: 1, playerId: 'p1', playerName: '星辰法师', avatar: '🧙', value: 42, element: 'shadow' as ElementType },
    { rank: 2, playerId: 'p2', playerName: '烈焰行者', avatar: '🔥', value: 38, element: 'fire' as ElementType },
    { rank: 3, playerId: 'p3', playerName: '冰霜贤者', avatar: '❄️', value: 35, element: 'frost' as ElementType },
    { rank: 4, playerId: 'p4', playerName: '暗夜猎手', avatar: '🌑', value: 33, element: 'shadow' as ElementType },
    { rank: 5, playerId: 'p5', playerName: '自然之子', avatar: '🌿', value: 30, element: 'nature' as ElementType },
    { rank: 6, playerId: 'p6', playerName: '元素学徒', avatar: '✨', value: 28, element: 'fire' as ElementType },
    { rank: 7, playerId: 'p7', playerName: '雷霆之怒', avatar: '⚡', value: 25, element: 'frost' as ElementType },
    { rank: 8, playerId: 'p8', playerName: '翡翠巫师', avatar: '💚', value: 22, element: 'nature' as ElementType },
  ],
  creatureCollection: [
    { rank: 1, playerId: 'p3', playerName: '冰霜贤者', avatar: '❄️', value: 156, element: 'frost' as ElementType },
    { rank: 2, playerId: 'p1', playerName: '星辰法师', avatar: '🧙', value: 142, element: 'shadow' as ElementType },
    { rank: 3, playerId: 'p5', playerName: '自然之子', avatar: '🌿', value: 128, element: 'nature' as ElementType },
    { rank: 4, playerId: 'p2', playerName: '烈焰行者', avatar: '🔥', value: 115, element: 'fire' as ElementType },
    { rank: 5, playerId: 'p4', playerName: '暗夜猎手', avatar: '🌑', value: 98, element: 'shadow' as ElementType },
    { rank: 6, playerId: 'p7', playerName: '雷霆之怒', avatar: '⚡', value: 87, element: 'frost' as ElementType },
    { rank: 7, playerId: 'p8', playerName: '翡翠巫师', avatar: '💚', value: 72, element: 'nature' as ElementType },
    { rank: 8, playerId: 'p6', playerName: '元素学徒', avatar: '✨', value: 65, element: 'fire' as ElementType },
  ],
  arenaWinRate: [
    { rank: 1, playerId: 'p2', playerName: '烈焰行者', avatar: '🔥', value: 87, element: 'fire' as ElementType },
    { rank: 2, playerId: 'p1', playerName: '星辰法师', avatar: '🧙', value: 82, element: 'shadow' as ElementType },
    { rank: 3, playerId: 'p4', playerName: '暗夜猎手', avatar: '🌑', value: 78, element: 'shadow' as ElementType },
    { rank: 4, playerId: 'p3', playerName: '冰霜贤者', avatar: '❄️', value: 74, element: 'frost' as ElementType },
    { rank: 5, playerId: 'p7', playerName: '雷霆之怒', avatar: '⚡', value: 71, element: 'frost' as ElementType },
    { rank: 6, playerId: 'p5', playerName: '自然之子', avatar: '🌿', value: 68, element: 'nature' as ElementType },
    { rank: 7, playerId: 'p6', playerName: '元素学徒', avatar: '✨', value: 55, element: 'fire' as ElementType },
    { rank: 8, playerId: 'p8', playerName: '翡翠巫师', avatar: '💚', value: 48, element: 'nature' as ElementType },
  ],
};

export const OPPONENT_POOL: OpponentTemplate[] = [
  {
    id: 'opp-1',
    name: '暗影猎手·灭',
    avatar: '🌑',
    element: 'shadow',
    combatPower: 3500,
    skills: [
      { name: '虚空裂隙', damage: 180, cooldown: 3, element: 'shadow' },
      { name: '暗影吞噬', damage: 120, cooldown: 2, element: 'shadow' },
      { name: '灵魂抽取', damage: 220, cooldown: 4, element: 'shadow' },
    ],
  },
  {
    id: 'opp-2',
    name: '冰霜女王·凛',
    avatar: '❄️',
    element: 'frost',
    combatPower: 3200,
    skills: [
      { name: '绝对零度', damage: 200, cooldown: 4, element: 'frost' },
      { name: '冰封世界', damage: 160, cooldown: 3, element: 'frost' },
      { name: '霜冻新星', damage: 130, cooldown: 2, element: 'frost' },
    ],
  },
  {
    id: 'opp-3',
    name: '烈焰战神·炎',
    avatar: '🔥',
    element: 'fire',
    combatPower: 3800,
    skills: [
      { name: '陨石坠落', damage: 240, cooldown: 4, element: 'fire' },
      { name: '地狱之焰', damage: 170, cooldown: 3, element: 'fire' },
      { name: '灼烧之环', damage: 110, cooldown: 2, element: 'fire' },
    ],
  },
  {
    id: 'opp-4',
    name: '自然守护·森',
    avatar: '🌿',
    element: 'nature',
    combatPower: 2800,
    skills: [
      { name: '生命绽放', damage: 150, cooldown: 3, element: 'nature' },
      { name: '荆棘之墙', damage: 100, cooldown: 2, element: 'nature' },
    ],
  },
  {
    id: 'opp-5',
    name: '雷霆审判者',
    avatar: '⚡',
    element: 'frost',
    combatPower: 3600,
    skills: [
      { name: '暴风雪', damage: 190, cooldown: 3, element: 'frost' },
      { name: '冰枪术', damage: 140, cooldown: 2, element: 'frost' },
      { name: '极寒领域', damage: 230, cooldown: 5, element: 'frost' },
    ],
  },
  {
    id: 'opp-6',
    name: '翡翠巫师',
    avatar: '💚',
    element: 'nature',
    combatPower: 2600,
    skills: [
      { name: '大地震击', damage: 160, cooldown: 3, element: 'nature' },
      { name: '再生之雨', damage: 90, cooldown: 2, element: 'nature' },
    ],
  },
  {
    id: 'opp-7',
    name: '虚空行者',
    avatar: '👁️',
    element: 'shadow',
    combatPower: 3900,
    skills: [
      { name: '虚空之门', damage: 210, cooldown: 4, element: 'shadow' },
      { name: '暗影突袭', damage: 150, cooldown: 2, element: 'shadow' },
      { name: '灵魂收割', damage: 250, cooldown: 5, element: 'shadow' },
    ],
  },
  {
    id: 'opp-8',
    name: '极光猎手',
    avatar: '🌌',
    element: 'fire',
    combatPower: 2200,
    skills: [
      { name: '烈焰风暴', damage: 130, cooldown: 3, element: 'fire' },
      { name: '灼热射线', damage: 100, cooldown: 2, element: 'fire' },
    ],
  },
];
