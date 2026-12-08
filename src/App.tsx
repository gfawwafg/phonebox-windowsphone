import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Edit3,
  Layers,
  Maximize2,
  Minimize2,
  Plus,
  Settings,
  Trash2,
  Wifi,
} from 'lucide-react';
import {
  AgentConnectionConfig,
  DashboardPage,
  DashboardWidget,
  GridCols,
  PhoneBoxSettings,
  TelemetrySnapshot,
  WidgetType,
} from './types/phonebox';
import {
  DEFAULT_AGENT_CONFIG,
  DEFAULT_PAGES,
  DEFAULT_PHONEBOX_SETTINGS,
  INITIAL_TELEMETRY,
  WIDGET_CATALOG,
  WP10_ACCENTS,
} from './data/phoneboxDefaults';
import {
  connectPhoneBoxAgent,
  sendAgentAction,
  tickSimulatedTelemetry,
} from './services/phoneboxAgent';
import {
  ClockWeatherWidget,
  CpuTelemetryWidget,
  GpuStatsWidget,
  MemoryDiskWidget,
  NetworkIoWidget,
} from './components/widgets/TelemetryWidgets';
import {
  AiPermissionWidget,
  AiQuotaWidget,
  DockerContainersWidget,
  WebhookFeedWidget,
} from './components/widgets/DevAiWidgets';
import {
  HomeAssistantWidget,
  MediaDeckWidget,
  QuickActionsWidget,
} from './components/widgets/ControlWidgets';
import { AgentConnectModal } from './components/AgentConnectModal';
import { WidgetCatalogModal } from './components/WidgetCatalogModal';
import { PhoneBoxSettingsModal } from './components/PhoneBoxSettingsModal';

const STORAGE_KEYS = {
  pages: 'phonebox:wp10:pages:v1',
  settings: 'phonebox:wp10:settings:v1',
  agent: 'phonebox:wp10:agent:v1',
};

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const COL_SPAN_CLASSES: Record<GridCols, string> = {
  3: 'lg:col-span-3',
  4: 'lg:col-span-4',
  6: 'lg:col-span-6',
  8: 'lg:col-span-8',
  12: 'lg:col-span-12',
};

const ROW_SPAN_CLASSES: Record<1 | 2, string> = {
  1: 'lg:row-span-1',
  2: 'lg:row-span-2',
};

const DEMO_TRACKS = [
  { title: 'Midnight Telemetry', artist: 'Kiasmos', durationSec: 256 },
  { title: 'ClearBlack Horizon', artist: 'Rival Consoles', durationSec: 294 },
  { title: 'Metro Signal', artist: 'Max Cooper', durationSec: 238 },
];

const DEMO_PROMPTS = [
  {
    toolName: 'Bash',
    command: 'dotnet publish -c Release -r win10-arm --self-contained false',
    cwd: 'C:\\dev\\phonebox\\wp10-companion',
  },
  {
    toolName: 'WriteFile',
    command: 'Update Package.appxmanifest capabilities for privateNetworkClientServer',
    cwd: 'C:\\dev\\phonebox\\wp10-companion\\Package.appxmanifest',
  },
  {
    toolName: 'Bash',
    command: 'docker compose up -d homeassistant mosquitto-mqtt',
    cwd: 'C:\\dev\\homelab',
  },
];

