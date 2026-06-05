import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  ElementType, ElementZone, Creature, Recipe, MarketListing,
  Transaction, ArenaMatch, Guild, ElementStorm, GameState,
  ResearchTask, CultivationTask, GameNotification, BattleLogEntry,
  ArenaPlayer, ArenaSkill,
} from '@/types';
import { RECIPE_DATABASE, RESEARCH_TASKS, CREATURE_NAMES, MUTATED_SKILL_NAMES, MOCK_GUILD_MEMBERS, OPPONENT_POOL } from '@/data/mockData';
import { calcResearchSuccessRate, calcCultivationQuality, calcMutationProbability, randomInt, randomFloat, calcCombatPower } from '@/engine/calculations';

function createZone(type: ElementType): ElementZone {
  return {
    type,
    researchTable: { level: 1, progress: 0, maxProgress: 100, successRate: 35, currentResearch: null, isResearching: false },
    cultivationRoom: { level: 1, temperature: 50, humidity: 50, magicConcentration: 50, currentCultivation: null, isCultivating: false },
    energyCore: { level: 1, currentEnergy: 500, maxEnergy: 1000, passiveRate: 10 },
    unlocked: true,
  };
}

function createMockCreatures(): Creature[] {
  const creatures: Creature[] = [];
  const elements: ElementType[] = ['fire', 'frost', 'nature', 'shadow'];
  elements.forEach(el => {
    const names = CREATURE_NAMES[el];
    for (let i = 0; i < 2; i++) {
      const name = names[i];
      const quality = randomFloat(1.5, 4.5);
      const isMutated = Math.random() < 0.1;
      creatures.push({
        id: `c-${el}-${i}`,
        name,
        elementType: el,
        quality,
        isMutated,
        skills: [{ name: isMutated ? MUTATED_SKILL_NAMES[el][i] : `${el}攻击`, damage: randomInt(50, 200), cooldown: randomInt(2, 5), element: el, isMutated }],
        combatPower: randomInt(200, 800),
        level: randomInt(1, 10),
        avatar: el === 'fire' ? '🔥' : el === 'frost' ? '❄️' : el === 'nature' ? '🌿' : '🌑',
      });
    }
  });
  return creatures;
}

function createMockMarket(): MarketListing[] {
  const listings: MarketListing[] = [];
  const elements: ElementType[] = ['fire', 'frost', 'nature', 'shadow'];
  elements.forEach(el => {
    listings.push({
      id: `ml-${el}-frag`,
      itemType: 'fragment',
      itemName: `${el === 'fire' ? '火焰' : el === 'frost' ? '冰霜' : el === 'nature' ? '自然' : '暗影'}碎片×10`,
      element: el,
      price: randomInt(80, 150),
      suggestedMin: 70,
      suggestedMax: 140,
      sellerId: 'other-player',
      sellerName: ['星辰法师', '烈焰行者', '冰霜贤者', '暗夜猎手'][randomInt(0, 3)],
      quantity: 10,
      listedAt: Date.now() - randomInt(3600000, 86400000),
    });
  });
  listings.push({
    id: 'ml-recipe-1',
    itemType: 'recipe',
    itemName: '元素融合·火',
    element: 'fire',
    price: 500,
    suggestedMin: 400,
    suggestedMax: 600,
    sellerId: 'other-player',
    sellerName: '冰霜贤者',
    quantity: 1,
    listedAt: Date.now() - 7200000,
  });
  listings.push({
    id: 'ml-creature-1',
    itemType: 'creature',
    itemName: '变异炎灵',
    element: 'fire',
    price: 1200,
    suggestedMin: 900,
    suggestedMax: 1500,
    sellerId: 'other-player',
    sellerName: '暗夜猎手',
    quantity: 1,
    quality: 4.5,
    isMutated: true,
    listedAt: Date.now() - 3600000,
  });
  return listings;
}

function createMockTransactions(): Transaction[] {
  return [
    { id: 'tx-1', itemType: 'creature', itemName: '烈焰凤凰雏', price: 2400, buyerName: '暗夜猎手', sellerName: '烈焰行者', timestamp: Date.now() - 300000, isRare: true },
    { id: 'tx-2', itemType: 'fragment', itemName: '冰霜碎片×10', price: 950, buyerName: '自然之子', sellerName: '冰霜贤者', timestamp: Date.now() - 600000, isRare: false },
    { id: 'tx-3', itemType: 'recipe', itemName: '元素融合·影', price: 680, buyerName: '元素学徒', sellerName: '星辰法师', timestamp: Date.now() - 900000, isRare: false },
    { id: 'tx-4', itemType: 'creature', itemName: '变异霜狼', price: 3100, buyerName: '烈焰行者', sellerName: '冰霜贤者', timestamp: Date.now() - 1200000, isRare: true },
  ];
}

