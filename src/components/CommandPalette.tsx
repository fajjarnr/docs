import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { clsx } from 'clsx';
import { copyText } from '@/lib/clipboard';
import { findMatch, pageHit, searchDocs, type Range, type SearchDoc, type SearchHit } from '@/lib/search';

const RECENT_KEY = 'docs-fajar:recent-searches';
const LIST_ID = 'search-palette-results';
const MORPH_CLASS = 'palette-active';
const ROOT_CLASS = 'palette-reveal';
const SUGGESTED_PATHS = [
  '/system-design',
  '/system-design/02-scale-from-zero-to-millions-of-users',
  '/learn',
  '/courses',
];

let indexCache: SearchDoc[] | null = null;
let indexRequest: Promise<SearchDoc[]> | null = null;

function fetchIndex() {
  if (indexCache) return Promise.resolve(indexCache);
  if (!indexRequest) {
    indexRequest = fetch('/search-index.json')
      .then((response) => {
        if (!response.ok) throw new Error(`Search index returned ${response.status}`);
        return response.json() as Promise<SearchDoc[]>;
      })
      .then((docs) => {
        indexCache = docs;
        return docs;
      })
      .catch((error) => {
        indexRequest = null;
        throw error;
      });
  }
  return indexRequest;
}

function readRecentPaths(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((value): value is string => typeof value === 'string').slice(0, 4);
  } catch {
    return [];
  }
}

