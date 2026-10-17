'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/theme-toggle';
import { Logo } from '@/components/logo';
import { ArrowRight, ArrowLeftRight, BarChart3, Sparkles, Trophy } from 'lucide-react';
import { PageLoading } from '@/components/loading';

const FEATURES = [
  {
    icon: ArrowLeftRight,
    title: 'Every transaction, in one place',
    body: 'Log income and expenses with categories and notes, then search and filter your history.',
  },
  {
    icon: BarChart3,
    title: 'Trends you can read at a glance',
    body: 'Monthly income against spending, and a category breakdown of where the money went.',
  },
  {
    icon: Sparkles,
    title: 'An advisor that knows your numbers',
    body: 'Ask questions in plain language, or generate a monthly review of strengths and concerns.',
  },
  {
    icon: Trophy,
    title: 'Streaks that keep you logging',
    body: 'Earn XP and achievements for staying consistent and keeping to your budget.',
  },
];

const SAMPLE_ROWS = [
  { label: 'Salary', date: '1 Oct', amount: '+₹58,000', income: true },
  { label: 'Groceries', date: '3 Oct', amount: '−₹2,140', income: false },
  { label: 'Metro pass', date: '4 Oct', amount: '−₹600', income: false },
];

function LedgerPreview() {
  return (
    <div
      className="rise relative w-full max-w-md rounded-2xl border border-border-strong bg-card p-6 shadow-[var(--highlight),var(--shadow-3)]"
      style={{ '--i': 3 }}
      role="img"
      aria-label="Sample TrackWise summary showing a monthly balance, a trend line and recent transactions"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-muted-foreground">Saved this month</p>
          <p className="font-display num mt-1 text-[3.25rem] leading-none">₹42,380</p>
        </div>
        <span className="rounded-md bg-income-soft px-2 py-1 text-xs font-medium text-income">+18% vs Sep</span>
      </div>

      <svg viewBox="0 0 320 96" className="mt-6 h-24 w-full overflow-visible" aria-hidden="true">
        {[24, 48, 72].map((y) => (
          <line key={y} x1="0" x2="320" y1={y} y2={y} stroke="var(--border)" strokeDasharray="2 5" />
        ))}
        <path
          pathLength="1"
          className="draw"
          d="M0 70 C40 66 60 50 100 54 S170 62 210 38 S280 22 320 14"
          fill="none"
          stroke="var(--income)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          pathLength="1"
          className="draw"
          style={{ animationDelay: '0.5s' }}
          d="M0 58 C40 62 70 72 110 66 S180 52 220 60 S290 54 320 50"
          fill="none"
          stroke="var(--expense)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>

      <ul className="mt-5 divide-y border-t">
        {SAMPLE_ROWS.map((row) => (
          <li key={row.label} className="flex items-center justify-between py-3 text-sm">
            <span className="flex items-baseline gap-3">
              <span className="font-medium">{row.label}</span>
              <span className="text-xs text-subtle-foreground">{row.date}</span>
            </span>
            <span className={`num font-medium ${row.income ? 'text-income' : 'text-expense'}`}>{row.amount}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[0.6875rem] text-subtle-foreground">Sample data</p>
    </div>
  );
}

export default function Home() {
  const { status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'authenticated') {
      router.push('/dashboard');
    }
  }, [status, router]);

  if (status === 'loading') {
    return <PageLoading />;
  }

  if (status === 'authenticated') {
    return <PageLoading text="Redirecting to dashboard…" />;
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <div className="surface-grid pointer-events-none absolute inset-x-0 top-0 h-[44rem]" aria-hidden="true" />

      <header className="relative z-10 mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo />
        <div className="flex items-center gap-1.5 sm:gap-2">
          <ThemeToggle />
          <Button asChild variant="ghost" size="sm">
            <Link href="/login">Log in</Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/register">Get started</Link>
          </Button>
        </div>
      </header>

      <main className="relative z-10">
        <section className="mx-auto grid w-full max-w-6xl items-center gap-14 px-4 pt-14 pb-20 sm:px-6 md:pt-20 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-10 lg:px-8 lg:pt-28 lg:pb-28">
          <div>
            <h1 className="rise font-display text-[3.25rem] leading-[1.02] text-foreground sm:text-[4.5rem] lg:text-[5.25rem]">
              A calmer way to watch your money.
            </h1>
            <p className="rise mt-6 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg" style={{ '--i': 1 }}>
              Log what comes in and goes out, see where it all goes, and get a plain-language review of your month.
            </p>
            <div className="rise mt-9 flex flex-wrap items-center gap-3" style={{ '--i': 2 }}>
              <Button asChild size="lg">
                <Link href="/register">
                  Create free account
                  <ArrowRight />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/login">Try the demo</Link>
              </Button>
            </div>
          </div>

          <div className="flex justify-center lg:justify-end">
            <LedgerPreview />
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 pb-24 sm:px-6 lg:px-8">
          <div className="grid overflow-hidden rounded-2xl border bg-card sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feature, i) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className={`p-6 ${i > 0 ? 'border-t sm:border-t-0' : ''} ${i % 2 === 1 ? 'sm:border-l' : ''} ${i === 2 ? 'sm:border-t lg:border-t-0' : ''} ${i === 3 ? 'sm:border-t lg:border-t-0' : ''} ${i > 0 ? 'lg:border-l' : ''}`}
                >
                  <Icon className="size-5 text-primary" />
                  <h2 className="mt-4 text-sm font-semibold">{feature.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{feature.body}</p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-6 text-xs text-subtle-foreground sm:px-6 lg:px-8">
          <span>© {new Date().getFullYear()} TrackWise</span>
          <span>Personal finance, simplified</span>
        </div>
      </footer>
    </div>
  );
}
