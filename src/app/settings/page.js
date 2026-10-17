'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { ThemeToggle } from '@/components/theme-toggle';
import { User, Mail, Save, Eye, EyeOff, Lock, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageLoading } from '@/components/loading';

function Field({ icon: Icon, children }) {
  return (
    <div className="relative">
      {Icon && <Icon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle-foreground" />}
      {children}
    </div>
  );
}

export default function SettingsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const isDemo = session?.user?.email === 'demo@trackwise.com';
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    currency: 'USD',
    budgetLimit: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  useEffect(() => {
    if (session) {
      fetchUserData();
    }
  }, [session]);

  const fetchUserData = async () => {
    try {
      const response = await fetch('/api/user');
      const data = await response.json();
      setUser(data);
      setFormData({
        name: data.name || '',
        email: data.email || '',
        currency: data.currency || 'USD',
        budgetLimit: data.budgetLimit?.toString() || '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (error) {
      console.error('Error fetching user data:', error);
      toast.error('Failed to fetch user data');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const response = await fetch('/api/user', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          currency: formData.currency,
          budgetLimit: parseFloat(formData.budgetLimit) || 0,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success('Profile updated successfully!');
        setUser(data);
      } else {
        toast.error(data.message || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setSaving(true);

    if (formData.newPassword !== formData.confirmPassword) {
      toast.error('New passwords do not match');
      setSaving(false);
      return;
    }

    if (formData.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      setSaving(false);
      return;
    }

    try {
      const response = await fetch('/api/user/password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success('Password changed successfully!');
        setFormData(prev => ({
          ...prev,
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        }));
      } else {
        toast.error(data.message || 'Failed to change password');
      }
    } catch (error) {
      console.error('Error changing password:', error);
      toast.error('Failed to change password');
    } finally {
      setSaving(false);
    }
  };

  if (status === 'loading' || loading) {
    return <PageLoading text="Loading settings…" />;
  }

  if (!session) {
    return null;
  }

  return (
    <AppShell width="max-w-3xl">
      <PageHeader title="Settings" description="Manage your account and preferences." />

      {isDemo && (
        <div role="note" className="rise mb-6 flex items-start gap-3 rounded-xl border border-warn/30 bg-warn-soft px-4 py-3.5" style={{ '--i': 1 }}>
          <Lock className="mt-0.5 size-4 shrink-0 text-warn" />
          <div>
            <p className="text-sm font-semibold text-warn">Demo account is read-only</p>
            <p className="mt-0.5 text-sm text-foreground/80">
              Profile and password changes are disabled so every visitor can use the demo.
            </p>
          </div>
        </div>
      )}

      <div className="space-y-5">
        <Card className="rise" style={{ '--i': 1 }}>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>Your name, currency and monthly budget.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveProfile} className="space-y-5">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Full name</Label>
                  <Field icon={User}>
                    <Input id="name" name="name" type="text" value={formData.name} onChange={handleChange} className="pl-10" required />
                  </Field>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Field icon={Mail}>
                    <Input id="email" name="email" type="email" value={formData.email} disabled className="pl-10" />
                  </Field>
                  <p className="text-xs text-subtle-foreground">Email can&apos;t be changed.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="currency">Currency</Label>
                  <Select id="currency" name="currency" value={formData.currency} onChange={handleChange}>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="JPY">JPY (¥)</option>
                    <option value="CAD">CAD (C$)</option>
                    <option value="AUD">AUD (A$)</option>
                    <option value="INR">INR (₹)</option>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="budgetLimit">Monthly budget limit</Label>
                  <Input
                    id="budgetLimit"
                    name="budgetLimit"
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    value={formData.budgetLimit}
                    onChange={handleChange}
                    className="num"
                  />
                </div>
              </div>

              <div className="flex justify-end border-t pt-5">
                <Button type="submit" disabled={saving || isDemo} title={isDemo ? 'Disabled for demo account' : undefined}>
                  {saving ? <Loader2 className="animate-spin" /> : <Save />}
                  {saving ? 'Saving…' : 'Save changes'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="rise" style={{ '--i': 2 }}>
          <CardHeader>
            <CardTitle>Password</CardTitle>
            <CardDescription>Use at least 6 characters.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleChangePassword} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="currentPassword">Current password</Label>
                <div className="relative">
                  <Input
                    id="currentPassword"
                    name="currentPassword"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={formData.currentPassword}
                    onChange={handleChange}
                    className="pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute top-1/2 right-2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-subtle-foreground hover:bg-muted hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="newPassword">New password</Label>
                  <Input id="newPassword" name="newPassword" type="password" autoComplete="new-password" value={formData.newPassword} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm new password</Label>
                  <Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" value={formData.confirmPassword} onChange={handleChange} required />
                </div>
              </div>

              <div className="flex justify-end border-t pt-5">
                <Button type="submit" disabled={saving || isDemo} title={isDemo ? 'Disabled for demo account' : undefined}>
                  {saving ? <Loader2 className="animate-spin" /> : <Save />}
                  {saving ? 'Changing…' : 'Change password'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="rise" style={{ '--i': 3 }}>
          <CardContent className="flex items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold">Appearance</h3>
              <p className="mt-1 text-sm text-muted-foreground">Switch between light and dark theme.</p>
            </div>
            <ThemeToggle className="border border-border-strong" />
          </CardContent>
        </Card>

        {user && (
          <Card className="rise" style={{ '--i': 4 }}>
            <CardHeader>
              <CardTitle>Your progress</CardTitle>
              <CardDescription>Level, XP and streak.</CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-3 divide-x rounded-lg border bg-surface">
                {[
                  { label: 'Level', value: user.level },
                  { label: 'Total XP', value: user.xp },
                  { label: 'Streak', value: `${user.streak} days` },
                ].map((item) => (
                  <div key={item.label} className="px-4 py-4 text-center">
                    <dd className="num text-xl font-semibold">{item.value}</dd>
                    <dt className="mt-1 text-xs text-muted-foreground">{item.label}</dt>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
