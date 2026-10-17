'use client';

import { LogoMark } from '@/components/logo';

function Spinner({ size = 20, className = '' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={`animate-spin text-primary ${className}`}
      fill="none"
      role="status"
      aria-label="Loading"
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2.5" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function Loading({ size = 28, text = 'Loading…' }) {
  return (
    <div className="flex min-h-[200px] flex-col items-center justify-center gap-3">
      <Spinner size={size} />
      <p className="text-sm text-muted-foreground">{text}</p>
    </div>
  );
}

export function PageLoading({ text = 'Loading…' }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-5">
        <LogoMark className="size-10 animate-pulse" />
        <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
          <Spinner size={16} />
          <span>{text}</span>
        </div>
      </div>
    </div>
  );
}

export function SimpleLoading({ text = 'Loading…' }) {
  return <PageLoading text={text} />;
}
