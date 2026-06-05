import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  ElementType, ElementZone, Creature, Recipe, MarketListing,
  Transaction, ArenaMatch, Guild, ElementStorm, GameState,
  ResearchTask, CultivationTask,
} from '@/types';
import { RECIPE_DATABASE, RESEARCH_TASKS, CREATURE_NAMES, MUTATED_SKILL_NAMES, MOCK_GUILD_MEMBERS, MOCK_LEADERBOARD } from '@/data/mockData';
import { calcResearchSuccessRate, calcCultivationQuality, calcMutationProbability, randomInt, randomFloat } from '@/engine/calculations';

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
      itemName: `${el === 'fire' ? '火焰' : el === 'frost' ? '冰霜' : el === 'nature' ? '自然' : '暗影'}碎片`,
      element: el,
      price: randomInt(80, 150),
      suggestedMin: 70,
      suggestedMax: 140,
      sellerId: 'other-player',
      sellerName: ['星辰法师', '烈焰行者', '冰霜贤者', '暗夜猎手'][randomInt(0, 3)],
      quantity: randomInt(5, 20),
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

function createMockStorm(): ElementStorm {
  const types: ElementType[] = ['fire', 'frost', 'nature', 'shadow'];
  const stormType = types[randomInt(0, 3)];
  const names: Record<ElementType, string> = { fire: '炎狱风暴', frost: '极寒冰暴', nature: '生命之潮', shadow: '虚空暗涌' };
  const descs: Record<ElementType, string> = {
    fire: '来自地底的炽热能量席卷大地，火焰元素区域产出翻倍，火焰生物攻击力提升30%',
    frost: '来自北方的极寒风暴笼罩世界，冰霜元素区域产出翻倍，冰霜生物防御力提升30%',
    nature: '大地的生命之力觉醒，自然元素区域产出翻倍，自然生物恢复力提升30%',
    shadow: '虚空裂缝释放暗影能量，暗影元素区域产出翻倍，暗影生物暴击率提升30%',
  };
  return {
    id: 'storm-1',
    type: stormType,
    name: names[stormType],
    description: descs[stormType],
    affectedZones: [stormType],
    productionBoost: 2,
    creatureBonus: 30,
    startTime: Date.now() - 3600000,
    endTime: Date.now() + 3600000 * 2,
  };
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
  currentStorm: createMockStorm(),
  leaderboard: MOCK_LEADERBOARD,
  announcements: [
    '🔥 炎狱风暴正在席卷火焰区域！产出翻倍中！',
    '⚔️ 元素竞技场本周末开放！准备好你的最强阵容！',
    '🏆 恭喜 烈焰行者 在竞技场取得10连胜！',
    '💎 变异霜狼 以3100金币成交！',
  ],
};

interface GameActions {
  startResearch: (elementType: ElementType, task: ResearchTask) => void;
  completeResearch: (elementType: ElementType) => void;
  startCultivation: (elementType: ElementType, task: CultivationTask) => void;
  completeCultivation: (elementType: ElementType) => void;
  harvestEnergy: (elementType: ElementType) => void;
  accelerateWithEnergy: (elementType: ElementType, type: 'research' | 'cultivation') => void;
  setTemperature: (elementType: ElementType, value: number) => void;
  setHumidity: (elementType: ElementType, value: number) => void;
  setMagicConcentration: (elementType: ElementType, value: number) => void;
  buyFromMarket: (listingId: string) => void;
  listItemOnMarket: (listing: MarketListing) => void;
  startArenaMatch: () => void;
  executeArenaRound: () => void;
  contributeToGuild: (type: 'fragments' | 'gold', element: ElementType, amount: number) => void;
  tick: () => void;
}

