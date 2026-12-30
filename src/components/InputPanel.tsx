import { type KeyboardEvent } from 'react';
import { CheckCircle2, FileText, Loader2, Trash2 } from 'lucide-react';
import { MAX_BULK_IDENTIFIERS } from '../validators/bulkValidator';
import { countIdentifierLines } from '../utils/normalize';

interface InputPanelProps {
  value: string;
  onChange: (value: string) => void;
  onValidate: () => void;
  onLoadSample: () => void;
  onClear: () => void;
  isProcessing: boolean;
  inputError: string | null;
}

const PLACEHOLDER_TEXT = `L17110MH1973PLC019786
AAA1234
U72900KA2020PTC123456`;

export function InputPanel({
  value,
  onChange,
  onValidate,
  onLoadSample,
  onClear,
  isProcessing,
  inputError,
}: InputPanelProps) {
  const identifierCount = countIdentifierLines(value);
  const characterCount = value.length;
  const isOverLimit = identifierCount > MAX_BULK_IDENTIFIERS;

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      if (!isProcessing) {
        onValidate();
      }
    }
  };

  return (
    <section
      aria-labelledby="input-section-heading"
      className="rounded-xl border shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div
        className="flex flex-col gap-3 border-b px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div>
          <h2
            id="input-section-heading"
            className="text-sm font-semibold"
            style={{ color: 'var(--text-primary)' }}
          >
            Identifiers Input
          </h2>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
            Paste multiple identifiers below. One identifier per line (max{' '}
            {MAX_BULK_IDENTIFIERS.toLocaleString()} per run).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onLoadSample}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-xs font-medium transition-colors hover:bg-[var(--bg-surface-hover)]"
            style={{
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
              backgroundColor: 'var(--bg-surface)',
            }}
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            Load sample data
          </button>

          <button
            type="button"
            onClick={onClear}
            disabled={value.length === 0 && !inputError}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-xs font-medium transition-colors hover:bg-[var(--bg-surface-hover)] disabled:cursor-not-allowed disabled:opacity-45"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
              backgroundColor: 'var(--bg-surface)',
            }}
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear input
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-5">
        <label htmlFor="identifier-textarea" className="sr-only">
          CIN and LLPIN identifiers, one per line
        </label>
        <textarea
          id="identifier-textarea"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={PLACEHOLDER_TEXT}
          spellCheck={false}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="characters"
          rows={6}
          aria-describedby={
            inputError
              ? 'identifier-input-help identifier-input-error'
              : 'identifier-input-help'
          }
          aria-invalid={Boolean(inputError)}
          className="block w-full resize-y rounded-lg border px-3.5 py-3 font-mono text-[13px] leading-6 transition-colors placeholder:opacity-55 focus:border-[var(--accent)]"
          style={{
            backgroundColor: 'var(--bg-page)',
            borderColor: inputError ? 'var(--error-border)' : 'var(--border-strong)',
            color: 'var(--text-primary)',
          }}
        />

        {inputError && (
          <p
            id="identifier-input-error"
            role="alert"
            className="mt-2.5 text-xs font-medium"
            style={{ color: 'var(--error-text)' }}
          >
            {inputError}
          </p>
        )}

        {isOverLimit && !inputError && (
          <p
            role="status"
            className="mt-2.5 text-xs font-medium"
            style={{ color: 'var(--warning-text)' }}
          >
            Input contains {identifierCount.toLocaleString()} identifiers. Only the first{' '}
            {MAX_BULK_IDENTIFIERS.toLocaleString()} will be validated in this run.
          </p>
        )}

        <div className="mt-3.5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            id="identifier-input-help"
            className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs tabular-nums"
            style={{ color: 'var(--text-muted)' }}
          >
            <span>
              <strong className="font-semibold text-[var(--text-primary)]">
                {identifierCount.toLocaleString()}
              </strong>{' '}
              {identifierCount === 1 ? 'identifier' : 'identifiers'}
            </span>
            <span>
              <strong className="font-semibold text-[var(--text-primary)]">
                {characterCount.toLocaleString()}
              </strong>{' '}
              {characterCount === 1 ? 'character' : 'characters'}
            </span>
            <span className="hidden sm:inline">
              Accepts 21-char CIN and 7-char LLPIN (with or without hyphen)
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span
              className="hidden text-xs lg:inline"
              style={{ color: 'var(--text-muted)' }}
            >
              <kbd
                className="rounded border px-1.5 py-0.5 font-mono text-[10px]"
                style={{
                  borderColor: 'var(--border-strong)',
                  backgroundColor: 'var(--bg-surface-muted)',
                }}
              >
                Ctrl
              </kbd>
              {' + '}
              <kbd
                className="rounded border px-1.5 py-0.5 font-mono text-[10px]"
                style={{
                  borderColor: 'var(--border-strong)',
                  backgroundColor: 'var(--bg-surface-muted)',
                }}
              >
                Enter
              </kbd>
            </span>

            <button
              type="button"
              onClick={onValidate}
              disabled={isProcessing}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium text-white transition-colors disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              style={{ backgroundColor: 'var(--accent)' }}
              onMouseEnter={(e) => {
                if (!isProcessing) {
                  e.currentTarget.style.backgroundColor = 'var(--accent-hover)';
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--accent)';
              }}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Validating…
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Validate Identifiers
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
