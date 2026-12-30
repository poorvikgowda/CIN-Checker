import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { COMPANY_TYPES_COUNT } from '../data/companyTypes';
import { STATE_CODES_COUNT } from '../data/stateCodes';

interface DocsModalProps {
  open: boolean;
  onClose: () => void;
}

export function DocsModal({ open, onClose }: DocsModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) return;
        const first = focusable[0]!;
        const last = focusable[focusable.length - 1]!;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="docs-modal-title"
    >
      <div
        className="fixed inset-0 bg-slate-950/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={dialogRef}
        className="relative z-10 flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border shadow-xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div
          className="flex items-center justify-between border-b px-5 py-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <h2
            id="docs-modal-title"
            className="text-base font-semibold"
            style={{ color: 'var(--text-primary)' }}
          >
            Identifier Reference & Validation Scope
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close documentation"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors hover:bg-[var(--bg-surface-muted)]"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-5 overflow-y-auto px-5 py-5 text-sm leading-relaxed">
          <section>
            <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>
              Corporate Identity Number (CIN) — 21 Characters
            </h3>
            <p
              className="mt-1 rounded-md border px-3 py-2 font-mono text-xs"
              style={{
                backgroundColor: 'var(--bg-page)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              L · 17110 · MH · 1973 · PLC · 019786
            </p>
            <ul
              className="mt-2.5 list-disc space-y-1 pl-5 text-xs"
              style={{ color: 'var(--text-secondary)' }}
            >
              <li>
                <strong>Position 1:</strong> Listing status — <code>L</code> (Listed) or{' '}
                <code>U</code> (Unlisted).
              </li>
              <li>
                <strong>Positions 2–6:</strong> 5-digit NIC industry classification code.
              </li>
              <li>
                <strong>Positions 7–8:</strong> 2-letter State, Union Territory, or
                regional ROC jurisdiction code ({STATE_CODES_COUNT} configured codes,
                including historical codes like <code>OR</code>, <code>TG</code>,{' '}
                <code>UR</code>, <code>UA</code>, <code>DD</code> marked explicitly).
              </li>
              <li>
                <strong>Positions 9–12:</strong> 4-digit year of incorporation (plausible
                range: 1850 through the current year).
              </li>
              <li>
                <strong>Positions 13–15:</strong> 3-letter company classification code (
                {COMPANY_TYPES_COUNT} documented codes). Unmapped 3-letter codes generate
                a warning rather than an automatic rejection.
              </li>
              <li>
                <strong>Positions 16–21:</strong> 6-digit sequential ROC registration
                number.
              </li>
            </ul>
          </section>

          <section>
            <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>
              LLP Identification Number (LLPIN) — 7 Characters
            </h3>
            <p
              className="mt-1 rounded-md border px-3 py-2 font-mono text-xs"
              style={{
                backgroundColor: 'var(--bg-page)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              AAA-1234 → normalized to AAA1234
            </p>
            <p className="mt-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
              First 3 characters are alphabetic batch letters; last 4 characters are
              numeric digits. A single optional presentation hyphen between positions 3
              and 4 is stripped during normalization. LLPINs do{' '}
              <strong>not</strong> encode listing status, state, incorporation year,
              company type, or industry code — those fields are shown as <code>N/A</code>.
            </p>
          </section>

          <section
            className="rounded-lg border p-3.5 text-xs"
            style={{
              backgroundColor: 'var(--warning-bg)',
              borderColor: 'var(--warning-border)',
              color: 'var(--warning-text)',
            }}
          >
            <strong>Important limitation:</strong> All checks run entirely in your
            browser using structural rules and curated mappings. Passing validation does
            not confirm that an entity is registered, active, struck off, or listed on an
            exchange. Always verify material records on the official MCA portal.
          </section>

          <section className="text-xs" style={{ color: 'var(--text-muted)' }}>
            <strong>Privacy:</strong> No identifiers are transmitted, logged, or stored on
            any remote server.
          </section>
        </div>
      </div>
    </div>
  );
}
