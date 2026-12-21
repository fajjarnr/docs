interface Props {
  id: string;
  className?: string;
}

export default function SearchBox({ id, className }: Props) {
  return (
    <div className={className}>
      <button
        id={id}
        type="button"
        data-search-trigger
        aria-label="Search lessons, quizzes, and pages"
        aria-haspopup="dialog"
        aria-keyshortcuts="Meta+K Control+K"
        onClick={(event) => {
          window.dispatchEvent(new CustomEvent('open-search', { detail: { origin: event.currentTarget } }));
        }}
        className="group flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-none border border-input bg-card px-3 py-2 text-left text-sm text-muted-foreground transition-colors duration-200 hover:border-primary hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
      >
        <svg
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
          className="size-5 shrink-0 text-placeholder-ink"
        >
          <circle cx="9" cy="9" r="6" />
          <path d="m14 14 4 4" strokeLinecap="round" />
        </svg>
        <span className="min-w-0 flex-1 truncate">Search lessons, quizzes, pages</span>
        <kbd className="hidden shrink-0 border border-border bg-card px-1.5 font-mono text-[11px] leading-5 text-placeholder-ink sm:inline-block">
          Ctrl/⌘ K
        </kbd>
      </button>
    </div>
  );
}
