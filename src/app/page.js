'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/theme-toggle';
import { Logo } from '@/components/logo';
import {
  ArrowRight,
  ArrowLeftRight,
  BarChart3,
  Sparkles,
  Trophy,
  ShieldCheck,
  TrendingUp,
  Wallet,
  Zap,
  CheckCircle2,
  Lock,
  Plus,
  Layers,
  PieChart,
  Bot,
  BadgeCheck,
} from 'lucide-react';
import { PageLoading } from '@/components/loading';
import { InteractiveSphere } from '@/components/interactive-sphere';
import { Parallax, Reveal } from '@/components/scroll-reveal';

const FEATURES = [
  {
    icon: ArrowLeftRight,
    badge: 'Real-time Ledger',
    title: 'Every transaction, in one place',
    body: 'Log income and expenses with customizable categories and notes, then search and filter through months of financial history in milliseconds.',
  },
  {
    icon: BarChart3,
    badge: 'Visual Analytics',
    title: 'Trends you can read at a glance',
    body: 'Monthly income against spending charts, category distribution rings, and automatic savings rate calculations that keep you ahead.',
  },
  {
    icon: Sparkles,
    badge: 'AI Assistant',
    title: 'An advisor that knows your numbers',
    body: 'Ask complex finance questions in plain language, analyze past patterns, and receive automated monthly reviews highlighting strengths and risks.',
  },
  {
    icon: Trophy,
    badge: 'Gamified Growth',
    title: 'Streaks that keep you consistent',
    body: 'Earn XP, unlock milestones, maintain daily logging streaks, and level up your financial discipline with rewarding badges.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Connect & Set Budget',
    desc: 'Establish your monthly budget targets and preferred currency in seconds.',
  },
  {
    step: '02',
    title: 'Log in Seconds',
    desc: 'Quickly record incomes and expenses with clean categorizations and instant search tags.',
  },
  {
    step: '03',
    title: 'AI Insights & Growth',
    desc: 'Let TrackWise AI audit your spending trends and guide you towards savings goals.',
  },
];

const FAQ_ITEMS = [
  {
    q: 'How does TrackWise protect my financial data?',
    a: 'TrackWise utilizes encrypted sessions and secure MongoDB Atlas isolation. Your financial records are tied securely to your account and never shared with third parties.',
  },
  {
    q: 'Can I try TrackWise without entering bank credentials?',
    a: 'Yes! TrackWise is designed as a calm, distraction-free ledger where you track money manually or with AI guidance. You can also explore the live demo account with one click.',
  },
  {
    q: 'How does the AI Assistant work?',
    a: 'The built-in TrackWise AI evaluates your recent transactions, budget limits, and category trends to answer questions, suggest savings opportunities, and conduct monthly audits.',
  },
  {
    q: 'Is TrackWise free to use?',
    a: 'Yes, TrackWise is 100% free with complete access to real-time analytics, AI chat, gamification streaks, and transaction history.',
  },
];

const SAMPLE_ROWS = [
  { label: 'Salary deposit', date: '1 Oct', amount: '+₹75,000', income: true },
  { label: 'Groceries & provisions', date: '3 Oct', amount: '−₹3,240', income: false },
  { label: 'Cloud subscription', date: '4 Oct', amount: '−₹999', income: false },
  { label: 'Freelance design fee', date: '8 Oct', amount: '+₹18,500', income: true },
];

