'use client';

import { useEffect, useState } from 'react';
import { Navigation } from '@/components/navigation';
import { cn } from '@/lib/utils';

import { useNavigationProgress } from '@/components/navigation-progress';
import AIChatbot from '@/components/AIChatbot';

const STORAGE_KEY = 'trackwise:sidebar-collapsed';

/* Authenticated page frame: sidebar + content column.
   `width` is a Tailwind max-width class for the content column. */
export function AppShell({ children, width = 'max-w-6xl', className }) {
  const [collapsed, setCollapsed] = useState(false);
  const { isNavigating } = useNavigationProgress();

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) === '1') setCollapsed(true);
    } catch {
      /* storage unavailable: keep default */
    }
  }, []);

  const toggle = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEY, next ? '1' : '0');
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation collapsed={collapsed} onToggleCollapsed={toggle} />
      <div
        className="transition-[padding] duration-300 ease-out md:pl-[var(--shell-pad)]"
        style={{ '--shell-pad': collapsed ? 'var(--sidebar-w-collapsed)' : 'var(--sidebar-w)' }}
      >
        <main
          className={cn(
            'page-in mx-auto w-full px-4 py-8 sm:px-6 lg:px-10 lg:py-10 transition-opacity duration-200',
            isNavigating && 'opacity-60 pointer-events-none',
            width,
            className
          )}
        >
          {children}
        </main>
      </div>
      <AIChatbot />
    </div>
  );
}
