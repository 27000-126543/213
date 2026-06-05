import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FlaskConical, Sprout, Zap, Play, FastForward, Thermometer, Droplets, Sparkles } from 'lucide-react';
import { useGameStore, useGameActions } from '@/store/gameStore';
import { ELEMENT_CONFIGS, RESEARCH_TASKS } from '@/data/mockData';
import { calcResearchSuccessRate, formatTime, qualityToStars } from '@/engine/calculations';
import { ElementType, CultivationTask } from '@/types';

const TABS = [
  { key: 'research', label: '研究台', icon: FlaskConical },
  { key: 'cultivation', label: '培育室', icon: Sprout },
  { key: 'energy', label: '能量核心', icon: Zap },
] as const;

type TabKey = (typeof TABS)[number]['key'];

export default function ElementZone() {
  const { elementType } = useParams<{ elementType: string }>();
  const [activeTab, setActiveTab] = useState<TabKey>('research');
  const actions = useGameActions();
  const zones = useGameStore((s) => s.zones);
  const recipes = useGameStore((s) => s.recipes);
  const player = useGameStore((s) => s.player);
  const guild = useGameStore((s) => s.guild);

  const el = elementType as ElementType;
  const config = ELEMENT_CONFIGS[el];
  const zone = zones[el];
  if (!config || !zone) return <div className="p-8 text-white">未知元素区域</div>;

  const colorClass = el as 'fire' | 'frost' | 'nature' | 'shadow';
  const researchTasks = RESEARCH_TASKS.filter((t) => t.elementType === el);
  const unlockedRecipes = recipes.filter((r) => r.elementType === el && r.isUnlocked);
  const { researchTable, cultivationRoom, energyCore } = zone;
  const guildBonus = guild?.sanctuaryLevel ?? 0;

  const renderResearch = () => {
    if (researchTable.isResearching && researchTable.currentResearch) {
      const task = researchTable.currentResearch;
      const rate = calcResearchSuccessRate(
        researchTable.level,
        player.fragments[el], task.requiredFragments,
        player.essence[el], task.requiredEssence,
        guildBonus
      );
      return (
        <div className="bg-bg-card rounded-xl p-6 border border-white/10">
          <h3 className="text-lg font-bold text-white mb-2">{task.name}</h3>
          <p className="text-white/60 text-sm mb-4">{task.description}</p>
          <div className="mb-3">
            <div className="flex justify-between text-sm text-white/70 mb-1">
              <span>研究进度</span>
              <span>{Math.floor(researchTable.progress)}%</span>
            </div>
            <div className="h-3 bg-bg-primary rounded-full overflow-hidden">
              <motion.div
                className={`h-full bg-${colorClass} rounded-full`}
                initial={{ width: 0 }}
                animate={{ width: `${researchTable.progress}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
          <div className="flex gap-4 text-sm mb-4">
            <span className="text-white/70">成功率: <span className={`text-${colorClass} font-bold`}>{rate.toFixed(1)}%</span></span>
            <span className="text-white/70">剩余: <span className="text-white">{formatTime(task.timeRemaining)}</span></span>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => actions.accelerateWithEnergy(el, 'research')}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-bg-hover text-white/80 hover:bg-white/10 transition-colors"
            >
              <FastForward size={16} /> 使用能量加速
            </button>
            {task.timeRemaining <= 0 && (
              <button
                onClick={() => actions.completeResearch(el)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg bg-${colorClass} text-white font-bold hover:opacity-90 transition-opacity`}
              >
                <Play size={16} /> 完成研究
              </button>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {researchTasks.map((task) => (
          <div key={task.id} className="bg-bg-card rounded-xl p-5 border border-white/10">
            <h3 className="text-lg font-bold text-white mb-1">{task.name}</h3>
            <p className="text-white/60 text-sm mb-3">{task.description}</p>
            <div className="flex flex-wrap gap-3 text-sm text-white/70 mb-4">
              <span>碎片: {task.requiredFragments}</span>
              <span>精华: {task.requiredEssence}</span>
              <span>难度: {'⭐'.repeat(task.baseDifficulty)}</span>
            </div>
            <button
              onClick={() => actions.startResearch(el, { ...task, timeRemaining: task.totalTime })}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg bg-${colorClass} text-white font-bold hover:opacity-90 transition-opacity`}
            >
              <Play size={16} /> 开始研究
            </button>
          </div>
        ))}
      </div>
    );
  };

  const renderCultivation = () => {
    if (cultivationRoom.isCultivating && cultivationRoom.currentCultivation) {
      const task = cultivationRoom.currentCultivation;
      const tempMatch = 1 - Math.abs(cultivationRoom.temperature - task.optimalTemp) / 100;
      const humidMatch = 1 - Math.abs(cultivationRoom.humidity - task.optimalHumidity) / 100;
      return (
        <div className="bg-bg-card rounded-xl p-6 border border-white/10">
          <h3 className="text-lg font-bold text-white mb-2">{task.recipeName}</h3>
          <div className="mb-3">
            <div className="flex justify-between text-sm text-white/70 mb-1">
              <span>培育进度</span>
              <span>{formatTime(task.timeRemaining)}</span>
            </div>
            <div className="h-3 bg-bg-primary rounded-full overflow-hidden">
              <motion.div
                className={`h-full bg-${colorClass} rounded-full`}
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(0, (1 - task.timeRemaining / task.totalTime) * 100)}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center text-sm mb-4">
            <div>
              <Thermometer size={16} className="mx-auto mb-1 text-red-400" />
              <span className={tempMatch > 0.8 ? 'text-green-400' : 'text-yellow-400'}>{tempMatch > 0.8 ? '✔' : '△'} 温度</span>
            </div>
            <div>
              <Droplets size={16} className="mx-auto mb-1 text-blue-400" />
              <span className={humidMatch > 0.8 ? 'text-green-400' : 'text-yellow-400'}>{humidMatch > 0.8 ? '✔' : '△'} 湿度</span>
            </div>
            <div>
              <Sparkles size={16} className="mx-auto mb-1 text-purple-400" />
              <span className="text-white/70">魔力 {cultivationRoom.magicConcentration}%</span>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => actions.accelerateWithEnergy(el, 'cultivation')}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-bg-hover text-white/80 hover:bg-white/10 transition-colors"
            >
              <FastForward size={16} /> 使用能量加速
            </button>
            {task.timeRemaining <= 0 && (
              <button
                onClick={() => actions.completeCultivation(el)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg bg-${colorClass} text-white font-bold hover:opacity-90 transition-opacity`}
              >
                <Play size={16} /> 完成培育
              </button>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <div className="bg-bg-card rounded-xl p-5 border border-white/10 space-y-4">
          <div>
            <label className="flex items-center gap-2 text-sm text-white/70 mb-2">
              <Thermometer size={14} /> 温度: {cultivationRoom.temperature}
            </label>
            <input
              type="range" min={0} max={100}
              value={cultivationRoom.temperature}
              onChange={(e) => actions.setTemperature(el, Number(e.target.value))}
              className="w-full accent-red-500"
            />
          </div>
          <div>
            <label className="flex items-center gap-2 text-sm text-white/70 mb-2">
              <Droplets size={14} /> 湿度: {cultivationRoom.humidity}
            </label>
            <input
              type="range" min={0} max={100}
              value={cultivationRoom.humidity}
              onChange={(e) => actions.setHumidity(el, Number(e.target.value))}
              className="w-full accent-blue-500"
            />
          </div>
          <div>
            <label className="flex items-center gap-2 text-sm text-white/70 mb-2">
              <Sparkles size={14} /> 魔力浓度: {cultivationRoom.magicConcentration}
            </label>
            <input
              type="range" min={0} max={100}
              value={cultivationRoom.magicConcentration}
              onChange={(e) => actions.setMagicConcentration(el, Number(e.target.value))}
              className="w-full accent-purple-500"
            />
          </div>
        </div>
        {unlockedRecipes.map((recipe) => (
          <div key={recipe.id} className="bg-bg-card rounded-xl p-5 border border-white/10">
            <div className="flex justify-between items-start mb-1">
              <h3 className="text-lg font-bold text-white">{recipe.name}</h3>
              <span className="text-gold text-sm">{qualityToStars(recipe.baseQuality)}</span>
            </div>
            <p className="text-white/60 text-sm mb-3">{recipe.description}</p>
            <div className="flex items-center justify-between">
              <span className="text-sm text-white/70">精华: {recipe.requiredEssence}</span>
              <button
                onClick={() => {
                  const task: CultivationTask = {
                    id: `ct-${Date.now()}`,
                    recipeId: recipe.id,
                    recipeName: recipe.name,
                    elementType: el,
                    optimalTemp: recipe.optimalTemp,
                    optimalHumidity: recipe.optimalHumidity,
                    baseQuality: recipe.baseQuality,
                    timeRemaining: recipe.cultivationTime,
                    totalTime: recipe.cultivationTime,
                  };
                  actions.startCultivation(el, task);
                }}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg bg-${colorClass} text-white font-bold hover:opacity-90 transition-opacity`}
              >
                <Play size={16} /> 开始培育
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderEnergy = () => {
    const pct = Math.floor((energyCore.currentEnergy / energyCore.maxEnergy) * 100);
    const circumference = 2 * Math.PI * 54;
    const offset = circumference - (pct / 100) * circumference;
    return (
      <div className="bg-bg-card rounded-xl p-6 border border-white/10">
        <div className="flex justify-center mb-6">
          <div className="relative w-32 h-32">
            <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
              <circle
                cx="60" cy="60" r="54" fill="none"
                stroke={config.color} strokeWidth="8"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                strokeLinecap="round"
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-white">{pct}%</span>
              <span className="text-xs text-white/50">能量</span>
            </div>
          </div>
        </div>
        <div className="text-center mb-6 space-y-1">
          <p className="text-white/70 text-sm">{Math.floor(energyCore.currentEnergy)} / {energyCore.maxEnergy}</p>
          <p className="text-white/50 text-sm">被动回复: {energyCore.passiveRate}/分钟</p>
          <p className="text-white/50 text-sm">核心等级: Lv.{energyCore.level}</p>
        </div>
        <div className="grid grid-cols-2 gap-3 mb-4">
          <button
            onClick={() => actions.harvestEnergy(el)}
            className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-${colorClass} text-white font-bold hover:opacity-90 transition-opacity`}
          >
            <Sprout size={18} /> 吸收大地元素
          </button>
          <button
            onClick={() => actions.harvestEnergy(el)}
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-bg-hover text-white/80 hover:bg-white/10 transition-colors border border-white/10"
          >
            <Zap size={18} /> 猎杀野生生物
          </button>
        </div>
        <div className="space-y-2">
          {researchTable.isResearching && (
            <button
              onClick={() => actions.accelerateWithEnergy(el, 'research')}
              className="w-full flex items-center gap-2 px-4 py-2 rounded-lg bg-bg-hover text-white/70 hover:bg-white/10 transition-colors text-sm"
            >
              <FastForward size={14} /> 加速研究 (消耗50能量)
            </button>
          )}
          {cultivationRoom.isCultivating && (
            <button
              onClick={() => actions.accelerateWithEnergy(el, 'cultivation')}
              className="w-full flex items-center gap-2 px-4 py-2 rounded-lg bg-bg-hover text-white/70 hover:bg-white/10 transition-colors text-sm"
            >
              <FastForward size={14} /> 加速培育 (消耗50能量)
            </button>
          )}
        </div>
      </div>
    );
  };

  const tabContent: Record<TabKey, () => JSX.Element> = {
    research: renderResearch,
    cultivation: renderCultivation,
    energy: renderEnergy,
  };

  return (
    <div className="min-h-screen bg-bg-primary text-white font-body" style={{ background: config.bgGradient }}>
      <header className="flex items-center gap-4 p-4 border-b border-white/10">
        <Link to="/" className="text-white/60 hover:text-white transition-colors text-sm">← 返回</Link>
        <h1 className="text-xl font-bold" style={{ color: config.color }}>{config.name}区域</h1>
      </header>

      <div className="flex gap-2 p-4">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
              activeTab === key
                ? `bg-${colorClass} text-white`
                : 'bg-bg-card text-white/60 hover:text-white/80'
            }`}
          >
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>

      <div className="px-4 pb-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
          >
            {tabContent[activeTab]()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
