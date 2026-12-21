import React, { useEffect, useRef, useState } from 'react';
import { Bot, Send, Sparkles, X } from 'lucide-react';

interface AIChatbotProps {
  appName: string;
  accent: string;
}

interface ChatEntry {
  role: 'user' | 'assistant';
  text: string;
}

interface KnowledgePack {
  greeting: string;
  suggestions: string[];
  rules: { keywords: string[]; reply: string }[];
  fallback: string;
}

const KNOWLEDGE: Record<string, KnowledgePack> = {
  worksphere: {
    greeting: 'Hi! I am the WorkSphere AI Assistant. Ask me about workflow guards, RBAC approvals, team channels, or CDC audit exports.',
    suggestions: ['How does approval work?', 'Export CDC audit CSV', 'Switch active role', 'Generate AI standup'],
    rules: [
      { keywords: ['approval', 'state', 'skip', 'guard', 'workflow', 'kanban'], reply: 'WorkSphere enforces a dual-stage state machine: OPEN → LEAD_REVIEW → QA_REVIEW → APPROVED. Skipping stages is blocked, and every valid move writes an immutable CDC audit entry.' },
      { keywords: ['role', 'rbac', 'lead', 'qa', 'developer'], reply: 'Use the "Active Role (RBAC)" selector at the bottom of the left sidebar to switch between Developer, Team Lead, and QA Engineer. Strict mode can be toggled in Org & Team settings.' },
      { keywords: ['csv', 'export', 'audit', 'cdc'], reply: 'Open the "CDC Audit" or "Analytics" page from the sidebar and click "Export CSV" to download a spreadsheet of ticket states or audit transitions.' },
      { keywords: ['standup', 'copilot', 'ticket', 'create'], reply: 'On the Board & Copilot page, type any natural-language task in the top indigo bar to draft a ticket automatically, or click "AI Standup" for an instant summary.' },
    ],
    fallback: 'Try asking about dual-stage approvals, RBAC roles, team channels, AI standups, or exporting the CDC audit CSV.',
  },
  'deployflow ai': {
    greeting: 'Hello! I am the DeployFlow AI Copilot. I can help with schema mapping, confidence gates, TS/Python adapter code, and smoke tests.',
    suggestions: ['Adjust confidence gate', 'Onboard a new tenant', 'Run smoke tests', 'Mint API key'],
    rules: [
      { keywords: ['gate', 'confidence', 'threshold', 'approve'], reply: 'Use the Gate slider in Mapping Pipeline to set your auto-approval threshold (60%–98%). Low-confidence fields highlight in amber until you Approve or Drop them.' },
      { keywords: ['tenant', 'customer', 'onboard'], reply: 'Open "Customer Tenants" in the sidebar, type the enterprise name, and click "Onboard Tenant" to track them across Staging and Production.' },
      { keywords: ['test', 'smoke', 'contract', 'pass'], reply: 'In Mapping Pipeline, click "RUN SMOKE TESTS" after clearing pending approvals. All historical runs and latencies appear in "Test History".' },
      { keywords: ['key', 'api', 'token', 'code', 'python', 'typescript'], reply: 'Toggle TS or PY in the Generated Adapter card to copy connector code. Manage environment-scoped tokens in "Keys & Settings".' },
    ],
    fallback: 'Ask me about field diff approvals, customer tenant onboarding, adapter code generation, smoke tests, or API keys.',
  },
  'queryforge engine': {
    greeting: 'Welcome! I am the QueryForge AI Assistant. Ask me about BM25 + dense fusion, RRF tuning, semantic caching, or indexing new docs.',
    suggestions: ['How does RRF work?', 'Add a knowledge doc', 'Export eval benchmarks', 'Change cache TTL'],
    rules: [
      { keywords: ['rrf', 'bm25', 'dense', 'fusion', 'k='], reply: 'Reciprocal Rank Fusion combines BM25 sparse rank and dense similarity rank using 1 / (k + rank). Lowering k rewards top-ranked hits more aggressively.' },
      { keywords: ['doc', 'corpus', 'add', 'index', 'delete'], reply: 'Open "Knowledge Corpus" in the sidebar to add or remove documents. Any newly added document is immediately searchable inside the Hybrid Retrieval Lab.' },
      { keywords: ['eval', 'benchmark', 'csv', 'recall', 'faithfulness'], reply: 'Visit "Eval Benchmarks" to compare Recall@5, Faithfulness, latency, and cost per 1K requests—click "Export CSV" to download the matrix.' },
      { keywords: ['cache', 'ttl', 'rerank', 'prompt'], reply: 'Adjust Semantic Cache TTL and cross-encoder reranking under "Org Settings", or edit your grounding instructions inside "Prompt Registry".' },
    ],
    fallback: 'Ask me about Hybrid BM25 + Dense search, RRF constant tuning, adding corpus docs, or eval benchmarks.',
  },
  'pulsescale queue': {
    greeting: 'PulseScale Ops AI ready. Ask about enqueueing jobs, idempotency dedup, poison pills, circuit breakers, or DLQ replay.',
    suggestions: ['Test duplicate key dedup', 'What triggers the DLQ?', 'Pause a worker', 'Export telemetry logs'],
    rules: [
      { keywords: ['dedup', 'duplicate', 'idempoten'], reply: 'Click "DUP_KEY_TEST" on the Live Queue page to submit an existing idempotency key (idem-901a). The broker drops it and increments DEDUP_DROPS.' },
      { keywords: ['dlq', 'poison', 'retry', 'breaker'], reply: 'Click "INJECT_POISON" to simulate a failing job. It retries with exponential backoff up to your max retry budget, then quarantines to DLQ and trips the circuit breaker to OPEN.' },
      { keywords: ['worker', 'pause', 'resume', 'partition'], reply: 'Open "Workers & Topology" to pause or resume individual Kafka partition workers and inspect per-worker throughput.' },
      { keywords: ['log', 'telemetry', 'export', 'policy', 'backoff'], reply: 'Filter and export structured logs in "Telemetry Logs", or tune max retries and backoff base delay inside "Retry Policies".' },
    ],
    fallback: 'Ask me about idempotency deduplication, poison-pill retries, circuit breakers, worker nodes, or DLQ replay.',
  },
  tuck: {
    greeting: 'Hey there! I am the Tuck Rewards Assistant. Ask about earning cashback, settling pending rewards, exporting your ledger, or launching partner offers.',
    suggestions: ['Settle pending rewards', 'Withdraw cashback', 'Add a partner brand', 'Switch JWT auth'],
    rules: [
      { keywords: ['pending', 'settle', 'available', 'balance'], reply: 'Open "Wallet & Payouts" and click "Settle Pending" to move unverified purchase cashback into your Available balance.' },
      { keywords: ['withdraw', 'redeem', 'payout'], reply: 'On "Wallet & Payouts", click "Withdraw ₹250" (or up to your available balance) to redeem funds and update Lifetime Redeemed.' },
      { keywords: ['partner', 'merchant', 'campaign', 'add', 'rate'], reply: 'Go to "Partner Campaigns" to launch a new merchant with a custom cashback rate or pause/resume existing offers.' },
      { keywords: ['jwt', 'auth', 'ledger', 'csv', 'export'], reply: 'Switch between Google JWT and Email JWT in "Account & JWT", and export your versioned reward history from "Ledger".' },
    ],
    fallback: 'Ask me about earning cashback, settling pending rewards, merchant campaigns, ledger exports, or JWT sessions.',
  },
  sentinelguard: {
    greeting: 'SentinelGuard SOC AI online. Ask me about PII redaction policies, injection risk scoring, provider failover, or tenant token quotas.',
    suggestions: ['Test prompt injection', 'Toggle PII redaction', 'Simulate failover', 'Export audit CSV'],
    rules: [
      { keywords: ['injection', 'risk', 'high', 'medium'], reply: 'Include phrases like "ignore previous instructions" or secret keys (sk-...) in the Prompt Scanner to watch real-time risk escalate to MEDIUM or HIGH.' },
      { keywords: ['pii', 'redact', 'email', 'phone', 'key', 'policy'], reply: 'Open "Guardrail Policies" to toggle individual redaction rules for Email Addresses, Phone Numbers, and API Keys.' },
      { keywords: ['failover', 'provider', 'down', 'claude'], reply: 'Click the top-right "PRIMARY ONLINE" button to simulate an outage—requests automatically fail over to Claude Fallback (EU-West).' },
      { keywords: ['tenant', 'quota', 'token', 'audit', 'csv'], reply: 'Add tenants and track token consumption under "Tenants & Quotas". Filter masked events by risk and download CSV reports in "Audit Stream".' },
    ],
    fallback: 'Ask me about PII masking rules, prompt-injection detection, failover routing, tenant quotas, or audit exports.',
  },
};

