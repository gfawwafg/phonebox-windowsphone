import { useEffect, useState } from 'react';
import { Cloud, Cpu, HardDrive, ArrowDown, ArrowUp, Zap } from 'lucide-react';
import { TelemetrySnapshot } from '../../types/phonebox';
import { SparklineBar } from '../SparklineBar';

export function ClockWeatherWidget({
  telemetry,
  clock24h,
  large = false,
}: {
  telemetry: TelemetrySnapshot;
  clock24h: boolean;
  large?: boolean;
}) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const timeString = now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: large ? '2-digit' : undefined,
    hour12: !clock24h,
  });

  const dateString = now.toLocaleDateString([], {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="flex flex-col justify-between h-full gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div
            className={`font-light tracking-tight font-mono-tabular text-neutral-950 dark:text-white leading-none ${
              large ? 'text-5xl sm:text-6xl' : 'text-4xl'
            }`}
          >
            {timeString}
          </div>
          <div className="text-sm text-neutral-600 dark:text-neutral-400 mt-2">
            {dateString}
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className="flex items-center justify-end gap-1.5 text-neutral-950 dark:text-white">
            <Cloud className="w-4 h-4 text-[var(--wp-accent)]" aria-hidden="true" />
            <span className="text-xl font-light font-mono-tabular">{telemetry.weather.tempC}°C</span>
          </div>
          <div className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {telemetry.weather.city}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-neutral-200 dark:border-neutral-800/80 text-xs text-neutral-500 dark:text-neutral-400">
        <span>
          {telemetry.weather.condition} · H {telemetry.weather.highC}° / L {telemetry.weather.lowC}°
        </span>
        <span className="font-mono-tabular">up {telemetry.uptimeLabel}</span>
      </div>
    </div>
  );
}

