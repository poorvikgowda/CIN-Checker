import { MapPin } from 'lucide-react';
import type { StateDistributionEntry } from '../types';

interface StateDistributionProps {
  distribution: readonly StateDistributionEntry[];
}

const MAX_VISIBLE = 6;

export function StateDistribution({ distribution }: StateDistributionProps) {
  if (distribution.length === 0) return null;

  const visible = distribution.slice(0, MAX_VISIBLE);
  const maxCount = visible[0]?.count ?? 1;
  const remaining = distribution.length - visible.length;

  return (
    <section
      aria-label="State distribution of CIN entries"
      className="rounded-xl border px-4 py-3.5 sm:px-5"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
          <h3
            className="text-xs font-semibold uppercase tracking-wider"
            style={{ color: 'var(--text-secondary)' }}
          >
            CIN State / ROC Distribution
          </h3>
        </div>
        <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
          Based on recognized CIN state codes only (LLPINs excluded)
        </span>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((item) => {
          const widthPct = Math.max(8, Math.round((item.count / maxCount) * 100));
          return (
            <div key={item.stateCode} className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate" style={{ color: 'var(--text-primary)' }}>
                  <span className="font-mono font-medium">{item.stateCode}</span>
                  <span className="mx-1.5 text-[var(--text-muted)]">·</span>
                  <span style={{ color: 'var(--text-secondary)' }}>
                    {item.stateName}
                  </span>
                  {item.isHistorical && (
                    <span
                      className="ml-1.5 rounded px-1 py-0.5 text-[10px] font-medium"
                      style={{
                        backgroundColor: 'var(--warning-bg)',
                        color: 'var(--warning-text)',
                      }}
                    >
                      Historical
                    </span>
                  )}
                </span>
                <span
                  className="shrink-0 font-mono text-[11px] font-medium tabular-nums"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {item.count}
                </span>
              </div>
              <div
                className="h-1.5 w-full overflow-hidden rounded-full"
                style={{ backgroundColor: 'var(--bg-surface-muted)' }}
              >
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${widthPct}%`,
                    backgroundColor: item.isHistorical
                      ? 'var(--warning-text)'
                      : 'var(--accent)',
                    opacity: 0.85,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {remaining > 0 && (
        <p className="mt-2.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>
          + {remaining} additional {remaining === 1 ? 'jurisdiction' : 'jurisdictions'} in
          table below.
        </p>
      )}
    </section>
  );
}
