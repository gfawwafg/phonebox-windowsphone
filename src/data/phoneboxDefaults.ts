import {
  AccentSwatch,
  AgentConnectionConfig,
  DashboardPage,
  PhoneBoxSettings,
  TelemetrySnapshot,
  WidgetType,
} from '../types/phonebox';

export const WP10_ACCENTS: AccentSwatch[] = [
  { id: 'cyan', name: 'Lumia Cyan', hex: '#1BA1E2' },
  { id: 'cobalt', name: 'Windows Blue', hex: '#0078D7' },
  { id: 'emerald', name: 'Emerald', hex: '#107C10' },
  { id: 'teal', name: 'Teal', hex: '#008272' },
  { id: 'crimson', name: 'Crimson', hex: '#E81123' },
  { id: 'amber', name: 'Amber', hex: '#D88A00' },
  { id: 'orange', name: 'Tangelo', hex: '#DA3B01' },
  { id: 'magenta', name: 'Iris', hex: '#B4009E' },
];

export const DEFAULT_AGENT_CONFIG: AgentConnectionConfig = {
  mode: 'demo',
  agentUrl: 'http://127.0.0.1:8765',
  pairToken: '',
  status: 'disconnected',
};

export const DEFAULT_PHONEBOX_SETTINGS: PhoneBoxSettings = {
  theme: 'dark',
  accentId: 'cobalt',
  autoRotatePages: false,
  rotateIntervalSec: 20,
  keepScreenAwake: true,
  clock24h: true,
  showGridCoordinates: false,
};

export const WIDGET_CATALOG: Array<{
  type: WidgetType;
  title: string;
  description: string;
  defaultCols: 3 | 4 | 6 | 8 | 12;
  defaultRows: 1 | 2;
}> = [
  {
    type: 'clock-weather',
    title: 'Clock & Weather',
    description: 'High-contrast digital clock, date, and local conditions',
    defaultCols: 4,
    defaultRows: 1,
  },
  {
    type: 'cpu-telemetry',
    title: 'CPU Telemetry',
    description: 'Processor load, frequency, package temp, and per-core bars',
    defaultCols: 4,
    defaultRows: 1,
  },
  {
    type: 'gpu-stats',
    title: 'GPU Monitor',
    description: 'Graphics load, VRAM allocation, core temperature, and wattage',
    defaultCols: 4,
    defaultRows: 1,
  },
  {
    type: 'memory-disk',
    title: 'Memory & Storage',
    description: 'Physical RAM, swap allocation, and primary NVMe capacity',
    defaultCols: 6,
    defaultRows: 1,
  },
  {
    type: 'network-io',
    title: 'Network I/O',
    description: 'Live downstream and upstream throughput sparklines',
    defaultCols: 6,
    defaultRows: 1,
  },
  {
    type: 'ai-quota',
    title: 'AI Coding Quotas',
    description: 'Active Claude Code, Codex, and OpenCode session burn rates',
    defaultCols: 6,
    defaultRows: 1,
  },
  {
    type: 'ai-permission',
    title: 'CLI Permission Deck',
    description: 'Approve or deny incoming AI agent shell & file tool prompts',
    defaultCols: 6,
    defaultRows: 1,
  },
  {
    type: 'docker-containers',
    title: 'Containers',
    description: 'Local Docker / Podman container status and start/stop controls',
    defaultCols: 6,
    defaultRows: 1,
  },
  {
    type: 'media-deck',
    title: 'Media Deck',
    description: 'Desktop now-playing controls, track scrubber, and volume slider',
    defaultCols: 6,
    defaultRows: 1,
  },
  {
    type: 'home-assistant',
    title: 'Home Assistant',
    description: 'Room switches and desk bias lighting brightness control',
    defaultCols: 6,
    defaultRows: 1,
  },
  {
    type: 'quick-actions',
    title: 'Quick Deck',
    description: 'One-tap desktop macros, mic mute, terminal, and display lock',
    defaultCols: 12,
    defaultRows: 1,
  },
  {
    type: 'webhook-feed',
    title: 'Webhook Stream',
    description: 'Incoming local curl notifications and build alerts',
    defaultCols: 6,
    defaultRows: 1,
  },
];

