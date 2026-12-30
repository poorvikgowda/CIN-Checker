import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import type { ValidationResult } from '../types';

interface StatusBadgeProps {
  result: ValidationResult;
}

export function StatusBadge({ result }: StatusBadgeProps) {
  if (!result.isValid) {
    return (
      <span
        className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap"
        style={{
          backgroundColor: 'var(--error-bg)',
          borderColor: 'var(--error-border)',
          color: 'var(--error-text)',
        }}
      >
        <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Invalid
      </span>
    );
  }

  if (result.warnings.length > 0) {
    return (
      <span
        className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap"
        style={{
          backgroundColor: 'var(--warning-bg)',
          borderColor: 'var(--warning-border)',
          color: 'var(--warning-text)',
        }}
        title={`${result.warnings.length} warning${result.warnings.length === 1 ? '' : 's'} — click Details to inspect`}
      >
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Valid · Warning
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap"
      style={{
        backgroundColor: 'var(--success-bg)',
        borderColor: 'var(--success-border)',
        color: 'var(--success-text)',
      }}
    >
      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      Valid
    </span>
  );
}
