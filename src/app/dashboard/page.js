'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  TrendingUp,
  TrendingDown,
  Plus,
  Trophy,
  Zap,
  Sparkles,
  AlertCircle,
  Lightbulb,
  CheckCircle2,
  RefreshCw,
  Wallet,
  Target,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import Link from 'next/link';
import { PageLoading } from '@/components/loading';
import AIChatbot from '@/components/AIChatbot';
import { cn } from '@/lib/utils';

const COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)'];

const tooltipStyle = {
  backgroundColor: 'var(--popover)',
  border: '1px solid var(--border-strong)',
  borderRadius: '10px',
  color: 'var(--popover-foreground)',
  fontSize: '12.5px',
  boxShadow: 'var(--shadow-3)',
  padding: '8px 12px',
};

const axisTick = { fill: 'var(--subtle-foreground)', fontSize: 12 };

const formatCompact = (v) =>
  new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 }).format(v);

function Stat({ label, value, hint, icon: Icon, tone, children }) {
  return (
    <div className="flex flex-col gap-3 p-5">
      <div className="flex items-center justify-between">
        <span className="text-[0.8125rem] text-muted-foreground">{label}</span>
        <span className={cn('flex size-7 items-center justify-center rounded-lg', tone)}>
          <Icon className="size-3.5" />
        </span>
      </div>
      <div className="num text-[1.75rem] leading-none font-semibold tracking-tight">{value}</div>
      {children ?? <p className="text-xs text-subtle-foreground">{hint}</p>}
    </div>
  );
}

