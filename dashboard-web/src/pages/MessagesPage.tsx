const MESSAGES = [
  { id: 1, from: "Figma Team", text: "你的 Pro 订阅即将到期，记得续费。", time: "10:24", unread: true },
  { id: 2, from: "Netflix", text: "已成功续费 $9.21，感谢使用。", time: "昨天", unread: true },
  { id: 3, from: "Peymen Support", text: "您反馈的交易异常问题已处理完毕。", time: "周一", unread: false },
  { id: 4, from: "Spotify", text: "本年度收听报告已生成，点击查看。", time: "上周一", unread: false },
];

export default function MessagesPage() {
  return (
    <div className="space-y-4 animate-[fadeIn_.3s_ease-out]">
      <div className="bg-white dark:bg-slate-800 rounded-card p-6 shadow-card">
        <h2 className="text-xl font-semibold">消息中心</h2>
        <p className="text-sm text-sub mt-1">{MESSAGES.filter((m) => m.unread).length} 条未读</p>
      </div>

      {MESSAGES.map((m) => (
        <div
          key={m.id}
          className={`bg-white dark:bg-slate-800 rounded-card p-4 shadow-card flex items-start gap-3 cursor-pointer hover:shadow-lift transition ${
            m.unread ? "border-l-4 border-brand" : ""
          }`}
        >
          <div className="w-10 h-10 rounded-chip bg-indigo-50 grid place-items-center text-brand font-semibold">
            {m.from[0]}
          </div>
          <div className="flex-1">
            <div className="flex justify-between items-baseline">
              <p className="font-medium text-sm">{m.from}</p>
              <span className="text-xs text-sub">{m.time}</span>
            </div>
            <p className="text-sm text-sub mt-0.5">{m.text}</p>
          </div>
          {m.unread && <span className="w-2 h-2 rounded-full bg-brand mt-2" />}
        </div>
      ))}
    </div>
  );
}