const initialState: GameState = {
  player: {
    id: 'player-1',
    name: '大法师·元素之主',
    avatar: '🧙',
    level: 15,
    gold: 5280,
    fragments: { fire: 120, frost: 85, nature: 95, shadow: 110 },
    essence: { fire: 200, frost: 150, nature: 180, shadow: 160 },
    totalCombatPower: 3250,
    arenaRating: 1580,
    arenaWins: 42,
    arenaLosses: 18,
  },
  zones: {
    fire: createZone('fire'),
    frost: createZone('frost'),
    nature: createZone('nature'),
    shadow: createZone('shadow'),
  },
  creatures: createMockCreatures(),
  recipes: RECIPE_DATABASE.map(r => ({ ...r })),
  market: createMockMarket(),
  transactions: createMockTransactions(),
  arena: {
    isOpen: true,
    currentMatch: null,
    isMatching: false,
    matchHistory: [],
  },
  guild: {
    id: 'guild-1',
    name: '元素议会',
    sanctuaryLevel: 3,
    members: MOCK_GUILD_MEMBERS,
    upgradeProgress: 65,
    upgradeRequirements: { fireFragments: 500, frostFragments: 500, natureFragments: 500, shadowFragments: 500, gold: 10000 },
    bonusResearchSpeed: 9,
    bonusCultivationRate: 6,
  },
  currentStorm: null,
  stormCooldown: 120,
  leaderboard: {
    towerLevel: [],
    creatureCollection: [],
    arenaWinRate: [],
  },
  announcements: [
    '⚔️ 元素竞技场本周末开放！准备好你的最强阵容！',
    '🏆 恭喜 烈焰行者 在竞技场取得10连胜！',
    '💎 变异霜狼 以3100金币成交！',
  ],
  notifications: [],
};

interface GameActions {
  addNotification: (type: GameNotification['type'], title: string, message: string) => void;
  dismissNotification: (id: string) => void;
  startResearch: (elementType: ElementType, task: Omit<ResearchTask, 'investedFragments' | 'investedEssence' | 'timeRemaining'>, fragmentInput: number, essenceInput: number) => void;
  completeResearch: (elementType: ElementType) => void;
  startCultivation: (elementType: ElementType, task: CultivationTask) => void;
  completeCultivation: (elementType: ElementType) => void;
  harvestEnergy: (elementType: ElementType, mode: 'absorb' | 'hunt') => void;
  accelerateWithEnergy: (elementType: ElementType, type: 'research' | 'cultivation') => void;
  setTemperature: (elementType: ElementType, value: number) => void;
  setHumidity: (elementType: ElementType, value: number) => void;
  setMagicConcentration: (elementType: ElementType, value: number) => void;
  buyFromMarket: (listingId: string) => void;
  listItemOnMarket: (listing: MarketListing) => void;
  startArenaMatch: () => void;
  executeArenaRound: () => void;
  endArenaMatch: () => void;
  contributeToGuild: (type: 'fragments' | 'gold', element: ElementType, amount: number) => void;
  triggerStorm: () => void;
  tick: () => void;
  generateLeaderboard: () => void;
}

