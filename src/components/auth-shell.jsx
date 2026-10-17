import Link from 'next/link';
import { Logo } from '@/components/logo';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';

const POINTS = [
  'Log income and expenses in a few taps',
  'See monthly trends and category breakdowns',
  'Get plain-language insights from the AI advisor',
];

/* Shared frame for login and register */
export function AuthShell({ children, cta }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden border-r bg-surface lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="surface-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <Logo />
        <div className="relative max-w-md">
          <h2 className="font-display text-[3.25rem] leading-[1.05] text-foreground">
            Know where every rupee went.
          </h2>
          <ul className="mt-8 space-y-3 text-sm text-muted-foreground">
            {POINTS.map((point) => (
              <li key={point} className="flex items-start gap-3">
                <span className="mt-[0.45rem] size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-subtle-foreground">© {new Date().getFullYear()} TrackWise</p>
      </aside>

      {/* Form panel */}
      <div className="flex min-h-screen flex-col">
        <header className="flex h-16 items-center justify-between px-4 sm:px-8">
          <div className="lg:invisible">
            <Logo />
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {cta}
          </div>
        </header>
        <main className="flex flex-1 items-center justify-center px-4 pb-12 sm:px-8">
          <div className="rise w-full max-w-[26rem]">{children}</div>
        </main>
      </div>
    </div>
  );
}

export function AuthLinkButton({ href, children, variant = 'outline' }) {
  return (
    <Button asChild variant={variant} size="sm">
      <Link href={href}>{children}</Link>
    </Button>
  );
}
