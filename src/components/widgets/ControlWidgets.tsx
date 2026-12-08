import {
  Camera,
  Lamp,
  Lock,
  MicOff,
  Monitor,
  Music,
  Pause,
  Play,
  RefreshCw,
  SkipBack,
  SkipForward,
  Terminal,
  Volume2,
} from 'lucide-react';
import { TelemetrySnapshot } from '../../types/phonebox';

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function MediaDeckWidget({
  telemetry,
  onTogglePlay,
  onSkip,
  onSeek,
  onVolumeChange,
}: {
  telemetry: TelemetrySnapshot;
  onTogglePlay: () => void;
  onSkip: (dir: 'prev' | 'next') => void;
  onSeek: (sec: number) => void;
  onVolumeChange: (vol: number) => void;
}) {
  const { media } = telemetry;

  return (
    <div className="flex flex-col justify-between h-full gap-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-neutral-600 dark:text-neutral-400">
          <Music className="w-4 h-4 text-[var(--wp-accent)]" aria-hidden="true" />
          <span>Media Deck</span>
        </div>
        <span className="text-xs text-neutral-500 dark:text-neutral-400">{media.source}</span>
      </div>

      <div>
        <div className="text-xl font-light text-neutral-950 dark:text-white truncate">
          {media.title}
        </div>
        <div className="text-xs text-neutral-500 dark:text-neutral-400 truncate mt-0.5">
          {media.artist}
        </div>
      </div>

      {/* Scrubber */}
      <div className="flex flex-col gap-1">
        <input
          type="range"
          min={0}
          max={media.durationSec}
          value={media.elapsedSec}
          onChange={(e) => onSeek(Number(e.target.value))}
          aria-label="Track progress"
          className="w-full accent-[var(--wp-accent)] cursor-pointer"
        />
        <div className="flex justify-between text-[11px] font-mono-tabular text-neutral-500 dark:text-neutral-400">
          <span>{formatSeconds(media.elapsedSec)}</span>
          <span>{formatSeconds(media.durationSec)}</span>
        </div>
      </div>

      {/* Transport + Volume */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSkip('prev')}
            aria-label="Previous track"
            className="metro-tile min-h-[42px] min-w-[42px] flex items-center justify-center border border-neutral-200 dark:border-neutral-800 hover:border-[var(--wp-accent)] text-neutral-950 dark:text-white"
          >
            <SkipBack className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={media.playing ? 'Pause media' : 'Play media'}
            style={{ backgroundColor: 'var(--wp-accent)' }}
            className="metro-tile min-h-[42px] min-w-[52px] flex items-center justify-center text-white hover:opacity-95"
          >
            {media.playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
          </button>
          <button
            type="button"
            onClick={() => onSkip('next')}
            aria-label="Next track"
            className="metro-tile min-h-[42px] min-w-[42px] flex items-center justify-center border border-neutral-200 dark:border-neutral-800 hover:border-[var(--wp-accent)] text-neutral-950 dark:text-white"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2 flex-1 max-w-[150px]">
          <Volume2 className="w-4 h-4 text-neutral-500 shrink-0" aria-hidden="true" />
          <input
            type="range"
            min={0}
            max={100}
            value={media.volume}
            onChange={(e) => onVolumeChange(Number(e.target.value))}
            aria-label="Desktop media volume"
            className="w-full accent-[var(--wp-accent)] cursor-pointer"
          />
          <span className="text-xs font-mono-tabular text-neutral-500 w-7 text-right">
            {media.volume}
          </span>
        </div>
      </div>
    </div>
  );
}

export function HomeAssistantWidget({
  telemetry,
  onToggleDevice,
  onBrightnessChange,
}: {
  telemetry: TelemetrySnapshot;
  onToggleDevice: (id: string) => void;
  onBrightnessChange: (val: number) => void;
}) {
  return (
    <div className="flex flex-col justify-between h-full gap-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-neutral-600 dark:text-neutral-400">
          <Lamp className="w-4 h-4 text-[var(--wp-accent)]" aria-hidden="true" />
          <span>Home Assistant</span>
        </div>
        <span className="text-xs font-mono-tabular text-neutral-500 dark:text-neutral-400">
          Bias {telemetry.deskBrightness}%
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {telemetry.smartDevices.map((dev) => (
          <button
            key={dev.id}
            type="button"
            onClick={() => onToggleDevice(dev.id)}
            aria-pressed={dev.on}
            style={dev.on ? { backgroundColor: 'var(--wp-accent)' } : undefined}
            className={`metro-tile min-h-[60px] p-2.5 flex flex-col items-start justify-between border text-left transition-colors ${
              dev.on
                ? 'border-[var(--wp-accent)] text-white'
                : 'border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900 text-neutral-950 dark:text-white'
            }`}
          >
            <span className="text-xs font-semibold truncate w-full">{dev.name}</span>
            <span className={`text-[11px] ${dev.on ? 'text-white/85' : 'text-neutral-500 dark:text-neutral-400'}`}>
              {dev.room} · {dev.on ? 'On' : 'Off'}
            </span>
          </button>
        ))}
      </div>

      <div className="flex items-center gap-3 pt-1">
        <span className="text-xs text-neutral-500 dark:text-neutral-400 shrink-0">
          Desk Dimmer
        </span>
        <input
          type="range"
          min={0}
          max={100}
          value={telemetry.deskBrightness}
          onChange={(e) => onBrightnessChange(Number(e.target.value))}
          aria-label="Desk bias lighting brightness"
          className="w-full accent-[var(--wp-accent)] cursor-pointer"
        />
      </div>
    </div>
  );
}

const MACRO_TILES = [
  { id: 'mute-mic', label: 'Mute Mic', sub: 'Audio input', icon: MicOff },
  { id: 'lock-pc', label: 'Lock PC', sub: 'Win + L', icon: Lock },
  { id: 'open-term', label: 'Terminal', sub: 'pwsh.exe', icon: Terminal },
  { id: 'switch-display', label: 'Displays', sub: 'Extend / Mirror', icon: Monitor },
  { id: 'screenshot', label: 'Capture', sub: 'Save PNG', icon: Camera },
  { id: 'restart-agent', label: 'Sync Agent', sub: 'Refresh cache', icon: RefreshCw },
] as const;

export function QuickActionsWidget({
  activeMacros,
  onTriggerMacro,
}: {
  activeMacros: Record<string, boolean>;
  onTriggerMacro: (id: string, label: string) => void;
}) {
  return (
    <div className="flex flex-col justify-between h-full gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-400">
          Quick Deck
        </span>
        <span className="text-xs text-neutral-500 dark:text-neutral-400">
          Host macros & system actions
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {MACRO_TILES.map((macro) => {
          const Icon = macro.icon;
          const isToggled = Boolean(activeMacros[macro.id]);

          return (
            <button
              key={macro.id}
              type="button"
              onClick={() => onTriggerMacro(macro.id, macro.label)}
              style={isToggled ? { backgroundColor: 'var(--wp-accent)' } : undefined}
              className={`metro-tile min-h-[76px] p-3 flex flex-col items-start justify-between border text-left transition-colors ${
                isToggled
                  ? 'border-[var(--wp-accent)] text-white'
                  : 'border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900 hover:border-[var(--wp-accent)] text-neutral-950 dark:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <div className="w-full">
                <div className="text-xs font-semibold truncate">{macro.label}</div>
                <div
                  className={`text-[11px] truncate ${
                    isToggled ? 'text-white/85' : 'text-neutral-500 dark:text-neutral-400'
                  }`}
                >
                  {macro.sub}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
