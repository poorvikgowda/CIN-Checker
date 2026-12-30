import { useEffect, useRef } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCopy,
  Copy,
  Info,
  X,
  XCircle,
} from 'lucide-react';
import type { ValidationResult } from '../types';
import { StatusBadge } from './StatusBadge';

interface ResultDetailsProps {
  result: ValidationResult | null;
  onClose: () => void;
  onCopyIdentifier: (result: ValidationResult) => void;
  onCopyDetails: (result: ValidationResult) => void;
}

export function ResultDetails({
  result,
  onClose,
  onCopyIdentifier,
  onCopyDetails,
}: ResultDetailsProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!result) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab' && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll<HTMLElement>(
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
  }, [result, onClose]);

  if (!result) return null;

  const isLlpin = result.identifierType === 'LLPIN';

  const decodedFields: { label: string; value: string; note?: string | null }[] = [
    { label: 'Identifier Type', value: result.identifierType },
    { label: 'Entity Category', value: result.entityType },
    {
      label: 'Listing Status',
      value: isLlpin ? 'N/A (not encoded in LLPIN)' : (result.listingStatus ?? '—'),
    },
    {
      label: 'Industry Code (NIC)',
      value: isLlpin ? 'N/A (not encoded in LLPIN)' : (result.industryCode ?? '—'),
    },
    {
      label: 'State / ROC Jurisdiction',
      value: isLlpin
        ? 'N/A (not encoded in LLPIN)'
        : result.stateCode
          ? `${result.stateCode} — ${result.stateName ?? 'Unknown'}${
              result.stateIsHistorical ? ' (Historical / Alternate)' : ''
            }`
          : '—',
      note: isLlpin ? null : result.stateNote,
    },
    {
      label: 'Incorporation Year',
      value: isLlpin
        ? 'N/A (not encoded in LLPIN)'
        : result.incorporationYear !== null
          ? String(result.incorporationYear)
          : '—',
    },
    {
      label: 'Company Classification',
      value: isLlpin
        ? 'N/A (not encoded in LLPIN)'
        : result.companyTypeCode
          ? `${result.companyTypeCode}${
              result.companyTypeName ? ` — ${result.companyTypeName}` : ' (Unmapped code)'
            }`
          : '—',
      note: isLlpin ? null : result.companyTypeNote,
    },
    {
      label: 'ROC Registration Number',
      value: isLlpin
        ? 'N/A (not encoded in LLPIN)'
        : (result.registrationNumber ?? '—'),
    },
    { label: 'Verification Status', value: result.verificationStatus },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-drawer-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <div
        ref={panelRef}
        className="relative z-10 flex h-full w-full max-w-lg flex-col border-l shadow-xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div
          className="flex items-start justify-between gap-4 border-b px-5 py-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="detail-drawer-title"
                className="text-sm font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                Identifier Details
              </h2>
              <StatusBadge result={result} />
            </div>
            <p
              className="mt-1.5 break-all font-mono text-base font-semibold tracking-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              {result.identifier}
            </p>
            {result.originalInput !== result.identifier && (
              <p className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                Original input:{' '}
                <span className="font-mono">{result.originalInput}</span>
              </p>
            )}
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close details panel"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border transition-colors hover:bg-[var(--bg-surface-muted)]"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {/* Quick Actions */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onCopyIdentifier(result)}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-xs font-medium transition-colors hover:bg-[var(--bg-surface-hover)]"
              style={{
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
                backgroundColor: 'var(--bg-surface)',
              }}
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              Copy identifier
            </button>
            <button
              type="button"
              onClick={() => onCopyDetails(result)}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-xs font-medium transition-colors hover:bg-[var(--bg-surface-hover)]"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
                backgroundColor: 'var(--bg-surface)',
              }}
            >
              <ClipboardCopy className="h-3.5 w-3.5" aria-hidden="true" />
              Copy full summary
            </button>
          </div>

          {/* Errors */}
          {result.errors.length > 0 && (
            <div
              className="rounded-lg border p-3.5"
              style={{
                backgroundColor: 'var(--error-bg)',
                borderColor: 'var(--error-border)',
              }}
            >
              <div
                className="flex items-center gap-1.5 text-xs font-semibold"
                style={{ color: 'var(--error-text)' }}
              >
                <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                Validation Errors ({result.errors.length})
              </div>
              <ul
                className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed"
                style={{ color: 'var(--error-text)' }}
              >
                {result.errors.map((err) => (
                  <li key={`${err.code}-${err.field}`}>{err.message}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Warnings */}
          {result.warnings.length > 0 && (
            <div
              className="rounded-lg border p-3.5"
              style={{
                backgroundColor: 'var(--warning-bg)',
                borderColor: 'var(--warning-border)',
              }}
            >
              <div
                className="flex items-center gap-1.5 text-xs font-semibold"
                style={{ color: 'var(--warning-text)' }}
              >
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                Warnings ({result.warnings.length})
              </div>
              <ul
                className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed"
                style={{ color: 'var(--warning-text)' }}
              >
                {result.warnings.map((warn) => (
                  <li key={`${warn.code}-${warn.field}`}>{warn.message}</li>
                ))}
              </ul>
            </div>
          )}

          {/* CIN Segment Breakdown */}
          {result.segments.length > 0 && (
            <div>
              <h3
                className="mb-2.5 text-xs font-semibold uppercase tracking-wider"
                style={{ color: 'var(--text-muted)' }}
              >
                CIN Segment Breakdown
              </h3>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {result.segments.map((seg) => {
                  const statusColor =
                    seg.status === 'invalid'
                      ? 'var(--error-border)'
                      : seg.status === 'warning'
                        ? 'var(--warning-border)'
                        : 'var(--border-subtle)';
                  const Icon =
                    seg.status === 'invalid'
                      ? XCircle
                      : seg.status === 'warning'
                        ? AlertTriangle
                        : CheckCircle2;
                  const iconColor =
                    seg.status === 'invalid'
                      ? 'var(--error-text)'
                      : seg.status === 'warning'
                        ? 'var(--warning-text)'
                        : 'var(--success-text)';

                  return (
                    <div
                      key={seg.label}
                      className="rounded-lg border p-2.5"
                      style={{
                        backgroundColor: 'var(--bg-page)',
                        borderColor: statusColor,
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="text-[11px] font-medium"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          {seg.label} (pos {seg.position})
                        </span>
                        <Icon
                          className="h-3.5 w-3.5 shrink-0"
                          style={{ color: iconColor }}
                          aria-hidden="true"
                        />
                      </div>
                      <div
                        className="mt-1 font-mono text-sm font-semibold"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {seg.rawValue}
                      </div>
                      <p
                        className="mt-0.5 text-[11px] leading-snug"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {seg.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Decoded Attributes */}
          <div>
            <h3
              className="mb-2.5 text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'var(--text-muted)' }}
            >
              Decoded Record Fields
            </h3>
            <dl
              className="divide-y divide-[var(--border-subtle)] rounded-lg border"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--bg-page)',
              }}
            >
              {decodedFields.map((field) => (
                <div key={field.label} className="px-3.5 py-2.5">
                  <dt
                    className="text-[11px] font-medium"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {field.label}
                  </dt>
                  <dd
                    className="mt-0.5 text-xs font-medium"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {field.value}
                  </dd>
                  {field.note && (
                    <p
                      className="mt-1 text-[11px] leading-snug"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {field.note}
                    </p>
                  )}
                </div>
              ))}
            </dl>
          </div>

          {/* Scope Notice */}
          <div
            className="flex items-start gap-2 rounded-lg border p-3 text-xs leading-relaxed"
            style={{
              backgroundColor: 'var(--bg-surface-muted)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              <strong>Line {result.lineNumber}</strong> · Structural validation verifies
              format, lengths, and configured MCA code mappings locally. To confirm legal
              existence, active status, or directors, cross-check against the official{' '}
              <a
                href="https://www.mca.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium underline"
                style={{ color: 'var(--accent)' }}
              >
                MCA portal
              </a>
              .
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