export default function App() {
  const [pages, setPages] = useState<DashboardPage[]>(() =>
    loadStored(STORAGE_KEYS.pages, DEFAULT_PAGES)
  );
  const [activePageId, setActivePageId] = useState<string>(
    () => loadStored(STORAGE_KEYS.pages, DEFAULT_PAGES)[0]?.id ?? 'telemetry'
  );
  const [settings, setSettings] = useState<PhoneBoxSettings>(() =>
    loadStored(STORAGE_KEYS.settings, DEFAULT_PHONEBOX_SETTINGS)
  );
  const [agentConfig, setAgentConfig] = useState<AgentConnectionConfig>(() => {
    const stored = loadStored(STORAGE_KEYS.agent, DEFAULT_AGENT_CONFIG);
    return { ...stored, status: 'disconnected', lastError: undefined };
  });

  const [telemetry, setTelemetry] = useState<TelemetrySnapshot>(INITIAL_TELEMETRY);
  const [editMode, setEditMode] = useState(false);
  const [standbyMode, setStandbyMode] = useState(false);
  const [activeMacros, setActiveMacros] = useState<Record<string, boolean>>({});
  const [wakeLockActive, setWakeLockActive] = useState(false);

  const [agentModalOpen, setAgentModalOpen] = useState(false);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const trackIndexRef = useRef(0);
  const promptIndexRef = useRef(0);

  // Persist pages, settings, and agent config
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.pages, JSON.stringify(pages));
    } catch {
      // Ignore quota errors
    }
  }, [pages]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // Ignore
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.agent,
        JSON.stringify({
          mode: agentConfig.mode,
          agentUrl: agentConfig.agentUrl,
          pairToken: agentConfig.pairToken,
          status: 'disconnected',
        })
      );
    } catch {
      // Ignore
    }
  }, [agentConfig.mode, agentConfig.agentUrl, agentConfig.pairToken]);

  // Apply theme & Windows Phone accent color CSS custom properties
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    const swatch = WP10_ACCENTS.find((a) => a.id === settings.accentId) ?? WP10_ACCENTS[1];
    root.style.setProperty('--wp-accent', swatch.hex);
    root.style.setProperty('--wp-accent-hover', swatch.hex);
    root.style.setProperty('--wp-accent-soft', `${swatch.hex}24`);
  }, [settings.theme, settings.accentId]);

  // Screen Wake Lock API when enabled
  useEffect(() => {
    let sentinel: { release: () => Promise<void> } | null = null;
    let cancelled = false;

    const requestLock = async () => {
      if (!settings.keepScreenAwake) {
        setWakeLockActive(false);
        return;
      }
      const nav = navigator as Navigator & {
        wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
      };
      if (!nav.wakeLock) return;
      try {
        const lock = await nav.wakeLock.request('screen');
        if (cancelled) {
          lock.release().catch(() => {});
        } else {
          sentinel = lock;
          setWakeLockActive(true);
        }
      } catch {
        setWakeLockActive(false);
      }
    };

    requestLock();

    return () => {
      cancelled = true;
      setWakeLockActive(false);
      if (sentinel) {
        sentinel.release().catch(() => {});
      }
    };
  }, [settings.keepScreenAwake]);

  // Telemetry stream: Demo simulation vs Live PhoneBox Agent SSE
  useEffect(() => {
    if (agentConfig.mode === 'demo') {
      const interval = window.setInterval(() => {
        setTelemetry((prev) => tickSimulatedTelemetry(prev));
      }, 1200);
      return () => window.clearInterval(interval);
    }

    const disconnect = connectPhoneBoxAgent(agentConfig, {
      onStatusChange: (status, lastError, hostName) => {
        setAgentConfig((prev) => ({
          ...prev,
          status,
          lastError,
          hostName: hostName ?? prev.hostName,
        }));
      },
      onTelemetryPatch: (patch) => {
        setTelemetry((prev) => ({ ...prev, ...patch }));
      },
    });

    return disconnect;
  }, [agentConfig.mode, agentConfig.agentUrl, agentConfig.pairToken]);

  // Auto-rotate pages when idle
  useEffect(() => {
    if (!settings.autoRotatePages || editMode || pages.length <= 1) return;
    const ms = Math.max(5, settings.rotateIntervalSec) * 1000;
    const id = window.setInterval(() => {
      setActivePageId((curr) => {
        const idx = pages.findIndex((p) => p.id === curr);
        const nextIdx = (idx + 1) % pages.length;
        return pages[nextIdx]?.id ?? curr;
      });
    }, ms);
    return () => window.clearInterval(id);
  }, [settings.autoRotatePages, settings.rotateIntervalSec, editMode, pages]);

  // Toast timer
  useEffect(() => {
    if (!toastMessage) return;
    const id = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(id);
  }, [toastMessage]);

  const activePage = useMemo(
    () => pages.find((p) => p.id === activePageId) ?? pages[0],
    [pages, activePageId]
  );

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  // Widget Actions
  const handlePermissionDecision = async (decision: 'allow' | 'always' | 'deny') => {
    const prompt = telemetry.pendingPermission;
    if (!prompt) return;

    await sendAgentAction(agentConfig, '/api/ai/permission', {
      id: prompt.id,
      decision,
    });

    const label = decision === 'deny' ? 'Denied' : decision === 'always' ? 'Always Allowed' : 'Allowed';
    setTelemetry((prev) => ({
      ...prev,
      pendingPermission: null,
      aiSessions: prev.aiSessions.map((s) =>
        s.status === 'waiting' ? { ...s, status: decision === 'deny' ? 'idle' : 'active' } : s
      ),
      webhooks: [
        {
          id: `wh-${Date.now()}`,
          source: 'CLI Permission Deck',
          title: `${label}: ${prompt.toolName}`,
          message: prompt.command,
          timestamp: new Date().toISOString(),
        },
        ...prev.webhooks,
      ],
    }));

    showToast(`${label} ${prompt.toolName} execution`);
  };

  const handleSimulatePrompt = () => {
    promptIndexRef.current += 1;
    const template = DEMO_PROMPTS[promptIndexRef.current % DEMO_PROMPTS.length];
    setTelemetry((prev) => ({
      ...prev,
      pendingPermission: {
        id: `perm-${Date.now().toString().slice(-4)}`,
        toolName: template.toolName,
        command: template.command,
        cwd: template.cwd,
        sessionId: `sess_${Math.random().toString(16).slice(2, 7)}`,
        timestamp: new Date().toISOString(),
      },
      aiSessions: prev.aiSessions.map((s, idx) =>
        idx === 0 ? { ...s, status: 'waiting' } : s
      ),
    }));
    showToast('New AI CLI prompt queued');
  };

  const handleToggleContainer = async (id: string) => {
    const target = telemetry.containers.find((c) => c.id === id);
    if (!target) return;
    const nextStatus = target.status === 'running' ? 'stopped' : 'running';

    await sendAgentAction(agentConfig, '/api/docker/toggle', { id, status: nextStatus });

    setTelemetry((prev) => ({
      ...prev,
      containers: prev.containers.map((c) =>
        c.id === id
          ? {
              ...c,
              status: nextStatus,
              cpuPercent: nextStatus === 'running' ? 1.4 : 0,
              memMb: nextStatus === 'running' ? 164 : 0,
            }
          : c
      ),
    }));
    showToast(`${target.name}: ${nextStatus}`);
  };

  const handleToggleMediaPlay = async () => {
    await sendAgentAction(agentConfig, '/api/media/playpause', {});
    setTelemetry((prev) => ({
      ...prev,
      media: { ...prev.media, playing: !prev.media.playing },
    }));
  };

  const handleSkipMedia = async (dir: 'prev' | 'next') => {
    await sendAgentAction(agentConfig, `/api/media/${dir}`, {});
    trackIndexRef.current =
      dir === 'next'
        ? (trackIndexRef.current + 1) % DEMO_TRACKS.length
        : (trackIndexRef.current - 1 + DEMO_TRACKS.length) % DEMO_TRACKS.length;
    const nextTrack = DEMO_TRACKS[trackIndexRef.current];
    setTelemetry((prev) => ({
      ...prev,
      media: {
        ...prev.media,
        title: nextTrack.title,
        artist: nextTrack.artist,
        durationSec: nextTrack.durationSec,
        elapsedSec: 0,
        playing: true,
      },
    }));
  };

  const handleToggleSmartDevice = async (id: string) => {
    const dev = telemetry.smartDevices.find((d) => d.id === id);
    if (!dev) return;
    await sendAgentAction(agentConfig, '/api/home/toggle', { id, on: !dev.on });
    setTelemetry((prev) => ({
      ...prev,
      smartDevices: prev.smartDevices.map((d) =>
        d.id === id ? { ...d, on: !d.on } : d
      ),
    }));
  };

  const handleTriggerMacro = async (id: string, label: string) => {
    await sendAgentAction(agentConfig, '/api/action', { id });
    if (id === 'mute-mic') {
      setActiveMacros((prev) => ({ ...prev, [id]: !prev[id] }));
      showToast(activeMacros[id] ? 'Microphone unmuted' : 'Microphone muted');
      return;
    }
    showToast(`Executed: ${label}`);
  };

  const handleSendTestWebhook = () => {
    setTelemetry((prev) => ({
      ...prev,
      webhooks: [
        {
          id: `wh-${Date.now()}`,
          source: 'curl /api/webhook',
          title: 'Local script trigger received',
          message: `POST ${agentConfig.agentUrl}/api/webhook · HTTP 200`,
          timestamp: new Date().toISOString(),
        },
        ...prev.webhooks,
      ],
    }));
    showToast('Webhook event received');
  };

  // Page & Grid Layout Mutators
  const updateActivePageWidgets = (updater: (widgets: DashboardWidget[]) => DashboardWidget[]) => {
    setPages((prev) =>
      prev.map((page) =>
        page.id === activePage.id ? { ...page, widgets: updater(page.widgets) } : page
      )
    );
  };

  const handleAddWidget = (type: WidgetType) => {
    const spec = WIDGET_CATALOG.find((w) => w.type === type);
    if (!spec) return;
    const newWidget: DashboardWidget = {
      id: `w-${Date.now()}`,
      type: spec.type,
      title: spec.title,
      cols: spec.defaultCols,
      rows: spec.defaultRows,
    };
    updateActivePageWidgets((widgets) => [...widgets, newWidget]);
    setCatalogOpen(false);
    showToast(`Pinned ${spec.title} to ${activePage.name}`);
  };

  const handleMoveWidget = (idx: number, dir: -1 | 1) => {
    updateActivePageWidgets((widgets) => {
      const targetIdx = idx + dir;
      if (targetIdx < 0 || targetIdx >= widgets.length) return widgets;
      const copy = [...widgets];
      const [item] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, item);
      return copy;
    });
  };

  const handleCycleCols = (id: string) => {
    const order: GridCols[] = [4, 6, 8, 12];
    updateActivePageWidgets((widgets) =>
      widgets.map((w) => {
        if (w.id !== id) return w;
        const nextIdx = (order.indexOf(w.cols) + 1) % order.length;
        return { ...w, cols: order[nextIdx] ?? 6 };
      })
    );
  };

  const handleToggleRows = (id: string) => {
    updateActivePageWidgets((widgets) =>
      widgets.map((w) => (w.id === id ? { ...w, rows: w.rows === 1 ? 2 : 1 } : w))
    );
  };

  const handleRemoveWidget = (id: string) => {
    updateActivePageWidgets((widgets) => widgets.filter((w) => w.id !== id));
  };

  const handleAddPage = () => {
    const nextNum = pages.length + 1;
    const newPage: DashboardPage = {
      id: `page-${Date.now()}`,
      name: `Panel ${nextNum}`,
      widgets: [
        { id: `w-${Date.now()}-1`, type: 'clock-weather', title: 'Clock & Weather', cols: 4, rows: 1 },
        { id: `w-${Date.now()}-2`, type: 'cpu-telemetry', title: 'CPU Telemetry', cols: 4, rows: 1 },
        { id: `w-${Date.now()}-3`, type: 'media-deck', title: 'Media Deck', cols: 4, rows: 1 },
      ],
    };
    setPages((prev) => [...prev, newPage]);
    setActivePageId(newPage.id);
    setEditMode(true);
    showToast(`Created ${newPage.name}`);
  };

  const handleDeleteActivePage = () => {
    if (pages.length <= 1) {
      showToast('At least one panel page is required.');
      return;
    }
    const remaining = pages.filter((p) => p.id !== activePage.id);
    setPages(remaining);
    setActivePageId(remaining[0].id);
    showToast(`Removed ${activePage.name}`);
  };

  const handleResetLayout = () => {
    setPages(DEFAULT_PAGES);
    setActivePageId(DEFAULT_PAGES[0].id);
    setSettings(DEFAULT_PHONEBOX_SETTINGS);
    setEditMode(false);
    setSettingsOpen(false);
    showToast('Restored default Windows Phone layout');
  };

  const renderWidgetBody = (widget: DashboardWidget) => {
    switch (widget.type) {
      case 'clock-weather':
        return (
          <ClockWeatherWidget
            telemetry={telemetry}
            clock24h={settings.clock24h}
            large={widget.rows === 2 || widget.cols >= 8}
          />
        );
      case 'cpu-telemetry':
        return <CpuTelemetryWidget telemetry={telemetry} />;
      case 'gpu-stats':
        return <GpuStatsWidget telemetry={telemetry} />;
      case 'memory-disk':
        return <MemoryDiskWidget telemetry={telemetry} />;
      case 'network-io':
        return <NetworkIoWidget telemetry={telemetry} />;
      case 'ai-quota':
        return (
          <AiQuotaWidget
            telemetry={telemetry}
            onSimulatePrompt={handleSimulatePrompt}
          />
        );
      case 'ai-permission':
        return (
          <AiPermissionWidget
            telemetry={telemetry}
            onRespond={handlePermissionDecision}
            onSimulatePrompt={handleSimulatePrompt}
          />
        );
      case 'docker-containers':
        return (
          <DockerContainersWidget
            telemetry={telemetry}
            onToggleContainer={handleToggleContainer}
          />
        );
      case 'webhook-feed':
        return (
          <WebhookFeedWidget
            telemetry={telemetry}
            onSendTestWebhook={handleSendTestWebhook}
            onClearWebhooks={() =>
              setTelemetry((prev) => ({ ...prev, webhooks: [] }))
            }
          />
        );
      case 'media-deck':
        return (
          <MediaDeckWidget
            telemetry={telemetry}
            onTogglePlay={handleToggleMediaPlay}
            onSkip={handleSkipMedia}
            onSeek={(sec) =>
              setTelemetry((prev) => ({
                ...prev,
                media: { ...prev.media, elapsedSec: sec },
              }))
            }
            onVolumeChange={(vol) =>
              setTelemetry((prev) => ({
                ...prev,
                media: { ...prev.media, volume: vol },
              }))
            }
          />
        );
      case 'home-assistant':
        return (
          <HomeAssistantWidget
            telemetry={telemetry}
            onToggleDevice={handleToggleSmartDevice}
            onBrightnessChange={(val) =>
              setTelemetry((prev) => ({ ...prev, deskBrightness: val }))
            }
          />
        );
      case 'quick-actions':
        return (
          <QuickActionsWidget
            activeMacros={activeMacros}
            onTriggerMacro={handleTriggerMacro}
          />
        );
    }
  };

  const connectionSummary =
    agentConfig.mode === 'demo'
      ? 'Demo stream'
      : agentConfig.status === 'connected'
      ? 'Live SSE'
      : agentConfig.status;

  return (
    <div className="min-h-screen bg-white text-neutral-950 dark:bg-black dark:text-white flex flex-col">
      {/* Desktop Top Bar (Strict 3-zone contract, hidden in Standby Fullscreen) */}
      {!standbyMode && (
        <header className="hidden lg:block border-b border-neutral-200 dark:border-neutral-900">
          <div className="max-w-7xl mx-auto px-8 h-16 flex items-center justify-between gap-8">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                setActivePageId(pages[0]?.id ?? 'telemetry');
              }}
              className="text-xl font-semibold tracking-tight text-neutral-950 dark:text-white whitespace-nowrap shrink-0"
            >
              PhoneBox
            </a>

            <nav className="flex items-center gap-6 overflow-x-auto no-scrollbar" aria-label="Panel pages">
              {pages.map((page) => {
                const isActive = page.id === activePage?.id;
                return (
                  <button
                    key={page.id}
                    type="button"
                    onClick={() => setActivePageId(page.id)}
                    className={`relative py-5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'text-neutral-950 dark:text-white'
                        : 'text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'
                    }`}
                  >
                    <span>{page.name}</span>
                    {isActive && (
                      <span
                        className="absolute bottom-0 left-0 right-0 h-0.5"
                        style={{ backgroundColor: 'var(--wp-accent)' }}
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => setAgentModalOpen(true)}
              style={{ backgroundColor: 'var(--wp-accent)' }}
              className="metro-tile px-4 py-2 text-xs font-semibold text-white flex items-center gap-2 hover:opacity-95 whitespace-nowrap shrink-0"
            >
              <Wifi className="w-3.5 h-3.5" />
              <span>
                {agentConfig.mode === 'live' && agentConfig.status === 'connected'
                  ? 'Agent Live'
                  : 'Connect Agent'}
              </span>
            </button>
          </div>
        </header>
      )}

      {/* Mobile Header + Windows Phone Pivot Strip (Non-sticky so mobile fixed chrome < 15%) */}
      {!standbyMode && (
        <header className="lg:hidden bg-white dark:bg-black border-b border-neutral-200 dark:border-neutral-900">
          <div className="px-4 h-12 flex items-center justify-between gap-4">
            <span className="text-xs font-semibold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 whitespace-nowrap shrink-0">
              phonebox · {connectionSummary}
            </span>
            <button
              type="button"
              onClick={() => setAgentModalOpen(true)}
              style={{ backgroundColor: 'var(--wp-accent)' }}
              className="px-3 py-1.5 text-xs font-semibold text-white flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Wifi className="w-3.5 h-3.5" />
              <span>Agent</span>
            </button>
          </div>

          <nav
            className="flex items-baseline gap-6 px-4 pb-2.5 overflow-x-auto no-scrollbar"
            aria-label="Mobile panel pivot"
          >
            {pages.map((page) => {
              const isActive = page.id === activePage?.id;
              return (
                <button
                  key={page.id}
                  type="button"
                  onClick={() => setActivePageId(page.id)}
                  className={`text-2xl font-light tracking-tight transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-neutral-950 dark:text-white'
                      : 'text-neutral-400 dark:text-neutral-600'
                  }`}
                >
                  {page.name.toLowerCase()}
                </button>
              );
            })}
          </nav>
        </header>
      )}

      {/* Main Content Container */}
      <main
        className={`flex-1 w-full mx-auto ${
          standbyMode
            ? 'max-w-[1440px] px-4 sm:px-8 py-6'
            : 'max-w-7xl px-4 sm:px-6 lg:px-8 py-5 lg:py-7 pb-24 lg:pb-10'
        }`}
      >
        {/* Workspace Toolbar (Desktop & Tablet, hidden in Standby mode) */}
        {!standbyMode && (
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-5 border-b border-neutral-200 dark:border-neutral-900">
            <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
              <span className="font-semibold text-neutral-950 dark:text-white font-mono-tabular">
                {telemetry.hostName}
              </span>
              <span aria-hidden="true">·</span>
              <span>{telemetry.osName}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[var(--wp-accent)] font-semibold">{connectionSummary}</span>
            </div>

            <div className="hidden lg:flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCatalogOpen(true)}
                className="min-h-[38px] px-3 flex items-center gap-1.5 border border-neutral-300 dark:border-neutral-800 text-xs font-semibold text-neutral-800 dark:text-neutral-200 hover:border-[var(--wp-accent)] transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Tile</span>
              </button>

              <button
                type="button"
                onClick={() => setEditMode((prev) => !prev)}
                style={editMode ? { backgroundColor: 'var(--wp-accent)' } : undefined}
                className={`min-h-[38px] px-3 flex items-center gap-1.5 border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  editMode
                    ? 'border-[var(--wp-accent)] text-white'
                    : 'border-neutral-300 dark:border-neutral-800 text-neutral-800 dark:text-neutral-200 hover:border-[var(--wp-accent)]'
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{editMode ? 'Done Editing' : 'Customize Grid'}</span>
              </button>

              <button
                type="button"
                onClick={handleAddPage}
                className="min-h-[38px] px-3 flex items-center gap-1.5 border border-neutral-300 dark:border-neutral-800 text-xs font-semibold text-neutral-800 dark:text-neutral-200 hover:border-[var(--wp-accent)] transition-colors whitespace-nowrap shrink-0"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>New Page</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setEditMode(false);
                  setStandbyMode(true);
                }}
                className="min-h-[38px] px-3 flex items-center gap-1.5 border border-neutral-300 dark:border-neutral-800 text-xs font-semibold text-neutral-800 dark:text-neutral-200 hover:border-[var(--wp-accent)] transition-colors whitespace-nowrap shrink-0"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Desk Standby</span>
              </button>

              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                aria-label="Open settings"
                className="min-h-[38px] min-w-[38px] px-2.5 flex items-center justify-center border border-neutral-300 dark:border-neutral-800 text-neutral-800 dark:text-neutral-200 hover:border-[var(--wp-accent)] transition-colors shrink-0"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Standby Top Bar (Minimal page switcher & exit) */}
        {standbyMode && (
          <div className="flex items-center justify-between gap-4 pb-5">
            <div className="flex items-center gap-4 overflow-x-auto no-scrollbar">
              {pages.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActivePageId(p.id)}
                  className={`text-lg font-light transition-colors whitespace-nowrap shrink-0 ${
                    p.id === activePage?.id
                      ? 'text-[var(--wp-accent)] font-semibold'
                      : 'text-neutral-500 hover:text-neutral-950 dark:hover:text-white'
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setStandbyMode(false)}
              className="min-h-[40px] px-3 flex items-center gap-1.5 border border-neutral-300 dark:border-neutral-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:border-[var(--wp-accent)] whitespace-nowrap shrink-0"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              <span>Exit Standby</span>
            </button>
          </div>
        )}

        {/* Edit Mode Page Header Controls */}
        {editMode && activePage && !standbyMode && (
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 mb-5 bg-neutral-100 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                Page Name
              </span>
              <input
                type="text"
                value={activePage.name}
                onChange={(e) =>
                  setPages((prev) =>
                    prev.map((p) =>
                      p.id === activePage.id ? { ...p, name: e.target.value } : p
                    )
                  )
                }
                aria-label="Edit page name"
                className="min-h-[36px] px-2.5 bg-white dark:bg-black border border-neutral-300 dark:border-neutral-800 text-xs font-semibold text-neutral-950 dark:text-white focus:outline-none focus:border-[var(--wp-accent)]"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCatalogOpen(true)}
                style={{ backgroundColor: 'var(--wp-accent)' }}
                className="min-h-[36px] px-3 text-xs font-semibold text-white whitespace-nowrap"
              >
                + Add Widget
              </button>
              {pages.length > 1 && (
                <button
                  type="button"
                  onClick={handleDeleteActivePage}
                  className="min-h-[36px] px-3 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-500/10 whitespace-nowrap"
                >
                  Delete Page
                </button>
              )}
            </div>
          </div>
        )}

        {/* 12-Column Windows Phone Live Tile Grid */}
        {!activePage || activePage.widgets.length === 0 ? (
          <div className="py-20 text-center border border-dashed border-neutral-300 dark:border-neutral-800">
            <p className="text-xl font-light text-neutral-600 dark:text-neutral-400">
              This panel has no tiles pinned yet.
            </p>
            <button
              type="button"
              onClick={() => setCatalogOpen(true)}
              style={{ backgroundColor: 'var(--wp-accent)' }}
              className="mt-4 px-5 py-2.5 text-xs font-semibold text-white whitespace-nowrap"
            >
              Add First Widget
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-3 auto-rows-fr">
            {activePage.widgets.map((widget, idx) => {
              const colClass = COL_SPAN_CLASSES[widget.cols] ?? 'lg:col-span-6';
              const rowClass = ROW_SPAN_CLASSES[widget.rows] ?? 'lg:row-span-1';

              return (
                <article
                  key={widget.id}
                  className={`${colClass} ${rowClass} bg-neutral-50 dark:bg-neutral-950 border ${
                    editMode
                      ? 'border-[var(--wp-accent)]/70'
                      : 'border-neutral-200 dark:border-neutral-800'
                  } p-4 sm:p-5 flex flex-col justify-between min-h-[190px]`}
                >
                  {(editMode || settings.showGridCoordinates) && (
                    <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-neutral-200 dark:border-neutral-900">
                      <span className="text-[11px] font-mono-tabular text-neutral-500 dark:text-neutral-400">
                        {widget.cols}×{widget.rows} · {widget.title}
                      </span>

                      {editMode && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleMoveWidget(idx, -1)}
                            disabled={idx === 0}
                            aria-label="Move widget left"
                            className="min-h-[32px] min-w-[32px] flex items-center justify-center border border-neutral-300 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 disabled:opacity-30"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveWidget(idx, 1)}
                            disabled={idx === activePage.widgets.length - 1}
                            aria-label="Move widget right"
                            className="min-h-[32px] min-w-[32px] flex items-center justify-center border border-neutral-300 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 disabled:opacity-30"
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCycleCols(widget.id)}
                            title="Cycle width"
                            className="min-h-[32px] px-2 border border-neutral-300 dark:border-neutral-800 text-[11px] font-mono-tabular font-semibold text-neutral-800 dark:text-neutral-200"
                          >
                            {widget.cols}c
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleRows(widget.id)}
                            title="Toggle height"
                            className="min-h-[32px] px-2 border border-neutral-300 dark:border-neutral-800 text-[11px] font-mono-tabular font-semibold text-neutral-800 dark:text-neutral-200"
                          >
                            {widget.rows}r
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveWidget(widget.id)}
                            aria-label={`Remove ${widget.title}`}
                            className="min-h-[32px] min-w-[32px] flex items-center justify-center border border-red-500/40 text-red-500 hover:bg-red-500/10"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex-1 flex flex-col justify-between">
                    {renderWidgetBody(widget)}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Windows Phone Mobile Bottom Application Bar */}
      {!standbyMode && (
        <footer className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-neutral-100/95 dark:bg-neutral-950/95 backdrop-blur-md border-t border-neutral-200 dark:border-neutral-900">
          <div className="grid grid-cols-4 h-full max-w-md mx-auto">
            <button
              type="button"
              onClick={() => setStandbyMode(true)}
              className="flex flex-col items-center justify-center gap-0.5 text-neutral-700 dark:text-neutral-300"
            >
              <span className="w-8 h-8 rounded-full border border-neutral-400 dark:border-neutral-600 flex items-center justify-center">
                <Maximize2 className="w-3.5 h-3.5" />
              </span>
              <span className="text-[10px] font-medium">standby</span>
            </button>

            <button
              type="button"
              onClick={() => setCatalogOpen(true)}
              className="flex flex-col items-center justify-center gap-0.5 text-neutral-700 dark:text-neutral-300"
            >
              <span className="w-8 h-8 rounded-full border border-neutral-400 dark:border-neutral-600 flex items-center justify-center">
                <Plus className="w-4 h-4" />
              </span>
              <span className="text-[10px] font-medium">add tile</span>
            </button>

            <button
              type="button"
              onClick={() => setEditMode((prev) => !prev)}
              className={`flex flex-col items-center justify-center gap-0.5 ${
                editMode ? 'text-[var(--wp-accent)]' : 'text-neutral-700 dark:text-neutral-300'
              }`}
            >
              <span
                className={`w-8 h-8 rounded-full border flex items-center justify-center ${
                  editMode
                    ? 'border-[var(--wp-accent)] bg-[var(--wp-accent)] text-white'
                    : 'border-neutral-400 dark:border-neutral-600'
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" />
              </span>
              <span className="text-[10px] font-medium">{editMode ? 'done' : 'edit grid'}</span>
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="flex flex-col items-center justify-center gap-0.5 text-neutral-700 dark:text-neutral-300"
            >
              <span className="w-8 h-8 rounded-full border border-neutral-400 dark:border-neutral-600 flex items-center justify-center">
                <Settings className="w-3.5 h-3.5" />
              </span>
              <span className="text-[10px] font-medium">settings</span>
            </button>
          </div>
        </footer>
      )}

      {/* Modals */}
      {agentModalOpen && (
        <AgentConnectModal
          config={agentConfig}
          onClose={() => setAgentModalOpen(false)}
          onConnectLive={(url, token) => {
            setAgentConfig({
              mode: 'live',
              agentUrl: url,
              pairToken: token,
              status: 'connecting',
            });
            showToast(`Connecting to ${url}...`);
          }}
          onSwitchDemo={() => {
            setAgentConfig((prev) => ({
              ...prev,
              mode: 'demo',
              status: 'disconnected',
              lastError: undefined,
            }));
            setTelemetry(INITIAL_TELEMETRY);
            showToast('Switched to live Demo simulation');
          }}
        />
      )}

      {catalogOpen && activePage && (
        <WidgetCatalogModal
          pageName={activePage.name}
          onClose={() => setCatalogOpen(false)}
          onAddWidget={handleAddWidget}
        />
      )}

      {settingsOpen && (
        <PhoneBoxSettingsModal
          settings={settings}
          wakeLockActive={wakeLockActive}
          onUpdate={(partial) => setSettings((prev) => ({ ...prev, ...partial }))}
          onResetLayout={handleResetLayout}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          style={{ backgroundColor: 'var(--wp-accent)' }}
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 text-xs font-semibold text-white shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
