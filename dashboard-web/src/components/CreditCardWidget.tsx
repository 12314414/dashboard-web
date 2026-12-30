import { useEffect, useState } from "react";
import { Plus, ArrowRight } from "lucide-react";
import { api, Mode } from "../lib/api";
import { useToast } from "../lib/toast";
import Avatar from "./Avatar";

type CardsResp = { balance: number; quickTransfer: string[] };

export default function CreditCardWidget({ mode }: { mode: Mode }) {
  const [data, setData] = useState<CardsResp>({ balance: 0, quickTransfer: [] });
  const toast = useToast();
  const [sending, setSending] = useState(false);

  useEffect(() => { api.cards<CardsResp>(mode).then(setData); }, [mode]);

  const handleTransfer = async () => {
    setSending(true);
    try {
      const r = await fetch("/api/transfer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: 100, to: "quick-transfer" }),
      });
      const j = await r.json();
      if (j.ok) toast(`转账成功 ${j.data.txn_id}`, "success");
      else toast("转账失败", "error");
    } catch {
      toast("后端离线，转账失败", "error");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-card p-5 shadow-card">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">My Cards</h3>
          <button className="text-sub hover:text-ink"><Plus size={16} /></button>
        </div>

        <div className="mt-4 h-36 rounded-card p-4 text-white bg-gradient-to-br from-indigo-600 via-indigo-500 to-violet-500 shadow-lift relative overflow-hidden">
          <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/10" />
          <div className="absolute -right-2 top-6 w-20 h-20 rounded-full bg-white/10" />
          <p className="text-xs opacity-80">Universal Card</p>
          <p className="mt-4 tracking-widest text-sm">0818 7185 0713 2514</p>
          <div className="mt-3 flex items-end justify-between text-xs">
            <div>
              <p className="opacity-80">NAME OF USER</p>
              <p className="font-semibold">Nashat M.</p>
            </div>
            <p className="font-semibold italic">VISA</p>
          </div>
        </div>

        <div className="mt-4">
          <p className="text-xs text-sub">Your Balance</p>
          <p className="text-xl font-semibold">${data.balance.toFixed(2)}</p>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-sub">
          <div>
            <p>Currency</p>
            <p className="text-ink font-medium">USD / US Dollar</p>
          </div>
          <div>
            <p>Status</p>
            <p className="text-ok font-medium">Active</p>
          </div>
        </div>

        <button className="mt-4 w-full py-2 rounded-chip bg-slate-50 text-sub text-sm hover:bg-indigo-50 hover:text-brand">
          + Add New Card
        </button>
      </div>

      <div className="bg-white rounded-card p-5 shadow-card">
        <h3 className="font-semibold">Quick Transfer</h3>
        <div className="mt-4 flex items-center justify-between">
          <div className="flex -space-x-2">
            {data.quickTransfer.map((name, i) => (
              <Avatar key={i} name={name} size={36} className="ring-2 ring-white" />
            ))}
          </div>
          <button className="w-8 h-8 rounded-chip bg-indigo-50 text-brand grid place-items-center hover:bg-brand hover:text-white transition">
            <ArrowRight size={16} />
          </button>
        </div>

        <div className="mt-4">
          <p className="text-xs text-sub">Card Number</p>
          <div className="mt-1 flex items-center justify-between border border-slate-200 rounded-chip px-3 py-2 text-sm">
            <span className="tracking-wider">0818 7185 0713 2514</span>
            <span className="text-xs italic text-sub">VISA</span>
          </div>
        </div>

        <button
          onClick={handleTransfer}
          disabled={sending}
          className="mt-4 w-full py-2.5 rounded-chip bg-brand text-white text-sm font-semibold hover:bg-brand-hover disabled:opacity-50"
        >
          {sending ? "转账中…" : "Transfer Now"}
        </button>
      </div>
    </div>
  );
}
