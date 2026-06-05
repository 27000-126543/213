import { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore, useGameActions } from '@/store/gameStore';
import { ELEMENT_CONFIGS, RESEARCH_TASKS } from '@/data/mockData';
import { calcCultivationQuality, calcMutationProbability, formatTime, qualityToStars, calcResearchSuccessRate } from '@/engine/calculations';
import { FlaskConical, Sprout, Zap, Play, FastForward, Thermometer, Droplets, Sparkles, X, Plus, Minus } from 'lucide-react';
import { ElementType, CultivationTask, ResearchTask } from '@/types';

const TABS = [
  { key: 'research', label: '研究台', icon: FlaskConical },
  { key: 'cultivation', label: '培育室', icon: Sprout },
  { key: 'energy', label: '能量核心', icon: Zap },
] as const;

type TabKey = (typeof TABS)[number]['key'];

export default function ElementZone() {
  const { elementType } = useParams<{ elementType: string }>();
  const [activeTab, setActiveTab] = useState<TabKey>('research');
  const [showResearchModal, setShowResearchModal] = useState(false);
  const [selectedResearchTask, setSelectedResearchTask] = useState<(typeof RESEARCH_TASKS)[number] | null>(null);
  const [fragmentInput, setFragmentInput] = useState(0);
  const [essenceInput, setEssenceInput] = useState(0);
  const [selectedRecipe, setSelectedRecipe] = useState<string | null>(null);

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

  const { temperature, humidity, magicConcentration } = cultivationRoom;

  const setTemperature = (v: number) => actions.setTemperature(el, v);
  const setHumidity = (v: number) => actions.setHumidity(el, v);
  const setMagicConcentration = (v: number) => actions.setMagicConcentration(el, v);

  const selectedRecipeData = unlockedRecipes.find((r) => r.id === selectedRecipe);

  const liveQuality = useMemo(() => {
    if (!selectedRecipeData) return 0;
    return calcCultivationQuality(selectedRecipeData.baseQuality, temperature, selectedRecipeData.optimalTemp, humidity, selectedRecipeData.optimalHumidity, magicConcentration);
  }, [selectedRecipeData, temperature, humidity, magicConcentration]);

  const liveMutationProb = useMemo(() => selectedRecipeData ? calcMutationProbability(liveQuality, guildBonus) : 0, [liveQuality, guildBonus, selectedRecipeData]);

  const calculatedSuccessRate = useMemo(() => {
    if (!selectedResearchTask) return 0;
    return calcResearchSuccessRate(researchTable.level, fragmentInput, selectedResearchTask.requiredFragments, essenceInput, selectedResearchTask.requiredEssence, guildBonus);
  }, [selectedResearchTask, fragmentInput, essenceInput, researchTable.level, guildBonus]);

  const openResearchModal = (task: (typeof RESEARCH_TASKS)[number]) => {
    setSelectedResearchTask(task);
    setFragmentInput(Math.min(task.requiredFragments, player.fragments[el]));
    setEssenceInput(Math.min(task.requiredEssence, player.essence[el]));
    setShowResearchModal(true);
  };

  const handleConfirmResearch = () => {
    if (selectedResearchTask) {
      actions.startResearch(el, selectedResearchTask, fragmentInput, essenceInput);
      setShowResearchModal(false);
      setSelectedResearchTask(null);
    }
  };

  const handleStartCultivation = () => {
    if (!selectedRecipeData) return;
    const task: CultivationTask = {
      id: `ct-${Date.now()}`,
      recipeId: selectedRecipeData.id,
      recipeName: selectedRecipeData.name,
      elementType: el,
      optimalTemp: selectedRecipeData.optimalTemp,
      optimalHumidity: selectedRecipeData.optimalHumidity,
      baseQuality: selectedRecipeData.baseQuality,
      timeRemaining: selectedRecipeData.cultivationTime,
      totalTime: selectedRecipeData.cultivationTime,
    };
    actions.startCultivation(el, task);
  };

  const SliderControl = ({ icon, label, value, onChange, min, max, step, color }: any) => (
    <div>
      <label className="flex items-center justify-between text-sm text-white/70 mb-2">
        <span className="flex items-center gap-2">{icon} {label}</span>
        <span className="text-white font-bold">{value}</span>
      </label>
      <div className="flex items-center gap-3">
        <button onClick={() => onChange(Math.max(min, value - step))} className="p-1 rounded bg-bg-hover text-white/60 hover:text-white"><Minus size={14} /></button>
        <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} className="flex-1" style={{ accentColor: color }} />
        <button onClick={() => onChange(Math.min(max, value + step))} className="p-1 rounded bg-bg-hover text-white/60 hover:text-white"><Plus size={14} /></button>
      </div>
    </div>
  );

  const renderResearch = () => {
    if (researchTable.isResearching && researchTable.currentResearch) {
      const task = researchTable.currentResearch;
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
              <motion.div className={`h-full bg-${colorClass} rounded-full`} initial={{ width: 0 }} animate={{ width: `${researchTable.progress}%` }} transition={{ duration: 0.5 }} />
            </div>
          </div>
          <div className="flex gap-4 text-sm mb-4">
            <span className="text-white/70">成功率: <span className={`text-${colorClass} font-bold`}>{researchTable.successRate.toFixed(1)}%</span></span>
            <span className="text-white/70">剩余: <span className="text-white">{formatTime(task.timeRemaining)}</span></span>
          </div>
          <div className="flex gap-3">
            <button onClick={() => actions.accelerateWithEnergy(el, 'research')} disabled={energyCore.currentEnergy < 50} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-bg-hover text-white/80 hover:bg-white/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
              <FastForward size={16} /> 使用能量加速
            </button>
            {task.timeRemaining <= 0 && (
              <button onClick={() => actions.completeResearch(el)} className={`flex items-center gap-2 px-4 py-2 rounded-lg bg-${colorClass} text-white font-bold hover:opacity-90 transition-opacity`}>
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
            <button onClick={() => openResearchModal(task)} className={`flex items-center gap-2 px-4 py-2 rounded-lg bg-${colorClass} text-white font-bold hover:opacity-90 transition-opacity`}>
              <Play size={16} /> 投入研究
            </button>
          </div>
        ))}
      </div>
    );
  };

  const renderCultivation = () => {
    if (cultivationRoom.isCultivating && cultivationRoom.currentCultivation) {
      const task = cultivationRoom.currentCultivation;
      const progress = Math.max(0, (1 - task.timeRemaining / task.totalTime) * 100);
      return (
        <div className="bg-bg-card rounded-xl p-6 border border-white/10">
          <h3 className="text-lg font-bold text-white mb-2">{task.recipeName}</h3>
          <div className="mb-3">
            <div className="flex justify-between text-sm text-white/70 mb-1">
              <span>培育进度</span>
              <span>{formatTime(task.timeRemaining)}</span>
            </div>
            <div className="h-3 bg-bg-primary rounded-full overflow-hidden">
              <motion.div className={`h-full bg-${colorClass} rounded-full`} initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 0.5 }} />
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => actions.accelerateWithEnergy(el, 'cultivation')} disabled={energyCore.currentEnergy < 50} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-bg-hover text-white/80 hover:bg-white/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
              <FastForward size={16} /> 使用能量加速
            </button>
            {task.timeRemaining <= 0 && (
              <button onClick={() => actions.completeCultivation(el)} className={`flex items-center gap-2 px-4 py-2 rounded-lg bg-${colorClass} text-white font-bold hover:opacity-90 transition-opacity`}>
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
          <SliderControl icon={<Thermometer size={14} />} label="温度" value={temperature} onChange={setTemperature} min={0} max={100} step={5} color="#ef4444" />
          <SliderControl icon={<Droplets size={14} />} label="湿度" value={humidity} onChange={setHumidity} min={0} max={100} step={5} color="#3b82f6" />
          <SliderControl icon={<Sparkles size={14} />} label="魔力浓度" value={magicConcentration} onChange={setMagicConcentration} min={0} max={100} step={5} color="#a855f7" />
          {selectedRecipeData && (
            <div className="pt-3 border-t border-white/10">
              <div className="flex justify-between items-center">
                <span className="text-sm text-white/70">预估品质</span>
                <span className="text-gold text-lg">{qualityToStars(liveQuality)}</span>
              </div>
              <div className="flex justify-between items-center mt-2">
                <span className="text-sm text-white/70">变异概率</span>
                <span className="text-purple-400 font-bold">{liveMutationProb.toFixed(1)}%</span>
              </div>
            </div>
          )}
        </div>
        {unlockedRecipes.map((recipe) => (
          <div key={recipe.id} onClick={() => setSelectedRecipe(recipe.id)} className={`bg-bg-card rounded-xl p-5 border cursor-pointer transition-all ${selectedRecipe === recipe.id ? `border-${colorClass} shadow-lg` : 'border-white/10 hover:border-white/20'}`} style={selectedRecipe === recipe.id ? { boxShadow: config.glow } : {}}>
            <div className="flex justify-between items-start mb-1">
              <h3 className="text-lg font-bold text-white">{recipe.name}</h3>
              <span className="text-gold text-sm">{qualityToStars(recipe.baseQuality)}</span>
            </div>
            <p className="text-white/60 text-sm mb-3">{recipe.description}</p>
            <div className="flex items-center justify-between">
              <div className="text-sm text-white/70 space-x-3">
                <span>精华: {recipe.requiredEssence}</span>
                <span>最佳温湿度: {recipe.optimalTemp}°/{recipe.optimalHumidity}%</span>
              </div>
              {selectedRecipe === recipe.id && (
                <button onClick={(e) => { e.stopPropagation(); handleStartCultivation(); }} className={`flex items-center gap-2 px-4 py-2 rounded-lg bg-${colorClass} text-white font-bold hover:opacity-90 transition-opacity`}>
                  <Play size={16} /> 开始培育
                </button>
              )}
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
              <circle cx="60" cy="60" r="54" fill="none" stroke={config.color} strokeWidth="8" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" className="transition-all duration-500" />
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
          <button onClick={() => actions.harvestEnergy(el, 'absorb')} className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-${colorClass} text-white font-bold hover:opacity-90 transition-opacity`}>
            <Sprout size={18} /> 吸收大地元素
          </button>
          <button onClick={() => actions.harvestEnergy(el, 'hunt')} className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-bg-hover text-white/80 hover:bg-white/10 transition-colors border border-white/10">
            <Zap size={18} /> 猎杀野生生物
          </button>
        </div>
        <div className="space-y-2">
          {researchTable.isResearching && (
            <button onClick={() => actions.accelerateWithEnergy(el, 'research')} disabled={energyCore.currentEnergy < 50} className="w-full flex items-center gap-2 px-4 py-2 rounded-lg bg-bg-hover text-white/70 hover:bg-white/10 transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed">
              <FastForward size={14} /> 加速研究 (消耗50能量)
            </button>
          )}
          {cultivationRoom.isCultivating && (
            <button onClick={() => actions.accelerateWithEnergy(el, 'cultivation')} disabled={energyCore.currentEnergy < 50} className="w-full flex items-center gap-2 px-4 py-2 rounded-lg bg-bg-hover text-white/70 hover:bg-white/10 transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed">
              <FastForward size={14} /> 加速培育 (消耗50能量)
            </button>
          )}
        </div>
      </div>
    );
  };

  const tabContent: Record<TabKey, () => JSX.Element> = { research: renderResearch, cultivation: renderCultivation, energy: renderEnergy };

  return (
    <div className="min-h-screen bg-bg-primary text-white font-body" style={{ background: config.bgGradient }}>
      <header className="flex items-center gap-4 p-4 border-b border-white/10">
        <Link to="/" className="text-white/60 hover:text-white transition-colors text-sm">← 返回</Link>
        <h1 className="text-xl font-bold" style={{ color: config.color }}>{config.name}区域</h1>
      </header>
      <div className="flex gap-2 p-4">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => setActiveTab(key)} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === key ? `bg-${colorClass} text-white` : 'bg-bg-card text-white/60 hover:text-white/80'}`}>
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>
      <div className="px-4 pb-8">
        <AnimatePresence mode="wait">
          <motion.div key={activeTab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.2 }}>
            {tabContent[activeTab]()}
          </motion.div>
        </AnimatePresence>
      </div>
      <AnimatePresence>
        {showResearchModal && selectedResearchTask && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowResearchModal(false)}>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} transition={{ type: 'spring', damping: 25, stiffness: 300 }} className="bg-bg-card rounded-2xl p-6 w-full max-w-md border relative" style={{ borderColor: config.color, boxShadow: config.glow }} onClick={(e) => e.stopPropagation()}>
              <button onClick={() => setShowResearchModal(false)} className="absolute top-4 right-4 text-white/60 hover:text-white transition-colors"><X size={20} /></button>
              <h3 className="text-xl font-bold text-white mb-1">{selectedResearchTask.name}</h3>
              <p className="text-white/60 text-sm mb-4">{selectedResearchTask.description}</p>
              <div className="bg-bg-primary rounded-lg p-3 mb-4">
                <div className="flex justify-between text-sm"><span className="text-white/70">当前碎片</span><span className="text-white">{player.fragments[el]} / {selectedResearchTask.requiredFragments} 需要</span></div>
                <div className="flex justify-between text-sm mt-1"><span className="text-white/70">当前精华</span><span className="text-white">{player.essence[el]} / {selectedResearchTask.requiredEssence} 需要</span></div>
              </div>
              <div className="space-y-4 mb-4">
                <div>
                  <label className="flex justify-between text-sm text-white/70 mb-2"><span>投入碎片</span><span className="text-white font-bold">{fragmentInput}</span></label>
                  <input type="range" min={0} max={Math.min(player.fragments[el], selectedResearchTask.requiredFragments * 2)} value={fragmentInput} onChange={(e) => setFragmentInput(Number(e.target.value))} className="w-full" style={{ accentColor: config.color }} />
                </div>
                <div>
                  <label className="flex justify-between text-sm text-white/70 mb-2"><span>投入精华</span><span className="text-white font-bold">{essenceInput}</span></label>
                  <input type="range" min={0} max={Math.min(player.essence[el], selectedResearchTask.requiredEssence * 2)} value={essenceInput} onChange={(e) => setEssenceInput(Number(e.target.value))} className="w-full" style={{ accentColor: config.color }} />
                </div>
              </div>
              <div className="bg-bg-primary rounded-lg p-3 mb-6 text-center">
                <span className="text-white/70 text-sm">预估成功率</span>
                <div className="text-3xl font-bold" style={{ color: config.color }}>{calculatedSuccessRate.toFixed(1)}%</div>
              </div>
              <button onClick={handleConfirmResearch} disabled={fragmentInput <= 0 || essenceInput <= 0} className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-${colorClass} text-white font-bold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed`}>
                <Play size={18} /> 确认投入
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
