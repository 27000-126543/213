## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        A["React SPA"] --> B["页面组件"]
        A --> C["状态管理 Zustand"]
        A --> D["路由 React Router"]
    end
    subgraph "数据层"
        E["Mock数据服务"] --> F["游戏状态 Store"]
        E --> G["模拟引擎"]
    end
    subgraph "工具层"
        H["元素计算引擎"] --> I["研究概率计算"]
        H --> J["培育品质计算"]
        H --> K["匹配算法"]
        L["PDF生成器"]
        M["图表引擎"]
    end
    B --> E
    C --> F
    F --> H
```

## 2. 技术说明
- **前端**：React@18 + TypeScript + Tailwind CSS@3 + Vite
- **初始化工具**：vite-init (react-ts 模板)
- **后端**：无（纯前端 Mock 数据模拟）
- **数据库**：无（使用 Zustand 状态管理 + localStorage 持久化）
- **图表**：Recharts（产出曲线、均价图）
- **PDF生成**：jsPDF + html2canvas
- **动画**：Framer Motion
- **图标**：lucide-react

## 3. 路由定义
| 路由 | 用途 |
|------|------|
| `/` | 总览大厅 - 法师塔全景和快速导航 |
| `/tower/:element` | 元素区详情（:element 为 fire/frost/nature/shadow） |
| `/market` | 交易市场 |
| `/arena` | 元素竞技场 |
| `/guild` | 公会圣殿 |
| `/events` | 世界事件 - 元素风暴 |
| `/leaderboard` | 排行榜与报告 |

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    "Player" ||--o{ "ElementZone" : "拥有"
    "Player" ||--o{ "Creature" : "拥有"
    "Player" ||--o{ "Recipe" : "已解锁"
    "Player" ||--o{ "Transaction" : "参与"
    "Player" ||--o{ "ArenaMatch" : "参加"
    "Player" }o--|| "Guild" : "所属"
    "ElementZone" ||--|| "ResearchTable" : "包含"
    "ElementZone" ||--|| "CultivationRoom" : "包含"
    "ElementZone" ||--|| "EnergyCore" : "包含"
    "ElementZone" }o--|| "ElementType" : "类型"
    "ElementType" {
        string "id"
        string "name"
        string "color"
    }
    "ResearchTable" {
        int "level"
        float "progress"
        float "successRate"
        json "currentResearch"
    }
    "CultivationRoom" {
        int "level"
        float "temperature"
        float "humidity"
        float "magicConcentration"
        json "currentCultivation"
    }
    "EnergyCore" {
        int "level"
        float "currentEnergy"
        float "maxEnergy"
    }
    "Creature" {
        string "id"
        string "name"
        string "elementType"
        int "quality"
        boolean "isMutated"
        json "skills"
        int "combatPower"
    }
    "Recipe" {
        string "id"
        string "name"
        string "elementType"
        json "requirements"
        json "output"
    }
    "Transaction" {
        string "id"
        string "itemType"
        float "price"
        string "sellerId"
        string "buyerId"
        datetime "timestamp"
    }
    "Guild" {
        string "id"
        string "name"
        int "sanctuaryLevel"
        json "upgradeRequirements"
    }
    "ArenaMatch" {
        string "id"
        string "player1Id"
        string "player2Id"
        string "result"
        int "ratingChange"
    }
```

## 5. 核心算法

### 5.1 研究概率计算
- 基础成功率 = 30% + 研究台等级 × 5%
- 碎片投入加成 = min(碎片数量 / 基础需求 × 20%, 20%)
- 魔力精华加成 = min(精华数量 / 基础需求 × 15%, 15%)
- 公会加成 = 公会圣殿等级 × 3%
- 最终成功率 = min(基础成功率 + 碎片投入加成 + 魔力精华加成 + 公会加成, 95%)

### 5.2 培育品质计算
- 基础品质 = 配方基础品质（1-5星）
- 温度匹配度 = 1 - |实际温度 - 最佳温度| / 100
- 湿度匹配度 = 1 - |实际湿度 - 最佳湿度| / 100
- 浓度加成 = 魔力浓度 / 100 × 0.5
- 综合品质 = 基础品质 × (0.5 + 温度匹配度 × 0.2 + 湿度匹配度 × 0.2 + 浓度加成 × 0.1)
- 变异概率 = 5% + (综合品质 > 4 ? 10% : 0%) + 公会加成

### 5.3 竞技场匹配算法
- 匹配范围 = 自身综合战力 ± 10%
- 优先匹配战力最接近的对手
- 等待超时后扩大匹配范围至 ±20%

### 5.4 交易定价建议
- 近7天同类成交均价 = SUM(成交价) / COUNT
- 建议区间 = 均价 × 0.7 ~ 均价 × 1.3
- 无历史数据时使用系统基础定价

## 6. 状态管理结构（Zustand Store）

```
GameStore
├── player: PlayerState（玩家基础信息、资源）
├── zones: Record<ElementType, ZoneState>（四元素区状态）
├── creatures: Creature[]（拥有的生物列表）
├── recipes: Recipe[]（已解锁配方）
├── market: MarketState（市场数据、交易列表）
├── arena: ArenaState（竞技场状态、匹配信息）
├── guild: GuildState（公会信息、圣殿状态）
├── events: EventState（当前世界事件）
├── leaderboard: LeaderboardState（排行榜数据）
└── actions: GameActions（所有状态操作方法）
```