export function CpuTelemetryWidget({ telemetry }: { telemetry: TelemetrySnapshot }) {
  return (
    <div className="flex flex-col justify-between h-full gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-neutral-600 dark:text-neutral-400">
          <Cpu className="w-4 h-4 text-[var(--wp-accent)]" aria-hidden="true" />
          <span>CPU</span>
        </div>
        <div className="text-xs font-mono-tabular text-neutral-500 dark:text-neutral-400">
          {telemetry.cpuFreqGhz.toFixed(2)} GHz · {telemetry.cpuTempC}°C
        </div>
      </div>

      <div className="flex items-baseline justify-between gap-4">
        <span className="text-4xl font-light font-mono-tabular text-neutral-950 dark:text-white">
          {telemetry.cpuPercent}%
        </span>
        <div className="flex-1 max-w-[180px]">
          <SparklineBar values={telemetry.cpuHistory} max={100} height={38} />
        </div>
      </div>

      {/* Per-core Windows Phone vertical bar meter */}
      <div className="grid grid-cols-8 gap-1.5 pt-1" aria-label="Per-core utilization">
        {telemetry.cpuCores.map((core, idx) => (
          <div key={idx} className="flex flex-col items-center gap-1">
            <div className="w-full h-10 bg-neutral-200 dark:bg-neutral-900 flex items-end overflow-hidden">
              <div
                className="w-full transition-all duration-300"
                style={{
                  height: `${Math.max(8, core)}%`,
                  backgroundColor: core > 80 ? '#E81123' : 'var(--wp-accent)',
                }}
              />
            </div>
            <span className="text-[10px] font-mono-tabular text-neutral-500 dark:text-neutral-500">
              C{idx}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function GpuStatsWidget({ telemetry }: { telemetry: TelemetrySnapshot }) {
  const vramPercent = Math.round((telemetry.gpuVramUsedGb / Math.max(1, telemetry.gpuVramTotalGb)) * 100);

  return (
    <div className="flex flex-col justify-between h-full gap-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-neutral-600 dark:text-neutral-400 min-w-0">
          <Zap className="w-4 h-4 text-[var(--wp-accent)] shrink-0" aria-hidden="true" />
          <span className="truncate">{telemetry.gpuName}</span>
        </div>
        <span className="text-xs font-mono-tabular text-neutral-500 dark:text-neutral-400 shrink-0">
          {telemetry.gpuTempC}°C · {telemetry.gpuWatts}W
        </span>
      </div>

      <div className="flex items-baseline justify-between">
        <span className="text-4xl font-light font-mono-tabular text-neutral-950 dark:text-white">
          {telemetry.gpuPercent}%
        </span>
        <span className="text-xs font-mono-tabular text-neutral-500 dark:text-neutral-400">
          VRAM {telemetry.gpuVramUsedGb.toFixed(1)} / {telemetry.gpuVramTotalGb.toFixed(0)} GB
        </span>
      </div>

      <div className="flex flex-col gap-2 pt-1">
        <div className="flex flex-col gap-1">
          <div className="flex justify-between text-[11px] text-neutral-500 dark:text-neutral-400">
            <span>Core Load</span>
            <span className="font-mono-tabular">{telemetry.gpuPercent}%</span>
          </div>
          <div className="h-2 bg-neutral-200 dark:bg-neutral-900 overflow-hidden">
            <div
              className="h-full transition-all duration-300"
              style={{ width: `${telemetry.gpuPercent}%`, backgroundColor: 'var(--wp-accent)' }}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex justify-between text-[11px] text-neutral-500 dark:text-neutral-400">
            <span>Dedicated Memory</span>
            <span className="font-mono-tabular">{vramPercent}%</span>
          </div>
          <div className="h-2 bg-neutral-200 dark:bg-neutral-900 overflow-hidden">
            <div
              className="h-full bg-emerald-600 transition-all duration-300"
              style={{ width: `${vramPercent}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function MemoryDiskWidget({ telemetry }: { telemetry: TelemetrySnapshot }) {
  const ramPercent = Math.round((telemetry.ramUsedGb / Math.max(1, telemetry.ramTotalGb)) * 100);
  const diskPercent = Math.round((telemetry.diskUsedGb / Math.max(1, telemetry.diskTotalGb)) * 100);

  return (
    <div className="flex flex-col justify-between h-full gap-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-neutral-600 dark:text-neutral-400">
          <HardDrive className="w-4 h-4 text-[var(--wp-accent)]" aria-hidden="true" />
          <span>Memory & Storage</span>
        </div>
        <span className="text-xs font-mono-tabular text-neutral-500 dark:text-neutral-400">
          Swap {telemetry.swapUsedGb.toFixed(1)} GB
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-neutral-500 dark:text-neutral-400">Physical RAM</span>
            <span className="text-sm font-semibold font-mono-tabular text-neutral-950 dark:text-white">
              {telemetry.ramUsedGb.toFixed(1)} / {telemetry.ramTotalGb.toFixed(0)} GB
            </span>
          </div>
          <div className="h-2.5 bg-neutral-200 dark:bg-neutral-900 overflow-hidden">
            <div
              className="h-full transition-all duration-300"
              style={{ width: `${ramPercent}%`, backgroundColor: 'var(--wp-accent)' }}
            />
          </div>
          <span className="text-xs font-mono-tabular text-neutral-500 dark:text-neutral-400">
            {ramPercent}% committed
          </span>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-neutral-500 dark:text-neutral-400">Primary NVMe</span>
            <span className="text-sm font-semibold font-mono-tabular text-neutral-950 dark:text-white">
              {telemetry.diskUsedGb} / {telemetry.diskTotalGb} GB
            </span>
          </div>
          <div className="h-2.5 bg-neutral-200 dark:bg-neutral-900 overflow-hidden">
            <div
              className="h-full bg-neutral-700 dark:bg-neutral-400 transition-all duration-300"
              style={{ width: `${diskPercent}%` }}
            />
          </div>
          <span className="text-xs font-mono-tabular text-neutral-500 dark:text-neutral-400">
            {telemetry.diskTotalGb - telemetry.diskUsedGb} GB free
          </span>
        </div>
      </div>
    </div>
  );
}

export function NetworkIoWidget({ telemetry }: { telemetry: TelemetrySnapshot }) {
  return (
    <div className="flex flex-col justify-between h-full gap-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-400">
          Network I/O
        </span>
        <span className="text-xs text-neutral-500 dark:text-neutral-400">
          LAN / Tailscale bridge
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1 text-xs text-neutral-500 dark:text-neutral-400">
              <ArrowDown className="w-3.5 h-3.5 text-[var(--wp-accent)]" aria-hidden="true" />
              Downstream
            </span>
            <span className="text-lg font-light font-mono-tabular text-neutral-950 dark:text-white">
              {telemetry.netDownMbps.toFixed(1)} Mbps
            </span>
          </div>
          <SparklineBar values={telemetry.netHistoryDown} max={500} height={42} />
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1 text-xs text-neutral-500 dark:text-neutral-400">
              <ArrowUp className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
              Upstream
            </span>
            <span className="text-lg font-light font-mono-tabular text-neutral-950 dark:text-white">
              {telemetry.netUpMbps.toFixed(1)} Mbps
            </span>
          </div>
          <SparklineBar
            values={telemetry.netHistoryUp}
            max={120}
            color="#107C10"
            height={42}
          />
        </div>
      </div>
    </div>
  );
}
