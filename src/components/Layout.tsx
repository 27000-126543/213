import { NavLink, useLocation, Outlet } from 'react-router-dom';
import { Flame, Snowflake, Leaf, Moon, ShoppingBag, Swords, Castle, CloudLightning, Trophy, Home } from 'lucide-react';
import { useGameStore } from '@/store/gameStore';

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

export default function Layout() {
  const location = useLocation();
  const player = useGameStore((s) => s.player);
  const announcements = useGameStore((s) => s.announcements);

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
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 bg-gold/10 border border-gold/30 rounded-full px-3 py-1">
              <span className="text-gold text-sm">💰</span>
              <span className="text-gold text-sm font-semibold">{player.gold.toLocaleString()}</span>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto z-10 p-6">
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
    </div>
  );
}
