import { useState, useMemo } from 'react';
import { useGameStore, useGameActions } from '@/store/gameStore';
import { motion } from 'framer-motion';
import { ELEMENT_CONFIGS, MARKET_PRICE_HISTORY } from '@/data/mockData';
import { calcSuggestedPrice } from '@/engine/calculations';
import { ShoppingBag, Search, Tag, Coins, Plus, X } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

type FilterTab = 'all' | 'fragment' | 'recipe' | 'creature';

const FILTER_TABS: { key: FilterTab; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'fragment', label: '元素碎片' },
  { key: 'recipe', label: '配方卷轴' },
  { key: 'creature', label: '培育生物' },
];

export default function Market() {
  const player = useGameStore((s) => s.player);
  const market = useGameStore((s) => s.market);
  const transactions = useGameStore((s) => s.transactions);
  const actions = useGameActions();

  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showListModal, setShowListModal] = useState(false);
  const [listItemType, setListItemType] = useState<'fragment' | 'recipe' | 'creature'>('fragment');
  const [listPrice, setListPrice] = useState(100);

  const filteredListings = useMemo(() => {
    return market.filter((item) => {
      if (activeFilter !== 'all' && item.itemType !== activeFilter) return false;
      if (searchTerm && !item.itemName.includes(searchTerm) && !item.sellerName.includes(searchTerm)) return false;
      return true;
    });
  }, [market, activeFilter, searchTerm]);

  const qualityToStars = (q: number) => {
    const full = Math.floor(q);
    const half = q - full >= 0.5 ? 1 : 0;
    return '★'.repeat(full) + (half ? '☆' : '') + '☆'.repeat(Math.max(0, 5 - full - half));
  };

  const formatTime = (ts: number) => {
    const diff = Math.floor((Date.now() - ts) / 60000);
    if (diff < 60) return `${diff}分钟前`;
    if (diff < 1440) return `${Math.floor(diff / 60)}小时前`;
    return `${Math.floor(diff / 1440)}天前`;
  };

  const handleList = () => {
    const elements: ('fire' | 'frost' | 'nature' | 'shadow')[] = ['fire', 'frost', 'nature', 'shadow'];
    const randomElement = elements[Math.floor(Math.random() * 4)];
    actions.listItemOnMarket({
      id: `ml-${Date.now()}`,
      itemType: listItemType,
      itemName: listItemType === 'fragment' ? `${ELEMENT_CONFIGS[randomElement].name}碎片×10` : listItemType === 'recipe' ? '测试配方' : '测试生物',
      element: randomElement,
      price: listPrice,
      suggestedMin: Math.floor(listPrice * 0.7),
      suggestedMax: Math.ceil(listPrice * 1.3),
      sellerId: player.id,
      sellerName: player.name,
      quantity: 1,
      listedAt: Date.now(),
    });
    setShowListModal(false);
  };

  return (
    <div className="min-h-screen bg-bg-primary text-white font-body p-4 pb-24">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <ShoppingBag className="w-7 h-7 text-gold" />
          <h1 className="text-2xl font-cinzel font-bold">交易市场</h1>
        </div>
        <div className="flex items-center gap-2 bg-bg-card px-4 py-2 rounded-lg">
          <Coins className="w-5 h-5 text-gold" />
          <span className="text-gold font-bold text-lg">{player.gold.toLocaleString()}</span>
        </div>
      </div>

      <div className="flex gap-2 mb-4">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveFilter(tab.key)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
              activeFilter === tab.key
                ? 'bg-fire text-white shadow-lg shadow-fire/30'
                : 'bg-bg-card text-gray-400 hover:bg-bg-hover'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="搜索物品或卖家..."
          className="w-full bg-bg-card rounded-lg pl-10 pr-4 py-2.5 text-sm outline-none border border-transparent focus:border-fire/40 transition-colors"
        />
      </div>

      <div className="flex gap-6">
        <div className="flex-1">
          <div className="grid grid-cols-3 gap-4">
            {filteredListings.map((item) => {
              const config = ELEMENT_CONFIGS[item.element];
              const avg = (item.suggestedMin + item.suggestedMax) / 2;
              const range = calcSuggestedPrice(avg);
              const inRange = item.price >= range.min && item.price <= range.max;
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-bg-card rounded-xl p-4 border border-white/5 hover:border-white/10 transition-all"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-white">{item.itemName}</span>
                    <span
                      className="text-xs px-2 py-0.5 rounded-full font-medium"
                      style={{
                        color: config.color,
                        backgroundColor: config.color + '18',
                        border: `1px solid ${config.color}40`,
                      }}
                    >
                      {config.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 mb-1">
                    <Tag className="w-3.5 h-3.5 text-gray-500" />
                    <span className="text-xs text-gray-500">{item.sellerName} · ×{item.quantity}</span>
                  </div>
                  {item.itemType === 'creature' && item.quality !== undefined && (
                    <div className="text-xs mb-1" style={{ color: config.color }}>
                      {qualityToStars(item.quality)}
                      {item.isMutated && <span className="ml-1 text-shadow font-bold">变异</span>}
                    </div>
                  )}
                  <div className="flex items-center gap-1 mb-3">
                    <Coins className="w-3.5 h-3.5 text-gold" />
                    <span className="text-gold font-bold">{item.price}</span>
                    <span className={`text-xs ml-1 ${inRange ? 'text-nature' : 'text-fire'}`}>
                      {inRange ? '合理' : '偏离'}
                    </span>
                  </div>
                  <div className="text-xs text-gray-600 mb-3">建议价: {item.suggestedMin} ~ {item.suggestedMax}</div>
                  <button
                    onClick={() => actions.buyFromMarket(item.id)}
                    disabled={player.gold < item.price}
                    className={`w-full py-1.5 rounded-lg text-sm font-medium transition-all ${
                      player.gold >= item.price
                        ? 'btn-fire bg-fire hover:bg-fire-light text-white'
                        : 'bg-bg-hover text-gray-600 cursor-not-allowed'
                    }`}
                  >
                    购买
                  </button>
                </motion.div>
              );
            })}
          </div>
          {filteredListings.length === 0 && (
            <div className="text-center text-gray-600 py-16">暂无符合条件的商品</div>
          )}
        </div>

        <div className="w-72 shrink-0">
          <div className="bg-bg-card rounded-xl p-4 border border-white/5 sticky top-4">
            <div className="flex items-center gap-2 mb-4">
              <Tag className="w-4 h-4 text-fire" />
              <h3 className="font-semibold text-sm">7日均价走势</h3>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={MARKET_PRICE_HISTORY}>
                <XAxis dataKey="day" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} width={35} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1a1f35', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }}
                  labelStyle={{ color: '#9ca3af' }}
                />
                <Line type="monotone" dataKey="fire" stroke="#ff4d2a" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="frost" stroke="#00d4ff" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="nature" stroke="#2aff6e" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="shadow" stroke="#a855f7" strokeWidth={2} dot={false} />
              </LineChart>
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
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <ShoppingBag className="w-5 h-5 text-gold" />
          全服成交公告
        </h2>
        <div className="bg-bg-card rounded-xl border border-white/5 divide-y divide-white/5">
          {transactions.slice(0, 8).map((tx) => (
            <div key={tx.id} className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-3">
                <span className={`text-sm ${tx.isRare ? 'text-gold font-bold' : 'text-gray-300'}`}>
                  {tx.isRare && '✦ '}{tx.itemName}
                </span>
                <span className="text-xs text-gray-600">{tx.buyerName} ← {tx.sellerName}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-gold text-sm font-medium">{tx.price} 金</span>
                <span className="text-xs text-gray-600">{formatTime(tx.timestamp)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setShowListModal(true)}
        className="fixed bottom-8 right-8 bg-fire hover:bg-fire-light text-white px-5 py-3 rounded-full font-medium shadow-lg shadow-fire/40 flex items-center gap-2 z-50"
      >
        <Plus className="w-5 h-5" />
        上架物品
      </motion.button>

      {showListModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={() => setShowListModal(false)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-bg-card rounded-2xl p-6 w-96 border border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">上架物品</h3>
              <button onClick={() => setShowListModal(false)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4 mb-6">
              <div>
                <label className="text-sm text-gray-400 mb-1 block">物品类型</label>
                <select
                  value={listItemType}
                  onChange={(e) => setListItemType(e.target.value as 'fragment' | 'recipe' | 'creature')}
                  className="w-full bg-bg-hover rounded-lg px-3 py-2 text-sm outline-none border border-white/10"
                >
                  <option value="fragment">元素碎片</option>
                  <option value="recipe">配方卷轴</option>
                  <option value="creature">培育生物</option>
                </select>
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-1 block">价格（金币）</label>
                <input
                  type="number"
                  value={listPrice}
                  onChange={(e) => setListPrice(Number(e.target.value))}
                  className="w-full bg-bg-hover rounded-lg px-3 py-2 text-sm outline-none border border-white/10"
                  min={1}
                />
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowListModal(false)}
                className="flex-1 py-2 rounded-lg bg-bg-hover text-gray-400 hover:text-white transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleList}
                className="flex-1 py-2 rounded-lg bg-fire hover:bg-fire-light text-white font-medium transition-colors"
              >
                确认上架
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
