import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CloudLightning, Clock, Zap, AlertTriangle, Map, ArrowUp, ArrowDown } from 'lucide-react';
import { useGameStore } from '@/store/gameStore';
import { ELEMENT_CONFIGS } from '@/data/mockData';
import type { ElementType } from '@/types';

const ELEMENT_TEXT: Record<ElementType, string> = {
  fire: 'text-fire',
  frost: 'text-frost',
  nature: 'text-nature',
  shadow: 'text-shadow',
};

const ELEMENT_BORDER: Record<ElementType, string> = {
  fire: 'border-fire/40',
  frost: 'border-frost/40',
  nature: 'border-nature/40',
  shadow: 'border-shadow/40',
};

const ELEMENT_GLOW: Record<ElementType, string> = {
  fire: '0 0 40px rgba(255,77,42,0.3)',
  frost: '0 0 40px rgba(0,212,255,0.3)',
  nature: '0 0 40px rgba(42,255,110,0.3)',
  shadow: '0 0 40px rgba(168,85,247,0.3)',
};

const ELEMENT_OVERLAY: Record<ElementType, string> = {
  fire: 'from-fire/20 via-transparent to-transparent',
  frost: 'from-frost/20 via-transparent to-transparent',
  nature: 'from-nature/20 via-transparent to-transparent',
  shadow: 'from-shadow/20 via-transparent to-transparent',
};

const PAST_EVENTS = [
  { name: '极寒冰暴', element: 'frost' as ElementType, desc: '冰霜元素区域产出翻倍，冰霜生物防御力提升30%', date: '3天前' },
  { name: '虚空暗涌', element: 'shadow' as ElementType, desc: '暗影元素区域产出翻倍，暗影生物暴击率提升30%', date: '5天前' },
  { name: '生命之潮', element: 'nature' as ElementType, desc: '自然元素区域产出翻倍，自然生物恢复力提升30%', date: '1周前' },
  { name: '炎狱风暴', element: 'fire' as ElementType, desc: '火焰元素区域产出翻倍，火焰生物攻击力提升30%', date: '2周前' },
];

const WEEK_SCHEDULE = [
  { day: '周一', element: 'fire' as ElementType, probability: 75 },
  { day: '周二', element: 'frost' as ElementType, probability: 40 },
  { day: '周三', element: null, probability: 0 },
  { day: '周四', element: 'nature' as ElementType, probability: 60 },
  { day: '周五', element: 'shadow' as ElementType, probability: 55 },
  { day: '周六', element: 'fire' as ElementType, probability: 85 },
  { day: '周日', element: null, probability: 0 },
];

