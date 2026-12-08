import { Moon, RotateCcw, Sun, X } from 'lucide-react';
import { PhoneBoxSettings } from '../types/phonebox';
import { WP10_ACCENTS } from '../data/phoneboxDefaults';

interface PhoneBoxSettingsModalProps {
  settings: PhoneBoxSettings;
  wakeLockActive: boolean;
  onUpdate: (partial: Partial<PhoneBoxSettings>) => void;
  onResetLayout: () => void;
  onClose: () => void;
}

export function PhoneBoxSettingsModal({
  settings,
  wakeLockActive,
  onUpdate,
  onResetLayout,
  onClose,
}: PhoneBoxSettingsModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="PhoneBox Settings"
    >
      <div className="w-full max-w-lg bg-white dark:bg-black border border-neutral-200 dark:border-neutral-800 p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <h2 className="text-2xl font-light text-neutral-950 dark:text-white">
              Panel Settings
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
              Customize Windows Phone OLED theme, accent tile color, and desk rotation
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col gap-6 pt-5">
          {/* Theme */}
          <section className="flex flex-col gap-2.5">
            <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-400">
              Background Theme
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onUpdate({ theme: 'dark' })}
                className={`metro-tile min-h-[48px] px-4 flex items-center justify-between border text-xs font-semibold ${
                  settings.theme === 'dark'
                    ? 'border-[var(--wp-accent)] bg-neutral-900 text-white'
                    : 'border-neutral-300 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400'
                }`}
              >
                <span>Dark (OLED Black)</span>
                <Moon className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onUpdate({ theme: 'light' })}
                className={`metro-tile min-h-[48px] px-4 flex items-center justify-between border text-xs font-semibold ${
                  settings.theme === 'light'
                    ? 'border-[var(--wp-accent)] bg-white text-neutral-950'
                    : 'border-neutral-300 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400'
                }`}
              >
                <span>Light</span>
                <Sun className="w-4 h-4" />
              </button>
            </div>
          </section>

          {/* Accent Swatches */}
          <section className="flex flex-col gap-2.5">
            <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-400">
              Windows Phone Accent
            </span>
            <div className="grid grid-cols-4 gap-2">
              {WP10_ACCENTS.map((swatch) => {
                const active = settings.accentId === swatch.id;
                return (
                  <button
                    key={swatch.id}
                    type="button"
                    onClick={() => onUpdate({ accentId: swatch.id })}
                    className={`metro-tile h-12 p-1.5 flex items-end justify-start text-[10px] font-semibold text-white ${
                      active
                        ? 'ring-2 ring-offset-2 ring-neutral-950 dark:ring-white dark:ring-offset-black'
                        : ''
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  >
                    <span className="truncate">{swatch.name}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Behavior Toggles */}
          <section className="flex flex-col divide-y divide-neutral-200 dark:divide-neutral-900">
            <div className="flex items-center justify-between gap-4 py-3">
              <div>
                <div className="text-sm font-semibold text-neutral-950 dark:text-white">
                  24-hour clock
                </div>
                <div className="text-xs text-neutral-500 dark:text-neutral-400">
                  Use 24h military time across clock widgets
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.clock24h}
                onClick={() => onUpdate({ clock24h: !settings.clock24h })}
                style={settings.clock24h ? { backgroundColor: 'var(--wp-accent)' } : undefined}
                className={`min-w-[64px] min-h-[36px] px-3 text-xs font-semibold ${
                  settings.clock24h
                    ? 'text-white'
                    : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300'
                }`}
              >
                {settings.clock24h ? 'On' : 'Off'}
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 py-3">
              <div>
                <div className="text-sm font-semibold text-neutral-950 dark:text-white">
                  Auto-rotate pages
                </div>
                <div className="text-xs text-neutral-500 dark:text-neutral-400">
                  Cycle through panel pages every {settings.rotateIntervalSec}s when idle
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.autoRotatePages}
                onClick={() => onUpdate({ autoRotatePages: !settings.autoRotatePages })}
                style={settings.autoRotatePages ? { backgroundColor: 'var(--wp-accent)' } : undefined}
                className={`min-w-[64px] min-h-[36px] px-3 text-xs font-semibold ${
                  settings.autoRotatePages
                    ? 'text-white'
                    : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300'
                }`}
              >
                {settings.autoRotatePages ? 'On' : 'Off'}
              </button>
            </div>

            {settings.autoRotatePages && (
              <div className="flex items-center justify-between gap-4 py-3">
                <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-400">
                  Rotation interval
                </span>
                <div className="flex items-center gap-1 bg-neutral-100 dark:bg-neutral-900 p-1">
                  {[10, 20, 45].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => onUpdate({ rotateIntervalSec: sec })}
                      className={`px-3 py-1.5 text-xs font-mono-tabular font-semibold ${
                        settings.rotateIntervalSec === sec
                          ? 'bg-[var(--wp-accent)] text-white'
                          : 'text-neutral-600 dark:text-neutral-400'
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between gap-4 py-3">
              <div>
                <div className="text-sm font-semibold text-neutral-950 dark:text-white">
                  Keep screen awake
                </div>
                <div className="text-xs text-neutral-500 dark:text-neutral-400">
                  Requests screen wake lock on supported browsers ({wakeLockActive ? 'active' : 'standby'})
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.keepScreenAwake}
                onClick={() => onUpdate({ keepScreenAwake: !settings.keepScreenAwake })}
                style={settings.keepScreenAwake ? { backgroundColor: 'var(--wp-accent)' } : undefined}
                className={`min-w-[64px] min-h-[36px] px-3 text-xs font-semibold ${
                  settings.keepScreenAwake
                    ? 'text-white'
                    : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300'
                }`}
              >
                {settings.keepScreenAwake ? 'On' : 'Off'}
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 py-3">
              <div>
                <div className="text-sm font-semibold text-neutral-950 dark:text-white">
                  Show grid coordinates
                </div>
                <div className="text-xs text-neutral-500 dark:text-neutral-400">
                  Display 12-column span metadata on widget headers
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.showGridCoordinates}
                onClick={() => onUpdate({ showGridCoordinates: !settings.showGridCoordinates })}
                style={settings.showGridCoordinates ? { backgroundColor: 'var(--wp-accent)' } : undefined}
                className={`min-w-[64px] min-h-[36px] px-3 text-xs font-semibold ${
                  settings.showGridCoordinates
                    ? 'text-white'
                    : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300'
                }`}
              >
                {settings.showGridCoordinates ? 'On' : 'Off'}
              </button>
            </div>
          </section>

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-neutral-200 dark:border-neutral-800">
            <button
              type="button"
              onClick={onResetLayout}
              className="min-h-[42px] px-4 flex items-center gap-2 border border-neutral-300 dark:border-neutral-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:border-red-500 hover:text-red-500 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset default layout</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              style={{ backgroundColor: 'var(--wp-accent)' }}
              className="min-h-[42px] px-6 text-xs font-semibold text-white"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