function rememberPath(path: string) {
  try {
    const next = [path, ...readRecentPaths().filter((item) => item !== path)].slice(0, 4);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {}
}

function Highlight({ text, ranges }: { text: string; ranges: Range[] }) {
  if (ranges.length === 0) return <>{text}</>;
  const parts: ReactNode[] = [];
  let cursor = 0;
  ranges.forEach(([start, end], index) => {
    if (start > cursor) parts.push(<span key={`text-${index}`}>{text.slice(cursor, start)}</span>);
    parts.push(
      <mark key={`mark-${index}`} className="bg-accent px-0 text-foreground">
        {text.slice(start, end)}
      </mark>,
    );
    cursor = end;
  });
  if (cursor < text.length) parts.push(<span key="tail">{text.slice(cursor)}</span>);
  return <>{parts}</>;
}

type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void) => { finished: Promise<void> };
};

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [docs, setDocs] = useState<SearchDoc[] | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [recentPaths, setRecentPaths] = useState<string[]>([]);
  const [copiedKey, setCopiedKey] = useState<'link' | 'code' | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const originRef = useRef<HTMLElement | null>(null);
  const closingRef = useRef(false);
  const seqRef = useRef(0);

  const ensureIndex = useCallback(async () => {
    if (indexCache) {
      setDocs(indexCache);
      setStatus('ready');
      return;
    }
    setStatus('loading');
    try {
      const loaded = await fetchIndex();
      setDocs(loaded);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, []);

  const cancelPendingClose = useCallback((origin?: HTMLElement | null) => {
    if (!closingRef.current) return;
    closingRef.current = false;
    seqRef.current += 1;
    if (origin) originRef.current = origin;
    document.documentElement.classList.remove(ROOT_CLASS);
    document
      .querySelectorAll(`[data-search-trigger].${MORPH_CLASS}`)
      .forEach((el) => el.classList.remove(MORPH_CLASS));
  }, []);

  const openPalette = useCallback(
    (origin: HTMLElement | null) => {
      const dialog = dialogRef.current;
      if (!dialog) return;
      if (dialog.open) {
        cancelPendingClose(origin);
        inputRef.current?.focus();
        return;
      }
      originRef.current = origin;
      const seq = ++seqRef.current;
      const commit = () => {
        flushSync(() => setOpen(true));
        if (!dialog.open) dialog.showModal();
      };
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const viewDoc = document as ViewTransitionDocument;
      if (!origin || reduce || !viewDoc.startViewTransition) {
        commit();
        return;
      }
      document.documentElement.classList.add(ROOT_CLASS);
      origin.classList.add(MORPH_CLASS);
      const transition = viewDoc.startViewTransition(() => {
        origin.classList.remove(MORPH_CLASS);
        commit();
      });
      const clear = () => {
        if (seqRef.current !== seq) return;
        origin.classList.remove(MORPH_CLASS);
        document.documentElement.classList.remove(ROOT_CLASS);
      };
      transition.finished.then(clear, clear);
    },
    [cancelPendingClose],
  );

  const closePalette = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog?.open || closingRef.current) return;
    const origin = originRef.current;
    originRef.current = null;
    const seq = ++seqRef.current;
    const clearMorph = () => {
      document.documentElement.classList.remove(ROOT_CLASS);
      document
        .querySelectorAll(`[data-search-trigger].${MORPH_CLASS}`)
        .forEach((el) => el.classList.remove(MORPH_CLASS));
    };
    const restoreFocus = () => {
      if (origin && origin.isConnected) origin.focus({ preventScroll: true });
    };
    const canMorph = Boolean(origin && origin.isConnected && origin.getClientRects().length);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const viewDoc = document as ViewTransitionDocument;
    if (!origin || !canMorph || reduce || !viewDoc.startViewTransition) {
      dialog.close();
      setOpen(false);
      restoreFocus();
      clearMorph();
      return;
    }
    closingRef.current = true;
    const target = origin;
    document.documentElement.classList.add(ROOT_CLASS);
    const transition = viewDoc.startViewTransition(() => {
      if (seqRef.current !== seq) return;
      closingRef.current = false;
      dialog.close();
      restoreFocus();
      flushSync(() => setOpen(false));
      target.classList.add(MORPH_CLASS);
    });
    const clear = () => {
      if (seqRef.current !== seq) return;
      closingRef.current = false;
      target.classList.remove(MORPH_CLASS);
      clearMorph();
    };
    transition.finished.then(clear, clear);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
      event.preventDefault();
      const triggers = Array.from(document.querySelectorAll<HTMLElement>('[data-search-trigger]'));
      const visible = triggers.find((trigger) => trigger.getClientRects().length > 0) ?? null;
      openPalette(visible ?? originRef.current);
    };
    const onOpen = (event: Event) => {
      const origin = (event as CustomEvent<{ origin?: HTMLElement | null }>).detail?.origin;
      openPalette(origin && origin.isConnected ? origin : null);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('open-search', onOpen);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('open-search', onOpen);
    };
  }, [openPalette]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIndex(0);
    setRecentPaths(readRecentPaths());
    void ensureIndex();
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [open, ensureIndex]);

  const trimmed = query.trim();

  const recentDocs = useMemo(() => {
    if (!docs) return [];
    return recentPaths
      .map((path) => docs.find((doc) => doc.path === path))
      .filter((doc): doc is SearchDoc => Boolean(doc));
  }, [docs, recentPaths]);

  const suggestedDocs = useMemo(() => {
    if (!docs) return [];
    return SUGGESTED_PATHS.map((path) => docs.find((doc) => doc.path === path)).filter(
      (doc): doc is SearchDoc => Boolean(doc),
    );
  }, [docs]);

  const groups = useMemo(() => {
    if (!docs || status !== 'ready') return [] as { label: string; hits: SearchHit[] }[];
    if (trimmed) return [{ label: '', hits: searchDocs(docs, trimmed) }];
    const recentHits = recentDocs.map((doc) => pageHit(doc, 'Recent'));
    const recentSet = new Set(recentDocs.map((doc) => doc.path));
    const suggestedHits = suggestedDocs
      .filter((doc) => !recentSet.has(doc.path))
      .map((doc) => pageHit(doc));
    const next: { label: string; hits: SearchHit[] }[] = [];
    if (recentHits.length > 0) next.push({ label: 'Recent', hits: recentHits });
    next.push({ label: 'Suggested', hits: suggestedHits });
    return next;
  }, [docs, status, trimmed, recentDocs, suggestedDocs]);

  const starts: number[] = [];
  let total = 0;
  for (const group of groups) {
    starts.push(total);
    total += group.hits.length;
  }
  const safeActive = total > 0 ? Math.min(activeIndex, total - 1) : -1;

  const flatHits = useMemo(() => groups.flatMap((group) => group.hits), [groups]);
  const activeHit = safeActive >= 0 ? flatHits[safeActive] ?? null : null;
  const activeDoc = useMemo(() => {
    if (!activeHit || !docs) return null;
    return docs.find((doc) => doc.path === activeHit.path) ?? null;
  }, [activeHit, docs]);
  const activeSlug = useMemo(() => {
    if (!activeHit) return null;
    const hashIndex = activeHit.href.indexOf('#');
    return hashIndex >= 0 ? activeHit.href.slice(hashIndex + 1) : null;
  }, [activeHit]);
  const previewText = activeDoc?.snippet || activeDoc?.description || '';
  const previewRanges = useMemo(() => {
    if (!trimmed || !previewText) return [] as Range[];
    return findMatch(previewText, trimmed.toLowerCase())?.ranges ?? [];
  }, [previewText, trimmed]);

  const handleCopy = useCallback(async (kind: 'link' | 'code', value: string) => {
    const ok = await copyText(value);
    if (!ok) return;
    setCopiedKey(kind);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedKey(null), 1500);
  }, []);

  useEffect(() => {
    setCopiedKey(null);
  }, [activeHit?.id]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!open || safeActive < 0) return;
    document.getElementById(`${LIST_ID}-option-${safeActive}`)?.scrollIntoView({ block: 'nearest' });
  }, [open, safeActive, total]);

  const onInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (total > 0) setActiveIndex((index) => (Math.min(index, total - 1) + 1) % total);
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (total > 0) setActiveIndex((index) => (Math.min(index, total - 1) - 1 + total) % total);
      return;
    }
    if (event.key === 'Home') {
      event.preventDefault();
      setActiveIndex(0);
      return;
    }
    if (event.key === 'End') {
      event.preventDefault();
      setActiveIndex(Math.max(0, total - 1));
      return;
    }
    if (event.key === 'Enter') {
      if (total === 0) return;
      event.preventDefault();
      const link = document.getElementById(`${LIST_ID}-option-${safeActive}`) as HTMLAnchorElement | null;
      if (!link) return;
      if (event.metaKey || event.ctrlKey) window.open(link.href, '_blank', 'noopener');
      else link.click();
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      closePalette();
    }
  };

  const onOptionClick = (_event: MouseEvent<HTMLAnchorElement>, hit: SearchHit) => {
    rememberPath(hit.path);
    originRef.current = null;
    const dialog = dialogRef.current;
    if (dialog?.open) dialog.close();
  };

  const statusText =
    status === 'loading' || status === 'idle'
      ? 'Loading search index'
      : status === 'error'
        ? 'Search index unavailable'
        : trimmed
          ? total > 0
            ? `${total} results for ${trimmed}`
            : `No results for ${trimmed}`
          : `${docs?.length ?? 0} pages indexed`;

  return (
    <>
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {open ? statusText : ''}
      </div>
      <dialog
        ref={dialogRef}
        aria-label="Search lessons and pages"
        className="palette-dialog fixed inset-0 z-50 m-0 h-full max-h-none w-full max-w-none overflow-hidden border-0 bg-transparent p-0 text-foreground"
        onCancel={(event) => {
          event.preventDefault();
          closePalette();
        }}
        onClose={() => {
          if (open) {
            originRef.current = null;
            flushSync(() => setOpen(false));
          }
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closePalette();
        }}
      >
        {open && (
          <div
            className="flex h-full items-start justify-center overflow-y-auto p-4 pt-[12vh] sm:p-6 sm:pt-[12vh]"
            onClick={(event) => {
              if (event.target === event.currentTarget) closePalette();
            }}
          >
            <div
              className={`${MORPH_CLASS} w-full max-w-[56rem] overflow-hidden border border-border bg-card text-foreground shadow-[0_24px_60px_-20px_rgb(39_25_23/0.4)] dark:shadow-[0_24px_60px_-20px_rgb(0_0_0/0.72)]`}
            >
              <div className="flex items-center gap-3 border-b border-border px-4 py-2.5 focus-within:outline-2 focus-within:outline-offset-[-2px] focus-within:outline-ring">
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden="true"
                  className="size-5 shrink-0 text-muted-foreground"
                >
                  <circle cx="9" cy="9" r="6" />
                  <path d="m14 14 4 4" strokeLinecap="round" />
                </svg>
                <input
                  ref={inputRef}
                  id="search-palette-input"
                  name="q"
                  type="text"
                  role="combobox"
                  aria-expanded={open && total > 0}
                  aria-controls={LIST_ID}
                  aria-activedescendant={
                    open && total > 0 && safeActive >= 0 ? `${LIST_ID}-option-${safeActive}` : undefined
                  }
                  aria-autocomplete="list"
                  aria-label="Search lessons and pages"
                  placeholder="Search lessons, quizzes, and pages"
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setActiveIndex(0);
                  }}
                  onKeyDown={onInputKeyDown}
                  autoFocus
                  autoComplete="off"
                  spellCheck={false}
                  className="w-full bg-transparent text-base text-foreground outline-none placeholder:text-placeholder-ink"
                />
                <kbd className="hidden shrink-0 border border-border bg-card px-1.5 font-mono text-[11px] leading-5 text-muted-foreground sm:inline-block">
                  esc
                </kbd>
                <button
                  type="button"
                  aria-label="Close search"
                  onClick={() => closePalette()}
                  className="-my-2 -mr-2 inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-none text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none sm:hidden"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M5 5l10 10M15 5L5 15" />
                  </svg>
                </button>
              </div>

              <div className="md:grid md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
                <div className="max-h-[min(58vh,24rem)] overflow-y-auto overscroll-contain md:border-r md:border-border">
                  {status === 'error' ? (
                    <div className="px-4 py-8 text-center">
                      <p className="text-sm font-medium text-foreground">Search is unavailable right now.</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Check your connection, then try the index again.
                      </p>
                      <button
                        type="button"
                        onClick={() => void ensureIndex()}
                        className="mt-4 min-h-11 cursor-pointer border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
                      >
                        Try again
                      </button>
                    </div>
                  ) : status !== 'ready' ? (
                    <div className="flex items-center justify-center gap-2 px-4 py-8 text-sm text-muted-foreground">
                      <span
                        className="inline-block size-3.5 animate-spin border border-border border-t-primary motion-reduce:animate-none"
                        aria-hidden="true"
                      />
                      Loading search index...
                    </div>
                  ) : total === 0 ? (
                    <div className="px-4 py-8 text-center">
                      <p className="text-sm font-medium text-foreground">
                        No pages match &ldquo;{trimmed}&rdquo;.
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Try a lesson title, a system name, or a heading.
                      </p>
                    </div>
                  ) : (
                    <div id={LIST_ID} role="listbox" aria-label="Search results" className="py-1">
                      {groups.map((group, groupIndex) => {
                        const start = starts[groupIndex] ?? 0;
                        return (
                          <div
                            key={group.label || 'results'}
                            role={group.label ? 'group' : undefined}
                            aria-labelledby={group.label ? `${LIST_ID}-group-${groupIndex}` : undefined}
                          >
                            {group.label && (
                              <p
                                id={`${LIST_ID}-group-${groupIndex}`}
                                className="px-4 pb-1 pt-3 text-xs font-medium text-muted-foreground"
                              >
                                {group.label}
                              </p>
                            )}
                            {group.hits.map((hit, hitIndex) => {
                              const flatIndex = start + hitIndex;
                              const active = flatIndex === safeActive;
                              return (
                                <a
                                  key={hit.id}
                                  id={`${LIST_ID}-option-${flatIndex}`}
                                  href={hit.href}
                                  role="option"
                                  aria-selected={active}
                                  tabIndex={-1}
                                  onClick={(event) => onOptionClick(event, hit)}
                                  onMouseMove={() => {
                                    if (!active) setActiveIndex(flatIndex);
                                  }}
                                  className={clsx(
                                    'flex items-baseline justify-between gap-4 px-4 py-2.5 text-left outline-none transition-colors duration-150 motion-reduce:transition-none',
                                    active ? 'bg-accent text-accent-foreground' : 'text-foreground',
                                  )}
                                >
                                  <span className="min-w-0">
                                    <span className="block truncate text-sm font-medium">
                                      <Highlight text={hit.label} ranges={hit.labelRanges} />
                                    </span>
                                    <span
                                      className={clsx(
                                        'mt-0.5 block truncate text-xs',
                                        active ? 'text-foreground/75' : 'text-muted-foreground',
                                      )}
                                    >
                                      <Highlight text={hit.sublabel} ranges={hit.sublabelRanges} />
                                    </span>
                                  </span>
                                  <span
                                    className={clsx(
                                      'shrink-0 text-xs',
                                      active ? 'text-foreground/75' : 'text-muted-foreground',
                                    )}
                                  >
                                    {hit.section}
                                  </span>
                                </a>
                              );
                            })}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <aside
                  aria-label="Result preview"
                  className="hidden max-h-[min(58vh,24rem)] flex-col overflow-y-auto overscroll-contain bg-muted/40 p-4 md:flex"
                >
                  {activeDoc && activeHit ? (
                    <div className="flex flex-1 flex-col gap-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-primary-text">
                            {activeDoc.section}
                          </p>
                          <h3 className="mt-0.5 text-base font-semibold leading-snug text-foreground">
                            {activeDoc.title}
                          </h3>
                          <p className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground">
                            {activeHit.href}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            void handleCopy('link', new URL(activeHit.href, window.location.origin).href)
                          }
                          className="shrink-0 cursor-pointer border border-border bg-card px-2 py-1 font-mono text-[11px] text-foreground transition-colors hover:border-primary hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
                        >
                          {copiedKey === 'link' ? 'Copied' : 'Copy link'}
                        </button>
                      </div>

                      {previewText && (
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          <Highlight text={previewText} ranges={previewRanges} />
                        </p>
                      )}

                      {activeDoc.codeHint && (
                        <div className="relative border border-border bg-card p-2.5">
                          <div className="mb-1.5 flex items-center justify-between gap-2">
                            <span className="font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
                              Snippet
                            </span>
                            <button
                              type="button"
                              onClick={() => void handleCopy('code', activeDoc.codeHint ?? '')}
                              className="cursor-pointer border border-border bg-background px-1.5 py-0.5 font-mono text-[10px] text-foreground transition-colors hover:border-primary hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
                            >
                              {copiedKey === 'code' ? 'Copied' : 'Copy'}
                            </button>
                          </div>
                          <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-foreground">
                            <code>{activeDoc.codeHint}</code>
                          </pre>
                        </div>
                      )}

                      {activeDoc.headings.length > 0 && (
                        <div className="mt-auto border-t border-border pt-3">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                            On this page
                          </p>
                          <ul className="mt-1.5 space-y-0.5">
                            {activeDoc.headings.slice(0, 6).map((heading) => {
                              const matched = activeSlug === heading.slug;
                              return (
                                <li key={heading.slug}>
                                  <a
                                    href={`${activeDoc.path}#${heading.slug}`}
                                    onClick={(event) =>
                                      onOptionClick(event, {
                                        ...activeHit,
                                        id: `${activeDoc.path}#${heading.slug}`,
                                        href: `${activeDoc.path}#${heading.slug}`,
                                      })
                                    }
                                    className={clsx(
                                      'block truncate px-2 py-1 text-xs transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring motion-reduce:transition-none',
                                      matched
                                        ? 'border-l-2 border-primary bg-accent/60 font-medium text-foreground'
                                        : 'text-muted-foreground',
                                    )}
                                  >
                                    {heading.text}
                                  </a>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-1 items-center justify-center text-center text-xs text-muted-foreground">
                      Select a result to preview its excerpt and headings.
                    </div>
                  )}
                </aside>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-2 text-[11px] text-muted-foreground">
                <span className="truncate">
                  {status === 'ready' && docs ? `${docs.length} pages and headings indexed` : 'Docs Fajar search'}
                </span>
                <span className="hidden shrink-0 items-center gap-3 sm:flex">
                  <span>
                    <span className="font-mono text-foreground">↑↓</span> navigate
                  </span>
                  <span>
                    <span className="font-mono text-foreground">↵</span> open
                  </span>
                  <span>
                    <span className="font-mono text-foreground">esc</span> close
                  </span>
                </span>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
