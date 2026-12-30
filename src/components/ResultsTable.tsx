import { useMemo } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Copy,
  Download,
  Eye,
  RotateCcw,
  Search,
} from 'lucide-react';
import type {
  SortDirection,
  SortField,
  StatusFilter,
  TypeFilter,
  ValidationResult,
} from '../types';
import { StatusBadge } from './StatusBadge';

interface ResultsTableProps {
  results: readonly ValidationResult[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  statusFilter: StatusFilter;
  onStatusFilterChange: (f: StatusFilter) => void;
  typeFilter: TypeFilter;
  onTypeFilterChange: (f: TypeFilter) => void;
  sortField: SortField;
  sortDirection: SortDirection;
  onSortChange: (field: SortField) => void;
  onSelectResult: (result: ValidationResult) => void;
  onCopyIdentifier: (result: ValidationResult) => void;
  onCopyDetails: (result: ValidationResult) => void;
  onExportCsv: (rows: ValidationResult[], isFiltered: boolean) => void;
  onResetFilters: () => void;
}

function getSortValue(result: ValidationResult, field: SortField): string | number {
  switch (field) {
    case 'lineNumber':
      return result.lineNumber;
    case 'identifier':
      return result.identifier;
    case 'identifierType':
      return result.identifierType;
    case 'status':
      if (!result.isValid) return 0;
      if (result.warnings.length > 0) return 1;
      return 2;
    case 'listingStatus':
      return result.listingStatus ?? 'ZZZ';
    case 'state':
      return result.stateName ?? result.stateCode ?? 'ZZZ';
    case 'incorporationYear':
      return result.incorporationYear ?? 0;
    case 'companyType':
      return result.companyTypeCode ?? 'ZZZ';
    case 'industryCode':
      return result.industryCode ?? 'ZZZ';
  }
}

function SortIcon({
  field,
  activeField,
  direction,
}: {
  field: SortField;
  activeField: SortField;
  direction: SortDirection;
}) {
  if (field !== activeField) {
    return (
      <ArrowUpDown className="h-3 w-3 opacity-40" aria-hidden="true" />
    );
  }
  return direction === 'asc' ? (
    <ArrowUp className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
  ) : (
    <ArrowDown className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
  );
}

function formatCell(result: ValidationResult, value: string | number | null): string {
  if (result.identifierType === 'LLPIN') return 'N/A';
  if (value === null || value === undefined || value === '') return '—';
  return String(value);
}

export function ResultsTable({
  results,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  typeFilter,
  onTypeFilterChange,
  sortField,
  sortDirection,
  onSortChange,
  onSelectResult,
  onCopyIdentifier,
  onCopyDetails,
  onExportCsv,
  onResetFilters,
}: ResultsTableProps) {
  const isFiltered =
    searchQuery.trim().length > 0 || statusFilter !== 'all' || typeFilter !== 'all';

  const filteredAndSorted = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = results.filter((r) => {
      if (statusFilter === 'valid' && !r.isValid) return false;
      if (statusFilter === 'invalid' && r.isValid) return false;
      if (statusFilter === 'warning' && r.warnings.length === 0) return false;
      if (typeFilter !== 'all' && r.identifierType !== typeFilter) return false;

      if (query.length > 0) {
        const haystack = [
          r.identifier,
          r.originalInput,
          r.identifierType,
          r.stateCode ?? '',
          r.stateName ?? '',
          r.companyTypeCode ?? '',
          r.companyTypeName ?? '',
          r.industryCode ?? '',
          r.incorporationYear ? String(r.incorporationYear) : '',
          ...r.errors.map((e) => e.message),
          ...r.warnings.map((w) => w.message),
        ]
          .join(' ')
          .toLowerCase();

        if (!haystack.includes(query)) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      const av = getSortValue(a, sortField);
      const bv = getSortValue(b, sortField);

      let cmp = 0;
      if (typeof av === 'number' && typeof bv === 'number') {
        cmp = av - bv;
      } else {
        cmp = String(av).localeCompare(String(bv));
      }

      if (cmp === 0) {
        cmp = a.lineNumber - b.lineNumber;
      }

      return sortDirection === 'asc' ? cmp : -cmp;
    });
  }, [results, searchQuery, statusFilter, typeFilter, sortField, sortDirection]);

