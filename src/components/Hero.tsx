import { ArrowRight, ShieldAlert } from 'lucide-react';

const WORKFLOW_STEPS = ['Paste', 'Validate', 'Review', 'Export'] as const;

export function Hero() {
  return (
    <section className="pt-8 pb-6 sm:pt-10 sm:pb-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <div className="mb-3 flex flex-wrap items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
            {WORKFLOW_STEPS.map((step, idx) => (
              <span key={step} className="inline-flex items-center gap-1.5">
                <span className={idx === 0 ? 'text-[var(--accent)]' : undefined}>
                  {step}
                </span>
                {idx < WORKFLOW_STEPS.length - 1 && (
                  <ArrowRight className="h-3 w-3 opacity-60" aria-hidden="true" />
                )}
              </span>
            ))}
          </div>

          <h1
            className="text-2xl font-semibold tracking-tight sm:text-[32px] sm:leading-[1.2]"
            style={{ color: 'var(--text-primary)' }}
          >
            Validate Indian Company IDs in Seconds.
          </h1>
          <p
            className="mt-2.5 text-[15px] leading-relaxed sm:text-base"
            style={{ color: 'var(--text-secondary)' }}
          >
            Decode CINs and LLPINs, understand registration identifiers and identify
            formatting errors with one simple tool.
          </p>
        </div>

        <div
          className="inline-flex max-w-sm items-start gap-2 rounded-lg border px-3 py-2 text-xs leading-relaxed"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
        >
          <ShieldAlert
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400"
            aria-hidden="true"
          />
          <span>
            <strong className="font-semibold text-[var(--text-primary)]">
              Structural validation only.
            </strong>{' '}
            This tool does not query live MCA records.
          </span>
        </div>
      </div>
    </section>
  );
}
