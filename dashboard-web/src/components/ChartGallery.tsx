import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3 } from "lucide-react";
import { grossMargin, marketShare2024, marketSize, top4, cr4Value } from "../data/industry";

const axis = { fontSize: 11, fill: "#64748B" };
const tooltipStyle = { fontSize: 12, borderRadius: 8, border: "1px solid #E2E8F0" };

const sizeData = marketSize.map((r) => ({ year: String(r.year), 市场规模: r.sizeBillionYuan * 10 }));
const salesData = marketSize.map((r) => ({ year: String(r.year), 销量: r.salesMillion }));
const shareData = [...marketShare2024]
  .sort((a, b) => b.sharePct - a.sharePct)
  .slice(0, 6)
  .map((r) => ({ company: r.company, 市占率: r.sharePct }));
const marginData = [2021, 2022, 2023, 2024].map((y) => ({
  year: String(y),
  比亚迪: grossMargin.find((r) => r.company === "比亚迪" && r.year === y)?.pct ?? 0,
  特斯拉: grossMargin.find((r) => r.company === "特斯拉" && r.year === y)?.pct ?? 0,
}));
const cr4Data = [
  {
    name: "2024",
    ...Object.fromEntries(top4.map((t) => [t.company, t.sharePct])),
    其他: Math.round((100 - cr4Value) * 10) / 10,
  },
];
const cr4Keys = [...top4.map((t) => t.company), "其他"];
const cr4Colors = ["#4F46E5", "#6366F1", "#818CF8", "#A5B4FC", "#E0E7FF"];

function Card({
  title,
  caption,
  children,
}: {
  title: string;
  caption: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-card p-4 shadow-card">
      <p className="text-sm font-medium text-ink dark:text-slate-100">{title}</p>
      <p className="text-[11px] text-sub mt-0.5">{caption}</p>
      <div className="mt-3 h-48">{children}</div>
    </div>
  );
}

/** 图表集：5 张图，全部由 data/industry.ts 现算，供报告直接引用 */
export default function ChartGallery() {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-card p-5 shadow-card">
      <h3 className="font-semibold text-ink dark:text-slate-100 flex items-center gap-2">
        <BarChart3 size={16} strokeWidth={1.8} className="text-brand" />
        图表集（5 张，可直接引用进报告）
      </h3>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card title="图1 市场规模（亿元）" caption="来源：data/sources/market_size_nev.csv（已换算为亿元）">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sizeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="year" tick={axis} axisLine={false} tickLine={false} />
              <YAxis tick={axis} axisLine={false} tickLine={false} width={44} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="市场规模" fill="#4F46E5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="图2 销量（百万辆）" caption="来源：data/sources/market_size_nev.csv">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="year" tick={axis} axisLine={false} tickLine={false} />
              <YAxis tick={axis} axisLine={false} tickLine={false} width={36} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="销量" stroke="#4F46E5" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card title="图3 2024 年市占率（零售口径，%）" caption="零售口径 · 来源：data/sources/market_share_2024.csv">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={shareData} layout="vertical" margin={{ left: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis type="number" tick={axis} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="company" tick={axis} axisLine={false} tickLine={false} width={72} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="市占率" fill="#6366F1" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="图4 毛利率对比（%）" caption="来源：data/sources/gross_margin_sample.csv">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={marginData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="year" tick={axis} axisLine={false} tickLine={false} />
              <YAxis tick={axis} axisLine={false} tickLine={false} width={36} domain={[10, 30]} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Line type="monotone" dataKey="比亚迪" stroke="#4F46E5" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="特斯拉" stroke="#94A3B8" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card title={`图5 CR4 构成（零售口径，合计 ${cr4Value}%）`} caption="零售口径 · 来源：data/sources/market_share_2024.csv">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={cr4Data} layout="vertical" margin={{ left: 8 }}>
              <XAxis type="number" domain={[0, 100]} tick={axis} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={axis} axisLine={false} tickLine={false} width={40} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              {cr4Keys.map((k, i) => (
                <Bar
                  key={k}
                  dataKey={k}
                  stackId="a"
                  fill={cr4Colors[i]}
                  radius={i === 0 ? [4, 0, 0, 4] : undefined}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <div className="hidden md:block" />
      </div>
    </div>
  );
}
