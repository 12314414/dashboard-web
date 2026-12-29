import {
  marketSize,
  cagrValue,
  cr4Value,
  bydMargin,
  teslaMargin,
} from "./industry";

// ---------- 财务个人模式（finance）mock ----------
export const financeKpis = [
  { key: "balance", label: "Balance",  value: 2190.19, delta: "+8.24%",  up: true,  icon: "Wallet" },
  { key: "income",  label: "Income",    value:   21.30, delta: "+2.40%",  up: true,  icon: "ArrowDownLeft" },
  { key: "savings", label: "Savings",  value: 1875.10, delta: "+12.1%", up: true,  icon: "PiggyBank" },
  { key: "expenses",label: "Expenses", value:   19.12, delta: "-3.10%",  up: false, icon: "ArrowUpRight" },
];

export const financeLine = [
  { day: "01", income: 1200, expense: 800 },
  { day: "05", income: 1800, expense: 1200 },
  { day: "10", income: 2200, expense: 1600 },
  { day: "15", income: 1900, expense: 2100 },
  { day: "20", income: 2600, expense: 1800 },
  { day: "25", income: 3200, expense: 2200 },
  { day: "30", income: 3800, expense: 2400 },
];

export const financeDonut = [
  { name: "Shopping",     value: 42, color: "#4F46E5" },
  { name: "Workplace",    value: 26, color: "#818CF8" },
  { name: "Food",        value: 18, color: "#C7D2FE" },
  { name: "Entertainments", value: 14, color: "#E0E7FF" },
];

export const financeTxns = [
  { id: 1, name: "Cameron Williamson", desc: "Figma",        date: "10/02/22", time: "10:27:19 AM", amount: -17.32, status: "Pending",    avatar: "https://i.pravatar.cc/40?img=11" },
  { id: 2, name: "Courtney Henry",     desc: "Netflix",      date: "11/02/22", time: "12:22:21 AM", amount:   9.21, status: "Completed",  avatar: "https://i.pravatar.cc/40?img=5"  },
  { id: 3, name: "Eleanor Pena",       desc: "Spotify",      date: "10/01/22", time: "10:11:39 AM", amount: -14.99, status: "Completed",  avatar: "https://i.pravatar.cc/40?img=9"  },
  { id: 4, name: "Kristin Watson",     desc: "Upwork",       date: "09/30/22", time: "09:02:11 PM", amount: 240.00, status: "Completed",  avatar: "https://i.pravatar.cc/40?img=17" },
  { id: 5, name: "Robert Fox",        desc: "Starbucks",    date: "09/29/22", time: "08:45:02 AM", amount:  -6.50, status: "Pending",    avatar: "https://i.pravatar.cc/40?img=15" },
];

export const quickTransfer = [
  "https://i.pravatar.cc/40?img=12",
  "https://i.pravatar.cc/40?img=32",
  "https://i.pravatar.cc/40?img=20",
  "https://i.pravatar.cc/40?img=47",
];

// ---------- 新能源行业模式（industry）mock（对应 Python 后端真实计算值） ----------
// 行业模式：全部由 data/industry.ts 现算，禁止硬编码结果
export const industryKpis = [
  {
    key: "cagr",
    label: "市场规模 CAGR",
    value: cagrValue,
    delta: `${marketSize[0].year}-${marketSize[marketSize.length - 1].year}`,
    up: true,
    icon: "TrendingUp",
  },
  { key: "cr4", label: "行业集中度 CR4", value: cr4Value, delta: "2024", up: true, icon: "BarChart3" },
  {
    key: "margin-byd",
    label: "比亚迪平均毛利率",
    value: bydMargin.value,
    delta: "+5.9pp",
    up: true,
    icon: "Wallet",
  },
  {
    key: "margin-tsla",
    label: "特斯拉平均毛利率",
    value: teslaMargin.value,
    delta: "-7.2pp",
    up: false,
    icon: "ArrowUpRight",
  },
];

export const industryLine = marketSize.map((r) => ({
  day: String(r.year),
  // 十亿元 → 亿元，与页面文案口径一致
  income: r.sizeBillionYuan * 10,
  expense: Math.round(r.salesMillion * 100),
}));

export const industryDonut = [
  { name: "比亚迪", value: 25.4, color: "#4F46E5" },
  { name: "吉利新能源", value: 5.4, color: "#818CF8" },
  { name: "特斯拉中国", value: 5.1, color: "#C7D2FE" },
  { name: "其他", value: 64.1, color: "#E0E7FF" },
];

export const industryTxns = [
  { id: 1, name: "比亚迪",     desc: "2024 年销量", date: "2024-12", time: "全年", amount: 3.27, status: "Completed", avatar: "https://ui-avatars.com/api/?name=BYD&background=4F46E5&color=fff" },
  { id: 2, name: "吉利新能源", desc: "2024 年销量", date: "2024-12", time: "全年", amount: 0.70, status: "Completed", avatar: "https://ui-avatars.com/api/?name=GEELY&background=818CF8&color=fff" },
  { id: 3, name: "特斯拉中国", desc: "2024 年销量", date: "2024-12", time: "全年", amount: 0.66, status: "Completed", avatar: "https://ui-avatars.com/api/?name=TSLA&background=111&color=fff" },
  { id: 4, name: "长安新能源", desc: "2024 年销量", date: "2024-12", time: "全年", amount: 0.62, status: "Pending",   avatar: "https://ui-avatars.com/api/?name=CHANGAN&background=F59E0B&color=fff" },
  { id: 5, name: "奇瑞新能源", desc: "2024 年销量", date: "2024-12", time: "全年", amount: 0.55, status: "Pending",   avatar: "https://ui-avatars.com/api/?name=CHERY&background=10B981&color=fff" },
];
