import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Hash,
  Users,
} from 'lucide-react';
import type { BulkSummary } from '../types';

interface SummaryCardsProps {
  summary: BulkSummary;
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  const validPct =
    summary.totalChecked > 0
      ? Math.round((summary.validCount / summary.totalChecked) * 100)
      : 0;

  const cards = [
    {
      label: 'Total checked',
      value: summary.totalChecked,
      sublabel:
        summary.duplicateCount > 0
          ? `${summary.duplicateCount} duplicate${summary.duplicateCount === 1 ? '' : 's'} flagged`
          : 'Processed in this batch',
      icon: Hash,
      accentClass: 'text-[var(--text-secondary)]',
    },
    {
      label: 'Valid format',
      value: summary.validCount,
      sublabel: `${validPct}% passed structural checks`,
      icon: CheckCircle2,
      accentClass: 'text-[var(--success-text)]',
    },
    {
      label: 'Invalid format',
      value: summary.invalidCount,
      sublabel:
        summary.warningCount > 0
          ? `${summary.warningCount} flagged with warnings`
          : 'Zero formatting errors',
      icon: AlertCircle,
      accentClass:
        summary.invalidCount > 0
          ? 'text-[var(--error-text)]'
          : 'text-[var(--text-muted)]',
    },
    {
      label: 'Company CINs',
      value: summary.cinCount,
      sublabel: `${summary.listedCount} listed · ${summary.unlistedCount} unlisted`,
      icon: Building2,
      accentClass: 'text-[var(--accent)]',
    },
    {
      label: 'LLPINs',
      value: summary.llpinCount,
      sublabel:
        summary.unknownCount > 0
          ? `${summary.unknownCount} unrecognized format`
          : 'Limited Liability Partnerships',
      icon: Users,
      accentClass: 'text-[var(--text-secondary)]',
    },
  ];

  return (
    <section aria-label="Validation summary">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="text-xs font-medium"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {card.label}
                </span>
                <Icon className={`h-4 w-4 shrink-0 ${card.accentClass}`} aria-hidden="true" />
              </div>
              <div
                className="mt-2 text-2xl font-semibold tracking-tight tabular-nums"
                style={{ color: 'var(--text-primary)' }}
              >
                {card.value.toLocaleString()}
              </div>
              <p
                className="mt-1 truncate text-[11px]"
                style={{ color: 'var(--text-muted)' }}
                title={card.sublabel}
              >
                {card.sublabel}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