function LedgerPreview() {
  return (
    <Reveal eager variant="depth" delay={180} className="w-full max-w-lg">
    <div className="animate-float relative w-full rounded-3xl border border-border-strong bg-card/90 backdrop-blur-xl p-6 sm:p-7 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.35)] ring-1 ring-white/10">
      {/* Decorative top pill */}
      <div className="flex items-center justify-between pb-5 border-b border-border/60">
        <div className="flex items-center gap-2.5">
          <span className="flex size-3 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Live Ledger View</span>
        </div>
        <span className="rounded-full bg-income-soft border border-income/20 px-2.5 py-0.5 text-xs font-semibold text-income">
          +24.6% vs Sep
        </span>
      </div>

      <div className="mt-5 flex items-baseline justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">Total net savings</p>
          <p className="font-display num mt-1 text-[2.75rem] font-bold tracking-tight text-foreground sm:text-[3.25rem] leading-none">
            ₹89,261
          </p>
        </div>
        <div className="text-right">
          <span className="text-xs font-medium text-muted-foreground">Budget target</span>
          <p className="text-sm font-semibold text-foreground mt-0.5">₹1,20,000</p>
        </div>
      </div>

      {/* SVG Wave chart */}
      <div className="relative mt-6 h-28 w-full">
        <svg viewBox="0 0 320 96" className="h-full w-full overflow-visible" aria-hidden="true">
          {[24, 48, 72].map((y) => (
            <line key={y} x1="0" x2="320" y1={y} y2={y} stroke="var(--border)" strokeDasharray="3 6" />
          ))}
          <path
            pathLength="1"
            className="draw"
            d="M0 72 C40 68 70 42 110 46 S170 58 210 32 S270 18 320 10"
            fill="none"
            stroke="var(--income)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            pathLength="1"
            className="draw"
            style={{ animationDelay: '0.4s' }}
            d="M0 60 C40 64 80 74 120 68 S180 50 220 58 S280 48 320 44"
            fill="none"
            stroke="var(--expense)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Transaction rows */}
      <ul className="reveal-kids is-in mt-4 divide-y divide-border/60">
        {SAMPLE_ROWS.map((row, i) => (
          <li key={row.label} className="flex items-center justify-between py-2.5 text-sm" style={{ '--i': i + 2 }}>
            <span className="flex items-center gap-3">
              <span
                className={`flex size-6 items-center justify-center rounded-full text-xs font-bold ${
                  row.income ? 'bg-income-soft text-income' : 'bg-expense-soft text-expense'
                }`}
              >
                {row.income ? '↓' : '↑'}
              </span>
              <span className="font-medium text-foreground">{row.label}</span>
              <span className="text-xs text-subtle-foreground">{row.date}</span>
            </span>
            <span className={`num font-semibold text-sm ${row.income ? 'text-income' : 'text-expense'}`}>
              {row.amount}
            </span>
          </li>
        ))}
      </ul>

      {/* Floating mini badge */}
      <div className="mt-4 pt-3.5 border-t flex items-center justify-between text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5 font-medium text-primary">
          <Sparkles className="size-3.5" />
          AI Review: High savings rate achieved
        </span>
        <span className="text-[0.6875rem] text-subtle-foreground font-mono">Synced</span>
      </div>
    </div>
    </Reveal>
  );
}

