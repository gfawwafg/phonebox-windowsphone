import { Bot, Check, Container, ShieldAlert, Terminal, Webhook, X } from 'lucide-react';
import { TelemetrySnapshot } from '../../types/phonebox';

export function AiQuotaWidget({
  telemetry,
  onSimulatePrompt,
}: {
  telemetry: TelemetrySnapshot;
  onSimulatePrompt: () => void;
}) {
  return (
    <div className="flex flex-col justify-between h-full gap-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-neutral-600 dark:text-neutral-400">
          <Bot className="w-4 h-4 text-[var(--wp-accent)]" aria-hidden="true" />
          <span>AI Coding Sessions</span>
        </div>
        <button
          type="button"
          onClick={onSimulatePrompt}
          className="text-xs font-semibold text-[var(--wp-accent)] hover:underline whitespace-nowrap shrink-0"
        >
          Trigger prompt
        </button>
      </div>

      <div className="flex flex-col gap-3.5">
        {telemetry.aiSessions.map((session) => (
          <div key={session.id} className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <div className="min-w-0">
                <span className="text-sm font-semibold text-neutral-950 dark:text-white">
                  {session.tool}
                </span>
                <span className="text-xs text-neutral-500 dark:text-neutral-400 ml-2">
                  {session.model} · {session.project}
                </span>
              </div>
              <span className="text-xs font-mono-tabular text-neutral-700 dark:text-neutral-300 shrink-0">
                {session.usagePercent}%
              </span>
            </div>

            <div className="h-2 bg-neutral-200 dark:bg-neutral-900 overflow-hidden">
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${session.usagePercent}%`,
                  backgroundColor:
                    session.status === 'waiting' ? '#D88A00' : 'var(--wp-accent)',
                }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400">
              <span>status: {session.status}</span>
              <span className="font-mono-tabular">{session.burnRateLabel}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AiPermissionWidget({
  telemetry,
  onRespond,
  onSimulatePrompt,
}: {
  telemetry: TelemetrySnapshot;
  onRespond: (decision: 'allow' | 'always' | 'deny') => void;
  onSimulatePrompt: () => void;
}) {
  const prompt = telemetry.pendingPermission;

  if (!prompt) {
    return (
      <div className="flex flex-col justify-between h-full gap-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-neutral-600 dark:text-neutral-400">
            <Terminal className="w-4 h-4 text-[var(--wp-accent)]" aria-hidden="true" />
            <span>CLI Permission Deck</span>
          </div>
          <span className="text-xs text-neutral-500 dark:text-neutral-400">Idle</span>
        </div>

        <div className="py-4 border border-dashed border-neutral-200 dark:border-neutral-800 px-4 text-center">
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            No pending CLI approval prompts.
          </p>
          <button
            type="button"
            onClick={onSimulatePrompt}
            style={{ backgroundColor: 'var(--wp-accent)' }}
            className="mt-3 px-4 py-2 text-xs font-semibold text-white hover:opacity-95 whitespace-nowrap"
          >
            Simulate Agent Prompt
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col justify-between h-full gap-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-amber-600 dark:text-amber-400">
          <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Awaiting Approval · {prompt.toolName}</span>
        </div>
        <span className="text-xs font-mono-tabular text-neutral-500 dark:text-neutral-400">
          {prompt.sessionId}
        </span>
      </div>

      <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-3">
        <code className="block text-xs font-mono-tabular text-neutral-950 dark:text-white break-all leading-relaxed">
          {prompt.command}
        </code>
        <div className="text-[11px] font-mono-tabular text-neutral-500 dark:text-neutral-400 mt-1.5 truncate">
          cwd: {prompt.cwd}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 pt-1">
        <button
          type="button"
          onClick={() => onRespond('allow')}
          className="metro-tile min-h-[44px] flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold whitespace-nowrap"
        >
          <Check className="w-4 h-4" />
          <span>Allow</span>
        </button>
        <button
          type="button"
          onClick={() => onRespond('always')}
          style={{ backgroundColor: 'var(--wp-accent)' }}
          className="metro-tile min-h-[44px] flex items-center justify-center text-white text-xs font-semibold hover:opacity-95 whitespace-nowrap"
        >
          Always
        </button>
        <button
          type="button"
          onClick={() => onRespond('deny')}
          className="metro-tile min-h-[44px] flex items-center justify-center gap-1.5 bg-[#D11919] hover:bg-[#B81414] text-white text-xs font-semibold whitespace-nowrap"
        >
          <X className="w-4 h-4" />
          <span>Deny</span>
        </button>
      </div>
    </div>
  );
}

export function DockerContainersWidget({
  telemetry,
  onToggleContainer,
}: {
  telemetry: TelemetrySnapshot;
  onToggleContainer: (id: string) => void;
}) {
  const runningCount = telemetry.containers.filter((c) => c.status === 'running').length;

  return (
    <div className="flex flex-col justify-between h-full gap-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-neutral-600 dark:text-neutral-400">
          <Container className="w-4 h-4 text-[var(--wp-accent)]" aria-hidden="true" />
          <span>Containers</span>
        </div>
        <span className="text-xs font-mono-tabular text-neutral-500 dark:text-neutral-400">
          {runningCount} / {telemetry.containers.length} running
        </span>
      </div>

      <div className="divide-y divide-neutral-200 dark:divide-neutral-900">
        {telemetry.containers.map((item) => {
          const isRunning = item.status === 'running';
          return (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
            >
              <div className="min-w-0">
                <div className="text-sm font-semibold text-neutral-950 dark:text-white truncate">
                  {item.name}
                </div>
                <div className="text-xs text-neutral-500 dark:text-neutral-400 font-mono-tabular truncate">
                  {item.status} · {item.cpuPercent.toFixed(1)}% · {item.memMb} MB
                </div>
              </div>

              <button
                type="button"
                onClick={() => onToggleContainer(item.id)}
                style={isRunning ? { borderColor: 'var(--wp-accent)' } : undefined}
                className={`metro-tile min-h-[38px] px-3 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                  isRunning
                    ? 'text-[var(--wp-accent)] hover:bg-[var(--wp-accent-soft)]'
                    : 'border-neutral-300 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300 hover:border-[var(--wp-accent)]'
                }`}
              >
                {isRunning ? 'Stop' : 'Start'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function WebhookFeedWidget({
  telemetry,
  onSendTestWebhook,
  onClearWebhooks,
}: {
  telemetry: TelemetrySnapshot;
  onSendTestWebhook: () => void;
  onClearWebhooks: () => void;
}) {
  return (
    <div className="flex flex-col justify-between h-full gap-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-neutral-600 dark:text-neutral-400">
          <Webhook className="w-4 h-4 text-[var(--wp-accent)]" aria-hidden="true" />
          <span>Webhook Stream</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onSendTestWebhook}
            className="text-xs font-semibold text-[var(--wp-accent)] hover:underline whitespace-nowrap"
          >
            Test curl
          </button>
          {telemetry.webhooks.length > 0 && (
            <button
              type="button"
              onClick={onClearWebhooks}
              className="text-xs text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white whitespace-nowrap"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {telemetry.webhooks.length === 0 ? (
        <div className="py-6 text-center text-xs text-neutral-500 dark:text-neutral-500 border border-dashed border-neutral-200 dark:border-neutral-800">
          No webhook triggers received yet.
        </div>
      ) : (
        <div className="divide-y divide-neutral-200 dark:divide-neutral-900 max-h-48 overflow-y-auto">
          {telemetry.webhooks.slice(0, 5).map((ev) => {
            const timeStr = new Date(ev.timestamp).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
              hour12: false,
            });
            return (
              <div key={ev.id} className="py-2 first:pt-0 last:pb-0">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold text-neutral-950 dark:text-white truncate">
                    {ev.title}
                  </span>
                  <span className="text-[11px] font-mono-tabular text-neutral-500 dark:text-neutral-400 shrink-0">
                    {timeStr}
                  </span>
                </div>
                <div className="text-xs text-neutral-600 dark:text-neutral-400 truncate mt-0.5">
                  {ev.source} · {ev.message}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