function InsightList({ title, icon: Icon, items, tone }) {
  return (
    <div className={cn('rounded-xl border p-4', tone.box)}>
      <h4 className={cn('mb-2.5 flex items-center gap-1.5 text-sm font-semibold', tone.title)}>
        <Icon className="size-4" /> {title}
      </h4>
      <ul className="space-y-2">
        {items.map((item, idx) => (
          <li key={idx} className="flex gap-2 text-[0.8125rem] leading-snug text-foreground/85">
            <span className={cn('mt-[0.4rem] size-1 shrink-0 rounded-full', tone.dot)} aria-hidden="true" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [dashboardData, setDashboardData] = useState(null);
  const [aiInsights, setAiInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingInsights, setLoadingInsights] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  useEffect(() => {
    if (session) {
      fetchDashboardData();
    }
  }, [session]);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/dashboard');
      const data = await response.json();
      setDashboardData(data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAiInsights = async () => {
    try {
      setLoadingInsights(true);
      const response = await fetch('/api/ai/insights', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}),
      });
      if (response.ok) {
        const data = await response.json();
        setAiInsights(data);
      }
    } catch (error) {
      console.error('Error fetching AI insights:', error);
    } finally {
      setLoadingInsights(false);
    }
  };

  if (status === 'loading' || loading) {
    return <PageLoading text="Loading dashboard…" />;
  }

  if (!session) {
    return null;
  }

  const { summary, monthlyTrend, categoryBreakdown, user } = dashboardData || {};

  const budgetUsedPercentage = user?.budgetLimit > 0
    ? Math.min((summary?.totalExpenses / user.budgetLimit) * 100, 100)
    : 0;

  const periodLabel = summary?.isCurrentMonth === false ? 'Last 6 months' : 'This month';
  const categoryTotal = (categoryBreakdown || []).reduce((s, d) => s + d.value, 0);
  const overBudget = budgetUsedPercentage >= 90;

  return (
    <AppShell>
      <PageHeader
        title={`Welcome back${user?.name ? `, ${user.name.split(' ')[0]}` : ''}`}
        description="Here's where your money stands."
        actions={
          <Button asChild>
            <Link href="/transactions/new">
              <Plus />
              Add transaction
            </Link>
          </Button>
        }
      />

      {/* Money summary */}
      <section aria-label="Summary" className="rise overflow-hidden rounded-xl border bg-card shadow-[var(--highlight),var(--shadow-1)]" style={{ '--i': 1 }}>
        <div className="grid grid-cols-1 divide-y sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x [&>*:nth-child(n+3)]:sm:border-t lg:[&>*:nth-child(n+3)]:border-t-0 sm:[&>*:nth-child(even)]:border-l lg:[&>*:nth-child(even)]:border-l-0">
          <Stat label="Income" icon={TrendingUp} tone="bg-income-soft text-income" value={<span className="text-income">₹{summary?.totalIncome?.toLocaleString() || 0}</span>} hint={periodLabel} />
          <Stat label="Expenses" icon={TrendingDown} tone="bg-expense-soft text-expense" value={<span className="text-expense">₹{summary?.totalExpenses?.toLocaleString() || 0}</span>} hint={periodLabel} />
          <Stat label="Savings" icon={Wallet} tone="bg-info-soft text-info" value={<span>₹{summary?.savings?.toLocaleString() || 0}</span>} hint={periodLabel} />
          <Stat label="Budget used" icon={Target} tone="bg-warn-soft text-warn" value={<span>{budgetUsedPercentage.toFixed(1)}%</span>}>
            <Progress
              value={budgetUsedPercentage}
              aria-label="Budget used"
              indicatorClassName={overBudget ? 'bg-expense' : 'bg-primary'}
            />
          </Stat>
        </div>
      </section>

      {/* Progress strip */}
      <section aria-label="Progress" className="rise mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3" style={{ '--i': 2 }}>
        <Card className="gap-2 py-4">
          <CardContent className="flex items-center gap-4">
            <span className="flex size-10 items-center justify-center rounded-xl bg-warn-soft text-warn"><Trophy className="size-5" /></span>
            <div>
              <p className="text-xs text-muted-foreground">Level</p>
              <p className="num text-xl leading-tight font-semibold">{user?.level || 1} <span className="text-sm font-normal text-subtle-foreground">· {user?.xp || 0} XP</span></p>
            </div>
          </CardContent>
        </Card>
        <Card className="gap-2 py-4">
          <CardContent className="flex items-center gap-4">
            <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground"><Zap className="size-5" /></span>
            <div>
              <p className="text-xs text-muted-foreground">Current streak</p>
              <p className="num text-xl leading-tight font-semibold">{user?.streak || 0} <span className="text-sm font-normal text-subtle-foreground">days · keep it up</span></p>
            </div>
          </CardContent>
        </Card>
        <Card className="gap-2 py-4">
          <CardContent className="flex items-center gap-4">
            <span className="flex size-10 items-center justify-center rounded-xl bg-info-soft text-info"><Trophy className="size-5" /></span>
            <div className="flex-1">
              <p className="text-xs text-muted-foreground">Achievements</p>
              <p className="num text-xl leading-tight font-semibold">{dashboardData?.achievements?.length || 0}</p>
            </div>
            <Link href="/achievements" className="text-xs font-medium text-primary underline-offset-4 hover:underline">
              View all
            </Link>
          </CardContent>
        </Card>
      </section>

      {/* AI insights */}
      <section aria-label="AI insights" className="rise mt-6" style={{ '--i': 3 }}>
        <Card className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent" aria-hidden="true" />
          <CardHeader className="pb-0">
            <div className="flex items-center justify-between gap-3">
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="size-4 text-primary" />
                Monthly review
              </CardTitle>
              {aiInsights && (
                <Button variant="ghost" size="sm" onClick={fetchAiInsights} disabled={loadingInsights} className="text-xs">
                  <RefreshCw className={cn('size-3.5', loadingInsights && 'animate-spin')} />
                  Refresh
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {loadingInsights ? (
              <div className="space-y-3 py-2" aria-live="polite">
                <p className="text-sm text-muted-foreground">Analysing your spending…</p>
                <div className="skeleton h-4 w-3/4" />
                <div className="grid gap-3 pt-2 md:grid-cols-3">
                  <div className="skeleton h-28" />
                  <div className="skeleton h-28" />
                  <div className="skeleton h-28" />
                </div>
              </div>
            ) : aiInsights ? (
              <div className="space-y-5">
                <p className="max-w-3xl text-[0.9375rem] leading-relaxed text-foreground/90">{aiInsights.summary}</p>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                  {aiInsights.strengths?.length > 0 && (
                    <InsightList title="Strengths" icon={CheckCircle2} items={aiInsights.strengths} tone={{ box: 'bg-income-soft border-income/20', title: 'text-income', dot: 'bg-income' }} />
                  )}
                  {aiInsights.concerns?.length > 0 && (
                    <InsightList title="Concerns" icon={AlertCircle} items={aiInsights.concerns} tone={{ box: 'bg-expense-soft border-expense/20', title: 'text-expense', dot: 'bg-expense' }} />
                  )}
                  {aiInsights.recommendations?.length > 0 && (
                    <InsightList title="Recommendations" icon={Lightbulb} items={aiInsights.recommendations} tone={{ box: 'bg-info-soft border-info/20', title: 'text-info', dot: 'bg-info' }} />
                  )}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-start gap-4 py-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium">Get a review of your month</p>
                  <p className="mt-1 max-w-md text-sm text-muted-foreground">
                    The advisor looks at your spending patterns and points out strengths, concerns and next steps.
                  </p>
                </div>
                <Button onClick={fetchAiInsights} disabled={loadingInsights}>
                  {loadingInsights ? <RefreshCw className="size-4 animate-spin" /> : <Sparkles />}
                  {loadingInsights ? 'Analyzing…' : 'Generate insights'}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      {/* Charts */}
      <section aria-label="Charts" className="rise mt-6 grid grid-cols-1 gap-4 lg:grid-cols-5" style={{ '--i': 4 }}>
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Income and spending</CardTitle>
            <CardDescription>The last 6 months</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={monthlyTrend || []} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="fillIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--income)" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="var(--income)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="fillExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--expense)" stopOpacity={0.22} />
                    <stop offset="100%" stopColor="var(--expense)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 4" />
                <XAxis dataKey="month" tick={axisTick} axisLine={false} tickLine={false} dy={6} />
                <YAxis tick={axisTick} axisLine={false} tickLine={false} tickFormatter={formatCompact} width={52} />
                <Tooltip
                  contentStyle={tooltipStyle}
                  cursor={{ stroke: 'var(--border-strong)' }}
                  formatter={(value, name) => [`₹${Number(value).toLocaleString()}`, name]}
                />
                <Area type="monotone" dataKey="income" name="Income" stroke="var(--income)" strokeWidth={2} fill="url(#fillIncome)" animationDuration={900} />
                <Area type="monotone" dataKey="expenses" name="Expenses" stroke="var(--expense)" strokeWidth={2} fill="url(#fillExpense)" animationDuration={900} />
              </AreaChart>
            </ResponsiveContainer>
            <div className="mt-3 flex items-center gap-5 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-income" />Income</span>
              <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-expense" />Expenses</span>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Where it went</CardTitle>
            <CardDescription>
              {summary?.isCurrentMonth === false
                ? 'Spending by category, last 6 months'
                : 'Spending by category this month'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {(categoryBreakdown || []).length === 0 ? (
              <div className="flex h-[300px] flex-col items-center justify-center text-center">
                <p className="text-sm font-medium">No expenses yet</p>
                <p className="mt-1 text-sm text-muted-foreground">Add an expense to see the breakdown.</p>
              </div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={categoryBreakdown || []}
                      cx="50%"
                      cy="50%"
                      innerRadius={58}
                      outerRadius={88}
                      paddingAngle={2}
                      stroke="var(--card)"
                      strokeWidth={2}
                      dataKey="value"
                      animationDuration={800}
                    >
                      {(categoryBreakdown || []).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value, name) => {
                        const pct = categoryTotal > 0 ? ((value / categoryTotal) * 100).toFixed(1) : 0;
                        return [`₹${value.toLocaleString()} (${pct}%)`, name];
                      }}
                      contentStyle={tooltipStyle}
                      itemStyle={{ color: 'var(--popover-foreground)' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <ul className="mt-4 space-y-2.5">
                  {(categoryBreakdown || []).map((entry, index) => {
                    const pct = categoryTotal > 0 ? ((entry.value / categoryTotal) * 100).toFixed(0) : 0;
                    return (
                      <li key={entry.name ?? index} className="flex items-center justify-between gap-3 text-sm">
                        <span className="flex min-w-0 items-center gap-2.5">
                          <span className="size-2.5 shrink-0 rounded-full" style={{ background: COLORS[index % COLORS.length] }} />
                          <span className="truncate">{entry.name}</span>
                        </span>
                        <span className="num shrink-0 text-muted-foreground">{pct}%</span>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </CardContent>
        </Card>
      </section>
    </AppShell>
  );
}
