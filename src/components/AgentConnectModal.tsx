import { useState } from 'react';
import { Copy, Check, Laptop, Smartphone, Wifi, X } from 'lucide-react';
import { AgentConnectionConfig } from '../types/phonebox';

interface AgentConnectModalProps {
  config: AgentConnectionConfig;
  onClose: () => void;
  onConnectLive: (url: string, token: string) => void;
  onSwitchDemo: () => void;
}

export function AgentConnectModal({
  config,
  onClose,
  onConnectLive,
  onSwitchDemo,
}: AgentConnectModalProps) {
  const [tab, setTab] = useState<'connect' | 'wp10'>('connect');
  const [url, setUrl] = useState(config.agentUrl);
  const [token, setToken] = useState(config.pairToken);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (key: string, text: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    onConnectLive(url.trim(), token.trim());
  };

  const curlSnippet = `curl -X POST ${url.replace(/\/+$/, '')}/api/webhook -H "Content-Type: application/json" -d '{"source":"Terminal","title":"Build Ready","message":"Lumia panel notified"}'`;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="PhoneBox Agent Connection"
    >
      <div className="w-full max-w-xl bg-white dark:bg-black border border-neutral-200 dark:border-neutral-800 p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <h2 className="text-2xl font-light text-neutral-950 dark:text-white">
              Agent & Pairing
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
              Connect to your local .NET 10 PhoneBox.Agent host or run in Demo mode
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close connection modal"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-tabs */}
        <div className="flex items-center gap-1 bg-neutral-100 dark:bg-neutral-900 p-1 mt-4">
          <button
            type="button"
            onClick={() => setTab('connect')}
            className={`flex-1 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === 'connect'
                ? 'bg-[var(--wp-accent)] text-white'
                : 'text-neutral-600 dark:text-neutral-400'
            }`}
          >
            Host Connection
          </button>
          <button
            type="button"
            onClick={() => setTab('wp10')}
            className={`flex-1 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === 'wp10'
                ? 'bg-[var(--wp-accent)] text-white'
                : 'text-neutral-600 dark:text-neutral-400'
            }`}
          >
            Windows Phone Setup
          </button>
        </div>

        {tab === 'connect' ? (
          <div className="flex flex-col gap-5 pt-5">
            {/* Mode Switch */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onSwitchDemo}
                className={`metro-tile min-h-[56px] p-3 border text-left transition-colors ${
                  config.mode === 'demo'
                    ? 'border-[var(--wp-accent)] bg-[var(--wp-accent-soft)] text-neutral-950 dark:text-white'
                    : 'border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400'
                }`}
              >
                <div className="text-xs font-semibold">Demo Simulation</div>
                <div className="text-[11px] opacity-80 mt-0.5">Live ticking host preview</div>
              </button>
              <div
                className={`min-h-[56px] p-3 border text-left ${
                  config.mode === 'live'
                    ? 'border-[var(--wp-accent)] bg-[var(--wp-accent-soft)] text-neutral-950 dark:text-white'
                    : 'border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400'
                }`}
              >
                <div className="text-xs font-semibold">Live Desktop Agent</div>
                <div className="text-[11px] opacity-80 mt-0.5">
                  Status: {config.status}
                  {config.hostName ? ` · ${config.hostName}` : ''}
                </div>
              </div>
            </div>

            {config.lastError && (
              <div className="p-3 bg-red-500/10 border border-red-500/40 text-xs text-red-600 dark:text-red-400 leading-relaxed">
                {config.lastError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-400">
                  Agent Base URL (HTTP 8765 or LAN HTTPS 8766)
                </span>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="http://127.0.0.1:8765"
                  required
                  className="min-h-[42px] px-3 bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-sm font-mono-tabular text-neutral-950 dark:text-white focus:outline-none focus:border-[var(--wp-accent)]"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-400">
                  Pairing Token (optional for localhost)
                </span>
                <input
                  type="password"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="Enter PhoneBox pair token"
                  className="min-h-[42px] px-3 bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-sm font-mono-tabular text-neutral-950 dark:text-white focus:outline-none focus:border-[var(--wp-accent)]"
                />
              </label>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[44px] px-5 border border-neutral-300 dark:border-neutral-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300"
                >
                  Close
                </button>
                <button
                  type="submit"
                  style={{ backgroundColor: 'var(--wp-accent)' }}
                  className="metro-tile min-h-[44px] px-6 text-xs font-semibold text-white hover:opacity-95"
                >
                  Connect SSE Stream
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="flex flex-col gap-4 pt-5 text-sm text-neutral-700 dark:text-neutral-300">
            <div className="flex items-start gap-3 pb-3 border-b border-neutral-200 dark:border-neutral-900">
              <Laptop className="w-5 h-5 text-[var(--wp-accent)] shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-neutral-950 dark:text-white">
                  1. Start PhoneBox.Agent on your host PC
                </div>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 leading-relaxed">
                  Install the latest binary from <span className="font-mono-tabular">ersinkoc/phonebox/releases</span> and run it on Windows, macOS, or Linux. The SSE stream listens on port <span className="font-mono-tabular">8765</span> (local) and <span className="font-mono-tabular">8766</span> (paired LAN TLS).
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 pb-3 border-b border-neutral-200 dark:border-neutral-900">
              <Smartphone className="w-5 h-5 text-[var(--wp-accent)] shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-neutral-950 dark:text-white">
                  2. Open on your Lumia / Windows 10 Mobile device
                </div>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 leading-relaxed">
                  Launch Microsoft Edge on Windows 10 Mobile (or a UWP WebView wrapper), open your PhoneBox panel URL, and choose <span className="font-semibold">Pin this page to Start</span> for a dedicated OLED Start tile. Enable <span className="font-semibold">Desk Standby</span> mode for a full-screen dock panel.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Wifi className="w-5 h-5 text-[var(--wp-accent)] shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-neutral-950 dark:text-white">
                  3. Test local webhook notifications
                </div>
                <div className="mt-2 p-3 bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 flex items-start justify-between gap-2">
                  <code className="text-[11px] font-mono-tabular break-all text-neutral-800 dark:text-neutral-200">
                    {curlSnippet}
                  </code>
                  <button
                    type="button"
                    onClick={() => handleCopy('curl', curlSnippet)}
                    aria-label="Copy curl command"
                    className="min-h-[36px] min-w-[36px] flex items-center justify-center text-neutral-500 hover:text-[var(--wp-accent)] shrink-0"
                  >
                    {copiedKey === 'curl' ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
