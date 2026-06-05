import { useEffect } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { useGameStore, useGameActions } from '@/store/gameStore';
import { Home, Flame, Snowflake, Leaf, Moon, ShoppingBag, Swords, Castle, CloudLightning, Trophy, X, Bell, Check, Info, Coins, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const navItems = [
  { to: '/', icon: Home, label: '首页', color: 'text-gold', hoverBg: 'hover:bg-gold/10' },
  { to: '/tower/fire', icon: Flame, label: '火焰塔', color: 'text-fire', hoverBg: 'hover:bg-fire/10' },
  { to: '/tower/frost', icon: Snowflake, label: '冰霜塔', color: 'text-frost', hoverBg: 'hover:bg-frost/10' },
  { to: '/tower/nature', icon: Leaf, label: '自然塔', color: 'text-nature', hoverBg: 'hover:bg-nature/10' },
  { to: '/tower/shadow', icon: Moon, label: '暗影塔', color: 'text-shadow', hoverBg: 'hover:bg-shadow/10' },
  { to: '/market', icon: ShoppingBag, label: '市场', color: 'text-gold', hoverBg: 'hover:bg-gold/10' },
  { to: '/arena', icon: Swords, label: '竞技场', color: 'text-fire-light', hoverBg: 'hover:bg-fire/10' },
  { to: '/guild', icon: Castle, label: '公会', color: 'text-nature-light', hoverBg: 'hover:bg-nature/10' },
  { to: '/events', icon: CloudLightning, label: '事件', color: 'text-frost-light', hoverBg: 'hover:bg-frost/10' },
  { to: '/leaderboard', icon: Trophy, label: '排行榜', color: 'text-gold', hoverBg: 'hover:bg-gold/10' },
];

const notificationIcons = {
  success: Check,
  failure: X,
  mutation: Sparkles,
  trade: Coins,
  arena: Swords,
  info: Info,
};

const notificationColors = {
  success: 'text-green-400 bg-green-500/10 border-green-500/30',
  failure: 'text-red-400 bg-red-500/10 border-red-500/30',
  mutation: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
  trade: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30',
  arena: 'text-fire bg-fire/10 border-fire/30',
  info: 'text-blue-400 bg-blue-500/10 border-blue-500/30',
};

const elementColors = {
  fire: 'text-fire bg-fire/15 border-fire/40',
  frost: 'text-frost bg-frost/15 border-frost/40',
  nature: 'text-nature bg-nature/15 border-nature/40',
  shadow: 'text-shadow bg-shadow/15 border-shadow/40',
};

export default function Layout() {
  const location = useLocation();
  const actions = useGameActions();
  const player = useGameStore((s) => s.player);
  const announcements = useGameStore((s) => s.announcements);
  const notifications = useGameStore((s) => s.notifications);
  const currentStorm = useGameStore((s) => s.currentStorm);

  useEffect(() => {
    const tickInterval = setInterval(() => {
      actions.tick();
    }, 1000);

    const leaderboardInterval = setInterval(() => {
      actions.generateLeaderboard();
    }, 10000);

    return () => {
      clearInterval(tickInterval);
      clearInterval(leaderboardInterval);
    };
  }, [actions]);

  useEffect(() => {
    notifications.forEach((notif) => {
      const timer = setTimeout(() => {
        actions.dismissNotification(notif.id);
      }, 5000);
      return () => clearTimeout(timer);
    });
  }, [notifications, actions]);

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const getActiveBg = (item: (typeof navItems)[number]) => {
    const colorMap: Record<string, string> = {
      'text-fire': 'bg-fire/15 border-fire/40',
      'text-frost': 'bg-frost/15 border-frost/40',
      'text-nature': 'bg-nature/15 border-nature/40',
      'text-shadow': 'bg-shadow/15 border-shadow/40',
      'text-gold': 'bg-gold/15 border-gold/40',
      'text-fire-light': 'bg-fire/15 border-fire/40',
      'text-nature-light': 'bg-nature/15 border-nature/40',
      'text-frost-light': 'bg-frost/15 border-frost/40',
    };
    return colorMap[item.color] || 'bg-white/10 border-white/20';
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-bg-primary font-body text-slate-200">
      <aside className="flex w-[72px] flex-col items-center bg-[#0d1117] border-r border-white/5 py-4 shrink-0">
        <div className="mb-6 font-cinzel text-xs font-bold text-gold animate-glow-pulse text-center leading-tight">
          元素<br/>法师塔
        </div>
        <nav className="flex flex-1 flex-col items-center gap-1.5 w-full px-1.5">
          {navItems.map((item) => {
            const active = isActive(item.to);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={`
                  flex flex-col items-center justify-center w-full py-2 rounded-lg
                  border transition-all duration-200
                  ${active
                    ? `${getActiveBg(item)} ${item.color}`
                    : `border-transparent text-slate-500 ${item.hoverBg} hover:text-slate-300`
                  }
                `}
              >
                <item.icon size={20} />
                <span className="text-[10px] mt-0.5 truncate w-full text-center">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>

      <div className="flex flex-1 flex-col overflow-hidden relative">
        <div className="particle-bg" />

        <header className="flex items-center justify-between px-6 py-3 bg-bg-secondary/80 backdrop-blur border-b border-white/5 z-10 shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{player.avatar}</span>
            <div>
              <p className="text-sm font-semibold text-slate-100">{player.name}</p>
              <p className="text-xs text-slate-400">Lv.{player.level}</p>
            </div>
            {currentStorm && (
              <div className={`ml-4 flex items-center gap-1.5 px-3 py-1 rounded-full border ${elementColors[currentStorm.type as keyof typeof elementColors]}`}>
                <CloudLightning size={14} />
                <span className="text-xs font-medium">{currentStorm.name}</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 bg-gold/10 border border-gold/30 rounded-full px-3 py-1">
              <span className="text-gold text-sm">💰</span>
              <span className="text-gold text-sm font-semibold">{player.gold.toLocaleString()}</span>
            </div>
            <div className="relative">
              <Bell size={20} className="text-slate-400" />
              {notifications.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-fire text-white text-[10px] rounded-full flex items-center justify-center">
                  {notifications.length}
                </span>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto z-10 p-6 bg-bg-primary/50">
          <Outlet />
        </main>

        <footer className="shrink-0 bg-bg-secondary/90 border-t border-white/5 z-10 overflow-hidden h-8 flex items-center">
          <div className="animate-marquee whitespace-nowrap text-xs text-slate-400">
            {announcements.map((a, i) => (
              <span key={i} className="mx-8">{a}</span>
            ))}
          </div>
        </footer>
      </div>

      <div className="fixed top-20 right-4 z-50 flex flex-col gap-2 w-80">
        <AnimatePresence>
          {notifications.map((notif) => {
            const Icon = notificationIcons[notif.type as keyof typeof notificationIcons] || Info;
            const colorClass = notificationColors[notif.type as keyof typeof notificationColors] || notificationColors.info;
            return (
              <motion.div
                key={notif.id}
                initial={{ opacity: 0, x: 100, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 100, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                className={`relative p-3 rounded-lg border backdrop-blur-sm ${colorClass} ${notif.type === 'mutation' ? 'shadow-lg shadow-purple-500/20' : ''}`}
              >
                <button
                  onClick={() => actions.dismissNotification(notif.id)}
                  className="absolute top-1.5 right-1.5 text-slate-400 hover:text-white transition-colors"
                >
                  <X size={14} />
                </button>
                <div className="flex items-start gap-2">
                  <Icon size={18} className={notif.type === 'mutation' ? 'animate-pulse' : ''} />
                  <div className="flex-1 pr-4">
                    <p className="text-sm font-medium">{notif.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{notif.message}</p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
