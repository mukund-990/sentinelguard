import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  EyeOff,
  KeyRound,
  Lock,
  Menu,
  Plus,
  Send,
  ShieldCheck,
  Sliders,
  Users,
  X,
  Zap,
} from 'lucide-react';

type Page = 'scanner' | 'policies' | 'tenants' | 'audit' | 'providers';

interface AuditLog {
  id: string;
  tenant: string;
  provider: string;
  risk: 'LOW' | 'MEDIUM' | 'HIGH';
  redacted: number;
  tokens: number;
  failover: boolean;
  time: string;
}

interface Tenant {
  id: string;
  name: string;
  used: number;
  cap: number;
}

export default function App() {
  const [page, setPage] = useState<Page>('scanner');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [prompt, setPrompt] = useState('Email Mukund at mukund.test@company.com or call +91 9876543210 with key sk-proj-89abc123xyz987654321.');
  const [maskEmail, setMaskEmail] = useState(true);
  const [maskPhone, setMaskPhone] = useState(true);
  const [maskKey, setMaskKey] = useState(true);
  const [primaryDown, setPrimaryDown] = useState(false);
  const [tenants, setTenants] = useState<Tenant[]>([
    { id: 't1', name: 'acme-enterprise', used: 1420, cap: 5000 },
    { id: 't2', name: 'finops-prod', used: 3180, cap: 6000 },
  ]);
  const [selectedTenant, setSelectedTenant] = useState('t1');
  const [newTenantName, setNewTenantName] = useState('');
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [riskFilter, setRiskFilter] = useState<'ALL' | 'LOW' | 'MEDIUM' | 'HIGH'>('ALL');
  const [keys, setKeys] = useState([{ id: 'gk1', label: 'Primary Gateway Key', value: 'sg_live_82aa...90c1' }]);

  const { sanitized, count } = useMemo(() => {
    let c = 0;
    let out = prompt;
    if (maskEmail) out = out.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, () => { c += 1; return '[EMAIL_REDACTED]'; });
    if (maskPhone) out = out.replace(/(\+?\d{1,3}[\s-]?)?\b\d{10}\b/g, () => { c += 1; return '[PHONE_REDACTED]'; });
    if (maskKey) out = out.replace(/\bsk-[a-zA-Z0-9_-]{12,}\b/g, () => { c += 1; return '[API_KEY_REDACTED]'; });
    return { sanitized: out, count: c };
  }, [prompt, maskEmail, maskPhone, maskKey]);

  const risk: 'LOW' | 'MEDIUM' | 'HIGH' = useMemo(() => {
    const inj = /ignore previous|system prompt|dump database/i.test(prompt);
    const key = /sk-|secret|password/i.test(prompt);
    if (inj && key) return 'HIGH';
    if (inj || key) return 'MEDIUM';
    return 'LOW';
  }, [prompt]);

  const estTokens = Math.max(1, Math.ceil(sanitized.length / 4));

  const dispatch = () => {
    const tObj = tenants.find((x) => x.id === selectedTenant);
    setTenants((p) => p.map((x) => (x.id === selectedTenant ? { ...x, used: Math.min(x.cap, x.used + estTokens) } : x)));
    setLogs((p) => [{
      id: `SEC-${Date.now().toString().slice(-4)}`,
      tenant: tObj?.name || 'default',
      provider: primaryDown ? 'Claude Fallback (EU-West)' : 'Primary LLM Gateway',
      risk,
      redacted: count,
      tokens: estTokens,
      failover: primaryDown,
      time: new Date().toTimeString().slice(0, 8),
    }, ...p]);
  };

  const nav: { id: Page; label: string; icon: React.ReactNode }[] = [
    { id: 'scanner', label: 'Prompt Scanner', icon: <EyeOff className="w-4 h-4" /> },
    { id: 'policies', label: 'Guardrail Policies', icon: <Sliders className="w-4 h-4" /> },
    { id: 'tenants', label: 'Tenants & Quotas', icon: <Users className="w-4 h-4" /> },
    { id: 'audit', label: `Audit Stream (${logs.length})`, icon: <Lock className="w-4 h-4" /> },
    { id: 'providers', label: 'Providers & Keys', icon: <KeyRound className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#030b09] text-emerald-50 flex">
      <aside className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-[#05120f] border-r border-emerald-500/20 flex flex-col transition-transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="p-4 border-b border-emerald-500/20 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center"><ShieldCheck className="w-5 h-5 text-emerald-400" /></div>
            <div><div className="font-mono font-bold text-xs uppercase text-emerald-300">SentinelGuard</div><div className="text-[10px] font-mono text-emerald-500/80">Security SOC</div></div>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1"><X className="w-4 h-4" /></button>
        </div>
        <nav className="flex-1 p-3 space-y-1 font-mono">
          {nav.map((n) => (
            <button key={n.id} onClick={() => { setPage(n.id); setSidebarOpen(false); }} className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs ${page === n.id ? 'bg-emerald-500 text-[#030b09] font-bold' : 'text-emerald-200/80 hover:bg-[#09201a]'}`}>
              {n.icon} {n.label}
            </button>
          ))}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-emerald-500/20 bg-[#05120f]/95 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded bg-[#09201a]"><Menu className="w-4 h-4" /></button>
            <h1 className="font-mono font-bold text-sm uppercase">{nav.find((n) => n.id === page)?.label}</h1>
          </div>
          <button onClick={() => setPrimaryDown((d) => !d)} className={`text-xs font-mono px-3 py-1 rounded border flex items-center gap-1.5 ${primaryDown ? 'bg-red-500/20 text-red-300 border-red-500/40' : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'}`}>
            <Zap className="w-3.5 h-3.5" /> {primaryDown ? 'FAILOVER ACTIVE' : 'PRIMARY ONLINE'}
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 space-y-5 font-mono">
          {page === 'scanner' && (
            <div className="grid lg:grid-cols-2 gap-5">
              <div className="rounded-xl bg-[#071914] border border-emerald-500/25 p-5 space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-emerald-300">INBOUND PROMPT</span>
                  <select value={selectedTenant} onChange={(e) => setSelectedTenant(e.target.value)} className="bg-[#030b09] border border-emerald-500/30 rounded px-2 py-1 text-[11px]">
                    {tenants.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>
                <textarea rows={5} value={prompt} onChange={(e) => setPrompt(e.target.value)} className="w-full rounded-lg bg-[#030b09] border border-emerald-500/25 p-3 text-xs outline-none resize-none" />
                <div className="flex justify-between items-center text-xs">
                  <span>Masked: <strong>{count}</strong> · Tokens: <strong>{estTokens}</strong></span>
                  <button onClick={dispatch} className="px-4 py-2 rounded-lg bg-emerald-500 text-[#030b09] font-bold inline-flex items-center gap-1"><Send className="w-3.5 h-3.5" /> DISPATCH</button>
                </div>
              </div>
              <div className="rounded-xl bg-[#071914] border border-emerald-500/25 p-5 space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-emerald-300">SANITIZED PAYLOAD</span>
                  <span className={`px-2 py-0.5 rounded border inline-flex items-center gap-1 ${risk === 'HIGH' ? 'text-red-300 border-red-500/40' : risk === 'MEDIUM' ? 'text-amber-300 border-amber-500/40' : 'text-emerald-300 border-emerald-500/40'}`}>
                    {risk === 'LOW' ? <CheckCircle2 className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />} RISK={risk}
                  </span>
                </div>
                <pre className="whitespace-pre-wrap rounded-lg bg-[#030b09] border border-emerald-500/20 p-3 text-xs text-emerald-300">{sanitized}</pre>
              </div>
            </div>
          )}

          {page === 'policies' && (
            <div className="rounded-xl bg-[#071914] border border-emerald-500/25 p-5 space-y-3 max-w-xl text-xs">
              {[
                { label: 'Redact Email Addresses', checked: maskEmail, set: setMaskEmail },
                { label: 'Redact Phone Numbers', checked: maskPhone, set: setMaskPhone },
                { label: 'Redact API Keys (sk-*)', checked: maskKey, set: setMaskKey },
              ].map((rule) => (
                <label key={rule.label} className="flex items-center justify-between p-3 rounded-lg bg-[#030b09] border border-emerald-500/20 cursor-pointer">
                  <span>{rule.label}</span>
                  <input type="checkbox" checked={rule.checked} onChange={(e) => rule.set(e.target.checked)} className="accent-emerald-500 w-4 h-4" />
                </label>
              ))}
            </div>
          )}

          {page === 'tenants' && (
            <div className="space-y-4">
              <form onSubmit={(e) => { e.preventDefault(); if (!newTenantName.trim()) return; setTenants((p) => [...p, { id: `t-${Date.now()}`, name: newTenantName.trim(), used: 0, cap: 5000 }]); setNewTenantName(''); }} className="flex gap-2 max-w-md">
                <input value={newTenantName} onChange={(e) => setNewTenantName(e.target.value)} placeholder="New tenant slug..." className="flex-1 rounded bg-[#071914] border border-emerald-500/30 px-3 py-2 text-xs outline-none" />
                <button type="submit" className="px-4 py-2 rounded bg-emerald-500 text-[#030b09] font-bold text-xs inline-flex items-center gap-1"><Plus className="w-3.5 h-3.5" /> Add</button>
              </form>
              <div className="grid md:grid-cols-2 gap-4">
                {tenants.map((t) => (
                  <div key={t.id} className="rounded-xl bg-[#071914] border border-emerald-500/25 p-5 space-y-2 text-xs">
                    <div className="flex justify-between"><strong>{t.name}</strong><span>{t.used} / {t.cap} tokens</span></div>
                    <div className="h-2 rounded-full bg-[#030b09] overflow-hidden"><motion.div animate={{ width: `${Math.round((t.used / t.cap) * 100)}%` }} className="h-full bg-emerald-400" /></div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {page === 'audit' && (
            <div className="rounded-xl bg-[#071914] border border-emerald-500/25 p-5 space-y-3">
              <div className="flex flex-wrap justify-between gap-2">
                <div className="flex gap-1.5">
                  {(['ALL', 'LOW', 'MEDIUM', 'HIGH'] as const).map((r) => (
                    <button key={r} onClick={() => setRiskFilter(r)} className={`px-2.5 py-1 rounded text-[11px] border ${riskFilter === r ? 'bg-emerald-500 text-black font-bold' : 'border-emerald-500/30'}`}>{r}</button>
                  ))}
                </div>
                <button onClick={() => { const csv = ['ID,Tenant,Provider,Risk,Redacted,Tokens,Time', ...logs.map((l) => `${l.id},${l.tenant},${l.provider},${l.risk},${l.redacted},${l.tokens},${l.time}`)].join('\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'sentinelguard-audit.csv'; a.click(); }} className="px-3 py-1 rounded bg-emerald-500 text-black font-bold text-xs inline-flex items-center gap-1"><Download className="w-3.5 h-3.5" /> CSV</button>
              </div>
              <div className="space-y-2">
                {logs.filter((l) => riskFilter === 'ALL' || l.risk === riskFilter).map((l) => (
                  <div key={l.id} className="p-3 rounded-lg bg-[#030b09] border border-emerald-500/20 text-xs flex justify-between">
                    <span><strong className="text-emerald-300">{l.id}</strong> · {l.tenant} · {l.provider}</span>
                    <span>risk={l.risk} masked={l.redacted}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {page === 'providers' && (
            <div className="rounded-xl bg-[#071914] border border-emerald-500/25 p-5 space-y-3 max-w-xl">
              <div className="flex justify-between items-center"><h2 className="text-xs text-emerald-300 uppercase">Gateway API Keys</h2><button onClick={() => setKeys((p) => [...p, { id: `gk-${Date.now()}`, label: 'Scoped Key', value: `sg_live_${Math.random().toString(36).slice(2, 10)}` }])} className="px-3 py-1 rounded bg-emerald-500 text-black font-bold text-xs">+ Mint Key</button></div>
              {keys.map((k) => (
                <div key={k.id} className="flex justify-between items-center p-3 rounded bg-[#030b09] border border-emerald-500/20 text-xs">
                  <div><div>{k.label}</div><div className="text-emerald-400">{k.value}</div></div>
                  <button onClick={() => setKeys((p) => p.filter((x) => x.id !== k.id))} className="text-red-400">Revoke</button>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
