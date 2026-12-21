import { ReactNode } from "react";

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="flex items-end justify-between gap-4 flex-wrap pb-2">
      <div>
        {eyebrow && <div className="text-[11px] uppercase tracking-[0.14em] text-accent font-medium">{eyebrow}</div>}
        <h1 className="text-white text-2xl font-semibold tracking-tight mt-0.5">{title}</h1>
        {subtitle && <p className="text-muted text-sm mt-1 max-w-2xl">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
    </header>
  );
}

export function SectionTitle({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex items-end justify-between mb-3">
      <h2 className="text-white font-semibold tracking-tight">{children}</h2>
      {aside && <div className="text-muted text-xs">{aside}</div>}
    </div>
  );
}
