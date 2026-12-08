import { Plus, X } from 'lucide-react';
import { WIDGET_CATALOG } from '../data/phoneboxDefaults';
import { WidgetType } from '../types/phonebox';

interface WidgetCatalogModalProps {
  pageName: string;
  onClose: () => void;
  onAddWidget: (type: WidgetType) => void;
}

export function WidgetCatalogModal({
  pageName,
  onClose,
  onAddWidget,
}: WidgetCatalogModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Add widget tile"
    >
      <div className="w-full max-w-3xl bg-white dark:bg-black border border-neutral-200 dark:border-neutral-800 p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <h2 className="text-2xl font-light text-neutral-950 dark:text-white">
              Add Live Tile
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
              Pin a widget tile to the <span className="font-semibold text-[var(--wp-accent)]">{pageName}</span> panel
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close widget catalog"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-5">
          {WIDGET_CATALOG.map((item) => (
            <button
              key={item.type}
              type="button"
              onClick={() => onAddWidget(item.type)}
              className="metro-tile p-4 border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 hover:border-[var(--wp-accent)] text-left flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-neutral-950 dark:text-white">
                    {item.title}
                  </span>
                  <Plus className="w-4 h-4 text-[var(--wp-accent)] shrink-0" />
                </div>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1.5 leading-relaxed">
                  {item.description}
                </p>
              </div>
              <div className="text-[11px] font-mono-tabular text-neutral-400 dark:text-neutral-500">
                {item.defaultCols} cols × {item.defaultRows} row
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
