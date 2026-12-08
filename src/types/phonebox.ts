export type WidgetType =
  | 'clock-weather'
  | 'cpu-telemetry'
  | 'memory-disk'
  | 'gpu-stats'
  | 'network-io'
  | 'ai-quota'
  | 'ai-permission'
  | 'media-deck'
  | 'home-assistant'
  | 'docker-containers'
  | 'quick-actions'
  | 'webhook-feed';

export type GridCols = 3 | 4 | 6 | 8 | 12;
export type GridRows = 1 | 2;

export interface DashboardWidget {
  id: string;
  type: WidgetType;
  title: string;
  cols: GridCols;
  rows: GridRows;
}

export interface DashboardPage {
  id: string;
  name: string;
  widgets: DashboardWidget[];
}

export interface AgentConnectionConfig {
  mode: 'demo' | 'live';
  agentUrl: string;
  pairToken: string;
  status: 'disconnected' | 'connecting' | 'connected' | 'error';
  lastError?: string;
  hostName?: string;
}

export interface AiSessionItem {
  id: string;
  tool: string;
  model: string;
  project: string;
  usagePercent: number;
  burnRateLabel: string;
  status: 'active' | 'idle' | 'waiting';
}

export interface PermissionPromptItem {
  id: string;
  toolName: string;
  command: string;
  cwd: string;
  sessionId: string;
  timestamp: string;
}

export interface ContainerItem {
  id: string;
  name: string;
  image: string;
  status: 'running' | 'stopped';
  cpuPercent: number;
  memMb: number;
}

export interface SmartDeviceItem {
  id: string;
  name: string;
  room: string;
  on: boolean;
  brightness?: number;
}

export interface WebhookEvent {
  id: string;
  source: string;
  title: string;
  message: string;
  timestamp: string;
}

export interface TelemetrySnapshot {
  hostName: string;
  osName: string;
  uptimeLabel: string;
  cpuPercent: number;
  cpuTempC: number;
  cpuFreqGhz: number;
  cpuCores: number[];
  cpuHistory: number[];
  ramUsedGb: number;
  ramTotalGb: number;
  swapUsedGb: number;
  diskUsedGb: number;
  diskTotalGb: number;
  gpuName: string;
  gpuPercent: number;
  gpuTempC: number;
  gpuVramUsedGb: number;
  gpuVramTotalGb: number;
  gpuWatts: number;
  netDownMbps: number;
  netUpMbps: number;
  netHistoryDown: number[];
  netHistoryUp: number[];
  media: {
    title: string;
    artist: string;
    source: string;
    playing: boolean;
    elapsedSec: number;
    durationSec: number;
    volume: number;
  };
  aiSessions: AiSessionItem[];
  pendingPermission: PermissionPromptItem | null;
  containers: ContainerItem[];
  smartDevices: SmartDeviceItem[];
  deskBrightness: number;
  webhooks: WebhookEvent[];
  weather: {
    city: string;
    tempC: number;
    condition: string;
    highC: number;
    lowC: number;
  };
}

export interface PhoneBoxSettings {
  theme: 'dark' | 'light';
  accentId: string;
  autoRotatePages: boolean;
  rotateIntervalSec: number;
  keepScreenAwake: boolean;
  clock24h: boolean;
  showGridCoordinates: boolean;
}

export interface AccentSwatch {
  id: string;
  name: string;
  hex: string;
}
