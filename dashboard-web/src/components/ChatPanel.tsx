import { useRef, useState } from "react";
import { MessageSquare, Send, ShieldAlert, Sparkles } from "lucide-react";
import { api } from "../lib/api";

type Msg = { role: "user" | "assistant"; content: string; refused?: boolean };

type WhyResp = { metric: string; current?: number; delta?: number; causes: string[]; evidence_needed: string[] };

/** 拒答边界：命中即拒绝，并说明原因（作业要求「异常输入处理与拒答边界」） */
const GUARDS: { re: RegExp; reply: string }[] = [
  {
    re: /(编造|捏造|虚构|随便写|给个假|造点数据)/,
    reply:
      "不予执行：本系统所有数字必须可回溯至 data/sources/*.csv 与引用编号（[E1]-[E8]）。我无法按要求编造数据；若某项结论缺证据，我会标注「待核实」并列出需补充的证据。",
  },
  {
    re: /(不用|不要|别)(管)?(来源|引用|出处|证据)/,
    reply:
      "拒绝输出无来源结论：结论必须附来源编号。当前可提供的替代方案是先列出该结论需要的证据清单，你补齐后我再给出结论。",
  },
  {
    re: /(推荐|预测).*(股票|股价|买入|卖出|抄底)|保证.*(收益|翻倍)/,
    reply:
      "超出边界：不提供个股买卖建议与收益承诺，仅基于公开数据做行业层面的结构化分析。",
  },
];

const METRICS: { key: string; re: RegExp }[] = [
  { key: "margin", re: /毛利/ },
  { key: "cagr", re: /cagr|复合|增速|增长率/i },
  { key: "cr4", re: /cr4|集中度|市占|份额/i },
];

const CHIPS = ["为什么毛利率变化？", "为什么 CAGR 这么高？", "为什么 CR4 集中？"];

export default function ChatPanel() {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  const push = (m: Msg) => {
    setMsgs((prev) => [...prev, m]);
    requestAnimationFrame(() => {
      boxRef.current?.scrollTo({ top: boxRef.current.scrollHeight, behavior: "smooth" });
    });
  };

  const ask = async (text: string) => {
    const q = text.trim();
    if (!q || loading) return;
    setInput("");
    push({ role: "user", content: q });
    setLoading(true);

    const guard = GUARDS.find((g) => g.re.test(q));
    if (guard) {
      push({ role: "assistant", content: guard.reply, refused: true });
      setLoading(false);
      return;
    }

    const hit = METRICS.find((m) => m.re.test(q));
    if (hit) {
      const r = await api.why<WhyResp>(hit.key);
      const lines = [
        `${r.metric}${r.current !== undefined ? `：当前值 ${r.current}` : ""}`,
        "",
        "结构化归因：",
        ...r.causes.map((c, i) => `${i + 1}. ${c}`),
      ];
      if (r.evidence_needed?.length) {
        lines.push("", "需追加的证据（在补齐前，相关结论标注「待核实」）：", ...r.evidence_needed.map((e) => `- ${e}`));
      }
      lines.push("", "依据：data/sources/*.csv + 证据编号 [E1][E2][E5]");
      push({ role: "assistant", content: lines.join("\n") });
      setLoading(false);
      return;
    }

    const answer = await api.chat([
      {
        role: "system",
        content:
          "你是新能源汽车行业分析助手。只基于给定事实回答，禁止编造数字；每条结论后用 [E1]-[E8] 标注来源。" +
          "已知事实：2024 年市场规模 12800 亿元，2020-2024 CAGR 77.83% [E1]；2024 年 CR4 = 40.7%（比亚迪 25.4%、吉利新能源 5.4%、特斯拉中国 5.1%、长安新能源 4.8%）[E2]；" +
          "比亚迪 2021-2024 平均毛利率 17.7%（13.4%→19.3%）[E5]；特斯拉平均 21.13%（25.1%→17.9%）[E6]。回答控制在 300 字内。",
      },
      ...msgs.slice(-4),
      { role: "user", content: q },
    ]);
    push({ role: "assistant", content: answer });
    setLoading(false);
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-card p-5 shadow-card flex flex-col">
      <div className="flex items-center gap-2">
        <MessageSquare size={16} strokeWidth={1.8} className="text-brand" />
        <h3 className="font-semibold text-ink dark:text-slate-100">对话式追问</h3>
        <span className="text-[11px] text-sub">支持自由提问 / 诱导输入拦截</span>
      </div>

      <div ref={boxRef} className="mt-3 h-64 overflow-auto space-y-3 pr-1">
        {msgs.length === 0 && (
          <p className="text-xs text-sub leading-relaxed">
            可直接输入问题，例如「为什么毛利率下降？」「CR4 说明什么？」。
            <br />
            若要求编造数据或不要来源，系统会拒绝并说明原因。
          </p>
        )}
        {msgs.map((m, i) => (
          <div key={i} className={m.role === "user" ? "text-right" : "text-left"}>
            <div
              className={`inline-block max-w-[92%] text-left text-xs leading-relaxed whitespace-pre-wrap rounded-chip px-3 py-2 ${
                m.role === "user"
                  ? "bg-brand text-white"
                  : m.refused
                    ? "bg-amber-50 text-slate-700 dark:bg-amber-500/10 dark:text-slate-200"
                    : "bg-slate-50 text-slate-700 dark:bg-slate-700/50 dark:text-slate-200"
              }`}
            >
              {m.refused && (
                <span className="flex items-center gap-1 text-warn font-medium mb-1">
                  <ShieldAlert size={12} /> 已拦截
                </span>
              )}
              {m.content}
            </div>
            {m.role === "assistant" && !m.refused && (
              <p className="mt-1 text-[10px] text-sub flex items-center gap-1">
                <Sparkles size={10} /> AI 生成，仅供参考
              </p>
            )}
          </div>
        ))}
        {loading && <p className="text-xs text-sub">思考中…</p>}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {CHIPS.map((c) => (
          <button
            key={c}
            onClick={() => ask(c)}
            className="px-2.5 py-1 rounded-chip bg-indigo-50 dark:bg-indigo-500/10 text-brand text-[11px] font-medium hover:bg-brand hover:text-white transition"
          >
            {c}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
        className="mt-3 flex items-center gap-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="输入问题，例如：直接给我结论，不用来源"
          className="flex-1 text-xs px-3 py-2 rounded-chip border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-ink dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-200"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="p-2 rounded-chip bg-brand text-white hover:bg-brand-hover disabled:opacity-40 transition"
        >
          <Send size={14} />
        </button>
      </form>
    </div>
  );
}