export const useGameStore = create<GameState & { actions: GameActions }>()(
  persist(
    (set, get) => ({
      ...initialState,

      actions: {
        startResearch: (elementType, task) => {
          set(state => {
            const zone = { ...state.zones[elementType] };
            const table = { ...zone.researchTable };
            table.isResearching = true;
            table.currentResearch = { ...task, timeRemaining: task.totalTime };
            table.progress = 0;
            zone.researchTable = table;
            return { zones: { ...state.zones, [elementType]: zone } };
          });
        },

        completeResearch: (elementType) => {
          set(state => {
            const zone = { ...state.zones[elementType] };
            const table = { ...zone.researchTable };
            const task = table.currentResearch;
            if (!task) return state;

            const guildBonus = state.guild?.sanctuaryLevel ?? 0;
            const successRate = calcResearchSuccessRate(table.level, task.requiredFragments, task.requiredFragments, task.requiredEssence, task.requiredEssence, guildBonus);
            const success = Math.random() * 100 < successRate;

            if (success) {
              const recipes = state.recipes.map(r =>
                r.id === task.rewardRecipeId ? { ...r, isUnlocked: true } : r
              );
              table.currentResearch = null;
              table.isResearching = false;
              table.progress = 0;
              zone.researchTable = table;
              return {
                zones: { ...state.zones, [elementType]: zone },
                recipes,
                announcements: [`🎉 研究成功！解锁了新配方：${recipes.find(r => r.id === task.rewardRecipeId)?.name}`, ...state.announcements.slice(0, 9)],
              };
            } else {
              table.currentResearch = null;
              table.isResearching = false;
              table.progress = 0;
              zone.researchTable = table;
              return {
                zones: { ...state.zones, [elementType]: zone },
                announcements: ['💨 研究失败…获得了少量经验，下次会更好的！', ...state.announcements.slice(0, 9)],
              };
            }
          });
        },

        startCultivation: (elementType, task) => {
          set(state => {
            const zone = { ...state.zones[elementType] };
            const room = { ...zone.cultivationRoom };
            room.isCultivating = true;
            room.currentCultivation = { ...task, timeRemaining: task.totalTime };
            zone.cultivationRoom = room;

            const recipe = state.recipes.find(r => r.id === task.recipeId);
            const essence = { ...state.player.essence };
            if (recipe) {
              essence[elementType] = Math.max(0, essence[elementType] - recipe.requiredEssence);
            }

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
            const isMutated = Math.random() * 100 < calcMutationProbability(quality, guildLevel);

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

            return {
              zones: { ...state.zones, [elementType]: zone },
              creatures: [...state.creatures, newCreature],
              announcements: [
                isMutated ? `⚡ 变异成功！获得了独特生物：${name}！` : `✨ 培育成功！获得了：${name}`,
                ...state.announcements.slice(0, 9),
              ],
            };
          });
        },

        harvestEnergy: (elementType) => {
          set(state => {
            const zone = { ...state.zones[elementType] };
            const core = { ...zone.energyCore };
            const gain = randomInt(20, 60) + core.level * 10;
            core.currentEnergy = Math.min(core.maxEnergy, core.currentEnergy + gain);
            zone.energyCore = core;
            return { zones: { ...state.zones, [elementType]: zone } };
          });
        },

        accelerateWithEnergy: (elementType, type) => {
          set(state => {
            const zone = { ...state.zones[elementType] };
            const core = { ...zone.energyCore };
            const cost = 50;
            if (core.currentEnergy < cost) return state;
            core.currentEnergy -= cost;

            if (type === 'research') {
              const table = { ...zone.researchTable };
              if (table.currentResearch) {
                table.currentResearch = { ...table.currentResearch, timeRemaining: Math.max(0, table.currentResearch.timeRemaining - 30) };
                table.progress = Math.min(100, table.progress + 20);
              }
              zone.researchTable = table;
            } else {
              const room = { ...zone.cultivationRoom };
              if (room.currentCultivation) {
                room.currentCultivation = { ...room.currentCultivation, timeRemaining: Math.max(0, room.currentCultivation.timeRemaining - 30) };
              }
              zone.cultivationRoom = room;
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
            if (state.player.gold < listing.price) return state;

            const newTransactions: Transaction = {
              id: `tx-${Date.now()}`,
              itemType: listing.itemType,
              itemName: listing.itemName,
              price: listing.price,
              buyerName: state.player.name,
              sellerName: listing.sellerName,
              timestamp: Date.now(),
              isRare: listing.quality !== undefined && listing.quality >= 4,
            };

            return {
              player: { ...state.player, gold: state.player.gold - listing.price },
              market: state.market.filter(l => l.id !== listingId),
              transactions: [newTransactions, ...state.transactions],
              announcements: [`💰 ${state.player.name} 以 ${listing.price} 金币购买了 ${listing.itemName}`, ...state.announcements.slice(0, 9)],
            };
          });
        },

        listItemOnMarket: (listing) => {
          set(state => ({
            market: [...state.market, listing],
          }));
        },

        startArenaMatch: () => {
          set(state => {
            const opponentNames = ['暗影猎手·灭', '冰霜女王·凛', '烈焰战神·炎', '自然守护·森'];
            const elements: ElementType[] = ['fire', 'frost', 'nature', 'shadow'];
            const oppElement = elements[randomInt(0, 3)];
            const oppName = opponentNames[randomInt(0, 3)];

            const player: GameState['arena']['currentMatch'] extends null ? never : NonNullable<GameState['arena']['currentMatch']>['player1'] = {
              id: state.player.id,
              name: state.player.name,
              combatPower: state.player.totalCombatPower,
              element: 'fire' as ElementType,
              health: 1000,
              maxHealth: 1000,
              resistances: { fire: 30, frost: 10, nature: 15, shadow: 20 },
              skills: [
                { name: '烈焰冲击', damage: 120, cooldown: 0, currentCooldown: 0, element: 'fire' },
                { name: '火焰风暴', damage: 200, cooldown: 3, currentCooldown: 0, element: 'fire' },
                { name: '灼烧', damage: 80, cooldown: 2, currentCooldown: 0, element: 'fire' },
              ],
              avatar: state.player.avatar,
            };

            const opponent = {
              id: 'opp-1',
              name: oppName,
              combatPower: randomInt(state.player.totalCombatPower - 300, state.player.totalCombatPower + 300),
              element: oppElement,
              health: 1000,
              maxHealth: 1000,
              resistances: { fire: randomInt(10, 30), frost: randomInt(10, 30), nature: randomInt(10, 30), shadow: randomInt(10, 30) },
              skills: [
                { name: `${oppElement}攻击`, damage: randomInt(80, 150), cooldown: 0, currentCooldown: 0, element: oppElement },
                { name: `${oppElement}技能`, damage: randomInt(150, 250), cooldown: 3, currentCooldown: 0, element: oppElement },
              ],
              avatar: oppElement === 'fire' ? '🔥' : oppElement === 'frost' ? '❄️' : oppElement === 'nature' ? '🌿' : '🌑',
            };

            const match: ArenaMatch = {
              id: `match-${Date.now()}`,
              player1: player,
              player2: opponent,
              round: 0,
              isFinished: false,
              rewards: { points: 25, materials: ['火焰碎片×5'] },
            };

            return { arena: { ...state.arena, currentMatch: match, isMatching: false } };
          });
        },

        executeArenaRound: () => {
          set(state => {
            const match = state.arena.currentMatch;
            if (!match || match.isFinished) return state;

            const p1 = { ...match.player1 };
            const p2 = { ...match.player2 };

            const p1Skill = p1.skills[randomInt(0, p1.skills.length - 1)];
            const p2Skill = p2.skills[randomInt(0, p2.skills.length - 1)];

            const p1Dmg = Math.floor(p1Skill.damage * (1 - (p2.resistances[p1Skill.element] ?? 0) / 100));
            const p2Dmg = Math.floor(p2Skill.damage * (1 - (p1.resistances[p2Skill.element] ?? 0) / 100));

            p2.health = Math.max(0, p2.health - p1Dmg);
            p1.health = Math.max(0, p1.health - p2Dmg);

            const isFinished = p1.health <= 0 || p2.health <= 0;
            const winner = p1.health <= 0 ? p2.id : p2.health <= 0 ? p1.id : undefined;

            const updatedMatch: ArenaMatch = {
              ...match,
              player1: p1,
              player2: p2,
              round: match.round + 1,
              isFinished,
              winner,
            };

            if (isFinished) {
              const won = winner === state.player.id;
              return {
                arena: {
                  ...state.arena,
                  currentMatch: updatedMatch,
                  matchHistory: [...state.arena.matchHistory, updatedMatch],
                },
                player: {
                  ...state.player,
                  arenaRating: state.player.arenaRating + (won ? 25 : -15),
                  arenaWins: state.player.arenaWins + (won ? 1 : 0),
                  arenaLosses: state.player.arenaLosses + (won ? 0 : 1),
                  gold: state.player.gold + (won ? 100 : 20),
                },
                announcements: [
                  won ? `🏆 竞技场胜利！击败了 ${p2.name}，获得100金币和25积分！` : `💀 竞技场败北…被 ${p2.name} 击败`,
                  ...state.announcements.slice(0, 9),
                ],
              };
            }

            return { arena: { ...state.arena, currentMatch: updatedMatch } };
          });
        },

        contributeToGuild: (type, element, amount) => {
          set(state => {
            if (!state.guild) return state;
            const guild = { ...state.guild };

            if (type === 'fragments') {
              const fragments = { ...state.player.fragments };
              if (fragments[element] < amount) return state;
              fragments[element] -= amount;
              guild.upgradeProgress = Math.min(100, guild.upgradeProgress + amount / 50);
              return {
                player: { ...state.player, fragments },
                guild,
                announcements: [`🏛️ ${state.player.name} 向公会圣殿贡献了 ${amount} ${element === 'fire' ? '火焰' : element === 'frost' ? '冰霜' : element === 'nature' ? '自然' : '暗影'}碎片`, ...state.announcements.slice(0, 9)],
              };
            } else {
              if (state.player.gold < amount) return state;
              guild.upgradeProgress = Math.min(100, guild.upgradeProgress + amount / 200);
              return {
                player: { ...state.player, gold: state.player.gold - amount },
                guild,
                announcements: [`🏛️ ${state.player.name} 向公会圣殿贡献了 ${amount} 金币`, ...state.announcements.slice(0, 9)],
              };
            }
          });
        },

        tick: () => {
          set(state => {
            const zones = { ...state.zones } as Record<ElementType, ElementZone>;
            const elements: ElementType[] = ['fire', 'frost', 'nature', 'shadow'];
            let changed = false;

            elements.forEach(el => {
              const zone = { ...zones[el] };

              if (zone.researchTable.isResearching && zone.researchTable.currentResearch) {
                const table = { ...zone.researchTable };
                const task = { ...table.currentResearch };
                task.timeRemaining = Math.max(0, task.timeRemaining - 1);
                table.progress = Math.min(100, table.progress + (100 / task.totalTime));
                table.currentResearch = task;
                zone.researchTable = table;
                changed = true;
              }

              if (zone.cultivationRoom.isCultivating && zone.cultivationRoom.currentCultivation) {
                const room = { ...zone.cultivationRoom };
                const task = { ...room.currentCultivation };
                task.timeRemaining = Math.max(0, task.timeRemaining - 1);
                room.currentCultivation = task;
                zone.cultivationRoom = room;
                changed = true;
              }

              const core = { ...zone.energyCore };
              core.currentEnergy = Math.min(core.maxEnergy, core.currentEnergy + core.passiveRate / 60);
              zone.energyCore = core;

              zones[el] = zone;
            });

            return { zones };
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
      }),
    }
  )
);

export const useGameActions = () => useGameStore((state) => state.actions);
