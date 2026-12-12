export default function ProfilePage() {
  return (
    <div className="space-y-6 animate-[fadeIn_.3s_ease-out]">
      {/* 头像卡片 */}
      <div className="bg-white dark:bg-slate-800 rounded-card p-6 shadow-card">
        <div className="flex items-center gap-4">
          <img
            src="https://i.pravatar.cc/120?img=1"
            alt="avatar"
            className="w-20 h-20 rounded-full ring-4 ring-indigo-50"
          />
          <div>
            <h2 className="text-xl font-semibold">Nashat Mehboob</h2>
            <p className="text-sm text-sub">nashat@peymen.com · Premium 用户</p>
            <span className="inline-block mt-1 px-2 py-0.5 rounded-chip bg-indigo-50 text-brand text-xs font-medium">
              Pro
            </span>
          </div>
        </div>
      </div>

      {/* 个人信息 */}
      <div className="bg-white dark:bg-slate-800 rounded-card p-6 shadow-card">
        <h3 className="font-semibold mb-4">个人信息</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          {[
            ["姓名", "Nashat Mehboob"],
            ["邮箱", "nashat@peymen.com"],
            ["手机", "+86 138-0000-0000"],
            ["城市", "上海"],
            ["注册时间", "2023-06-15"],
            ["会员到期", "2026-12-31"],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between border-b border-slate-100 dark:border-slate-700 pb-2">
              <span className="text-sub">{k}</span>
              <span className="font-medium">{v}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 偏好设置 */}
      <div className="bg-white dark:bg-slate-800 rounded-card p-6 shadow-card">
        <h3 className="font-semibold mb-4">账户偏好</h3>
        <div className="space-y-3 text-sm">
          {["邮件通知", "交易提醒", "月度账单推送"].map((label, i) => (
            <label key={label} className="flex items-center justify-between cursor-pointer">
              <span>{label}</span>
              <input type="checkbox" defaultChecked={i < 2}
                     className="w-4 h-4 accent-indigo-600" />
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