export const useGameStore = create<GameState & { actions: GameActions }>()(
  persist(
    (set, get) => ({
      ...initialState,

      actions: {
        addNotification: (type, title, message) => {
          set(state => {
            const notif: GameNotification = {
              id: `notif-${Date.now()}-${Math.random().toString(36).slice(2)}`,
              type, title, message,
              timestamp: Date.now(),
            };
            return { notifications: [notif, ...state.notifications].slice(0, 8) };
          });
        },

        dismissNotification: (id) => {
          set(state => ({
            notifications: state.notifications.filter(n => n.id !== id),
          }));
        },

        startResearch: (elementType, task, fragmentInput, essenceInput) => {
          set(state => {
            if (state.player.fragments[elementType] < fragmentInput || state.player.essence[elementType] < essenceInput) {
              get().actions.addNotification('failure', '资源不足', '没有足够的元素碎片或魔力精华');
              return state;
            }

            const zone = { ...state.zones[elementType] };
            const table = { ...zone.researchTable };
            const guildBonus = state.guild?.sanctuaryLevel ?? 0;
            const successRate = calcResearchSuccessRate(table.level, fragmentInput, task.requiredFragments, essenceInput, task.requiredEssence, guildBonus);

            table.isResearching = true;
            table.currentResearch = {
              ...task,
              investedFragments: fragmentInput,
              investedEssence: essenceInput,
              timeRemaining: task.totalTime,
            };
            table.successRate = successRate;
            table.progress = 0;
            zone.researchTable = table;

            const fragments = { ...state.player.fragments };
            const essence = { ...state.player.essence };
            fragments[elementType] -= fragmentInput;
            essence[elementType] -= essenceInput;

            get().actions.addNotification('info', '研究开始', `${task.name} 正在进行中，成功率 ${successRate.toFixed(1)}%`);

            return {
              zones: { ...state.zones, [elementType]: zone },
              player: { ...state.player, fragments, essence },
            };
          });
        },

        completeResearch: (elementType) => {
          set(state => {
            const zone = { ...state.zones[elementType] };
            const table = { ...zone.researchTable };
            const task = table.currentResearch;
            if (!task) return state;

            const success = Math.random() * 100 < table.successRate;

            if (success) {
              const recipes = state.recipes.map(r =>
                r.id === task.rewardRecipeId ? { ...r, isUnlocked: true } : r
              );
              const recipeName = recipes.find(r => r.id === task.rewardRecipeId)?.name ?? '未知配方';

              table.currentResearch = null;
              table.isResearching = false;
              table.progress = 0;
              zone.researchTable = table;

              get().actions.addNotification('success', '研究成功', `解锁了新配方：${recipeName}`);

              return {
                zones: { ...state.zones, [elementType]: zone },
                recipes,
                announcements: [`🎉 研究成功！解锁了新配方：${recipeName}`, ...state.announcements.slice(0, 9)],
              };
            } else {
              table.currentResearch = null;
              table.isResearching = false;
              table.progress = 0;
              zone.researchTable = table;

              get().actions.addNotification('failure', '研究失败', '获得了少量经验，下次会更好的');

              return {
                zones: { ...state.zones, [elementType]: zone },
                announcements: ['💨 研究失败…获得了少量经验', ...state.announcements.slice(0, 9)],
              };
            }
          });
        },

        startCultivation: (elementType, task) => {
          set(state => {
            const recipe = state.recipes.find(r => r.id === task.recipeId);
            if (!recipe || state.player.essence[elementType] < recipe.requiredEssence) {
              get().actions.addNotification('failure', '资源不足', '没有足够的元素精华');
              return state;
            }

            const zone = { ...state.zones[elementType] };
            const room = { ...zone.cultivationRoom };
            room.isCultivating = true;
            room.currentCultivation = { ...task, timeRemaining: task.totalTime };
            zone.cultivationRoom = room;

            const essence = { ...state.player.essence };
            essence[elementType] = Math.max(0, essence[elementType] - recipe.requiredEssence);

            get().actions.addNotification('info', '培育开始', `${task.recipeName} 正在培育中...`);

            return {
              zones: { ...state.zones, [elementType]: zone },
              player: { ...state.player, essence },
            };
          });
        },

        completeCultivation: (elementType) => {
          set(state => {
            const zone = { ...state.zones[elementType] };
            const room = { ...zone.cultivationRoom };
            const task = room.currentCultivation;
            if (!task) return state;

            const guildLevel = state.guild?.sanctuaryLevel ?? 0;
            const quality = calcCultivationQuality(task.baseQuality, room.temperature, task.optimalTemp, room.humidity, task.optimalHumidity, room.magicConcentration);
            const mutationProb = calcMutationProbability(quality, guildLevel);
            const isMutated = Math.random() * 100 < mutationProb;

            const names = CREATURE_NAMES[elementType];
            const name = isMutated ? `变异${names[randomInt(0, names.length - 1)]}` : names[randomInt(0, names.length - 1)];
            const skills = isMutated
              ? [{ name: MUTATED_SKILL_NAMES[elementType][randomInt(0, 3)], damage: randomInt(100, 300), cooldown: randomInt(3, 6), element: elementType, isMutated: true }]
              : [{ name: `${elementType}攻击`, damage: randomInt(50, 150), cooldown: randomInt(2, 4), element: elementType, isMutated: false }];

            const newCreature: Creature = {
              id: `c-${Date.now()}`,
              name,
              elementType,
              quality,
              isMutated,
              skills,
              combatPower: Math.floor(quality * 100 * (isMutated ? 1.5 : 1) * randomFloat(0.8, 1.2)),
              level: 1,
              avatar: elementType === 'fire' ? '🔥' : elementType === 'frost' ? '❄️' : elementType === 'nature' ? '🌿' : '🌑',
            };

            room.currentCultivation = null;
            room.isCultivating = false;
            zone.cultivationRoom = room;

            const newCreatures = [...state.creatures, newCreature];
            const totalCP = calcCombatPower(newCreatures);

            if (isMutated) {
              get().actions.addNotification('mutation', '变异成功', `获得了独特生物：${name}！`);
            } else {
              get().actions.addNotification('success', '培育成功', `获得了：${name}`);
            }

            return {
              zones: { ...state.zones, [elementType]: zone },
              creatures: newCreatures,
              player: { ...state.player, totalCombatPower: totalCP },
              announcements: [
                isMutated ? `⚡ 变异成功！${state.player.name} 获得了独特生物：${name}！` : `✨ ${state.player.name} 培育成功！获得了：${name}`,
                ...state.announcements.slice(0, 9),
              ],
            };
          });
        },

        harvestEnergy: (elementType, mode) => {
          set(state => {
            const zone = { ...state.zones[elementType] };
            const core = { ...zone.energyCore };
            let gain: number;
            let message: string;

            if (mode === 'absorb') {
              gain = randomInt(15, 40) + core.level * 5;
              message = `吸收大地元素获得 ${gain} 能量`;
            } else {
              gain = randomInt(30, 80) + core.level * 8;
              if (Math.random() < 0.3) {
                gain = Math.floor(gain * 0.5);
                message = `猎杀遭遇抵抗，仅获得 ${gain} 能量`;
              } else {
                message = `成功猎杀野生生物，获得 ${gain} 能量`;
              }
            }

            if (state.currentStorm?.type === elementType) {
              gain = Math.floor(gain * state.currentStorm.productionBoost);
              message += `（风暴加成 ×${state.currentStorm.productionBoost}）`;
            }

            core.currentEnergy = Math.min(core.maxEnergy, core.currentEnergy + gain);
            zone.energyCore = core;

            get().actions.addNotification('info', '能量获取', message);

            return { zones: { ...state.zones, [elementType]: zone } };
          });
        },

        accelerateWithEnergy: (elementType, type) => {
          set(state => {
            const zone = { ...state.zones[elementType] };
            const core = { ...zone.energyCore };
            const cost = 50;
            if (core.currentEnergy < cost) {
              get().actions.addNotification('failure', '能量不足', '需要50能量来加速');
              return state;
            }
            core.currentEnergy -= cost;

            if (type === 'research') {
              const table = { ...zone.researchTable };
              if (table.currentResearch) {
                table.currentResearch = { ...table.currentResearch, timeRemaining: Math.max(0, table.currentResearch.timeRemaining - 30) };
                table.progress = Math.min(100, table.progress + 15);
              }
              zone.researchTable = table;
              get().actions.addNotification('info', '加速成功', '研究时间 -30秒');
            } else {
              const room = { ...zone.cultivationRoom };
              if (room.currentCultivation) {
                room.currentCultivation = { ...room.currentCultivation, timeRemaining: Math.max(0, room.currentCultivation.timeRemaining - 60) };
              }
              zone.cultivationRoom = room;
              get().actions.addNotification('info', '加速成功', '培育时间 -60秒');
            }

            zone.energyCore = core;
            return { zones: { ...state.zones, [elementType]: zone } };
          });
        },

        setTemperature: (elementType, value) => {
          set(state => {
            const zone = { ...state.zones[elementType] };
            zone.cultivationRoom = { ...zone.cultivationRoom, temperature: value };
            return { zones: { ...state.zones, [elementType]: zone } };
          });
        },

        setHumidity: (elementType, value) => {
          set(state => {
            const zone = { ...state.zones[elementType] };
            zone.cultivationRoom = { ...zone.cultivationRoom, humidity: value };
            return { zones: { ...state.zones, [elementType]: zone } };
          });
        },

        setMagicConcentration: (elementType, value) => {
          set(state => {
            const zone = { ...state.zones[elementType] };
            zone.cultivationRoom = { ...zone.cultivationRoom, magicConcentration: value };
            return { zones: { ...state.zones, [elementType]: zone } };
          });
        },

        buyFromMarket: (listingId) => {
          set(state => {
            const listing = state.market.find(l => l.id === listingId);
            if (!listing) return state;
            if (state.player.gold < listing.price) {
              get().actions.addNotification('failure', '金币不足', '没有足够的金币');
              return state;
            }

            const player = { ...state.player, gold: state.player.gold - listing.price };
            const fragments = { ...player.fragments };
            const creatures = [...state.creatures];
            const recipes = [...state.recipes];

            if (listing.itemType === 'fragment') {
              fragments[listing.element] += listing.quantity;
            } else if (listing.itemType === 'creature') {
              const newCreature: Creature = {
                id: `c-${Date.now()}-market`,
                name: listing.itemName,
                elementType: listing.element,
                quality: listing.quality ?? 3,
                isMutated: listing.isMutated ?? false,
                skills: [{ name: `${listing.element}攻击`, damage: 100, cooldown: 3, element: listing.element, isMutated: false }],
                combatPower: Math.floor((listing.quality ?? 3) * 150),
                level: 1,
                avatar: listing.element === 'fire' ? '🔥' : listing.element === 'frost' ? '❄️' : listing.element === 'nature' ? '🌿' : '🌑',
              };
              creatures.push(newCreature);
            } else if (listing.itemType === 'recipe') {
              const idx = recipes.findIndex(r => r.name === listing.itemName || r.elementType === listing.element);
              if (idx >= 0 && !recipes[idx].isUnlocked) {
                recipes[idx] = { ...recipes[idx], isUnlocked: true };
              }
            }

            player.fragments = fragments;
            player.totalCombatPower = calcCombatPower(creatures);

            const newTransaction: Transaction = {
              id: `tx-${Date.now()}`,
              itemType: listing.itemType,
              itemName: listing.itemName,
              price: listing.price,
              buyerName: player.name,
              sellerName: listing.sellerName,
              timestamp: Date.now(),
              isRare: listing.quality !== undefined && listing.quality >= 4,
            };

            get().actions.addNotification('trade', '交易成功', `以 ${listing.price} 金币购买了 ${listing.itemName}`);

            return {
              player,
              creatures,
              recipes,
              market: state.market.filter(l => l.id !== listingId),
              transactions: [newTransaction, ...state.transactions],
              announcements: [`💰 ${player.name} 以 ${listing.price} 金币购买了 ${listing.itemName}`, ...state.announcements.slice(0, 9)],
            };
          });
        },

        listItemOnMarket: (listing) => {
          set(state => ({
            market: [...state.market, listing],
          }));
          get().actions.addNotification('info', '物品已上架', '物品已发布到交易市场');
        },

        startArenaMatch: () => {
          set(state => {
            const opponent = OPPONENT_POOL[randomInt(0, OPPONENT_POOL.length - 1)];
            const targetCP = state.player.totalCombatPower;
            const scale = targetCP / opponent.combatPower;
            const oppCP = Math.floor(opponent.combatPower * scale * randomFloat(0.9, 1.1));

            const playerSkills: ArenaSkill[] = state.creatures.slice(0, 3).map((c, i) => ({
              name: c.skills[0]?.name || '元素攻击',
              damage: Math.floor(c.combatPower * 0.3),
              cooldown: c.skills[0]?.cooldown || 2,
              currentCooldown: 0,
              element: c.elementType,
            }));

            const p1: ArenaPlayer = {
              id: state.player.id,
              name: state.player.name,
              combatPower: state.player.totalCombatPower,
              element: 'fire',
              health: 1000,
              maxHealth: 1000,
              resistances: { fire: 30, frost: 15, nature: 20, shadow: 10 },
              skills: playerSkills.length > 0 ? playerSkills : [
                { name: '元素冲击', damage: 120, cooldown: 2, currentCooldown: 0, element: 'fire' },
              ],
              avatar: state.player.avatar,
            };

            const p2: ArenaPlayer = {
              id: opponent.id,
              name: opponent.name,
              combatPower: oppCP,
              element: opponent.element,
              health: 1000,
              maxHealth: 1000,
              resistances: { fire: randomInt(10, 30), frost: randomInt(10, 30), nature: randomInt(10, 30), shadow: randomInt(10, 30) },
              skills: opponent.skills.map(s => ({ ...s, currentCooldown: 0 })),
              avatar: opponent.avatar,
            };

            const match: ArenaMatch = {
              id: `match-${Date.now()}`,
              player1: p1,
              player2: p2,
              round: 0,
              isFinished: false,
              rewards: { points: 25, materials: [`${opponent.element === 'fire' ? '火焰' : opponent.element === 'frost' ? '冰霜' : opponent.element === 'nature' ? '自然' : '暗影'}碎片×5`] },
              battleLog: [],
            };

            get().actions.addNotification('arena', '匹配成功', `对手：${opponent.name}，战力 ${oppCP}`);

            return { arena: { ...state.arena, currentMatch: match, isMatching: false } };
          });
        },

        executeArenaRound: () => {
          set(state => {
            const match = state.arena.currentMatch;
            if (!match || match.isFinished) return state;

            const p1 = { ...match.player1, skills: match.player1.skills.map(s => ({ ...s })) };
            const p2 = { ...match.player2, skills: match.player2.skills.map(s => ({ ...s })) };

            const availableP1 = p1.skills.filter(s => s.currentCooldown <= 0);
            const availableP2 = p2.skills.filter(s => s.currentCooldown <= 0);
            const p1Skill = availableP1[randomInt(0, Math.max(0, availableP1.length - 1))] || p1.skills[0];
            const p2Skill = availableP2[randomInt(0, Math.max(0, availableP2.length - 1))] || p2.skills[0];

            const p1Dmg = Math.floor(p1Skill.damage * (1 - (p2.resistances[p1Skill.element] ?? 0) / 100));
            const p2Dmg = Math.floor(p2Skill.damage * (1 - (p1.resistances[p2Skill.element] ?? 0) / 100));

            p1.skills.forEach(s => { s.currentCooldown = Math.max(0, s.currentCooldown - 1); });
            p2.skills.forEach(s => { s.currentCooldown = Math.max(0, s.currentCooldown - 1); });
            p1Skill.currentCooldown = p1Skill.cooldown;
            p2Skill.currentCooldown = p2Skill.cooldown;

            p2.health = Math.max(0, p2.health - p1Dmg);
            p1.health = Math.max(0, p1.health - p2Dmg);

            const logEntry: BattleLogEntry = {
              round: match.round + 1,
              p1Skill: p1Skill.name,
              p1Damage: p1Dmg,
              p2Skill: p2Skill.name,
              p2Damage: p2Dmg,
            };

            const isFinished = p1.health <= 0 || p2.health <= 0;
            const winner = p1.health <= 0 ? p2.id : p2.health <= 0 ? p1.id : undefined;

            const updatedMatch: ArenaMatch = {
              ...match,
              player1: p1,
              player2: p2,
              round: match.round + 1,
              isFinished,
              winner,
              battleLog: [...match.battleLog, logEntry],
            };

            if (isFinished) {
              const won = winner === state.player.id;
              const newRating = state.player.arenaRating + (won ? 25 : -15);
              get().actions.addNotification(
                won ? 'success' : 'failure',
                won ? '战斗胜利！' : '战斗败北',
                won ? `击败了 ${p2.name}，获得25积分` : `被 ${p2.name} 击败，失去15积分`
              );

              return {
                arena: { ...state.arena, currentMatch: updatedMatch, matchHistory: [...state.arena.matchHistory, updatedMatch] },
                player: {
                  ...state.player,
                  arenaRating: newRating,
                  arenaWins: state.player.arenaWins + (won ? 1 : 0),
                  arenaLosses: state.player.arenaLosses + (won ? 0 : 1),
                  gold: state.player.gold + (won ? 100 : 20),
                },
                announcements: [
                  won ? `🏆 竞技场胜利！${state.player.name} 击败了 ${p2.name}` : `💀 ${state.player.name} 在竞技场被 ${p2.name} 击败`,
                  ...state.announcements.slice(0, 9),
                ],
              };
            }

            return { arena: { ...state.arena, currentMatch: updatedMatch } };
          });
        },

        endArenaMatch: () => {
          set(state => ({ arena: { ...state.arena, currentMatch: null } }));
        },

        contributeToGuild: (type, element, amount) => {
          set(state => {
            if (!state.guild) return state;
            const guild = { ...state.guild };

            if (type === 'fragments') {
              const fragments = { ...state.player.fragments };
              if (fragments[element] < amount) {
                get().actions.addNotification('failure', '碎片不足', '没有足够的元素碎片');
                return state;
              }
              fragments[element] -= amount;
              guild.upgradeProgress = Math.min(100, guild.upgradeProgress + amount / 50);

              if (guild.upgradeProgress >= 100) {
                guild.sanctuaryLevel += 1;
                guild.bonusResearchSpeed += 3;
                guild.bonusCultivationRate += 2;
                guild.upgradeProgress = 0;
                guild.upgradeRequirements = {
                  fireFragments: guild.upgradeRequirements.fireFragments * 2,
                  frostFragments: guild.upgradeRequirements.frostFragments * 2,
                  natureFragments: guild.upgradeRequirements.natureFragments * 2,
                  shadowFragments: guild.upgradeRequirements.shadowFragments * 2,
                  gold: guild.upgradeRequirements.gold * 2,
                };
                get().actions.addNotification('success', '圣殿升级！', `公会圣殿升至 Lv.${guild.sanctuaryLevel}`);
              } else {
                get().actions.addNotification('info', '贡献成功', `贡献了 ${amount} 元素碎片`);
              }

              return {
                player: { ...state.player, fragments },
                guild,
                announcements: [`🏛️ ${state.player.name} 向公会圣殿贡献了 ${amount} 碎片`, ...state.announcements.slice(0, 9)],
              };
            } else {
              if (state.player.gold < amount) {
                get().actions.addNotification('failure', '金币不足', '没有足够的金币');
                return state;
              }
              guild.upgradeProgress = Math.min(100, guild.upgradeProgress + amount / 200);

              if (guild.upgradeProgress >= 100) {
                guild.sanctuaryLevel += 1;
                guild.bonusResearchSpeed += 3;
                guild.bonusCultivationRate += 2;
                guild.upgradeProgress = 0;
                guild.upgradeRequirements = {
                  fireFragments: guild.upgradeRequirements.fireFragments * 2,
                  frostFragments: guild.upgradeRequirements.frostFragments * 2,
                  natureFragments: guild.upgradeRequirements.natureFragments * 2,
                  shadowFragments: guild.upgradeRequirements.shadowFragments * 2,
                  gold: guild.upgradeRequirements.gold * 2,
                };
                get().actions.addNotification('success', '圣殿升级！', `公会圣殿升至 Lv.${guild.sanctuaryLevel}`);
              } else {
                get().actions.addNotification('info', '贡献成功', `贡献了 ${amount} 金币`);
              }

              return {
                player: { ...state.player, gold: state.player.gold - amount },
                guild,
                announcements: [`🏛️ ${state.player.name} 向公会圣殿贡献了 ${amount} 金币`, ...state.announcements.slice(0, 9)],
              };
            }
          });
        },

        triggerStorm: () => {
          set(state => {
            if (state.currentStorm) return state;
            const types: ElementType[] = ['fire', 'frost', 'nature', 'shadow'];
            const stormType = types[randomInt(0, 3)];
            const names: Record<ElementType, string> = { fire: '炎狱风暴', frost: '极寒冰暴', nature: '生命之潮', shadow: '虚空暗涌' };
            const descs: Record<ElementType, string> = {
              fire: '来自地底的炽热能量席卷大地，火焰元素区域产出翻倍，火焰生物攻击力提升30%',
              frost: '来自北方的极寒风暴笼罩世界，冰霜元素区域产出翻倍，冰霜生物防御力提升30%',
              nature: '大地的生命之力觉醒，自然元素区域产出翻倍，自然生物恢复力提升30%',
              shadow: '虚空裂缝释放暗影能量，暗影元素区域产出翻倍，暗影生物暴击率提升30%',
            };
            const storm: ElementStorm = {
              id: `storm-${Date.now()}`,
              type: stormType,
              name: names[stormType],
              description: descs[stormType],
              affectedZones: [stormType],
              productionBoost: 2,
              creatureBonus: 30,
              startTime: Date.now(),
              endTime: Date.now() + 3 * 3600 * 1000,
            };

            get().actions.addNotification('info', '元素风暴来袭', `${names[stormType]} 席卷大陆，${ELEMENT_CONFIGS[stormType].name}区域产出翻倍！`);

            return {
              currentStorm: storm,
              stormCooldown: randomInt(180, 600),
              announcements: [`⚡ ${names[stormType]} 来袭！${ELEMENT_CONFIGS[stormType].name}区域产出翻倍！`, ...state.announcements.slice(0, 9)],
            };
          });
        },

        tick: () => {
          set(state => {
            const zones = { ...state.zones } as Record<ElementType, ElementZone>;
            const elements: ElementType[] = ['fire', 'frost', 'nature', 'shadow'];
            let notifications: GameNotification[] = state.notifications;

            elements.forEach(el => {
              const zone = { ...zones[el] };

              if (zone.researchTable.isResearching && zone.researchTable.currentResearch) {
                const table = { ...zone.researchTable };
                const task = { ...table.currentResearch };
                task.timeRemaining = Math.max(0, task.timeRemaining - 1);
                table.progress = Math.min(100, table.progress + (100 / task.totalTime));
                table.currentResearch = task;
                zone.researchTable = table;

                if (task.timeRemaining <= 0) {
                  setTimeout(() => get().actions.completeResearch(el), 0);
                }
              }

              if (zone.cultivationRoom.isCultivating && zone.cultivationRoom.currentCultivation) {
                const room = { ...zone.cultivationRoom };
                const task = { ...room.currentCultivation };
                task.timeRemaining = Math.max(0, task.timeRemaining - 1);
                room.currentCultivation = task;
                zone.cultivationRoom = room;

                if (task.timeRemaining <= 0) {
                  setTimeout(() => get().actions.completeCultivation(el), 0);
                }
              }

              const core = { ...zone.energyCore };
              core.currentEnergy = Math.min(core.maxEnergy, core.currentEnergy + core.passiveRate / 60);
              zone.energyCore = core;

              zones[el] = zone;
            });

            let stormCooldown = state.stormCooldown - 1;
            let currentStorm = state.currentStorm;

            if (currentStorm && Date.now() >= currentStorm.endTime) {
              currentStorm = null;
              notifications = [{
                id: `notif-storm-end-${Date.now()}`,
                type: 'info' as const,
                title: '风暴平息',
                message: '元素风暴已经平息，大地恢复了平静',
                timestamp: Date.now(),
              }, ...notifications].slice(0, 8);
            }

            if (!currentStorm && stormCooldown <= 0) {
              if (Math.random() < 0.5) {
                setTimeout(() => get().actions.triggerStorm(), 0);
                stormCooldown = randomInt(180, 600);
              } else {
                stormCooldown = 60;
              }
            }

            return { zones, stormCooldown, currentStorm, notifications };
          });
        },

        generateLeaderboard: () => {
          set(state => {
            const mockPlayers = [
              { id: 'ai-1', name: '星辰法师', avatar: '🧙', level: 42, element: 'shadow' as ElementType, creatures: 156, wins: 87, losses: 13 },
              { id: 'ai-2', name: '烈焰行者', avatar: '🔥', level: 38, element: 'fire' as ElementType, creatures: 115, wins: 74, losses: 26 },
              { id: 'ai-3', name: '冰霜贤者', avatar: '❄️', level: 35, element: 'frost' as ElementType, creatures: 128, wins: 82, losses: 18 },
              { id: 'ai-4', name: '暗夜猎手', avatar: '🌑', level: 33, element: 'shadow' as ElementType, creatures: 98, wins: 78, losses: 22 },
              { id: 'ai-5', name: '自然之子', avatar: '🌿', level: 30, element: 'nature' as ElementType, creatures: 142, wins: 68, losses: 32 },
              { id: 'ai-6', name: '元素学徒', avatar: '✨', level: 28, element: 'fire' as ElementType, creatures: 65, wins: 55, losses: 45 },
              { id: 'ai-7', name: '雷霆之怒', avatar: '⚡', level: 25, element: 'frost' as ElementType, creatures: 87, wins: 71, losses: 29 },
              { id: 'ai-8', name: '翡翠巫师', avatar: '💚', level: 22, element: 'nature' as ElementType, creatures: 72, wins: 48, losses: 52 },
            ];

            const playerEntry = {
              id: state.player.id,
              name: state.player.name,
              avatar: state.player.avatar,
              level: state.player.level,
              element: 'fire' as ElementType,
              creatures: state.creatures.length,
              wins: state.player.arenaWins,
              losses: state.player.arenaLosses,
            };

            const allPlayers = [...mockPlayers, playerEntry];

            const towerLevel = allPlayers
              .sort((a, b) => b.level - a.level)
              .map((p, i) => ({
                rank: i + 1, playerId: p.id, playerName: p.name, avatar: p.avatar, value: p.level, element: p.element,
              }));

            const creatureCollection = allPlayers
              .sort((a, b) => b.creatures - a.creatures)
              .map((p, i) => ({
                rank: i + 1, playerId: p.id, playerName: p.name, avatar: p.avatar, value: p.creatures, element: p.element,
              }));

            const arenaWinRate = allPlayers
              .sort((a, b) => (b.wins / (b.wins + b.losses)) - (a.wins / (a.wins + a.losses)))
              .map((p, i) => ({
                rank: i + 1, playerId: p.id, playerName: p.name, avatar: p.avatar, value: Math.round((p.wins / (p.wins + p.losses)) * 100), element: p.element,
              }));

            return { leaderboard: { towerLevel, creatureCollection, arenaWinRate } };
          });
        },
      },
    }),
    {
      name: 'element-mage-tower',
      partialize: (state) => ({
        player: state.player,
        zones: state.zones,
        creatures: state.creatures,
        recipes: state.recipes,
        guild: state.guild,
      }),
    }
  )
);

export const useGameActions = () => useGameStore((state) => state.actions);

const ELEMENT_CONFIGS = {
  fire: { name: '火焰' },
  frost: { name: '冰霜' },
  nature: { name: '自然' },
  shadow: { name: '暗影' },
};
