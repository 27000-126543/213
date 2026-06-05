import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Medal, BarChart3, Download, Crown, Star, Bug } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useGameStore, useGameActions } from '@/store/gameStore';
import { ELEMENT_CONFIGS } from '@/data/mockData';

type TabKey = 'towerLevel' | 'creatureCollection' | 'arenaWinRate';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'towerLevel', label: '法师塔等级' },
  { key: 'creatureCollection', label: '生物收集度' },
  { key: 'arenaWinRate', label: '竞技场胜率' },
];

const PRODUCTION_DATA = [
  { day: '周一', fire: 320, frost: 210, nature: 280, shadow: 190 },
  { day: '周二', fire: 350, frost: 240, nature: 260, shadow: 220 },
  { day: '周三', fire: 290, frost: 270, nature: 310, shadow: 200 },
  { day: '周四', fire: 380, frost: 230, nature: 290, shadow: 250 },
  { day: '周五', fire: 340, frost: 290, nature: 320, shadow: 230 },
  { day: '周六', fire: 410, frost: 310, nature: 350, shadow: 270 },
  { day: '周日', fire: 370, frost: 280, nature: 330, shadow: 260 },
];

const EVOLUTION_PATH = [
  { name: '基础灵体', quality: 1, element: 'fire' as const },
  { name: '强化形态', quality: 2, element: 'fire' as const },
  { name: '融合体', quality: 3, element: 'frost' as const },
  { name: '变异体', quality: 5, element: 'shadow' as const },
];

const elementTextClass = (el: string) => {
  const map: Record<string, string> = { fire: 'text-fire', frost: 'text-frost', nature: 'text-nature', shadow: 'text-shadow' };
  return map[el] || 'text-gray-400';
};

const qualityStars = (q: number) => '★'.repeat(Math.min(q, 5)) + '☆'.repeat(Math.max(0, 5 - q));

