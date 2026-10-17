'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { PageHeader } from '@/components/page-header';
import { EmptyState } from '@/components/empty-state';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Trophy,
  Star,
  Zap,
  Target,
  Award,
  Flame,
  TrendingUp,
  ShieldCheck,
  BarChart2,
  Lock,
} from 'lucide-react';
import { PageLoading } from '@/components/loading';
import { cn } from '@/lib/utils';

export default function AchievementsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [achievements, setAchievements] = useState([]);
  const [userStats, setUserStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  useEffect(() => {
    if (session) {
      fetchAchievements();
    }
  }, [session]);

  const fetchAchievements = async () => {
    try {
      const response = await fetch('/api/achievements');
      const data = await response.json();
      setAchievements(data.achievements || []);
      setUserStats(data.userStats || null);
    } catch (error) {
      console.error('Error fetching achievements:', error);
    } finally {
      setLoading(false);
    }
  };

  if (status === 'loading' || loading) {
    return <PageLoading text="Loading achievements…" />;
  }

  if (!session) {
    return null;
  }

  const currentLevelXp = userStats?.xp % 100 || 0;
  const nextLevelXp = 100 - currentLevelXp;

  // Map icon string/emoji to a lucide component
  const iconMap = {
    '👣': Target,
    '💰': ShieldCheck,
    '🔥': Flame,
    '🎯': Target,
    '📈': TrendingUp,
    '⭐': Star,
    '🏅': Award,
    '🏆': Trophy,
    '🌟': Star,
    '📊': BarChart2,
  };

  const AchIcon = ({ icon, className }) => {
    const Comp = iconMap[icon] || Award;
    return <Comp className={className} />;
  };

  const available = [
    { title: '7-Day Streak', description: 'Log transactions for 7 consecutive days', icon: '🔥', xpReward: 50, unlocked: achievements.some(a => a.title === '7-Day Streak') },
    { title: '30-Day Streak', description: 'Log transactions for 30 consecutive days', icon: '🏆', xpReward: 200, unlocked: achievements.some(a => a.title === '30-Day Streak') },
    { title: 'Level 5', description: 'Reach level 5', icon: '⭐', xpReward: 100, unlocked: achievements.some(a => a.title === 'Level 5') },
    { title: 'Level 10', description: 'Reach level 10', icon: '🌟', xpReward: 300, unlocked: achievements.some(a => a.title === 'Level 10') },
    { title: 'Budget Saver', description: 'Stay under budget for a month', icon: '💰', xpReward: 150, unlocked: false },
    { title: 'Transaction Master', description: 'Log 100 transactions', icon: '📊', xpReward: 250, unlocked: false },
  ];

  return (
    <AppShell>
      <PageHeader title="Achievements" description="Track your progress and unlock rewards." />

      {userStats && (
        <section aria-label="Your stats" className="rise mb-6 grid grid-cols-1 gap-4 md:grid-cols-3" style={{ '--i': 1 }}>
          <Card className="gap-3">
            <CardContent className="flex items-center gap-4">
              <span className="flex size-11 items-center justify-center rounded-xl bg-warn-soft text-warn"><Trophy className="size-5" /></span>
              <div>
                <p className="text-xs text-muted-foreground">Current level</p>
                <p className="num text-2xl leading-tight font-semibold">Level {userStats.level}</p>
                <p className="num text-xs text-subtle-foreground">{userStats.xp} total XP</p>
              </div>
            </CardContent>
          </Card>

          <Card className="gap-3">
            <CardContent className="flex items-center gap-4">
              <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-accent-foreground"><Zap className="size-5" /></span>
              <div>
                <p className="text-xs text-muted-foreground">Current streak</p>
                <p className="num text-2xl leading-tight font-semibold">{userStats.streak} days</p>
                <p className="text-xs text-subtle-foreground">Keep logging transactions</p>
              </div>
            </CardContent>
          </Card>

          <Card className="gap-3">
            <CardContent>
              <div className="flex items-baseline justify-between">
                <p className="text-xs text-muted-foreground">Next level</p>
                <p className="num text-xs text-subtle-foreground">{currentLevelXp} / 100 XP</p>
              </div>
              <p className="num mt-1 text-2xl leading-tight font-semibold">{nextLevelXp} XP to go</p>
              <Progress value={(currentLevelXp / 100) * 100} aria-label="Progress to next level" className="mt-3" />
            </CardContent>
          </Card>
        </section>
      )}

      <Card className="rise" style={{ '--i': 2 }}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="size-4 text-primary" />
            Unlocked
          </CardTitle>
          <CardDescription>
            {achievements.length} {achievements.length === 1 ? 'achievement' : 'achievements'} earned
          </CardDescription>
        </CardHeader>
        <CardContent>
          {achievements.length === 0 ? (
            <EmptyState
              icon={Trophy}
              title="Nothing unlocked yet"
              description="Start logging transactions to earn your first achievement."
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {achievements.map((achievement) => (
                <div
                  key={achievement._id}
                  className="rounded-xl border bg-surface p-4 hover:border-border-strong"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                      <AchIcon icon={achievement.icon} className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold">{achievement.title}</h3>
                      <p className="mt-1 text-[0.8125rem] leading-snug text-muted-foreground">{achievement.description}</p>
                      <div className="mt-3 flex items-center justify-between">
                        <Badge variant="default">+{achievement.xpReward} XP</Badge>
                        <span className="text-xs text-subtle-foreground">
                          {new Date(achievement.earnedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="rise mt-5" style={{ '--i': 3 }}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="size-4 text-primary" />
            Available
          </CardTitle>
          <CardDescription>What you can still unlock.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {available.map((achievement, index) => (
              <div
                key={index}
                className={cn(
                  'rounded-xl border p-4',
                  achievement.unlocked ? 'border-income/25 bg-income-soft' : 'bg-surface'
                )}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={cn(
                      'flex size-9 shrink-0 items-center justify-center rounded-lg',
                      achievement.unlocked ? 'bg-income-soft text-income' : 'bg-muted text-subtle-foreground'
                    )}
                  >
                    {achievement.unlocked
                      ? <AchIcon icon={achievement.icon} className="size-4" />
                      : <Lock className="size-4" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold">{achievement.title}</h3>
                    <p className="mt-1 text-[0.8125rem] leading-snug text-muted-foreground">{achievement.description}</p>
                    <div className="mt-3 flex items-center justify-between">
                      <Badge variant={achievement.unlocked ? 'income' : 'secondary'}>+{achievement.xpReward} XP</Badge>
                      {achievement.unlocked && <span className="text-xs font-medium text-income">Unlocked</span>}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </AppShell>
  );
}
