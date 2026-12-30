/**
 * 纯计算 / 纯转换工具（Analytics、Utilities 共用）
 *
 * 约束：这里只放数学与格式转换，不写任何业务数字。
 * 所有数据一律由调用方从 `data/industry.ts` 传入，保证「数字只有一个来源」。
 */

export const r2 = (n: number) => Math.round(n * 100) / 100;

/** 复合增长率（%）。years 为区间年数，非法输入返回 NaN 由调用方处理 */
export function cagrPct(first: number, last: number, years: number): number {
  if (!(first > 0) || !(last > 0) || !(years > 0)) return NaN;
  return r2((Math.pow(last / first, 1 / years) - 1) * 100);
}

/** 区间累计增幅（%），即 (末 - 初) / 初 */
export function growthPct(first: number, last: number): number {
  if (!(first > 0)) return NaN;
  return r2(((last - first) / first) * 100);
}

/** 份额求和，CRn 通用 */
export function sumOf(values: number[]): number {
  return r2(values.reduce((s, v) => s + v, 0));
}

/* ------------------------------ 单位换算 ------------------------------ */

/** 以「亿元」为基准的倍率 */
const MONEY_FACTOR: Record<string, number> = {
  十亿元: 10,
  亿元: 1,
  万亿元: 10000,
};

/** 以「辆」为基准的倍率 */
const VOLUME_FACTOR: Record<string, number> = {
  辆: 1,
  万辆: 10000,
  百万辆: 1000000,
};

export const MONEY_UNITS = Object.keys(MONEY_FACTOR);
export const VOLUME_UNITS = Object.keys(VOLUME_FACTOR);

export function convertUnit(value: number, from: string, to: string, kind: "money" | "volume"): number {
  const table = kind === "money" ? MONEY_FACTOR : VOLUME_FACTOR;
  const f = table[from];
  const t = table[to];
  if (!f || !t) return NaN;
  return r2((value * f) / t);
}

/** 数字加千分位，避免长数字难读 */
export function fmt(n: number, digits = 2): string {
  if (!Number.isFinite(n)) return "—";
  return n.toLocaleString("zh-CN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  });
}

/* ------------------------------ CSV 解析与校验 ------------------------------ */

export type CsvField = { name: string; type: "string" | "number" };

export type CsvIssue = { row: number; field: string; value: string; reason: string };

export type CsvReport = {
  ok: boolean;
  rows: number;
  header: string[];
  missing: string[];
  extra: string[];
  issues: CsvIssue[];
};

/** 极简 CSV 解析：支持双引号包裹与转义双引号，足够校验我们自己的数据文件 */
export function parseCsv(text: string): string[][] {
  const out: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const src = text.replace(/\r\n?/g, "\n");

  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
      continue;
    }
    if (c === '"') { quoted = true; continue; }
    if (c === ",") { row.push(cell); cell = ""; continue; }
    if (c === "\n") { row.push(cell); out.push(row); row = []; cell = ""; continue; }
    cell += c;
  }
  if (cell !== "" || row.length > 0) { row.push(cell); out.push(row); }

  return out.filter((r) => r.some((v) => v.trim() !== ""));
}

/** 按数据字典的字段表校验 CSV：列名齐全、无多余列、数值列可解析 */
export function validateCsv(text: string, schema: CsvField[]): CsvReport {
  const table = parseCsv(text);
  if (table.length === 0) {
    return { ok: false, rows: 0, header: [], missing: [], extra: [], issues: [] };
  }

  const header = table[0].map((h) => h.trim());
  const expected = schema.map((f) => f.name);
  const missing = expected.filter((f) => !header.includes(f));
  const extra = header.filter((h) => !expected.includes(h));

  const issues: CsvIssue[] = [];
  table.slice(1).forEach((cells, idx) => {
    const lineNo = idx + 2; // 1 起，跳过表头
    if (cells.length !== header.length) {
      issues.push({ row: lineNo, field: "整行", value: `${cells.length} 列`, reason: `列数与表头(${header.length})不一致` });
    }
    schema.forEach((f) => {
      const at = header.indexOf(f.name);
      if (at === -1) return;
      const raw = (cells[at] ?? "").trim();
      if (raw === "") {
        issues.push({ row: lineNo, field: f.name, value: "", reason: "空值" });
        return;
      }
      if (f.type === "number" && !Number.isFinite(Number(raw))) {
        issues.push({ row: lineNo, field: f.name, value: raw, reason: "不是合法数字" });
      }
    });
  });

  return {
    ok: missing.length === 0 && issues.length === 0,
    rows: table.length - 1,
    header,
    missing,
    extra,
    issues,
  };
}

/* ------------------------------ Markdown → Word ------------------------------ */

/** 只覆盖我们报告用到的语法：标题、列表、加粗、段落 */
export function markdownToHtml(md: string): string {
  const esc = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const inline = (s: string) =>
    esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/`(.+?)`/g, "<code>$1</code>");

  const html: string[] = [];
  let inList = false;
  const closeList = () => {
    if (inList) { html.push("</ul>"); inList = false; }
  };

  md.split(/\r?\n/).forEach((line) => {
    const t = line.trim();
    if (t === "") { closeList(); return; }
    const h = t.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      closeList();
      const lv = h[1].length + 1; // 1 级标题留给文档标题
      html.push(`<h${lv}>${inline(h[2])}</h${lv}>`);
      return;
    }
    const li = t.match(/^[-*]\s+(.*)$/);
    if (li) {
      if (!inList) { html.push("<ul>"); inList = true; }
      html.push(`<li>${inline(li[1])}</li>`);
      return;
    }
    closeList();
    html.push(`<p>${inline(t)}</p>`);
  });
  closeList();
  return html.join("\n");
}

/** 生成 Word 可直接打开的 .doc（HTML 版式），不引入额外依赖 */
export function buildDocHtml(title: string, md: string): string {
  return `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word">
<head><meta charset="utf-8"><title>${title}</title>
<style>
  body{font-family:"Microsoft YaHei",sans-serif;font-size:11pt;line-height:1.7;color:#111;}
  h1{font-size:18pt;} h2{font-size:14pt;} h3{font-size:12pt;}
  code{font-family:Consolas,monospace;background:#f2f3f7;}
  ul{margin-left:18pt;}
</style></head>
<body>
<h1>${title}</h1>
${markdownToHtml(md)}
</body></html>`;
}