export default function Home() {
  const { status } = useSession();
  const router = useRouter();
  const [openFaq, setOpenFaq] = useState(null);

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
    <div className="relative min-h-screen overflow-x-clip bg-background text-foreground selection:bg-primary/20">
      {/* Background ambient lighting */}
      <div className="surface-grid pointer-events-none absolute inset-x-0 top-0 h-[52rem] opacity-70" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 size-[44rem]"
        aria-hidden="true"
      >
        <Parallax strength={28} className="size-full">
          <div className="animate-pulse-glow size-full rounded-full bg-primary/10 blur-[120px]" />
        </Parallax>
      </div>

      {/* Navigation Header */}
      <header className="relative z-20 mx-auto flex h-20 w-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Reveal as="div" eager variant="fade" className="flex items-center">
          <Logo href="/" />
        </Reveal>
        <Reveal as="div" eager variant="fade" delay={80} className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          <Button asChild variant="ghost" size="sm" className="font-medium">
            <Link href="/login">Sign in</Link>
          </Button>
          <Button asChild size="sm" className="rounded-full px-5 shadow-sm">
            <Link href="/register">Get started</Link>
          </Button>
        </Reveal>
      </header>

      <main className="relative z-10">
        {/* Hero Section */}
        <section className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-4 pt-10 pb-20 sm:px-6 md:pt-16 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-12 lg:px-8 lg:pt-20 lg:pb-32">
          {/* Decorative sphere: behind copy on small screens, halo around the ledger on large */}
          <div className="pointer-events-none absolute inset-0 -z-10 overflow-visible" aria-hidden="true">
            <div
              className="absolute -right-20 top-6 size-[22rem] sm:-right-10 sm:top-2 sm:size-[28rem] lg:right-[-4%] lg:top-1/2 lg:size-[46rem] lg:-translate-y-1/2 xl:right-[-6%] xl:size-[52rem]"
            >
              <Parallax strength={-16} className="relative size-full opacity-85 dark:opacity-95 lg:opacity-95 dark:lg:opacity-100">
                <InteractiveSphere />
              </Parallax>
            </div>
          </div>

          <div className="relative z-10">
            {/* Pill tag */}
            <Reveal eager variant="scale" className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary backdrop-blur-md shadow-sm shadow-primary/10 hover:bg-primary/15 transition-colors cursor-default">
              <Sparkles className="size-3.5 animate-pulse" />
              <span>Personal Finance 2.0</span>
            </Reveal>

            <Reveal as="h1" eager variant="depth" delay={70} className="font-display text-[3.25rem] font-bold leading-[1.04] tracking-tight text-foreground sm:text-[4.25rem] lg:text-[4.75rem]">
              A calmer, smarter way to master your money.
            </Reveal>

            <Reveal as="p" eager variant="up" delay={160} className="mt-6 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
              Track your money, visualize spending breakdown, and let an intelligent AI advisor analyze your patterns
              without the chaos of traditional finance apps.
            </Reveal>

            <Reveal eager variant="up" delay={240} className="mt-8 flex flex-wrap items-center gap-3.5">
              {/* Primary CTA — lift + glow + arrow nudge on hover */}
              <Button
                asChild
                size="lg"
                className="group rounded-full px-7 shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/40 hover:-translate-y-0.5 hover:scale-[1.03] transition-all duration-200"
              >
                <Link href="/register">
                  Start tracking free
                  <ArrowRight className="ml-1 size-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </Button>
              {/* Secondary CTA — border glow + subtle lift */}
              <Button
                asChild
                variant="outline"
                size="lg"
                className="rounded-full px-6 hover:border-primary/60 hover:text-primary hover:bg-primary/5 hover:-translate-y-0.5 hover:shadow-md hover:shadow-primary/10 transition-all duration-200"
              >
                <Link href="/login">Live demo</Link>
              </Button>
            </Reveal>

            {/* Micro proof badges — styled as mini capsules */}
            <Reveal eager variant="fade" delay={320} className="mt-10 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/8 px-3 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="size-3.5" />
                Zero Bank Links Required
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/20 bg-amber-500/8 px-3 py-1 text-xs font-medium text-amber-600 dark:text-amber-400">
                <Zap className="size-3.5" />
                Instant Setup in 30s
              </span>
            </Reveal>
          </div>

          <Parallax strength={14} className="flex justify-center lg:justify-end">
            <LedgerPreview />
          </Parallax>
        </section>

        {/* Feature Grid Section */}
        <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8 border-t border-border/50">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <Reveal as="h2" variant="depth" className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
              Built for precision and calm clarity
            </Reveal>
            <Reveal as="p" variant="up" delay={90} className="mt-3 text-muted-foreground text-sm sm:text-base">
              Everything you need to regain control of your personal cashflow without the overwhelm.
            </Reveal>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feature, i) => {
              const Icon = feature.icon;
              return (
                <Reveal
                  key={feature.title}
                  variant="depth"
                  delay={i * 90}
                  className="group relative flex flex-col rounded-2xl border border-border-strong bg-card/80 backdrop-blur-sm p-6 shadow-sm overflow-hidden
                    hover:border-primary/50 hover:shadow-lg hover:shadow-primary/8 hover:-translate-y-1
                    transition-all duration-300"
                >
                  {/* Glowing bottom accent bar that slides up on hover */}
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  {/* Subtle radial glow in the corner */}
                  <span className="pointer-events-none absolute -top-10 -right-10 size-32 rounded-full bg-primary/0 group-hover:bg-primary/8 blur-2xl transition-all duration-500" />

                  <div>
                    <div className="flex items-center justify-between">
                      <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-primary ring-1 ring-border
                        group-hover:scale-110 group-hover:ring-primary/40 group-hover:bg-primary/10 group-hover:shadow-md group-hover:shadow-primary/20
                        transition-all duration-300">
                        <Icon className="size-5 transition-transform duration-300 group-hover:rotate-6" />
                      </span>
                      <span className="text-[0.6875rem] font-semibold text-muted-foreground bg-muted px-2 py-0.5 rounded-full
                        group-hover:bg-primary/10 group-hover:text-primary transition-colors duration-300">
                        {feature.badge}
                      </span>
                    </div>
                    <h3 className="mt-5 text-base font-semibold text-foreground tracking-tight group-hover:text-primary transition-colors duration-300">{feature.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{feature.body}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* How It Works (3 Steps) */}
        <section className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-border-strong bg-surface p-8 sm:p-12 lg:p-16">
            <div className="max-w-xl">
              <Reveal as="span" variant="fade" delay={40} className="inline-block text-xs font-semibold uppercase tracking-wider text-primary">
                Simple Workflow
              </Reveal>
              <Reveal as="h2" variant="up" delay={90} className="font-display mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
                Three effortless steps to financial peace
              </Reveal>
            </div>

            <div className="mt-12 grid gap-8 sm:grid-cols-3">
              {STEPS.map((s, idx) => (
                <Reveal key={s.step} variant="up" delay={140 + idx * 110} className="relative flex flex-col gap-3">
                  <span className="font-mono text-3xl font-extrabold text-primary/40">{s.step}</span>
                  <h3 className="text-base font-semibold text-foreground">{s.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* AI Showcase Spotlight Banner */}
        <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/10 via-card to-card p-8 sm:p-12 lg:flex lg:items-center lg:justify-between gap-10">
            <div className="max-w-xl">
              <Reveal variant="scale" className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/20 px-3 py-1 text-xs font-semibold text-primary">
                <Bot className="size-3.5" />
                TrackWise Intelligence
              </Reveal>
              <Reveal as="h2" variant="depth" delay={80} className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
                Meet your 24/7 personal financial assistant
              </Reveal>
              <Reveal as="p" variant="up" delay={150} className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
                Whether you want to know how much you spent on dining out this weekend or need advice on reaching your
                savings goal, just ask in plain conversational language.
              </Reveal>
              <Reveal variant="up" delay={220} className="mt-6 flex items-center gap-3">
                <Button asChild className="rounded-full shadow-md">
                  <Link href="/register">Experience TrackWise AI</Link>
                </Button>
              </Reveal>
            </div>

            {/* Chat simulation card */}
            <Parallax strength={20} className="mt-8 lg:mt-0 w-full max-w-sm">
              <Reveal variant="right" delay={120} kids className="w-full rounded-2xl border border-border-strong bg-popover/90 backdrop-blur-md p-4 shadow-xl space-y-3 text-xs">
                <div className="flex items-center gap-2 pb-2 border-b text-sm" style={{ '--i': 0 }}>
                  <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                    <Sparkles className="size-3.5" />
                  </span>
                  <span className="text-xs font-semibold">TrackWise AI</span>
                </div>
                <div className="rounded-xl rounded-tl-sm bg-muted p-2.5 text-foreground" style={{ '--i': 1 }}>
                  You spent ₹4,200 on dining this week. That&apos;s 15% lower than last week! 🎉
                </div>
                <div className="rounded-xl rounded-tr-sm bg-primary text-primary-foreground p-2.5 ml-auto max-w-[85%]" style={{ '--i': 2 }}>
                  How much can I save by month end?
                </div>
                <div className="rounded-xl rounded-tl-sm bg-muted p-2.5 text-foreground" style={{ '--i': 3 }}>
                  At this pace, you&apos;ll save approximately ₹32,000, beating your goal by ₹7,000.
                </div>
              </Reveal>
            </Parallax>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="mx-auto w-full max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Reveal as="h2" variant="depth" className="font-display text-3xl font-bold tracking-tight text-foreground">
              Frequently asked questions
            </Reveal>
            <Reveal as="p" variant="up" delay={80} className="mt-2 text-sm text-muted-foreground">
              Clear answers to common questions about TrackWise.
            </Reveal>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item, index) => {
              const isOpen = openFaq === index;
              return (
                <Reveal
                  key={index}
                  variant="up"
                  delay={index * 70}
                  className={`rounded-2xl border bg-card overflow-hidden transition-all duration-300 ${
                    isOpen
                      ? 'border-primary/40 shadow-md shadow-primary/8'
                      : 'border-border hover:border-border-strong'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="group flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-muted/30"
                  >
                    <span className={`text-sm font-medium leading-snug transition-colors duration-200 ${
                      isOpen ? 'text-primary' : 'text-foreground group-hover:text-foreground'
                    }`}>
                      {item.q}
                    </span>
                    {/* + / × toggle */}
                    <span className={`flex shrink-0 size-6 items-center justify-center rounded-full border transition-all duration-300 ${
                      isOpen
                        ? 'border-primary/50 bg-primary/10 text-primary rotate-45'
                        : 'border-border-strong bg-muted text-muted-foreground group-hover:border-primary/40 group-hover:text-primary'
                    }`}>
                      <Plus className="size-3.5" />
                    </span>
                  </button>

                  {/* Smooth CSS grid-rows animation via .faq-grid utility */}
                  <div
                    className="faq-grid"
                    data-open={isOpen ? 'true' : 'false'}
                  >
                    <div className="overflow-hidden">
                      <div className="border-t border-border/40 px-5 pb-5 pt-3 text-sm leading-relaxed text-muted-foreground">
                        {item.a}
                      </div>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* Final CTA Banner */}
        <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <Reveal variant="depth" className="rounded-3xl border border-border bg-card p-10 sm:p-16 text-center relative overflow-hidden shadow-sm">
            <div className="relative z-10 max-w-xl mx-auto">
              <Reveal as="h2" variant="up" delay={80} className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-foreground">
                Ready for effortless financial peace?
              </Reveal>
              <Reveal as="p" variant="up" delay={150} className="mt-4 text-sm sm:text-base text-muted-foreground">
                Join TrackWise today and build lasting wealth with intelligent insights and zero clutter.
              </Reveal>
              <Reveal variant="scale" delay={230} className="mt-8 flex justify-center gap-3">
                <Button asChild size="lg" className="rounded-full px-8 shadow-lg shadow-primary/25">
                  <Link href="/register">Get started for free</Link>
                </Button>
              </Reveal>
            </div>
          </Reveal>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border/60 bg-surface">
        <Reveal variant="fade" className="mx-auto flex w-full max-w-6xl flex-col sm:flex-row items-center justify-between gap-4 px-4 py-8 text-xs text-subtle-foreground sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Logo href="/" />
            <span>© {new Date().getFullYear()} TrackWise. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/login" className="hover:text-foreground transition-colors">
              Sign In
            </Link>
            <Link href="/register" className="hover:text-foreground transition-colors">
              Register
            </Link>
          </div>
        </Reveal>
      </footer>
    </div>
  );
}