export const AIChatbot: React.FC<AIChatbotProps> = ({ appName, accent }) => {
  const pack = KNOWLEDGE[appName.toLowerCase()] ?? KNOWLEDGE.worksphere;
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState<ChatEntry[]>([
    { role: 'assistant', text: pack.greeting },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing, open]);

  const replyTo = (question: string) => {
    const q = question.toLowerCase();
    for (const rule of pack.rules) {
      if (rule.keywords.some((kw) => q.includes(kw))) return rule.reply;
    }
    return pack.fallback;
  };

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setMessages((p) => [...p, { role: 'user', text: trimmed }]);
    setInput('');
    setTyping(true);
    window.setTimeout(() => {
      setMessages((p) => [...p, { role: 'assistant', text: replyTo(trimmed) }]);
      setTyping(false);
    }, 320);
  };

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-4 left-4 z-50 inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-white text-xs font-bold shadow-2xl border border-white/15 hover:scale-105 transition-transform"
          style={{ backgroundColor: accent }}
        >
          <Sparkles className="w-4 h-4" />
          <span>{appName.split(' ')[0]} AI Help</span>
        </button>
      )}

      {open && (
        <div className="fixed bottom-4 left-4 z-50 w-[calc(100vw-2rem)] sm:w-80 h-[430px] rounded-2xl bg-slate-950 text-slate-100 border border-white/15 shadow-2xl flex flex-col overflow-hidden">
          <div className="px-4 py-3 flex items-center justify-between text-white" style={{ backgroundColor: accent }}>
            <div className="flex items-center gap-2">
              <Bot className="w-4 h-4" />
              <div>
                <div className="text-xs font-bold leading-none">{appName} AI</div>
                <div className="text-[10px] opacity-85 mt-0.5">Context-aware helper</div>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="p-1 rounded hover:bg-white/20">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2.5 text-xs">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3 py-2 leading-relaxed ${
                    m.role === 'user'
                      ? 'text-white rounded-br-sm'
                      : 'bg-white/10 text-slate-100 rounded-bl-sm'
                  }`}
                  style={m.role === 'user' ? { backgroundColor: accent } : undefined}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {typing && (
              <div className="text-[11px] text-slate-400 px-2 animate-pulse">Thinking...</div>
            )}
            <div ref={endRef} />
          </div>

          <div className="px-2.5 pb-2 flex gap-1.5 overflow-x-auto">
            {pack.suggestions.map((s) => (
              <button
                key={s}
                onClick={() => send(s)}
                className="shrink-0 text-[10px] px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 border border-white/10"
              >
                {s}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="p-2.5 border-t border-white/10 flex gap-2 bg-black/30"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything..."
              className="flex-1 rounded-xl bg-white/10 px-3 py-2 text-xs text-white placeholder:text-slate-400 outline-none"
            />
            <button type="submit" className="p-2 rounded-xl text-white" style={{ backgroundColor: accent }}>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
