'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { usePathname } from 'next/navigation';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import {
  LayoutDashboard,
  ArrowLeftRight,
  Trophy,
  Settings,
  LogOut,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/theme-toggle';
import { Logo, LogoMark } from '@/components/logo';
import { Notifications } from './notifications';
import { useNavigationProgress } from './navigation-progress';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Transactions', href: '/transactions', icon: ArrowLeftRight },
  { name: 'Achievements', href: '/achievements', icon: Trophy },
  { name: 'Settings', href: '/settings', icon: Settings },
];

function initials(name = '', email = '') {
  const source = name.trim() || email.split('@')[0] || '?';
  const parts = source.split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] || '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase() || '?';
}

function NavLinks({ pathname, collapsed = false, onNavigate }) {
  const { isNavigating, startNavigation } = useNavigationProgress();
  const [pendingHref, setPendingHref] = useState(null);

  useEffect(() => {
    if (!isNavigating) {
      setPendingHref(null);
    }
  }, [isNavigating, pathname]);

  return (
    <nav aria-label="Main" className="flex flex-col gap-0.5">
      {navigation.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
        const isTarget = isNavigating && pendingHref === item.href;

        return (
          <Link
            key={item.name}
            href={item.href}
            onClick={() => {
              if (pathname !== item.href) {
                setPendingHref(item.href);
                startNavigation();
              }
              onNavigate?.();
            }}
            aria-current={isActive ? 'page' : undefined}
            title={collapsed ? item.name : undefined}
            className={cn(
              'group relative flex h-9 items-center gap-3 rounded-lg px-3 text-sm font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring',
              collapsed && 'justify-center px-0',
              isActive
                ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                : 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
            )}
          >
            {isActive && (
              <span
                aria-hidden="true"
                className="absolute top-2 bottom-2 -left-px w-[3px] rounded-full bg-primary"
              />
            )}
            {isTarget ? (
              <Loader2 className="size-[1.05rem] shrink-0 animate-spin text-primary" />
            ) : (
              <Icon
                className={cn(
                  'size-[1.05rem] shrink-0 transition-colors',
                  isActive ? 'text-primary' : 'text-subtle-foreground group-hover:text-sidebar-accent-foreground'
                )}
              />
            )}
            {!collapsed && <span className="truncate">{item.name}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

function UserMenu({ session, collapsed = false }) {
  const name = session?.user?.name || '';
  const email = session?.user?.email || '';
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className={cn(
            'flex w-full items-center gap-3 rounded-lg p-2 text-left outline-none hover:bg-sidebar-accent focus-visible:ring-[3px] focus-visible:ring-ring',
            collapsed && 'justify-center p-1.5'
          )}
          aria-label="Account menu"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground ring-1 ring-border-strong">
            {initials(name, email)}
          </span>
          {!collapsed && (
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-foreground">{name || 'Account'}</span>
              <span className="block truncate text-xs text-muted-foreground">{email}</span>
            </span>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-60" align="start" side="top" sideOffset={8}>
        <DropdownMenuLabel className="font-normal">
          <span className="block truncate text-sm font-medium">{name || 'Account'}</span>
          <span className="block truncate text-xs text-muted-foreground">{email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => signOut({ callbackUrl: '/' })}>
          <LogOut className="size-4" />
          <span>Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function Navigation({ collapsed = false, onToggleCollapsed = () => {} }) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close the drawer whenever the route changes
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  if (!session) return null;

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className="fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-300 ease-out md:flex"
        style={{ width: collapsed ? 'var(--sidebar-w-collapsed)' : 'var(--sidebar-w)' }}
      >
        <div className={cn('flex h-16 items-center px-4', collapsed ? 'justify-center' : 'justify-between')}>
          {collapsed ? (
            <Link href="/" aria-label="TrackWise home" className="rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring">
              <LogoMark />
            </Link>
          ) : (
            <Logo href="/" />
          )}
          {!collapsed && (
            <Button
              variant="ghost"
              size="icon"
              className="size-8"
              onClick={onToggleCollapsed}
              aria-label="Collapse sidebar"
            >
              <PanelLeftClose />
            </Button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-2">
          <NavLinks pathname={pathname} collapsed={collapsed} />
        </div>

        <div className="space-y-1 border-t border-sidebar-border p-3">
          <div className={cn('flex items-center gap-1', collapsed ? 'flex-col' : 'px-1')}>
            <Notifications />
            <ThemeToggle />
            {collapsed && (
              <Button
                variant="ghost"
                size="icon"
                onClick={onToggleCollapsed}
                aria-label="Expand sidebar"
              >
                <PanelLeftOpen />
              </Button>
            )}
          </div>
          <UserMenu session={session} collapsed={collapsed} />
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-background/85 px-4 backdrop-blur-md md:hidden">
        <Logo href="/" />
        <div className="flex items-center gap-1">
          <Notifications />
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu />
          </Button>
        </div>
      </header>

      {/* Mobile drawer */}
      <DialogPrimitive.Root open={mobileOpen} onOpenChange={setMobileOpen}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-black/60 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 md:hidden" />
          <DialogPrimitive.Content
            className="fixed inset-y-0 left-0 z-50 flex w-[18rem] max-w-[85vw] flex-col border-r border-sidebar-border bg-sidebar shadow-[var(--shadow-3)] outline-none duration-300 data-[state=open]:animate-in data-[state=open]:slide-in-from-left data-[state=closed]:animate-out data-[state=closed]:slide-out-to-left md:hidden"
          >
            <DialogPrimitive.Title className="sr-only">Navigation</DialogPrimitive.Title>
            <DialogPrimitive.Description className="sr-only">
              Move between TrackWise sections
            </DialogPrimitive.Description>
            <div className="flex h-14 items-center justify-between px-4">
              <Logo href="/" />
              <DialogPrimitive.Close asChild>
                <Button variant="ghost" size="icon" aria-label="Close menu">
                  <X />
                </Button>
              </DialogPrimitive.Close>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-2">
              <NavLinks pathname={pathname} onNavigate={() => setMobileOpen(false)} />
            </div>
            <div className="border-t border-sidebar-border p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              <UserMenu session={session} />
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </>
  );
}