export default function Leaderboard() {
  const [activeTab, setActiveTab] = useState<TabKey>('towerLevel');
  const [exporting, setExporting] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);
  const leaderboard = useGameStore((s) => s.leaderboard);
  const player = useGameStore((s) => s.player);
  const { generateLeaderboard } = useGameActions();

  useEffect(() => {
    generateLeaderboard();
  }, [generateLeaderboard]);

  const entries = leaderboard[activeTab];
  const valueLabel = activeTab === 'towerLevel' ? '层' : activeTab === 'creatureCollection' ? '种' : '%';

  const handleExport = async () => {
    if (!reportRef.current || exporting) return;
    setExporting(true);
    try {
      const html2canvas = (await import('html2canvas')).default;
      const jsPDF = (await import('jspdf')).default;
      const canvas = await html2canvas(reportRef.current, { backgroundColor: '#0a0e1a' });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfW = pdf.internal.pageSize.getWidth();
      const pdfH = (canvas.height * pdfW) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfW, pdfH);
      pdf.save('元素法师排行榜报告.pdf');
    } catch {
      console.error('PDF export failed');
    }
    setExporting(false);
  };

  return (
    <div className="min-h-screen bg-bg-primary text-white font-body p-4 pb-24">
      <div className="flex items-center gap-3 mb-2">
        <Trophy className="w-7 h-7 text-gold" />
        <h1 className="text-2xl font-cinzel font-bold">全服排行榜</h1>
      </div>
      <p className="text-gray-500 text-sm mb-6 ml-10">与全服法师一较高下</p>

      <div className="flex gap-2 mb-6">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
              activeTab === tab.key
                ? 'bg-gold text-bg-primary shadow-lg shadow-gold/30'
                : 'bg-bg-card text-gray-400 hover:bg-bg-hover'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div ref={reportRef}>
        {entries.slice(0, 3).map((entry, i) => {
          const config = ELEMENT_CONFIGS[entry.element];
          const isPlayer = entry.playerId === player.id;
          const borderColors = ['border-gold', 'border-gray-400', 'border-amber-700'];
          const icons = [<Crown key="crown" className="w-6 h-6 text-gold" />, <Medal key="medal" className="w-5 h-5 text-gray-300" />, <Star key="star" className="w-5 h-5 text-amber-600" />];
          const glowClass = i === 0 ? 'glow-gold' : '';
          const sizeClass = i === 0 ? 'p-5' : 'p-4';

          return (
            <motion.div
              key={entry.playerId}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`bg-bg-card rounded-xl ${sizeClass} mb-3 border-2 ${borderColors[i]} ${glowClass} ${isPlayer ? `border-l-4` : ''}`}
              style={isPlayer ? { borderLeftColor: config.color } : undefined}
            >
              <div className="flex items-center gap-4">
                <div className="flex flex-col items-center gap-1">
                  {icons[i]}
                  <span className={`text-2xl font-bold ${i === 0 ? 'text-gold' : i === 1 ? 'text-gray-300' : 'text-amber-600'}`}>{entry.rank}</span>
                </div>
                <div className={`text-4xl ${i === 0 ? 'text-5xl' : ''}`}>{entry.avatar}</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className={`font-semibold ${i === 0 ? 'text-lg' : ''}`}>{entry.playerName}</span>
                    <span
                      className="text-xs px-2 py-0.5 rounded-full"
                      style={{ color: config.color, backgroundColor: config.color + '18', border: `1px solid ${config.color}40` }}
                    >
                      {config.name}
                    </span>
                  </div>
                  <span className={`${elementTextClass(entry.element)} font-bold ${i === 0 ? 'text-xl' : 'text-lg'}`}>
                    {entry.value}{valueLabel}
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}

        <div className="bg-bg-card rounded-xl border border-white/5 divide-y divide-white/5 overflow-hidden">
          {entries.slice(3).map((entry, i) => {
            const config = ELEMENT_CONFIGS[entry.element];
            const isPlayer = entry.playerId === player.id;
            return (
              <motion.div
                key={entry.playerId}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: (i + 3) * 0.05 }}
                className={`flex items-center px-4 py-3 ${isPlayer ? 'bg-white/[0.03]' : ''}`}
                style={isPlayer ? { borderLeft: `3px solid ${config.color}` } : undefined}
              >
                <span className="w-8 text-gray-500 font-medium">{entry.rank}</span>
                <span className="text-2xl mr-3">{entry.avatar}</span>
                <span className="flex-1 font-medium">{entry.playerName}</span>
                <span className={`${elementTextClass(entry.element)} font-bold mr-3`}>{entry.value}{valueLabel}</span>
                <span
                  className="text-xs px-2 py-0.5 rounded-full"
                  style={{ color: config.color, backgroundColor: config.color + '18', border: `1px solid ${config.color}40` }}
                >
                  {config.name}
                </span>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-8">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-5 h-5 text-fire" />
            <h2 className="text-lg font-semibold">元素产出曲线</h2>
          </div>
          <div className="bg-bg-card rounded-xl p-4 border border-white/5">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={PRODUCTION_DATA}>
                <XAxis dataKey="day" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} width={35} />
                <Tooltip contentStyle={{ backgroundColor: '#1a1f35', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }} labelStyle={{ color: '#9ca3af' }} />
                <Area type="monotone" dataKey="fire" stroke="#ff4d2a" fill="#ff4d2a20" strokeWidth={2} />
                <Area type="monotone" dataKey="frost" stroke="#00d4ff" fill="#00d4ff20" strokeWidth={2} />
                <Area type="monotone" dataKey="nature" stroke="#2aff6e" fill="#2aff6e20" strokeWidth={2} />
                <Area type="monotone" dataKey="shadow" stroke="#a855f7" fill="#a855f720" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap gap-3 mt-3 text-xs">
              {(['fire', 'frost', 'nature', 'shadow'] as const).map((el) => (
                <span key={el} className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: ELEMENT_CONFIGS[el].color }} />
                  {ELEMENT_CONFIGS[el].name}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8">
          <div className="flex items-center gap-2 mb-4">
            <Bug className="w-5 h-5 text-nature" />
            <h2 className="text-lg font-semibold">进化路径</h2>
          </div>
          <div className="flex items-center justify-center gap-0 overflow-x-auto py-4">
            {EVOLUTION_PATH.map((node, i) => {
              const config = ELEMENT_CONFIGS[node.element];
              return (
                <div key={i} className="flex items-center">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.15 }}
                    className="bg-bg-card rounded-xl p-4 border border-white/10 min-w-[120px] text-center"
                    style={{ boxShadow: `0 0 12px ${config.color}20` }}
                  >
                    <div className="text-sm font-semibold mb-1">{node.name}</div>
                    <div className="text-xs" style={{ color: config.color }}>{qualityStars(node.quality)}</div>
                    <span
                      className="inline-block text-xs px-2 py-0.5 rounded-full mt-2"
                      style={{ color: config.color, backgroundColor: config.color + '18', border: `1px solid ${config.color}40` }}
                    >
                      {config.name}
                    </span>
                  </motion.div>
                  {i < EVOLUTION_PATH.length - 1 && (
                    <div className="w-8 h-0.5 mx-1" style={{ backgroundColor: ELEMENT_CONFIGS[EVOLUTION_PATH[i + 1].element].color + '60' }} />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <motion.button
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        onClick={handleExport}
        disabled={exporting}
        className="mt-8 w-full py-3 rounded-xl bg-gold text-bg-primary font-bold flex items-center justify-center gap-2 shadow-lg shadow-gold/30 disabled:opacity-50"
      >
        <Download className="w-5 h-5" />
        {exporting ? '正在生成报告...' : '导出PDF报告'}
      </motion.button>
    </div>
  );
}
