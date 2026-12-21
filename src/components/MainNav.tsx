import { useEffect, useState } from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const links = [
  { href: '/', label: 'Home' },
  { href: '/courses', label: 'Courses' },
  { href: '/learn', label: 'My learning' },
  { href: '/changelog', label: 'Changelog' },
] as const;

export default function MainNav({
  currentPath,
  coursePaths = [],
}: {
  currentPath: string;
  coursePaths?: string[];
}) {
  const [path, setPath] = useState(currentPath);

  useEffect(() => {
    const sync = () => setPath(window.location.pathname);
    document.addEventListener('astro:page-load', sync);
    return () => document.removeEventListener('astro:page-load', sync);
  }, []);

  return (
    <nav
      aria-label="Main navigation"
      className="mx-auto w-full max-w-[1536px] px-4 sm:px-6 lg:px-8"
    >
      <ul className="flex gap-1 overflow-x-auto md:overflow-visible">
        {links.map((link) => {
          const inCourse = coursePaths.some(
            (coursePath) => path === coursePath || path.startsWith(`${coursePath}/`),
          );
          const active =
            link.href === '/'
              ? path === '/'
              : link.href === '/courses'
                ? path === '/courses' || inCourse
                : path.startsWith(link.href);
          return (
            <li key={link.href} className="shrink-0">
              <a
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={twMerge(
                  clsx(
                    'relative inline-flex min-h-[44px] items-center rounded-none px-3 py-2 text-sm font-medium transition-colors duration-300 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
                    active ? 'text-primary-text' : 'text-muted-foreground hover:text-foreground',
                  ),
                )}
              >
                {link.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="nav-active-bar absolute inset-x-3 bottom-0 h-0.5 rounded-none bg-primary"
                  />
                )}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
