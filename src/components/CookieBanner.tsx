import { useEffect, useState } from 'react';

const KEY = 'docs-cookie-consent';

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(KEY)) setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  const dismiss = (value: string) => {
    try {
      localStorage.setItem(KEY, value);
    } catch {
      /* storage unavailable; dismiss for this session */
    }
    setVisible(false);
  };

  return (
    <section
      aria-label="Cookie notice"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card p-4 shadow-lg sm:inset-x-auto sm:bottom-4 sm:right-6 sm:w-full sm:max-w-md sm:border"
    >
      <p className="text-sm font-semibold text-foreground">Cookies</p>
      <p className="mt-1 text-sm leading-6 text-muted-foreground">
        This site stores only local preferences (theme, dismissals) in your browser. No
        tracking.
      </p>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={() => dismiss('accepted')}
          className="inline-flex min-h-11 cursor-pointer items-center rounded-none bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
        >
          Accept
        </button>
        <button
          type="button"
          onClick={() => dismiss('rejected')}
          className="inline-flex min-h-11 cursor-pointer items-center rounded-none border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
        >
          Reject
        </button>
      </div>
    </section>
  );
}
