export const kpis = [
  { key: "balance", label: "Balance", value: 2190.19, delta: "+8.24%", up: true, icon: "Wallet" },
  { key: "income",   label: "Income",   value:   21.30, delta: "+2.40%", up: true, icon: "ArrowDownLeft" },
  { key: "savings",  label: "Savings",  value: 1875.10, delta: "+12.1%", up: true, icon: "PiggyBank" },
  { key: "expenses", label: "Expenses",value:   19.12, delta: "-3.10%", up: false, icon: "ArrowUpRight" },
];

export const lineSeries = [
  { day: "01", income: 1200, expense: 800 },
  { day: "05", income: 1800, expense: 1200 },
  { day: "10", income: 2200, expense: 1600 },
  { day: "15", income: 1900, expense: 2100 },
  { day: "20", income: 2600, expense: 1800 },
  { day: "25", income: 3200, expense: 2200 },
  { day: "30", income: 3800, expense: 2400 },
];

export const donutSeries = [
  { name: "Shopping",     value: 42, color: "#4F46E5" },
  { name: "Workplace",    value: 26, color: "#818CF8" },
  { name: "Food",         value: 18, color: "#C7D2FE" },
  { name: "Entertainments", value: 14, color: "#E0E7FF" },
];

export const transactions = [
  { id: 1, name: "Cameron Williamson", desc: "Figma",        date: "10/02/22", time: "10:27:19 AM", amount: -17.32, status: "Pending"   , avatar: "https://i.pravatar.cc/40?img=11" },
  { id: 2, name: "Courtney Henry",     desc: "Netflix",      date: "11/02/22", time: "12:22:21 AM", amount:  9.21, status: "Completed", avatar: "https://i.pravatar.cc/40?img=5"  },
  { id: 3, name: "Eleanor Pena",        desc: "Spotify",      date: "10/01/22", time: "10:11:39 AM", amount: -14.99, status: "Completed", avatar: "https://i.pravatar.cc/40?img=9"  },
  { id: 4, name: "Kristin Watson",      desc: "Upwork",       date: "09/30/22", time: "09:02:11 PM", amount: 240.00, status: "Completed", avatar: "https://i.pravatar.cc/40?img=17" },
  { id: 5, name: "Robert Fox",          desc: "Starbucks",    date: "09/29/22", time: "08:45:02 AM", amount:  -6.50, status: "Pending"   , avatar: "https://i.pravatar.cc/40?img=15" },
];

export const quickTransfer = [
  "https://i.pravatar.cc/40?img=12",
  "https://i.pravatar.cc/40?img=32",
  "https://i.pravatar.cc/40?img=20",
  "https://i.pravatar.cc/40?img=47",
];
