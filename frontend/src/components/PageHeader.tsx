import { ReactNode } from "react";
import { FadeIn } from "./Motion";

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
    <FadeIn y={10}>
      <header className="flex items-end justify-between gap-4 flex-wrap pb-2">
        <div>
          {eyebrow && (
            <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-accent font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-accent" />
              {eyebrow}
            </div>
          )}
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink tracking-tight mt-1.5">
            {title}
          </h1>
          {subtitle && (
            <p className="text-muted text-sm mt-1.5 max-w-2xl leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>
        {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
      </header>
    </FadeIn>
  );
}

export function SectionTitle({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-3 mb-3.5">
      <h2 className="font-display text-base sm:text-lg font-semibold text-ink tracking-tight">
        {children}
      </h2>
      {aside && <div className="text-muted text-xs">{aside}</div>}
    </div>
  );
}
