import { useState } from 'react';
import { motion } from 'framer-motion';
import { Castle, Users, TrendingUp, Coins, Gem, ArrowUp, Plus, Crown, Shield, Star } from 'lucide-react';
import { useGameStore, useGameActions } from '@/store/gameStore';
import { ELEMENT_CONFIGS } from '@/data/mockData';
import { ElementType } from '@/types';

const ELEMENT_OPTIONS: { key: ElementType; label: string }[] = [
  { key: 'fire', label: '火焰碎片' },
  { key: 'frost', label: '冰霜碎片' },
  { key: 'nature', label: '自然碎片' },
  { key: 'shadow', label: '暗影碎片' },
];

const RANK_STYLES = ['text-gold', 'text-gray-300', 'text-amber-700'];

export default function Guild() {
  const guild = useGameStore((s) => s.guild);
  const player = useGameStore((s) => s.player);
  const actions = useGameActions();

  const [fragElement, setFragElement] = useState<ElementType>('fire');
  const [fragAmount, setFragAmount] = useState('');
  const [goldAmount, setGoldAmount] = useState('');

  if (!guild) {
    return (
      <div className="min-h-screen bg-bg-primary text-white font-body p-4 pb-24 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-bg-card rounded-2xl p-8 text-center border border-white/10 max-w-sm"
        >
          <Castle className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h2 className="text-xl font-cinzel font-bold mb-2">加入公会</h2>
          <p className="text-gray-500 text-sm mb-6">加入公会可获得圣殿加成，与同伴共同建设圣殿</p>
          <button className="btn-fire bg-fire hover:bg-fire-light text-white px-6 py-2.5 rounded-lg font-medium">
            寻找公会
          </button>
        </motion.div>
      </div>
    );
  }

  const sortedMembers = [...guild.members].sort((a, b) => b.contribution - a.contribution);
  const req = guild.upgradeRequirements;

  const handleFragContribute = () => {
    const amt = Number(fragAmount);
    if (amt > 0 && amt <= player.fragments[fragElement]) {
      actions.contributeToGuild('fragments', fragElement, amt);
      setFragAmount('');
    }
  };

  const handleGoldContribute = () => {
    const amt = Number(goldAmount);
    if (amt > 0 && amt <= player.gold) {
      actions.contributeToGuild('gold', 'fire', amt);
      setGoldAmount('');
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary text-white font-body p-4 pb-24">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Castle className="w-7 h-7 text-gold" />
          <h1 className="text-2xl font-cinzel font-bold">公会圣殿</h1>
        </div>
        <div className="flex items-center gap-2 bg-bg-card px-4 py-2 rounded-lg">
          <Crown className="w-4 h-4 text-gold" />
          <span className="text-gold font-bold">{guild.name}</span>
          <span className="bg-gold/20 text-gold text-xs px-2 py-0.5 rounded-full font-medium">
            Lv.{guild.sanctuaryLevel}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-bg-card rounded-xl p-4 border border-white/5">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-4 h-4 text-fire" />
            <span className="text-xs text-gray-400">研究速度加成</span>
          </div>
          <span className="text-fire text-xl font-bold">+{guild.bonusResearchSpeed}%</span>
        </div>
        <div className="bg-bg-card rounded-xl p-4 border border-white/5">
          <div className="flex items-center gap-2 mb-1">
            <Gem className="w-4 h-4 text-nature" />
            <span className="text-xs text-gray-400">培育速率加成</span>
          </div>
          <span className="text-nature text-xl font-bold">+{guild.bonusCultivationRate}%</span>
        </div>
      </div>

      <div className="bg-bg-card rounded-xl p-5 border border-white/5 mb-6">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <ArrowUp className="w-5 h-5 text-gold" />
            <h2 className="font-semibold">圣殿升级进度</h2>
          </div>
          <span className="text-gold font-bold">{guild.upgradeProgress.toFixed(1)}%</span>
        </div>
        <div className="w-full h-3 bg-bg-hover rounded-full overflow-hidden mb-4">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${guild.upgradeProgress}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="h-full bg-gradient-to-r from-gold/80 to-gold rounded-full"
          />
        </div>
        <div className="grid grid-cols-5 gap-2">
          {([
            { key: 'fireFragments', label: '火焰', color: 'text-fire', icon: '🔥' },
            { key: 'frostFragments', label: '冰霜', color: 'text-frost', icon: '❄️' },
            { key: 'natureFragments', label: '自然', color: 'text-nature', icon: '🌿' },
            { key: 'shadowFragments', label: '暗影', color: 'text-shadow', icon: '🌑' },
          ] as const).map((mat) => (
            <div key={mat.key} className="text-center">
              <span className="text-lg">{mat.icon}</span>
              <div className={`text-xs ${mat.color} font-medium`}>{mat.label}</div>
              <div className="text-xs text-gray-400">{req[mat.key]}</div>
            </div>
          ))}
          <div className="text-center">
            <span className="text-lg">💰</span>
            <div className="text-xs text-gold font-medium">金币</div>
            <div className="text-xs text-gray-400">{req.gold.toLocaleString()}</div>
          </div>
        </div>
      </div>

      <div className="bg-bg-card rounded-xl p-5 border border-white/5 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Plus className="w-5 h-5 text-fire" />
          <h2 className="font-semibold">贡献碎片</h2>
        </div>
        <div className="flex items-center gap-3 mb-4 text-xs text-gray-400">
          {ELEMENT_OPTIONS.map((el) => (
            <span key={el.key} style={{ color: ELEMENT_CONFIGS[el.key].color }}>
              {el.label}: {player.fragments[el.key]}
            </span>
          ))}
        </div>
        <div className="flex gap-2 mb-4">
          <select
            value={fragElement}
            onChange={(e) => setFragElement(e.target.value as ElementType)}
            className="bg-bg-hover rounded-lg px-3 py-2 text-sm outline-none border border-transparent focus:border-fire/40"
          >
            {ELEMENT_OPTIONS.map((el) => (
              <option key={el.key} value={el.key}>{el.label}</option>
            ))}
          </select>
          <input
            type="number"
            value={fragAmount}
            onChange={(e) => setFragAmount(e.target.value)}
            placeholder="数量"
            min={1}
            max={player.fragments[fragElement]}
            className="flex-1 bg-bg-hover rounded-lg px-3 py-2 text-sm outline-none border border-transparent focus:border-fire/40"
          />
          <button
            onClick={handleFragContribute}
            disabled={!fragAmount || Number(fragAmount) <= 0 || Number(fragAmount) > player.fragments[fragElement]}
            className="btn-fire bg-fire hover:bg-fire-light text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed"
          >
            贡献
          </button>
        </div>

        <div className="flex items-center gap-2 mb-3">
          <Coins className="w-5 h-5 text-gold" />
          <h2 className="font-semibold">贡献金币</h2>
          <span className="text-xs text-gold ml-auto">余额: {player.gold.toLocaleString()}</span>
        </div>
        <div className="flex gap-2">
          <input
            type="number"
            value={goldAmount}
            onChange={(e) => setGoldAmount(e.target.value)}
            placeholder="金币数量"
            min={1}
            max={player.gold}
            className="flex-1 bg-bg-hover rounded-lg px-3 py-2 text-sm outline-none border border-transparent focus:border-gold/40"
          />
          <button
            onClick={handleGoldContribute}
            disabled={!goldAmount || Number(goldAmount) <= 0 || Number(goldAmount) > player.gold}
            className="bg-gold hover:bg-gold/80 text-bg-primary px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed"
          >
            贡献
          </button>
        </div>
      </div>

      <div className="bg-bg-card rounded-xl border border-white/5 overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-white/5">
          <Users className="w-5 h-5 text-frost" />
          <h2 className="font-semibold">成员贡献榜</h2>
        </div>
        {sortedMembers.map((member, i) => (
          <motion.div
            key={member.id}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`flex items-center px-5 py-3 border-b border-white/5 last:border-0 ${
              member.id === player.id ? 'bg-fire/5' : ''
            }`}
          >
            <span className={`w-8 text-center font-bold text-sm ${i < 3 ? RANK_STYLES[i] : 'text-gray-500'}`}>
              {i === 0 ? <Crown className="w-4 h-4 mx-auto text-gold" /> : i + 1}
            </span>
            <span className="text-xl mr-3">{member.avatar}</span>
            <div className="flex-1">
              <span className={`font-medium text-sm ${member.id === player.id ? 'text-fire' : ''}`}>
                {member.name}
              </span>
              <div className="flex items-center gap-1 mt-0.5">
                {member.rank === '会长' ? (
                  <Crown className="w-3 h-3 text-gold" />
                ) : member.rank === '副会长' ? (
                  <Shield className="w-3 h-3 text-gray-400" />
                ) : (
                  <Star className="w-3 h-3 text-gray-600" />
                )}
                <span className="text-xs text-gray-500">{member.rank}</span>
              </div>
            </div>
            <span className="text-gold font-medium text-sm">{member.contribution.toLocaleString()}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
