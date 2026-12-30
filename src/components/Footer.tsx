export function Footer() {
  return (
    <footer
      className="mt-12 border-t"
      style={{ borderColor: 'var(--border-subtle)' }}
    >
      <div className="mx-auto flex max-w-[1200px] flex-col gap-3 px-4 py-6 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div style={{ color: 'var(--text-muted)' }}>
          <span className="font-medium text-[var(--text-secondary)]">
            FileSure CIN Checker
          </span>{' '}
          · Client-side structural validation only. Not affiliated with or verified
          directly against the Ministry of Corporate Affairs (MCA) portal.
        </div>
        <div
          className="flex shrink-0 items-center gap-4"
          style={{ color: 'var(--text-muted)' }}
        >
          <a
            href="https://filesure.in"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-[var(--text-primary)]"
          >
            filesure.in
          </a>
          <a
            href="https://www.mca.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-[var(--text-primary)]"
          >
            MCA Portal
          </a>
        </div>
      </div>
    </footer>
  );
}