function formatCountdown(ms: number): string {
  if (ms <= 0) return '00:00:00';
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function Events() {
  const currentStorm = useGameStore((s) => s.currentStorm);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-bg-primary font-body text-gray-200 pb-12">
      <div className="py-10 px-4 text-center">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-cinzel text-4xl font-bold text-white tracking-wider"
        >
          世界事件
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mt-2 text-gray-400"
        >
          元素风暴席卷大陆，把握时机获取丰厚奖励
        </motion.p>
      </div>

      <div className="container mx-auto px-4 space-y-6">
        {currentStorm ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`bg-bg-card rounded-2xl border ${ELEMENT_BORDER[currentStorm.type]} overflow-hidden`}
            style={{ boxShadow: ELEMENT_GLOW[currentStorm.type] }}
          >
            <div className={`h-2 bg-gradient-to-r ${ELEMENT_OVERLAY[currentStorm.type]}`} />
            <div className={`h-32 bg-gradient-to-b ${ELEMENT_OVERLAY[currentStorm.type]} relative`}>
              <div className="absolute inset-0 flex items-center justify-center">
                <motion.div
                  animate={{ scale: [1, 1.15, 1], opacity: [0.6, 1, 0.6] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className={ELEMENT_TEXT[currentStorm.type]}
                >
                  <CloudLightning className="w-16 h-16" />
                </motion.div>
              </div>
            </div>
            <div className="p-6">
              <h2 className={`font-cinzel text-3xl font-bold ${ELEMENT_TEXT[currentStorm.type]}`}>
                {currentStorm.name}
              </h2>
              <p className="mt-3 text-gray-400 leading-relaxed">{currentStorm.description}</p>

              <div className="mt-5 flex flex-wrap gap-2">
                {currentStorm.affectedZones.map((zone) => (
                  <span
                    key={zone}
                    className={`px-3 py-1 rounded-full text-sm font-medium border ${ELEMENT_BORDER[zone]} ${ELEMENT_TEXT[zone]} bg-bg-primary`}
                  >
                    {ELEMENT_CONFIGS[zone].name}区域
                  </span>
                ))}
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="bg-bg-primary rounded-lg p-3 border border-white/5">
                  <div className="flex items-center gap-2 text-gray-400 text-sm mb-1">
                    <ArrowUp className="w-4 h-4" />
                    <span>产出加成</span>
                  </div>
                  <span className="text-green-400 text-xl font-bold">产出 ×{currentStorm.productionBoost}</span>
                </div>
                <div className="bg-bg-primary rounded-lg p-3 border border-white/5">
                  <div className="flex items-center gap-2 text-gray-400 text-sm mb-1">
                    <Zap className="w-4 h-4" />
                    <span>生物加成</span>
                  </div>
                  <span className={`text-xl font-bold ${ELEMENT_TEXT[currentStorm.type]}`}>
                    属性 +{currentStorm.creatureBonus}%
                  </span>
                </div>
              </div>

              <div className="mt-5 bg-bg-primary rounded-lg p-3 border border-white/5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-gray-400 text-sm">
                    <Clock className="w-4 h-4" />
                    <span>剩余时间</span>
                  </div>
                  <span className="text-white text-lg font-mono font-bold">
                    {formatCountdown(currentStorm.endTime - now)}
                  </span>
                </div>
                <div className="mt-2 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                  <motion.div
                    className={`h-full rounded-full bg-gradient-to-r ${ELEMENT_OVERLAY[currentStorm.type]}`}
                    style={{ width: `${Math.max(0, Math.min(100, ((now - currentStorm.startTime) / (currentStorm.endTime - currentStorm.startTime)) * 100))}%` }}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-bg-card rounded-2xl border border-white/5 p-10 text-center"
          >
            <AlertTriangle className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <h2 className="text-xl text-gray-400 font-bold">当前无活跃事件</h2>
            <p className="mt-2 text-gray-500">元素风暴暂时平息，大地上弥漫着宁静的气息…</p>
          </motion.div>
        )}

        <div>
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-gray-400" />
            <h2 className="text-lg font-bold text-gray-200">事件历史</h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {PAST_EVENTS.map((evt, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className="bg-bg-card rounded-xl border border-white/5 p-4"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className={`w-2 h-2 rounded-full ${ELEMENT_TEXT[evt.element] === 'text-fire' ? 'bg-fire' : ELEMENT_TEXT[evt.element] === 'text-frost' ? 'bg-frost' : ELEMENT_TEXT[evt.element] === 'text-nature' ? 'bg-nature' : 'bg-shadow'}`} />
                  <span className={`text-sm font-bold ${ELEMENT_TEXT[evt.element]}`}>{evt.name}</span>
                </div>
                <p className="text-xs text-gray-500 line-clamp-2">{evt.desc}</p>
                <span className="mt-2 inline-block text-xs text-gray-600">{evt.date}</span>
              </motion.div>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center gap-2 mb-4">
            <Map className="w-5 h-5 text-gray-400" />
            <h2 className="text-lg font-bold text-gray-200">事件日程</h2>
          </div>
          <div className="bg-bg-card rounded-xl border border-white/5 p-4">
            <div className="grid grid-cols-7 gap-2">
              {WEEK_SCHEDULE.map((slot, i) => (
                <div key={i} className="text-center">
                  <span className="text-xs text-gray-500 block mb-2">{slot.day}</span>
                  <div
                    className={`rounded-lg p-2 border ${
                      slot.element
                        ? `${ELEMENT_BORDER[slot.element]} bg-bg-primary`
                        : 'border-white/5 bg-bg-primary'
                    }`}
                  >
                    {slot.element ? (
                      <>
                        <span className={`text-xs font-bold block ${ELEMENT_TEXT[slot.element]}`}>
                          {ELEMENT_CONFIGS[slot.element].name}
                        </span>
                        <span className="text-[10px] text-gray-500">{slot.probability}%</span>
                      </>
                    ) : (
                      <span className="text-xs text-gray-600">—</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-4 text-xs text-gray-500">
              <div className="flex items-center gap-1">
                <ArrowUp className="w-3 h-3 text-green-400" />
                <span>高概率</span>
              </div>
              <div className="flex items-center gap-1">
                <ArrowDown className="w-3 h-3 text-gray-500" />
                <span>低概率</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
