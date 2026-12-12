export default function SettingsPage() {
  return (
    <div className="space-y-6 animate-[fadeIn_.3s_ease-out]">
      <div className="bg-white dark:bg-slate-800 rounded-card p-6 shadow-card">
        <h2 className="text-xl font-semibold mb-2">设置</h2>
        <p className="text-sm text-sub">管理账户、通知和外观偏好</p>
      </div>

      {/* 通用 */}
      <div className="bg-white dark:bg-slate-800 rounded-card p-6 shadow-card">
        <h3 className="font-semibold mb-4">通用</h3>
        <div className="space-y-3 text-sm">
          <label className="flex items-center justify-between cursor-pointer">
            <span>语言</span>
            <select className="border border-slate-200 rounded-chip px-2 py-1 bg-transparent">
              <option>简体中文</option>
              <option>English</option>
            </select>
          </label>
          <label className="flex items-center justify-between cursor-pointer">
            <span>货币单位</span>
            <select className="border border-slate-200 rounded-chip px-2 py-1 bg-transparent">
              <option>USD ($)</option>
              <option>CNY (¥)</option>
              <option>EUR (€)</option>
            </select>
          </label>
        </div>
      </div>

      {/* 安全 */}
      <div className="bg-white dark:bg-slate-800 rounded-card p-6 shadow-card">
        <h3 className="font-semibold mb-4">安全</h3>
        <div className="space-y-3 text-sm">
          <button className="w-full text-left px-3 py-2 rounded-chip hover:bg-slate-50 dark:hover:bg-slate-700">
            修改密码
          </button>
          <button className="w-full text-left px-3 py-2 rounded-chip hover:bg-slate-50 dark:hover:bg-slate-700">
            两步验证 (2FA)
          </button>
          <button className="w-full text-left px-3 py-2 rounded-chip text-rose-500 hover:bg-rose-50">
            注销账户
          </button>
        </div>
      </div>
    </div>
  );
}
