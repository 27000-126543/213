import { useState, useEffect } from 'react';
import { useGameStore, useGameActions } from '@/store/gameStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Swords, Shield, Zap, Heart, Timer, Trophy, Skull, Sword, ArrowLeft } from 'lucide-react';
import type { ElementType, ArenaPlayer } from '@/types';

const ELEMENT_COLOR: Record<ElementType, string> = {
  fire: 'text-fire',
  frost: 'text-frost',
  nature: 'text-nature',
  shadow: 'text-shadow',
};

const ELEMENT_BG: Record<ElementType, string> = {
  fire: 'bg-fire/20 border-fire/30',
  frost: 'bg-frost/20 border-frost/30',
  nature: 'bg-nature/20 border-nature/30',
  shadow: 'bg-shadow/20 border-shadow/30',
};

const RESISTANCE_LABELS: Record<ElementType, string> = {
  fire: '火', frost: '冰', nature: '自', shadow: '暗',
};

function HealthBar({ health, maxHealth }: { health: number; maxHealth: number }) {
  const pct = (health / maxHealth) * 100;
  const color = pct > 60 ? 'bg-nature' : pct > 30 ? 'bg-gold' : 'bg-fire';
  return (
    <div className="w-full h-3 bg-bg-hover rounded-full overflow-hidden">
      <motion.div
        className={`h-full ${color} rounded-full`}
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.5 }}
      />
    </div>
  );
}

