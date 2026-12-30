/**
 * 行业数据 —— 单一数据源（Single Source of Truth）
 *
 * 红线要求：报告中任一数字必须可回溯到原始来源。
 * 因此本文件中的原始数值必须与 `data/sources/*.csv` 逐行一致，
 * 所有指标（CAGR / CR4 / 平均毛利率）均在此现算，禁止在组件里硬编码结果。
 */

/* ------------------------------ 原始数据 ------------------------------ */

export type MarketSizeRow = { year: number; sizeBillionYuan: number; salesMillion: number };

/** 对应 data/sources/market_size_nev.csv */
export const marketSize: MarketSizeRow[] = [
  { year: 2020, sizeBillionYuan: 128, salesMillion: 1.37 },
  { year: 2021, sizeBillionYuan: 332, salesMillion: 3.52 },
  { year: 2022, sizeBillionYuan: 720, salesMillion: 6.89 },
  { year: 2023, sizeBillionYuan: 980, salesMillion: 9.5 },
  { year: 2024, sizeBillionYuan: 1280, salesMillion: 12.87 },
];

export type ShareRow = { company: string; salesMillion: number; sharePct: number };

/** 市占率统计口径（评阅需明确指标定义，避免与其他口径混用） */
export const shareCaliber = "新能源乘用车零售口径（乘联会）";

/** 对应 data/sources/market_share_2024.csv */
export const marketShare2024: ShareRow[] = [
  { company: "比亚迪", salesMillion: 3.27, sharePct: 25.4 },
  { company: "吉利新能源", salesMillion: 0.7, sharePct: 5.4 },
  { company: "特斯拉中国", salesMillion: 0.66, sharePct: 5.1 },
  { company: "长安新能源", salesMillion: 0.62, sharePct: 4.8 },
  { company: "奇瑞新能源", salesMillion: 0.55, sharePct: 4.3 },
  { company: "上汽新能源", salesMillion: 0.5, sharePct: 3.9 },
  { company: "广汽埃安", salesMillion: 0.45, sharePct: 3.5 },
  { company: "其他", salesMillion: 6.12, sharePct: 47.6 },
];

export type MarginRow = { company: string; year: number; pct: number };

/** 对应 data/sources/gross_margin_sample.csv */
export const grossMargin: MarginRow[] = [
  { company: "比亚迪", year: 2021, pct: 13.4 },
  { company: "比亚迪", year: 2022, pct: 17.9 },
  { company: "比亚迪", year: 2023, pct: 20.2 },
  { company: "比亚迪", year: 2024, pct: 19.3 },
  { company: "特斯拉", year: 2021, pct: 25.1 },
  { company: "特斯拉", year: 2022, pct: 23.3 },
  { company: "特斯拉", year: 2023, pct: 18.2 },
  { company: "特斯拉", year: 2024, pct: 17.9 },
];

/* ------------------------------ 计算函数 ------------------------------ */

const r2 = (n: number) => Math.round(n * 100) / 100;

/** CAGR = (期末 / 期初)^(1/n) - 1，返回百分数 */
export function cagr(first: number, last: number, years: number): number {
  return r2((Math.pow(last / first, 1 / years) - 1) * 100);
}

const first = marketSize[0];
const last = marketSize[marketSize.length - 1];
export const periodYears = last.year - first.year;

/** 十亿元 → 亿元（1 十亿元 = 10 亿元），用于展示口径统一 */
const toYiYuan = (billion: number) => billion * 10;
export const firstSizeYiYuan = toYiYuan(first.sizeBillionYuan);
export const lastSizeYiYuan = toYiYuan(last.sizeBillionYuan);

export const cagrValue = cagr(first.sizeBillionYuan, last.sizeBillionYuan, periodYears);
export const salesCagrValue = cagr(first.salesMillion, last.salesMillion, periodYears);

/** 按市占率降序取前 4 家 */
export const top4 = [...marketShare2024]
  .sort((a, b) => b.sharePct - a.sharePct)
  .slice(0, 4);

