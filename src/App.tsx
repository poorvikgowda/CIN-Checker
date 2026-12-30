import { useCallback, useRef, useState } from 'react';
import { CheckCircle2, Info, XCircle } from 'lucide-react';
import { DocsModal } from './components/DocsModal';
import { EmptyState } from './components/EmptyState';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { InputPanel } from './components/InputPanel';
import { ResultDetails } from './components/ResultDetails';
import { ResultsTable } from './components/ResultsTable';
import { StateDistribution } from './components/StateDistribution';
import { SummaryCards } from './components/SummaryCards';
import { SAMPLE_INPUT_TEXT } from './data/sampleIdentifiers';
import { useTheme } from './hooks/useTheme';
import { useToast } from './hooks/useToast';
import type {
  BulkValidationOutput,
  SortDirection,
  SortField,
  StatusFilter,
  TypeFilter,
  ValidationResult,
} from './types';
import { CSV_FILENAME, downloadResultsCsv } from './utils/exportCSV';
import { countIdentifierLines } from './utils/normalize';
import { validateBulkIdentifiers } from './validators/bulkValidator';

function formatResultSummaryText(result: ValidationResult): string {
  const lines = [
    `Identifier: ${result.identifier}`,
    `Type: ${result.identifierType} (${result.entityType})`,
    `Status: ${result.isValid ? 'Valid' : 'Invalid'}`,
    `Verification: ${result.verificationStatus}`,
  ];

  if (result.identifierType === 'CIN') {
    lines.push(
      `Listing Status: ${result.listingStatus ?? 'N/A'}`,
      `Industry Code (NIC): ${result.industryCode ?? 'N/A'}`,
      `State / ROC: ${
        result.stateCode ? `${result.stateCode} (${result.stateName ?? 'Unknown'})` : 'N/A'
      }`,
      `Incorporation Year: ${result.incorporationYear ?? 'N/A'}`,
      `Company Type: ${
        result.companyTypeCode
          ? `${result.companyTypeCode}${result.companyTypeName ? ` (${result.companyTypeName})` : ''}`
          : 'N/A'
      }`,
      `ROC Registration No.: ${result.registrationNumber ?? 'N/A'}`,
    );
  }

  if (result.errors.length > 0) {
    lines.push(`Errors: ${result.errors.map((e) => e.message).join(' | ')}`);
  }
  if (result.warnings.length > 0) {
    lines.push(`Warnings: ${result.warnings.map((w) => w.message).join(' | ')}`);
  }

  return lines.join('\n');
}

