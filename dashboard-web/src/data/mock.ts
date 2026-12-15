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
export const industryKpis = [
  { key: "cagr",   label: "市场规模 CAGR",    value:  77.83, delta: "2020-2024", up: true,  icon: "TrendingUp" },
  { key: "cr4",    label: "行业集中度 CR4",    value:  83.5,  delta: "2024",       up: true,  icon: "BarChart3" },
  { key: "margin-byd", label: "比亚迪平均毛利率", value: 17.7, delta: "+5.9%",    up: true,  icon: "Wallet" },
  { key: "margin-tsla", label: "特斯拉平均毛利率", value: 21.12, delta: "-3.4%",  up: false, icon: "ArrowUpRight" },
];

export const industryLine = [
  { day: "2020", income:  128.0, expense:  80.0 },
  { day: "2021", income:  352.0, expense: 200.0 },
  { day: "2022", income:  680.0, expense: 380.0 },
  { day: "2023", income:  980.0, expense: 520.0 },
  { day: "2024", income: 1280.0, expense: 680.0 },
];

export const industryDonut = [
  { name: "比亚迪",    value: 32.0, color: "#4F46E5" },
  { name: "特斯拉中国", value: 22.5, color: "#818CF8" },
  { name: "吉利",      value: 15.2, color: "#C7D2FE" },
  { name: "其他",      value: 30.3, color: "#E0E7FF" },
];

export const industryTxns = [
  { id: 1, name: "比亚迪",   desc: "2024年报 销量",     date: "2024-12", time: "全年", amount: 128.7, status: "Completed", avatar: "https://ui-avatars.com/api/?name=BYD&background=4F46E5&color=fff" },
  { id: 2, name: "特斯拉",   desc: "2024年报 中国区",    date: "2024-12", time: "全年", amount:  82.1, status: "Completed", avatar: "https://ui-avatars.com/api/?name=TSLA&background=111&color=fff" },
  { id: 3, name: "中汽协",   desc: "2024 行业统计公报",  date: "2025-01", time: "—",    amount:   0.0, status: "Completed", avatar: "https://ui-avatars.com/api/?name=CAAM&background=64748B&color=fff" },
  { id: 4, name: "乘联会",   desc: "2024 月度销量数据",  date: "2024-12", time: "—",    amount:   0.0, status: "Pending",   avatar: "https://ui-avatars.com/api/?name=CPCA&background=F59E0B&color=fff" },
  { id: 5, name: "工信部",   desc: "新能源汽车产业规划",   date: "2024-03", time: "—",    amount:   0.0, status: "Completed", avatar: "https://ui-avatars.com/api/?name=MIIT&background=10B981&color=fff" },
];
