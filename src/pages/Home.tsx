import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Flame, Snowflake, Leaf, Moon, Zap, BookOpen, Swords, AlertTriangle, Bell } from 'lucide-react';
import { useGameStore } from '@/store/gameStore';
import { ELEMENT_CONFIGS } from '@/data/mockData';
import type { ElementType } from '@/types';

const ELEMENT_ICONS: Record<ElementType, React.ReactNode> = {
  fire: <Flame className="w-8 h-8" />,
  frost: <Snowflake className="w-8 h-8" />,
  nature: <Leaf className="w-8 h-8" />,
  shadow: <Moon className="w-8 h-8" />,
};

const ELEMENT_GRADIENTS: Record<ElementType, string> = {
  fire: 'from-fire-dark/30 to-red-950/50',
  frost: 'from-frost-dark/30 to-blue-950/50',
  nature: 'from-nature-dark/30 to-green-950/50',
  shadow: 'from-shadow-dark/30 to-purple-950/50',
};

const ELEMENT_TEXT: Record<ElementType, string> = {
  fire: 'text-fire',
  frost: 'text-frost',
  nature: 'text-nature',
  shadow: 'text-shadow',
};

const ELEMENTS: ElementType[] = ['fire', 'frost', 'nature', 'shadow'];

export default function Home() {
  const player = useGameStore((s) => s.player);
  const zones = useGameStore((s) => s.zones);
  const creatures = useGameStore((s) => s.creatures);
  const recipes = useGameStore((s) => s.recipes);
  const currentStorm = useGameStore((s) => s.currentStorm);
  const announcements = useGameStore((s) => s.announcements);
  const unlockedRecipes = recipes.filter((r) => r.isUnlocked).length;

  return (
    <div className="min-h-screen bg-bg-primary font-body text-gray-200">
      <div className="relative overflow-hidden py-12 px-4 text-center">
        <div className="absolute inset-0 bg-gradient-to-b from-fire/5 via-transparent to-transparent" />
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-cinzel text-5xl font-bold text-white tracking-wider relative"
        >
          元素法师塔
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mt-3 text-gray-400 text-lg relative"
        >
          掌控四元素，铸造最强法师塔
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8 flex justify-center gap-8"
        >
          <div className="bg-bg-card rounded-lg px-6 py-3 border border-white/5">
            <span className="text-gray-400 text-sm">等级</span>
            <p className="text-2xl font-bold text-white">{player.level}</p>
          </div>
          <div className="bg-bg-card rounded-lg px-6 py-3 border border-white/5">
            <span className="text-gray-400 text-sm">金币</span>
            <p className="text-2xl font-bold text-gold">{player.gold.toLocaleString()}</p>
          </div>
          <div className="bg-bg-card rounded-lg px-6 py-3 border border-white/5">
            <span className="text-gray-400 text-sm">总战力</span>
            <p className="text-2xl font-bold text-white">{player.totalCombatPower.toLocaleString()}</p>
          </div>
        </motion.div>
      </div>

      <div className="container mx-auto px-4 pb-8">
        <div className="grid grid-cols-2 gap-4">
          {ELEMENTS.map((element, index) => {
            const config = ELEMENT_CONFIGS[element];
            const zone = zones[element];
            const researchProgress = zone.researchTable.isResearching
              ? Math.round(zone.researchTable.progress)
              : 0;
            return (
              <motion.div
                key={element}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link to={`/tower/${element}`}>
                  <div
                    className={`bg-bg-card bg-gradient-to-br ${ELEMENT_GRADIENTS[element]} rounded-xl border border-white/5 p-5 hover:border-white/10 transition-all duration-300 hover:scale-[1.02] cursor-pointer`}
                    style={{ boxShadow: config.glow.replace('0.5', '0.15') }}
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <div className={ELEMENT_TEXT[element]}>{ELEMENT_ICONS[element]}</div>
                      <h2 className={`text-xl font-bold ${ELEMENT_TEXT[element]}`}>{config.name}领域</h2>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-400">研究台</span>
                        <span className={zone.researchTable.isResearching ? 'text-yellow-400' : 'text-gray-500'}>
                          {zone.researchTable.isResearching ? `${researchProgress}%` : '空闲'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">培育室</span>
                        <span className={zone.cultivationRoom.isCultivating ? 'text-green-400' : 'text-gray-500'}>
                          {zone.cultivationRoom.isCultivating ? '培育中' : '空闲'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">能量核心</span>
                        <span className="text-gray-200">Lv.{zone.energyCore.level}</span>
                      </div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-white/5 flex gap-4 text-xs">
                      <span className="text-gray-400">
                        碎片 <span className={ELEMENT_TEXT[element]}>{player.fragments[element]}</span>
                      </span>
                      <span className="text-gray-400">
                        精华 <span className={ELEMENT_TEXT[element]}>{player.essence[element]}</span>
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>

      <div className="container mx-auto px-4 pb-6">
        <div className="bg-bg-card rounded-xl border border-white/5 p-4 flex justify-around">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-fire" />
            <span className="text-gray-400 text-sm">生物</span>
            <span className="text-white font-bold">{creatures.length}</span>
          </div>
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-nature" />
            <span className="text-gray-400 text-sm">配方</span>
            <span className="text-white font-bold">{unlockedRecipes}/{recipes.length}</span>
          </div>
          <div className="flex items-center gap-2">
            <Swords className="w-4 h-4 text-frost" />
            <span className="text-gray-400 text-sm">竞技</span>
            <span className="text-white font-bold">{player.arenaRating}</span>
          </div>
        </div>
      </div>

      {currentStorm && (
        <div className="container mx-auto px-4 pb-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-bg-card rounded-xl border border-gold/20 p-4"
            style={{ boxShadow: '0 0 30px rgba(251,191,36,0.1)' }}
          >
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-5 h-5 text-gold animate-glow-pulse" />
              <h3 className="text-gold font-bold">{currentStorm.name}</h3>
            </div>
            <p className="text-gray-400 text-sm">{currentStorm.description}</p>
            <div className="mt-2 flex gap-4 text-xs text-gray-500">
              <span>产出 x{currentStorm.productionBoost}</span>
              <span>生物加成 +{currentStorm.creatureBonus}%</span>
            </div>
          </motion.div>
        </div>
      )}

      <div className="container mx-auto px-4 pb-12">
        <div className="bg-bg-card rounded-xl border border-white/5 p-4">
          <div className="flex items-center gap-2 mb-3">
            <Bell className="w-4 h-4 text-gray-400" />
            <h3 className="text-gray-300 font-bold text-sm">最新公告</h3>
          </div>
          <ul className="space-y-2">
            {announcements.slice(0, 5).map((msg, i) => (
              <li key={i} className="text-sm text-gray-400 border-l-2 border-white/10 pl-3">
                {msg}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