async function copyText(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy fallback.
    }
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const { toast, showToast, dismiss } = useToast();

  const [rawInput, setRawInput] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [output, setOutput] = useState<BulkValidationOutput | null>(null);
  const [selectedResult, setSelectedResult] = useState<ValidationResult | null>(null);
  const [docsOpen, setDocsOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [sortField, setSortField] = useState<SortField>('lineNumber');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const resultsRef = useRef<HTMLDivElement>(null);

  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setStatusFilter('all');
    setTypeFilter('all');
  }, []);

  const runValidation = useCallback(
    (inputToValidate: string) => {
      if (countIdentifierLines(inputToValidate) === 0) {
        setInputError(
          'Enter at least one CIN or LLPIN (one per line) before validating.',
        );
        return;
      }

      setInputError(null);
      setIsProcessing(true);

      // Yield a single frame for large batches so the loading indicator paints cleanly.
      const delayMs = countIdentifierLines(inputToValidate) >= 200 ? 60 : 0;
      window.setTimeout(() => {
        const result = validateBulkIdentifiers(inputToValidate);
        setOutput(result);
        setIsProcessing(false);
        resetFilters();
        setSortField('lineNumber');
        setSortDirection('asc');

        if (result.exceededLimit) {
          showToast(
            `Validated first ${result.maxLimit.toLocaleString()} entries (${result.summary.truncatedCount.toLocaleString()} skipped).`,
            'info',
          );
        } else {
          showToast(
            `Validated ${result.summary.totalChecked.toLocaleString()} identifier${result.summary.totalChecked === 1 ? '' : 's'}.`,
            'success',
          );
        }
      }, delayMs);
    },
    [resetFilters, showToast],
  );

  const handleValidate = useCallback(() => {
    runValidation(rawInput);
  }, [rawInput, runValidation]);

  const handleLoadSample = useCallback(() => {
    setRawInput(SAMPLE_INPUT_TEXT);
    setInputError(null);
    showToast('Loaded sample CIN and LLPIN identifiers.', 'info');
  }, [showToast]);

  const handleClear = useCallback(() => {
    setRawInput('');
    setInputError(null);
    setOutput(null);
    setSelectedResult(null);
    resetFilters();
  }, [resetFilters]);

  const handleSortChange = useCallback(
    (field: SortField) => {
      if (sortField === field) {
        setSortDirection((dir) => (dir === 'asc' ? 'desc' : 'asc'));
      } else {
        setSortField(field);
        setSortDirection('asc');
      }
    },
    [sortField],
  );

  const handleCopyIdentifier = useCallback(
    async (result: ValidationResult) => {
      const ok = await copyText(result.identifier);
      showToast(
        ok ? `Copied ${result.identifier}` : 'Unable to copy to clipboard.',
        ok ? 'success' : 'error',
      );
    },
    [showToast],
  );

  const handleCopyDetails = useCallback(
    async (result: ValidationResult) => {
      const ok = await copyText(formatResultSummaryText(result));
      showToast(
        ok
          ? `Copied full summary for ${result.identifier}`
          : 'Unable to copy summary to clipboard.',
        ok ? 'success' : 'error',
      );
    },
    [showToast],
  );

  const handleExportCsv = useCallback(
    (rows: ValidationResult[], isFiltered: boolean) => {
      if (rows.length === 0) return;
      downloadResultsCsv(rows, CSV_FILENAME);
      showToast(
        `Downloaded ${CSV_FILENAME} (${rows.length} ${isFiltered ? 'filtered ' : ''}row${rows.length === 1 ? '' : 's'}).`,
        'success',
      );
    },
    [showToast],
  );

  return (
    <div id="top" className="flex min-h-screen flex-col">
      <Header
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenDocs={() => setDocsOpen(true)}
      />

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 pb-8 sm:px-6">
        <Hero />

        <div className="space-y-6">
          <InputPanel
            value={rawInput}
            onChange={(val) => {
              setRawInput(val);
              if (inputError && countIdentifierLines(val) > 0) {
                setInputError(null);
              }
            }}
            onValidate={handleValidate}
            onLoadSample={handleLoadSample}
            onClear={handleClear}
            isProcessing={isProcessing}
            inputError={inputError}
          />

          <div ref={resultsRef} className="space-y-5">
            {!output ? (
              <EmptyState onLoadSample={handleLoadSample} />
            ) : (
              <>
                {output.exceededLimit && (
                  <div
                    role="alert"
                    className="rounded-lg border px-4 py-3 text-xs leading-relaxed"
                    style={{
                      backgroundColor: 'var(--warning-bg)',
                      borderColor: 'var(--warning-border)',
                      color: 'var(--warning-text)',
                    }}
                  >
                    Batch limit reached: validated the first{' '}
                    <strong>{output.maxLimit.toLocaleString()}</strong> identifiers and
                    skipped{' '}
                    <strong>{output.summary.truncatedCount.toLocaleString()}</strong>{' '}
                    additional entries. Split large lists into smaller batches to review
                    every row.
                  </div>
                )}

                <SummaryCards summary={output.summary} />

                <StateDistribution distribution={output.summary.stateDistribution} />

                <ResultsTable
                  results={output.results}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  statusFilter={statusFilter}
                  onStatusFilterChange={setStatusFilter}
                  typeFilter={typeFilter}
                  onTypeFilterChange={setTypeFilter}
                  sortField={sortField}
                  sortDirection={sortDirection}
                  onSortChange={handleSortChange}
                  onSelectResult={setSelectedResult}
                  onCopyIdentifier={handleCopyIdentifier}
                  onCopyDetails={handleCopyDetails}
                  onExportCsv={handleExportCsv}
                  onResetFilters={resetFilters}
                />
              </>
            )}
          </div>
        </div>
      </main>

      <Footer />

      <ResultDetails
        result={selectedResult}
        onClose={() => setSelectedResult(null)}
        onCopyIdentifier={handleCopyIdentifier}
        onCopyDetails={handleCopyDetails}
      />

      <DocsModal open={docsOpen} onClose={() => setDocsOpen(false)} />

      {/* Accessible toast announcement */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-4 z-50 flex max-w-sm items-center gap-2 rounded-lg border px-3.5 py-2.5 text-xs font-medium shadow-lg"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor:
              toast.tone === 'error'
                ? 'var(--error-border)'
                : toast.tone === 'info'
                  ? 'var(--accent-border)'
                  : 'var(--success-border)',
            color: 'var(--text-primary)',
          }}
        >
          {toast.tone === 'error' ? (
            <XCircle
              className="h-4 w-4 shrink-0"
              style={{ color: 'var(--error-text)' }}
              aria-hidden="true"
            />
          ) : toast.tone === 'info' ? (
            <Info
              className="h-4 w-4 shrink-0"
              style={{ color: 'var(--accent)' }}
              aria-hidden="true"
            />
          ) : (
            <CheckCircle2
              className="h-4 w-4 shrink-0"
              style={{ color: 'var(--success-text)' }}
              aria-hidden="true"
            />
          )}
          <span className="flex-1">{toast.message}</span>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Dismiss notification"
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