function PlayerPanel({ player, isOpponent }: { player: ArenaPlayer; isOpponent: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: isOpponent ? 40 : -40 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-bg-card rounded-xl p-4 border border-white/5 flex-1"
    >
      <div className="flex items-center gap-3 mb-3">
        <span className="text-3xl">{player.avatar}</span>
        <div>
          <p className="font-semibold text-white">{player.name}</p>
          <p className={`text-xs ${ELEMENT_COLOR[player.element]}`}>
            战力 {player.combatPower}
          </p>
        </div>
      </div>

      <div className="mb-3">
        <div className="flex items-center justify-between text-xs mb-1">
          <span className="flex items-center gap-1"><Heart className="w-3 h-3 text-fire" />生命</span>
          <span>{player.health}/{player.maxHealth}</span>
        </div>
        <HealthBar health={player.health} maxHealth={player.maxHealth} />
      </div>

      <div className="mb-3">
        <p className="text-xs text-gray-500 mb-1 flex items-center gap-1"><Shield className="w-3 h-3" />抗性</p>
        <div className="grid grid-cols-4 gap-1">
          {(['fire', 'frost', 'nature', 'shadow'] as ElementType[]).map((el) => (
            <div key={el} className="text-center">
              <div className={`text-[10px] ${ELEMENT_COLOR[el]}`}>{RESISTANCE_LABELS[el]}</div>
              <div className="h-1 bg-bg-hover rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${el === 'fire' ? 'bg-fire' : el === 'frost' ? 'bg-frost' : el === 'nature' ? 'bg-nature' : 'bg-shadow'}`}
                  style={{ width: `${player.resistances[el]}%` }}
                />
              </div>
              <div className="text-[9px] text-gray-500">{player.resistances[el]}</div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <p className="text-xs text-gray-500 mb-1 flex items-center gap-1"><Zap className="w-3 h-3" />技能</p>
        <div className="space-y-1">
          {player.skills.map((skill, i) => (
            <div
              key={i}
              className={`flex items-center justify-between text-xs px-2 py-1 rounded border ${ELEMENT_BG[skill.element]} ${skill.currentCooldown > 0 ? 'opacity-50' : ''}`}
            >
              <span className={ELEMENT_COLOR[skill.element]}>{skill.name}</span>
              <div className="flex items-center gap-2">
                <span className="text-gray-400">伤害 {skill.damage}</span>
                {skill.currentCooldown > 0 && (
                  <span className="text-fire font-bold">{skill.currentCooldown}CD</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export default function Arena() {
  const player = useGameStore((s) => s.player);
  const arena = useGameStore((s) => s.arena);
  const actions = useGameActions();
  const [isMatching, setIsMatching] = useState(false);

  useEffect(() => {
    if (isMatching) {
      const timer = setTimeout(() => {
        actions.startArenaMatch();
        setIsMatching(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isMatching]);

  const winRate = player.arenaWins + player.arenaLosses > 0
    ? Math.round((player.arenaWins / (player.arenaWins + player.arenaLosses)) * 100)
    : 0;

  const match = arena.currentMatch;
  const isFinished = match?.isFinished ?? false;
  const isVictory = match?.winner === player.id;

  return (
    <div className="min-h-screen bg-bg-primary text-white font-body p-4 pb-24">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Swords className="w-7 h-7 text-fire" />
          <h1 className="text-2xl font-cinzel font-bold">元素竞技场</h1>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${arena.isOpen ? 'bg-nature/20 text-nature border border-nature/30' : 'bg-fire/20 text-fire border border-fire/30'}`}>
          {arena.isOpen ? '开放中' : '已关闭'}
        </span>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-bg-card rounded-xl p-4 border border-white/5 mb-6 flex items-center gap-6 flex-wrap"
      >
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-gold" />
          <div>
            <p className="text-xs text-gray-500">竞技积分</p>
            <p className="text-lg font-bold text-gold">{player.arenaRating}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Swords className="w-4 h-4 text-nature" />
          <div>
            <p className="text-xs text-gray-500">胜</p>
            <p className="font-bold text-nature">{player.arenaWins}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Skull className="w-4 h-4 text-fire" />
          <div>
            <p className="text-xs text-gray-500">负</p>
            <p className="font-bold text-fire">{player.arenaLosses}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Timer className="w-4 h-4 text-frost" />
          <div>
            <p className="text-xs text-gray-500">胜率</p>
            <p className="font-bold text-frost">{winRate}%</p>
          </div>
        </div>
      </motion.div>

      <AnimatePresence mode="wait">
        {!match && !isMatching && (
          <motion.div
            key="lobby"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="flex flex-col items-center justify-center py-16"
          >
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Sword className="w-16 h-16 text-fire mb-6" />
            </motion.div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsMatching(true)}
              disabled={!arena.isOpen}
              className={`px-8 py-3 rounded-xl font-bold text-lg shadow-lg ${
                arena.isOpen
                  ? 'bg-fire hover:bg-fire-light text-white shadow-fire/40'
                  : 'bg-bg-hover text-gray-600 cursor-not-allowed'
              }`}
            >
              开始匹配
            </motion.button>
          </motion.div>
        )}

        {isMatching && !match && (
          <motion.div
            key="matching"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-16"
          >
            <div className="flex gap-4 mb-4">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 1, repeat: Infinity, delay: i * 0.3 }}
                >
                  <Sword className="w-10 h-10 text-fire" />
                </motion.div>
              ))}
            </div>
            <p className="text-gray-400 animate-pulse">搜索对手中...</p>
          </motion.div>
        )}

        {match && !isFinished && (
          <motion.div
            key="battle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="flex items-center gap-4 mb-4">
              <PlayerPanel player={match.player1} isOpponent={false} />
              <div className="flex flex-col items-center gap-1 shrink-0">
                <span className="text-xs text-gray-500">回合 {match.round}</span>
                <motion.span
                  className="text-2xl font-cinzel font-bold text-fire"
                  animate={{ scale: [1, 1.2, 1], textShadow: ['0 0 0px #ff4d2a', '0 0 20px #ff4d2a', '0 0 0px #ff4d2a'] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  VS
                </motion.span>
              </div>
              <PlayerPanel player={match.player2} isOpponent={true} />
            </div>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => actions.executeArenaRound()}
              className="w-full py-3 rounded-xl bg-fire hover:bg-fire-light text-white font-bold text-lg shadow-lg shadow-fire/30 mb-4"
            >
              执行回合
            </motion.button>

            {match.battleLog.length > 0 && (
              <div className="bg-bg-card rounded-xl p-4 border border-white/5 max-h-40 overflow-y-auto">
                <p className="text-xs text-gray-500 mb-2 flex items-center gap-1">
                  <Timer className="w-3 h-3" />战斗日志
                </p>
                <div className="space-y-1">
                  {match.battleLog.slice().reverse().map((log, i) => (
                    <div key={i} className="text-xs text-gray-400 border-b border-white/5 pb-1">
                      <span className="text-frost">回合 {log.round}:</span>
                      <span className="text-nature ml-2">[{log.p1Skill}] -{log.p1Damage}</span>
                      <span className="text-gray-600 mx-1">vs</span>
                      <span className="text-fire">[{log.p2Skill}] -{log.p2Damage}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {match && isFinished && (
          <motion.div
            key="result"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center py-8"
          >
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className={`text-4xl font-cinzel font-bold mb-4 ${
                isVictory ? 'text-gold' : 'text-fire'
              }`}
              style={isVictory ? { textShadow: '0 0 30px rgba(251,191,36,0.6)' } : { textShadow: '0 0 30px rgba(255,77,42,0.6)' }}
            >
              {isVictory ? '胜利！' : '败北...'}
            </motion.div>

            <div className="bg-bg-card rounded-xl p-5 border border-white/5 mb-4 w-full max-w-sm">
              <p className="text-center text-sm text-gray-400 mb-3">战斗奖励</p>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">积分变化</span>
                  <span className={isVictory ? 'text-nature' : 'text-fire'}>
                    {isVictory ? '+25' : '-15'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">金币</span>
                  <span className="text-gold">{isVictory ? '+100' : '+20'}</span>
                </div>
                {isVictory && match.rewards.materials.length > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">材料</span>
                    <span className="text-nature">{match.rewards.materials.join(', ')}</span>
                  </div>
                )}
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => actions.endArenaMatch()}
              className="px-8 py-2.5 rounded-xl bg-bg-card hover:bg-bg-hover border border-white/10 text-gray-300 font-medium flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              返回大厅
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {arena.matchHistory.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8"
        >
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Timer className="w-5 h-5 text-frost" />
            最近对战
          </h2>
          <div className="space-y-2">
            {arena.matchHistory.slice(-5).reverse().map((m) => {
              const won = m.winner === player.id;
              return (
                <div
                  key={m.id}
                  className={`bg-bg-card rounded-lg px-4 py-3 border flex items-center justify-between ${
                    won ? 'border-nature/20' : 'border-fire/20'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`text-sm font-medium ${won ? 'text-nature' : 'text-fire'}`}>
                      {won ? '胜' : '负'}
                    </span>
                    <span className="text-gray-400 text-sm">vs {m.player2.name}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    <span>回合 {m.round}</span>
                    <span className={won ? 'text-nature' : 'text-fire'}>
                      {won ? '+25' : '-15'} 分
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
}