export const DEFAULT_PAGES: DashboardPage[] = [
  {
    id: 'telemetry',
    name: 'Telemetry',
    widgets: [
      { id: 'w-clock', type: 'clock-weather', title: 'Clock & Weather', cols: 4, rows: 1 },
      { id: 'w-cpu', type: 'cpu-telemetry', title: 'CPU Telemetry', cols: 4, rows: 1 },
      { id: 'w-gpu', type: 'gpu-stats', title: 'GPU Monitor', cols: 4, rows: 1 },
      { id: 'w-mem', type: 'memory-disk', title: 'Memory & Storage', cols: 6, rows: 1 },
      { id: 'w-net', type: 'network-io', title: 'Network I/O', cols: 6, rows: 1 },
    ],
  },
  {
    id: 'dev-ai',
    name: 'Dev & AI',
    widgets: [
      { id: 'w-ai-quota', type: 'ai-quota', title: 'AI Coding Quotas', cols: 6, rows: 1 },
      { id: 'w-ai-perm', type: 'ai-permission', title: 'CLI Permission Deck', cols: 6, rows: 1 },
      { id: 'w-docker', type: 'docker-containers', title: 'Containers', cols: 6, rows: 1 },
      { id: 'w-webhook', type: 'webhook-feed', title: 'Webhook Stream', cols: 6, rows: 1 },
    ],
  },
  {
    id: 'media-home',
    name: 'Media & Home',
    widgets: [
      { id: 'w-media', type: 'media-deck', title: 'Media Deck', cols: 6, rows: 1 },
      { id: 'w-ha', type: 'home-assistant', title: 'Home Assistant', cols: 6, rows: 1 },
      { id: 'w-actions', type: 'quick-actions', title: 'Quick Deck', cols: 12, rows: 1 },
    ],
  },
  {
    id: 'standby',
    name: 'Standby',
    widgets: [
      { id: 'w-sb-clock', type: 'clock-weather', title: 'Clock & Weather', cols: 8, rows: 2 },
      { id: 'w-sb-media', type: 'media-deck', title: 'Media Deck', cols: 4, rows: 1 },
      { id: 'w-sb-cpu', type: 'cpu-telemetry', title: 'CPU Telemetry', cols: 4, rows: 1 },
    ],
  },
];

export const INITIAL_TELEMETRY: TelemetrySnapshot = {
  hostName: 'WORKSTATION-01',
  osName: 'Windows 11 Pro · .NET 10 Agent',
  uptimeLabel: '4d 11h 28m',
  cpuPercent: 34,
  cpuTempC: 56,
  cpuFreqGhz: 4.42,
  cpuCores: [42, 28, 51, 24, 36, 19, 44, 29],
  cpuHistory: [24, 29, 31, 38, 33, 27, 30, 35, 39, 32, 36, 34],
  ramUsedGb: 18.6,
  ramTotalGb: 32.0,
  swapUsedGb: 1.4,
  diskUsedGb: 612,
  diskTotalGb: 1000,
  gpuName: 'RTX 4070 Super',
  gpuPercent: 27,
  gpuTempC: 49,
  gpuVramUsedGb: 4.8,
  gpuVramTotalGb: 12.0,
  gpuWatts: 94,
  netDownMbps: 142.4,
  netUpMbps: 28.6,
  netHistoryDown: [84, 112, 95, 130, 168, 121, 108, 135, 150, 128, 149, 142],
  netHistoryUp: [18, 22, 19, 25, 31, 24, 21, 27, 29, 24, 30, 29],
  media: {
    title: 'Midnight Telemetry',
    artist: 'Kiasmos',
    source: 'Spotify Desktop',
    playing: true,
    elapsedSec: 114,
    durationSec: 256,
    volume: 68,
  },
  aiSessions: [
    {
      id: 'ai-1',
      tool: 'Claude Code',
      model: 'claude-sonnet-4',
      project: 'phonebox-wp10',
      usagePercent: 62,
      burnRateLabel: '1.8k tok/min',
      status: 'waiting',
    },
    {
      id: 'ai-2',
      tool: 'OpenCode',
      model: 'gpt-5-codex',
      project: 'agent-bridge',
      usagePercent: 29,
      burnRateLabel: '0.9k tok/min',
      status: 'active',
    },
  ],
  pendingPermission: {
    id: 'perm-101',
    toolName: 'Bash',
    command: 'dotnet publish -c Release -r win10-arm --self-contained false',
    cwd: 'C:\\dev\\phonebox\\wp10-companion',
    sessionId: 'sess_89f1c',
    timestamp: new Date().toISOString(),
  },
  containers: [
    { id: 'dk-1', name: 'homeassistant', image: 'ghcr.io/home-assistant/home-assistant', status: 'running', cpuPercent: 2.4, memMb: 412 },
    { id: 'dk-2', name: 'mosquitto-mqtt', image: 'eclipse-mosquitto:2', status: 'running', cpuPercent: 0.3, memMb: 38 },
    { id: 'dk-3', name: 'postgres-dev', image: 'postgres:16-alpine', status: 'running', cpuPercent: 1.1, memMb: 196 },
    { id: 'dk-4', name: 'ollama-local', image: 'ollama/ollama:latest', status: 'stopped', cpuPercent: 0.0, memMb: 0 },
  ],
  smartDevices: [
    { id: 'ha-1', name: 'Desk Key Light', room: 'Studio', on: true, brightness: 75 },
    { id: 'ha-2', name: 'Monitor Bias Strip', room: 'Studio', on: true, brightness: 60 },
    { id: 'ha-3', name: 'Studio Speakers', room: 'Studio', on: true },
    { id: 'ha-4', name: 'Ceiling Fan', room: 'Office', on: false },
  ],
  deskBrightness: 72,
  webhooks: [
    {
      id: 'wh-1',
      source: 'GitHub Actions',
      title: 'wp10-companion build passed',
      message: 'ARM appxbundle compiled in 41s',
      timestamp: new Date(Date.now() - 180_000).toISOString(),
    },
    {
      id: 'wh-2',
      source: 'PhoneBox Hook',
      title: 'Claude Code awaiting input',
      message: 'Permission requested for dotnet publish',
      timestamp: new Date(Date.now() - 45_000).toISOString(),
    },
  ],
  weather: {
    city: 'Seattle',
    tempC: 11,
    condition: 'Partly Cloudy',
    highC: 14,
    lowC: 7,
  },
};
