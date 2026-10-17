import { cn } from '@/lib/utils';

export function PageHeader({ title, description, actions, className }) {
  return (
    <div className={cn('mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className="min-w-0">
        <h1 className="font-display text-[2rem] font-bold tracking-tight text-foreground sm:text-[2.5rem] leading-[1.1]">
          {title}
        </h1>
        {description && (
          <p className="mt-1.5 max-w-prose text-sm text-muted-foreground font-normal">{description}</p>
        )}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  );
}