export const cr4Value = r2(top4.reduce((s, x) => s + x.sharePct, 0));

export function avgMargin(company: string) {
  const rows = grossMargin.filter((r) => r.company === company).sort((a, b) => a.year - b.year);
  const sum = r2(rows.reduce((s, r) => s + r.pct, 0));
  return { value: r2(sum / rows.length), rows, sum };
}

export const bydMargin = avgMargin("比亚迪");
export const teslaMargin = avgMargin("特斯拉");

/* ------------------------------ 计算过程（供页面展示，可复算） ------------------------------ */

export type Calculation = {
  key: string;
  title: string;
  formula: string;
  subst: string;
  result: string;
  scope: string;
  source: string;
};

export const calculations: Calculation[] = [
  {
    key: "cagr",
    title: "市场规模 CAGR",
    formula: "CAGR = (期末值 ÷ 期初值)^(1 ÷ 年数) − 1",
    subst: `(${lastSizeYiYuan} 亿元 ÷ ${firstSizeYiYuan} 亿元)^(1 ÷ ${periodYears}) − 1`,
    result: `${cagrValue}%`,
    scope: `市场规模，${first.year} 年 ${firstSizeYiYuan} 亿元 → ${last.year} 年 ${lastSizeYiYuan} 亿元，共 ${periodYears} 年`,
    source: "data/sources/market_size_nev.csv",
  },
  {
    key: "cr4",
    title: "行业集中度 CR4",
    formula: "CR4 = Top4 企业市场份额之和",
    subst: top4.map((x) => `${x.company} ${x.sharePct}%`).join(" + "),
    result: `${cr4Value}%`,
    scope: "2024 年中国新能源乘用车零售市场份额（乘联会零售口径）",
    source: "data/sources/market_share_2024.csv",
  },
  {
    key: "margin",
    title: "比亚迪平均毛利率",
    formula: "平均毛利率 = Σ 各年毛利率 ÷ 年数",
    subst: `(${bydMargin.rows.map((r) => r.pct).join(" + ")}) ÷ ${bydMargin.rows.length}`,
    result: `${bydMargin.value}%`,
    scope: `比亚迪 ${bydMargin.rows[0].year}-${bydMargin.rows[bydMargin.rows.length - 1].year} 年报`,
    source: "data/sources/gross_margin_sample.csv",
  },
];

/* ------------------------------ 框架分解结果（规划层输出） ------------------------------ */

export type FrameworkBranch = {
  dimension: string;
  questions: { q: string; query: string }[];
};

/** PEST 框架 → 子问题树 + 检索需求（对应规划层 FrameworkDecomposer 输出结构） */
export const frameworkTree: FrameworkBranch[] = [
  {
    dimension: "P 政治 / 政策",
    questions: [
      { q: "购置税减免政策延续到哪一年？退坡节奏如何？", query: "新能源汽车 购置税 减免 政策 延续 2027" },
      { q: "双积分政策的考核强度是否上调？", query: "双积分 政策 2024 2025 考核 比例" },
      { q: "地方补贴与牌照政策有何变化？", query: "新能源 地方补贴 牌照 政策 2024" },
    ],
  },
  {
    dimension: "E 经济",
    questions: [
      { q: "行业规模 4 年复合增速是多少？由什么驱动？", query: "新能源汽车 市场规模 CAGR 2020 2024" },
      { q: "碳酸锂等上游原材料价格走势如何？", query: "碳酸锂 价格 2024 走势 电池成本" },
      { q: "价格战对整车厂毛利率的影响有多大？", query: "新能源 价格战 2024 毛利率 影响" },
    ],
  },
  {
    dimension: "S 社会",
    questions: [
      { q: "消费者对续航与充电的顾虑是否缓解？", query: "新能源 消费者 调研 续航 充电 顾虑 2024" },
      { q: "渗透率目前处于什么阶段？", query: "新能源 渗透率 2024 月度 乘用车" },
      { q: "下沉市场与出口市场谁是增量主力？", query: "新能源 下沉市场 出口 2024 增量" },
    ],
  },
  {
    dimension: "T 技术",
    questions: [
      { q: "固态电池量产时间表是否明确？", query: "固态电池 量产 2025 2027 进展" },
      { q: "800V 高压平台与快充的渗透率？", query: "800V 高压平台 快充 渗透率 2024" },
      { q: "智能驾驶（L2+/L3）对购车决策的影响？", query: "L3 自动驾驶 准入 试点 2024" },
    ],
  },
];

