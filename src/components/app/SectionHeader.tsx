import { ReactNode } from "react";

export function SectionHeader({
  eyebrow, title, kicker, children, align = "left",
}: { eyebrow?: string; title: string; kicker?: string; children?: ReactNode; align?: "left" | "center" }) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {eyebrow && (
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-crimson" />
          {eyebrow}
        </div>
      )}
      <h2 className="font-display text-3xl leading-[1.02] tracking-wide sm:text-4xl md:text-5xl">{title}</h2>
      {kicker && <p className="mt-3 text-base text-muted-foreground">{kicker}</p>}
      {children}
    </div>
  );
}