  const columns: { key: SortField; label: string; className?: string }[] = [
    { key: 'identifier', label: 'Identifier' },
    { key: 'identifierType', label: 'Type' },
    { key: 'status', label: 'Status' },
    { key: 'listingStatus', label: 'Listing' },
    { key: 'state', label: 'State / ROC' },
    { key: 'incorporationYear', label: 'Year' },
    { key: 'companyType', label: 'Company Type' },
    { key: 'industryCode', label: 'NIC Code' },
  ];

  const getAriaSort = (
    field: SortField,
  ): 'ascending' | 'descending' | 'none' => {
    if (sortField !== field) return 'none';
    return sortDirection === 'asc' ? 'ascending' : 'descending';
  };

  return (
    <section
      aria-labelledby="results-table-heading"
      className="overflow-hidden rounded-xl border shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      {/* Toolbar */}
      <div
        className="flex flex-col gap-3 border-b p-4 sm:p-5"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-baseline gap-2">
            <h2
              id="results-table-heading"
              className="text-sm font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              Validation Results
            </h2>
            <span
              className="text-xs tabular-nums"
              style={{ color: 'var(--text-muted)' }}
              aria-live="polite"
            >
              Showing {filteredAndSorted.length.toLocaleString()} of{' '}
              {results.length.toLocaleString()}
              {isFiltered ? ' (filtered)' : ''}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onExportCsv(filteredAndSorted, isFiltered)}
            disabled={filteredAndSorted.length === 0}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md border px-3.5 text-xs font-medium transition-colors hover:bg-[var(--bg-surface-hover)] disabled:cursor-not-allowed disabled:opacity-45"
            style={{
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
              backgroundColor: 'var(--bg-surface)',
            }}
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            {isFiltered
              ? `Export filtered CSV (${filteredAndSorted.length})`
              : `Export CSV (${results.length})`}
          </button>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
              style={{ color: 'var(--text-muted)' }}
              aria-hidden="true"
            />
            <label htmlFor="results-search" className="sr-only">
              Search validation results
            </label>
            <input
              id="results-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search identifier, state, year, classification, or error…"
              className="h-9 w-full rounded-md border pr-3 pl-9 text-sm transition-colors focus:border-[var(--accent)]"
              style={{
                backgroundColor: 'var(--bg-page)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="status-filter" className="sr-only">
              Filter by validation status
            </label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value as StatusFilter)}
              className="h-9 rounded-md border px-2.5 text-xs font-medium"
              style={{
                backgroundColor: 'var(--bg-page)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <option value="all">All statuses</option>
              <option value="valid">Valid only</option>
              <option value="invalid">Invalid only</option>
              <option value="warning">Has warnings</option>
            </select>

            <label htmlFor="type-filter" className="sr-only">
              Filter by identifier type
            </label>
            <select
              id="type-filter"
              value={typeFilter}
              onChange={(e) => onTypeFilterChange(e.target.value as TypeFilter)}
              className="h-9 rounded-md border px-2.5 text-xs font-medium"
              style={{
                backgroundColor: 'var(--bg-page)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <option value="all">All types</option>
              <option value="CIN">Company CIN</option>
              <option value="LLPIN">LLPIN</option>
              <option value="Unknown">Unrecognized</option>
            </select>

            {isFiltered && (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex h-9 items-center gap-1 rounded-md px-2.5 text-xs font-medium transition-colors hover:bg-[var(--bg-surface-muted)]"
                style={{ color: 'var(--text-secondary)' }}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* No matching results */}
      {filteredAndSorted.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
            No matching results
          </p>
          <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
            Try adjusting your search query or clearing the active filters.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-4 inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-xs font-medium transition-colors hover:bg-[var(--bg-surface-hover)]"
            style={{
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
              backgroundColor: 'var(--bg-surface)',
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Clear filters
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="table-scroll hidden overflow-x-auto md:block">
            <table
              aria-label="Validation results table"
              className="w-full min-w-[940px] border-collapse text-left text-sm"
            >
              <thead>
                <tr
                  className="border-b text-[11px] font-semibold uppercase tracking-wider"
                  style={{
                    backgroundColor: 'var(--bg-surface-muted)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-muted)',
                  }}
                >
                  {columns.map((col) => (
                    <th
                      key={col.key}
                      scope="col"
                      aria-sort={getAriaSort(col.key)}
                      className="px-4 py-2.5 whitespace-nowrap"
                    >
                      <button
                        type="button"
                        onClick={() => onSortChange(col.key)}
                        className="inline-flex items-center gap-1 font-semibold uppercase tracking-wider transition-colors hover:text-[var(--text-primary)]"
                      >
                        {col.label}
                        <SortIcon
                          field={col.key}
                          activeField={sortField}
                          direction={sortDirection}
                        />
                      </button>
                    </th>
                  ))}
                  <th scope="col" className="px-4 py-2.5 text-right whitespace-nowrap">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filteredAndSorted.map((result) => (
                  <tr
                    key={result.id}
                    className="transition-colors hover:bg-[var(--bg-surface-hover)]"
                  >
                    <td className="px-4 py-3 align-top">
                      <div className="flex flex-col gap-0.5">
                        <span
                          className="font-mono text-[12.5px] font-medium whitespace-nowrap"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {result.identifier}
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                          <span className="tabular-nums">Line {result.lineNumber}</span>
                          {result.isDuplicate && (
                            <span
                              className="rounded px-1 py-0.25 font-medium"
                              style={{
                                backgroundColor: 'var(--warning-bg)',
                                color: 'var(--warning-text)',
                              }}
                            >
                              Duplicate of L{result.duplicateOfLine}
                            </span>
                          )}
                        </div>
                        {!result.isValid && result.errors[0] && (
                          <span
                            className="mt-0.5 max-w-[260px] text-[11px] leading-snug"
                            style={{ color: 'var(--error-text)' }}
                          >
                            {result.errors[0].message}
                            {result.errors.length > 1
                              ? ` (+${result.errors.length - 1} more)`
                              : ''}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-3 align-top whitespace-nowrap">
                      <span
                        className="inline-flex rounded border px-1.5 py-0.5 text-[11px] font-medium"
                        style={{
                          backgroundColor: 'var(--bg-surface-muted)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {result.identifierType}
                      </span>
                    </td>

                    <td className="px-4 py-3 align-top">
                      <StatusBadge result={result} />
                    </td>

                    <td
                      className="px-4 py-3 align-top text-xs whitespace-nowrap"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {formatCell(result, result.listingStatus)}
                    </td>

                    <td className="px-4 py-3 align-top text-xs">
                      {result.identifierType === 'LLPIN' ? (
                        <span style={{ color: 'var(--text-muted)' }}>N/A</span>
                      ) : result.stateCode ? (
                        <div className="flex flex-col">
                          <span
                            className="font-medium whitespace-nowrap"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {result.stateCode}
                            {result.stateIsHistorical && (
                              <span
                                className="ml-1 text-[10px] font-normal"
                                style={{ color: 'var(--warning-text)' }}
                              >
                                (historical)
                              </span>
                            )}
                          </span>
                          <span
                            className="max-w-[160px] truncate text-[11px]"
                            style={{ color: 'var(--text-muted)' }}
                            title={result.stateName ?? undefined}
                          >
                            {result.stateName}
                          </span>
                        </div>
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>—</span>
                      )}
                    </td>

                    <td
                      className="px-4 py-3 align-top font-mono text-xs tabular-nums whitespace-nowrap"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {formatCell(result, result.incorporationYear)}
                    </td>

                    <td className="px-4 py-3 align-top text-xs">
                      {result.identifierType === 'LLPIN' ? (
                        <span style={{ color: 'var(--text-muted)' }}>N/A</span>
                      ) : result.companyTypeCode ? (
                        <div className="flex flex-col">
                          <span
                            className="font-mono font-medium"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {result.companyTypeCode}
                          </span>
                          <span
                            className="max-w-[170px] truncate text-[11px]"
                            style={{
                              color: result.companyTypeName
                                ? 'var(--text-muted)'
                                : 'var(--warning-text)',
                            }}
                            title={
                              result.companyTypeName ?? 'Unmapped classification code'
                            }
                          >
                            {result.companyTypeName ?? 'Unmapped code'}
                          </span>
                        </div>
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>—</span>
                      )}
                    </td>

                    <td
                      className="px-4 py-3 align-top font-mono text-xs tabular-nums whitespace-nowrap"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {formatCell(result, result.industryCode)}
                    </td>

                    <td className="px-4 py-3 align-top text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onCopyIdentifier(result)}
                          aria-label={`Copy identifier ${result.identifier}`}
                          title="Copy identifier"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors hover:bg-[var(--bg-surface-muted)]"
                          style={{
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectResult(result)}
                          aria-label={`View details for ${result.identifier}`}
                          className="inline-flex h-8 items-center gap-1 rounded-md border px-2.5 text-xs font-medium transition-colors hover:bg-[var(--bg-surface-muted)]"
                          style={{
                            borderColor: 'var(--border-strong)',
                            color: 'var(--text-primary)',
                            backgroundColor: 'var(--bg-surface)',
                          }}
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          Details
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="divide-y divide-[var(--border-subtle)] md:hidden">
            {filteredAndSorted.map((result) => (
              <article key={result.id} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div
                      className="break-all font-mono text-[13px] font-medium"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {result.identifier}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                      <span>Line {result.lineNumber}</span>
                      <span>·</span>
                      <span>{result.identifierType}</span>
                      {result.isDuplicate && (
                        <span
                          className="rounded px-1 font-medium"
                          style={{
                            backgroundColor: 'var(--warning-bg)',
                            color: 'var(--warning-text)',
                          }}
                        >
                          Duplicate (L{result.duplicateOfLine})
                        </span>
                      )}
                    </div>
                  </div>
                  <StatusBadge result={result} />
                </div>

                {result.identifierType === 'CIN' && (
                  <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
                    <div>
                      <dt className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        Listing
                      </dt>
                      <dd style={{ color: 'var(--text-primary)' }}>
                        {result.listingStatus ?? '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        Year
                      </dt>
                      <dd
                        className="font-mono tabular-nums"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {result.incorporationYear ?? '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        State / ROC
                      </dt>
                      <dd style={{ color: 'var(--text-primary)' }}>
                        {result.stateCode
                          ? `${result.stateCode} · ${result.stateName ?? ''}`
                          : '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        Type / NIC
                      </dt>
                      <dd
                        className="font-mono"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {result.companyTypeCode ?? '—'} / {result.industryCode ?? '—'}
                      </dd>
                    </div>
                  </dl>
                )}

                {result.identifierType === 'LLPIN' && (
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    LLPIN does not encode listing status, state, year, company type, or
                    NIC code.
                  </p>
                )}

                {!result.isValid && result.errors[0] && (
                  <p
                    className="rounded-md border px-2.5 py-2 text-xs leading-snug"
                    style={{
                      backgroundColor: 'var(--error-bg)',
                      borderColor: 'var(--error-border)',
                      color: 'var(--error-text)',
                    }}
                  >
                    {result.errors[0].message}
                    {result.errors.length > 1
                      ? ` (+${result.errors.length - 1} more in details)`
                      : ''}
                  </p>
                )}

                <div className="flex items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => onSelectResult(result)}
                    aria-label={`View details for ${result.identifier}`}
                    className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-md border text-xs font-medium transition-colors hover:bg-[var(--bg-surface-muted)]"
                    style={{
                      borderColor: 'var(--border-strong)',
                      color: 'var(--text-primary)',
                      backgroundColor: 'var(--bg-surface)',
                    }}
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    View details
                  </button>
                  <button
                    type="button"
                    onClick={() => onCopyIdentifier(result)}
                    aria-label={`Copy identifier ${result.identifier}`}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md border px-3 text-xs font-medium transition-colors hover:bg-[var(--bg-surface-muted)]"
                    style={{
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy ID
                  </button>
                  <button
                    type="button"
                    onClick={() => onCopyDetails(result)}
                    aria-label={`Copy details for ${result.identifier}`}
                    className="inline-flex h-9 items-center justify-center rounded-md border px-2.5 text-xs font-medium transition-colors hover:bg-[var(--bg-surface-muted)]"
                    style={{
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    Summary
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