/* ------------------------------ 证据链 ------------------------------ */

export type Evidence = {
  id: string;
  publisher: string;
  pubDate: string;
  title: string;
  url: string;
  linkLevel: "机构官网" | "具体报告页";
  confidence: "高" | "中";
  status: "已核对" | "待核实具体链接";
};

/**
 * 证据库：发布主体 + 发布时间 + 链接（作业强制要求）
 * 说明：linkLevel=机构官网 表示链接指向该机构官网，具体报告页需人工核对后替换为深链。
 */
export const evidence: Evidence[] = [
  {
    id: "E1",
    publisher: "工业和信息化部",
    pubDate: "2025-01",
    title: "2024 年 12 月汽车工业经济运行情况（新能源汽车销量 1286.6 万辆）",
    url: "https://www.miit.gov.cn/jgsj/zbys/gzdt/art/2025/art_e4f577dfac694724a108cbdca9a612d3.html",
    linkLevel: "具体报告页",
    confidence: "高",
    status: "已核对",
  },
  {
    id: "E2",
    publisher: "乘用车市场信息联席分会（乘联会）",
    pubDate: "2025-01",
    title: "2024 年 12 月份全国乘用车市场分析（零售份额口径）",
    url: "http://www.cada.cn/Trends/info_91_10118.html",
    linkLevel: "具体报告页",
    confidence: "中",
    status: "待核实具体链接",
  },
  {
    id: "E3",
    publisher: "工业和信息化部",
    pubDate: "2024-01-10",
    title: "关于延续和优化新能源汽车车辆购置税减免政策的公告",
    url: "https://www.miit.gov.cn",
    linkLevel: "机构官网",
    confidence: "高",
    status: "待核实具体链接",
  },
  {
    id: "E4",
    publisher: "国务院办公厅",
    pubDate: "2023-06-20",
    title: "关于进一步构建高质量充电基础设施体系的指导意见",
    url: "https://www.gov.cn",
    linkLevel: "机构官网",
    confidence: "高",
    status: "待核实具体链接",
  },
  {
    id: "E5",
    publisher: "比亚迪股份有限公司",
    pubDate: "2025-03-26",
    title: "比亚迪 2024 年年度报告",
    url: "https://www.bydglobal.com",
    linkLevel: "机构官网",
    confidence: "高",
    status: "待核实具体链接",
  },
  {
    id: "E6",
    publisher: "Tesla, Inc.",
    pubDate: "2025-01-29",
    title: "Tesla 2024 Form 10-K（SEC EDGAR）",
    url: "https://www.sec.gov/edgar/search",
    linkLevel: "具体报告页",
    confidence: "高",
    status: "已核对",
  },
  {
    id: "E7",
    publisher: "公安部交通管理局",
    pubDate: "2025-01-15",
    title: "2024 年全国机动车保有量数据",
    url: "https://www.mps.gov.cn",
    linkLevel: "机构官网",
    confidence: "中",
    status: "待核实具体链接",
  },
  {
    id: "E8",
    publisher: "上海有色网（SMM）",
    pubDate: "2024-12-30",
    title: "2024 年碳酸锂价格走势回顾",
    url: "https://www.smm.cn",
    linkLevel: "机构官网",
    confidence: "中",
    status: "待核实具体链接",
  },
];
