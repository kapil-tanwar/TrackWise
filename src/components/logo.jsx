import Link from 'next/link';
import { cn } from '@/lib/utils';

/* TrackWise mark: a ledger line rising into a brass dot. */
export function LogoMark({ className }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={cn('size-7 shrink-0', className)}
      fill="none"
    >
      <rect width="32" height="32" rx="9" className="fill-foreground" />
      <path
        d="M7 21.5 12.5 16l4 3.5L23 11"
        className="stroke-background"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="23" cy="11" r="2.4" className="fill-primary" />
    </svg>
  );
}

export function Logo({ href = '/', showText = true, className, textClassName }) {
  return (
    <Link
      href={href}
      aria-label="TrackWise home"
      className={cn('inline-flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring', className)}
    >
      <LogoMark />
      {showText && (
        <span className={cn('text-[0.9375rem] font-semibold tracking-tight', textClassName)}>
          TrackWise
        </span>
      )}
    </Link>
  );
}
