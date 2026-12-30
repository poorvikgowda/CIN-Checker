import { BookOpen, Moon, ShieldCheck, Sun } from 'lucide-react';
import type { ThemeMode } from '../hooks/useTheme';

interface HeaderProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenDocs: () => void;
}

export function Header({ theme, onToggleTheme, onOpenDocs }: HeaderProps) {
  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-sm"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-surface) 92%, transparent)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-3 px-4 sm:px-6">
        <a
          href="#top"
          className="flex min-w-0 items-center gap-2.5 rounded-md focus-visible:outline-offset-4"
        >
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white dark:bg-blue-600"
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none">
              <path
                d="M6.5 6.25C6.5 5.56 7.06 5 7.75 5H17.5V8H9.75V10.5H15.75V13.5H9.75V19H6.5V6.25Z"
                fill="currentColor"
              />
              <circle cx="17.25" cy="17.25" r="2.25" fill="#60A5FA" />
            </svg>
          </span>
          <div className="flex min-w-0 items-center gap-2">
            <span
              className="truncate text-[15px] font-semibold tracking-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              FileSure <span className="font-normal text-[var(--text-muted)]">/</span>{' '}
              CIN Checker
            </span>
            <span
              className="shrink-0 rounded-md border px-1.5 py-0.5 text-[11px] font-medium leading-none tracking-wide uppercase"
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--accent-border)',
                color: 'var(--accent)',
              }}
            >
              Beta
            </span>
          </div>
        </a>

        <nav aria-label="Utility navigation" className="flex items-center gap-1.5 sm:gap-2">
          <div
            className="hidden items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium md:flex"
            style={{
              backgroundColor: 'var(--bg-surface-muted)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
            title="Identifiers are validated locally in your browser and never sent to any server."
          >
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Processed locally</span>
          </div>

          <button
            type="button"
            onClick={onOpenDocs}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border px-2.5 text-sm font-medium transition-colors hover:bg-[var(--bg-surface-hover)] sm:px-3"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
              backgroundColor: 'var(--bg-surface)',
            }}
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Documentation</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'
            }
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border transition-colors hover:bg-[var(--bg-surface-hover)]"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
              backgroundColor: 'var(--bg-surface)',
            }}
          >
            {theme === 'light' ? (
              <Moon className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </nav>
      </div>
    </header>
  );
}
