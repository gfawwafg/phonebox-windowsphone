import { AgentConnectionConfig, TelemetrySnapshot } from '../types/phonebox';

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function stepValue(prev: number, deltaRange: number, min: number, max: number): number {
  const delta = (Math.random() - 0.48) * deltaRange;
  return Number(clamp(prev + delta, min, max).toFixed(1));
}

export function tickSimulatedTelemetry(prev: TelemetrySnapshot): TelemetrySnapshot {
  const nextCpu = Math.round(stepValue(prev.cpuPercent, 10, 8, 92));
  const nextGpu = Math.round(stepValue(prev.gpuPercent, 9, 4, 96));
  const nextDown = stepValue(prev.netDownMbps, 34, 6, 480);
  const nextUp = stepValue(prev.netUpMbps, 11, 1.5, 95);

  const nextCores = prev.cpuCores.map((core) =>
    Math.round(clamp(core + (Math.random() - 0.5) * 16, 5, 98))
  );

  const nextElapsed = prev.media.playing
    ? prev.media.elapsedSec + 1 >= prev.media.durationSec
      ? 0
      : prev.media.elapsedSec + 1
    : prev.media.elapsedSec;

  return {
    ...prev,
    cpuPercent: nextCpu,
    cpuTempC: Math.round(clamp(44 + nextCpu * 0.34, 38, 86)),
    cpuFreqGhz: Number(clamp(3.6 + (nextCpu / 100) * 1.4, 3.2, 5.1).toFixed(2)),
    cpuCores: nextCores,
    cpuHistory: [...prev.cpuHistory.slice(1), nextCpu],
    ramUsedGb: stepValue(prev.ramUsedGb, 0.3, 10.5, prev.ramTotalGb - 2),
    gpuPercent: nextGpu,
    gpuTempC: Math.round(clamp(40 + nextGpu * 0.32, 36, 82)),
    gpuWatts: Math.round(clamp(45 + nextGpu * 1.65, 38, 220)),
    netDownMbps: nextDown,
    netUpMbps: nextUp,
    netHistoryDown: [...prev.netHistoryDown.slice(1), nextDown],
    netHistoryUp: [...prev.netHistoryUp.slice(1), nextUp],
    media: {
      ...prev.media,
      elapsedSec: nextElapsed,
    },
  };
}

export interface LiveAgentStreamCallbacks {
  onStatusChange: (status: AgentConnectionConfig['status'], error?: string, hostName?: string) => void;
  onTelemetryPatch: (patch: Partial<TelemetrySnapshot>) => void;
}

/**
 * Connects directly to a running ersinkoc/phonebox desktop agent over SSE (/api/stream)
 * and pairs via /api/pair when a token is provided.
 */
export function connectPhoneBoxAgent(
  config: AgentConnectionConfig,
  callbacks: LiveAgentStreamCallbacks
): () => void {
  const baseUrl = config.agentUrl.replace(/\/+$/, '');
  let eventSource: EventSource | null = null;
  let closed = false;

  const init = async () => {
    callbacks.onStatusChange('connecting');

    try {
      const headers: Record<string, string> = {};
      if (config.pairToken.trim()) {
        headers['Authorization'] = `Bearer ${config.pairToken.trim()}`;
      }

      const settingsRes = await fetch(`${baseUrl}/api/settings`, {
        method: 'GET',
        headers,
      });

      if (!settingsRes.ok) {
        throw new Error(`Agent returned HTTP ${settingsRes.status}`);
      }

      const settingsPayload = (await settingsRes.json().catch(() => ({}))) as {
        hostName?: string;
      };

      if (closed) return;

      const streamUrl = config.pairToken.trim()
        ? `${baseUrl}/api/stream?token=${encodeURIComponent(config.pairToken.trim())}`
        : `${baseUrl}/api/stream`;

      eventSource = new EventSource(streamUrl);

      eventSource.onopen = () => {
        if (!closed) {
          callbacks.onStatusChange('connected', undefined, settingsPayload.hostName || baseUrl);
        }
      };

      eventSource.onmessage = (event) => {
        if (closed) return;
        try {
          const data = JSON.parse(event.data) as Partial<TelemetrySnapshot>;
          callbacks.onTelemetryPatch(data);
        } catch {
          // Ignore non-JSON heartbeat frames
        }
      };

      eventSource.onerror = () => {
        if (!closed) {
          callbacks.onStatusChange(
            'error',
            'Lost SSE stream from PhoneBox agent. Verify LAN IP, port 8765/8766, and TLS trust on Windows 10 Mobile.'
          );
        }
      };
    } catch (err) {
      if (!closed) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Unable to reach PhoneBox agent.';
        callbacks.onStatusChange(
          'error',
          `${msg} Ensure PhoneBox.Agent is running on your PC or use the WP10 UWP bridge for local LAN/TLS.`
        );
      }
    }
  };

  init();

  return () => {
    closed = true;
    if (eventSource) {
      eventSource.close();
      eventSource = null;
    }
  };
}

export async function sendAgentAction(
  config: AgentConnectionConfig,
  endpoint: string,
  body: Record<string, unknown>
): Promise<boolean> {
  if (config.mode !== 'live' || config.status !== 'connected') {
    return false;
  }
  const baseUrl = config.agentUrl.replace(/\/+$/, '');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (config.pairToken.trim()) {
    headers['Authorization'] = `Bearer ${config.pairToken.trim()}`;
  }
  try {
    const res = await fetch(`${baseUrl}${endpoint}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });
    return res.ok;
  } catch {
    return false;
  }
}
