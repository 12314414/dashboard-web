/**
 * 本地首字母头像
 *
 * 不依赖任何外网图片服务（pravatar / ui-avatars 在国内与离线环境会加载失败，
 * 表现为一片空白）。这里直接用姓名首字渲染 + 稳定哈希取色，任何网络环境下都有内容。
 */

type AvatarProps = {
  name: string;
  /** 直径（px） */
  size?: number;
  className?: string;
};

const PALETTE = [
  "linear-gradient(135deg,#4F46E5,#6366F1)",
  "linear-gradient(135deg,#0EA5E9,#38BDF8)",
  "linear-gradient(135deg,#10B981,#34D399)",
  "linear-gradient(135deg,#F59E0B,#FBBF24)",
  "linear-gradient(135deg,#EC4899,#F472B6)",
  "linear-gradient(135deg,#8B5CF6,#A78BFA)",
];

/** 中文取前两个字，英文取两个单词首字母 */
function initials(name: string): string {
  const n = (name || "").trim();
  if (!n) return "?";
  if (/[\u4e00-\u9fa5]/.test(n)) {
    return n.replace(/[^\u4e00-\u9fa5]/g, "").slice(0, 2) || "?";
  }
  const parts = n.split(/\s+/).filter(Boolean);
  const s = parts.length >= 2 ? parts[0][0] + parts[1][0] : parts[0].slice(0, 2);
  return s.toUpperCase();
}

/** 同一个名字永远得到同一个颜色 */
function colorOf(name: string): string {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 9973;
  return PALETTE[h % PALETTE.length];
}

export default function Avatar({ name, size = 32, className = "" }: AvatarProps) {
  return (
    <span
      role="img"
      aria-label={name}
      title={name}
      className={`inline-grid shrink-0 place-items-center rounded-full text-white font-semibold select-none ${className}`}
      style={{
        width: size,
        height: size,
        fontSize: Math.max(10, Math.round(size * 0.36)),
        lineHeight: 1,
        background: colorOf(name),
      }}
    >
      {initials(name)}
    </span>
  );
}
