'use client';

import { useEffect, useState } from 'react';
import { Bell, AlertCircle, CheckCircle2, Info, AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

const SEVERITY = {
  error: { icon: AlertCircle, tone: 'text-expense bg-expense-soft' },
  warning: { icon: AlertTriangle, tone: 'text-warn bg-warn-soft' },
  success: { icon: CheckCircle2, tone: 'text-income bg-income-soft' },
  default: { icon: Info, tone: 'text-info bg-info-soft' },
};

// In-memory cache across navigation and duplicate mounts (desktop + mobile)
let cachedNotifications = null;
let lastFetchTime = 0;
let inflightPromise = null;
const CACHE_TTL_MS = 60 * 1000; // 1 minute

export function Notifications() {
  const [notifications, setNotifications] = useState(cachedNotifications || []);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // If cache is fresh, use it directly without a roundtrip
    if (cachedNotifications && Date.now() - lastFetchTime < CACHE_TTL_MS) {
      setNotifications(cachedNotifications);
      return;
    }
    fetchNotifications();
  }, []);

  const fetchNotifications = async (force = false) => {
    if (!force && cachedNotifications && Date.now() - lastFetchTime < CACHE_TTL_MS) {
      setNotifications(cachedNotifications);
      return;
    }

    if (inflightPromise) {
      const data = await inflightPromise;
      if (data) setNotifications(data);
      return;
    }

    setLoading(true);
    inflightPromise = fetch('/api/notifications')
      .then(res => res.json())
      .then(data => {
        const list = Array.isArray(data) ? data : [];
        cachedNotifications = list;
        lastFetchTime = Date.now();
        return list;
      })
      .catch(error => {
        console.error('Error fetching notifications:', error);
        return cachedNotifications || [];
      })
      .finally(() => {
        inflightPromise = null;
        setLoading(false);
      });

    const result = await inflightPromise;
    setNotifications(result);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={`Notifications${notifications.length ? `, ${notifications.length} new` : ''}`}
        >
          <Bell className="size-[1.1rem]" />
          {notifications.length > 0 && (
            <span className="absolute top-1.5 right-1.5 flex size-4 items-center justify-center rounded-full bg-primary text-[0.625rem] font-semibold text-primary-foreground ring-2 ring-sidebar">
              {notifications.length > 9 ? '9+' : notifications.length}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-[min(22rem,calc(100vw-1.5rem))] p-0 shadow-[0_20px_50px_rgba(0,0,0,0.3)] border-border-strong rounded-2xl overflow-hidden"
        align="end"
        side="bottom"
        sideOffset={8}
        collisionPadding={12}
      >
        <div className="flex items-center justify-between border-b px-4 py-3 bg-muted/40">
          <h3 className="text-sm font-semibold tracking-tight">Notifications</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.preventDefault();
              fetchNotifications(true);
            }}
            disabled={loading}
            className="-mr-1 h-7 text-xs gap-1.5 rounded-md"
          >
            <RefreshCw className={cn('size-3.5', loading && 'animate-spin')} />
            Refresh
          </Button>
        </div>

        {notifications.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <p className="text-sm font-medium">You&apos;re all caught up</p>
            <p className="mt-1 text-xs text-muted-foreground">Budget alerts and tips will show up here.</p>
          </div>
        ) : (
          <div className="max-h-96 overflow-y-auto p-2 space-y-1">
            {notifications.map((notification, index) => {
              const { icon: Icon, tone } = SEVERITY[notification.severity] || SEVERITY.default;
              return (
                <DropdownMenuItem
                  key={index}
                  className="items-start gap-3 p-3 rounded-xl border border-transparent hover:border-border-strong hover:bg-accent/40 transition-colors"
                  onSelect={(e) => e.preventDefault()}
                >
                  <span className={cn('mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg ring-1 ring-border', tone)}>
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-foreground tracking-tight">{notification.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{notification.message}</p>
                    <p className="mt-1.5 text-[0.6875rem] font-medium text-subtle-foreground">
                      {new Date(notification.timestamp).toLocaleString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </DropdownMenuItem>
              );
            })}
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
