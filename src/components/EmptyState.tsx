import { FileSearch, FileText } from 'lucide-react';

interface EmptyStateProps {
  onLoadSample: () => void;
}

export function EmptyState({ onLoadSample }: EmptyStateProps) {
  return (
    <section
      aria-label="Results placeholder"
      className="flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-14 text-center"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-strong)',
      }}
    >
      <div
        className="flex h-11 w-11 items-center justify-center rounded-full border"
        style={{
          backgroundColor: 'var(--bg-surface-muted)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-secondary)',
        }}
        aria-hidden="true"
      >
        <FileSearch className="h-5 w-5" />
      </div>
      <h2
        className="mt-4 text-base font-semibold"
        style={{ color: 'var(--text-primary)' }}
      >
        Your results will appear here.
      </h2>
      <p
        className="mt-1.5 max-w-md text-sm leading-relaxed"
        style={{ color: 'var(--text-muted)' }}
      >
        Paste one or more 21-character CINs or 7-character LLPINs above and select{' '}
        <span className="font-medium text-[var(--text-secondary)]">
          Validate Identifiers
        </span>{' '}
        to inspect decoded fields and formatting errors.
      </p>
      <button
        type="button"
        onClick={onLoadSample}
        className="mt-5 inline-flex h-9 items-center gap-1.5 rounded-md border px-3.5 text-xs font-medium transition-colors hover:bg-[var(--bg-surface-hover)]"
        style={{
          borderColor: 'var(--border-strong)',
          color: 'var(--text-primary)',
          backgroundColor: 'var(--bg-surface)',
        }}
      >
        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
        Try with sample identifiers
      </button>
    </section>
  );
}
