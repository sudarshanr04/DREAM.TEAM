import { useApp } from "@/lib/app-state";
import { SectionHeader } from "./SectionHeader";
import { EmptyState } from "./Identity";

export function Strategy() {
  const { squad } = useApp();

  if (!squad.length) {
    return (
      <section id="strategy" className="border-b border-border bg-surface/30 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeader eyebrow="Step 07" title="Lineup Strategy" />
          <EmptyState message="Generate the squad to unlock the tactical breakdown." />
        </div>
      </section>
    );
  }

  const avg = (k: "bat" | "bowl" | "field") => Math.round(squad.reduce((s, p) => s + p.stats[k], 0) / squad.length);

  const blocks = [
    { label: "Batting Depth", val: avg("bat"), note: "Power-hitters loaded to #5" },
    { label: "Bowling Variety", val: avg("bowl"), note: "3 pace + 2 spin balance" },
    { label: "Fielding Intensity", val: avg("field"), note: "Inner-ring saves 7-10 runs/match" },
    { label: "Powerplay Approach", val: 88, note: "High-risk, top-3 led" },
    { label: "Death Overs", val: 84, note: "Yorker-first specialist plans" },
  ];

  return (
    <section id="strategy" className="border-b border-border bg-surface/30 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader eyebrow="Step 07" title="Lineup Strategy" kicker="A tactical breakdown of the AI-generated XI — built like a coach's whiteboard." />

        <div className="mt-10 grid gap-6 lg:grid-cols-[1.1fr,1fr]">
          {/* Field */}
          <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-[color-mix(in_oklab,var(--pitch)_28%,var(--surface))] to-surface p-6 sm:p-8">
            <div className="absolute inset-0 stadium-grid opacity-20" />
            <div className="relative mx-auto aspect-square max-w-md rounded-full border-4 border-foreground/30">
              <div className="absolute left-1/2 top-1/2 h-24 w-12 -translate-x-1/2 -translate-y-1/2 pitch-stripes rounded" />
              {squad.slice(0, 11).map((p, i) => {
                const angle = (i / 11) * Math.PI * 2;
                const r = 36 + (i % 3) * 5;
                const x = 50 + Math.cos(angle) * r;
                const y = 50 + Math.sin(angle) * r;
                return (
                  <div
                    key={p.id}
                    className="absolute flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-foreground/40 bg-background text-[10px] font-bold shadow"
                    style={{ left: `${x}%`, top: `${y}%` }}
                    title={p.name}
                  >
                    {p.initials}
                  </div>
                );
              })}
            </div>
            <div className="relative mt-4 text-center text-xs uppercase tracking-widest text-muted-foreground">Visual field set · 4-3-3 spread</div>
          </div>

          <div className="space-y-4">
            {blocks.map((b) => (
              <div key={b.label} className="rounded-xl border border-border bg-surface p-4">
                <div className="flex items-baseline justify-between">
                  <div className="text-sm font-semibold">{b.label}</div>
                  <div className="font-display text-2xl">{b.val}</div>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div className="h-full bg-gradient-to-r from-primary to-crimson" style={{ width: `${b.val}%` }} />
                </div>
                <div className="mt-2 text-xs text-muted-foreground">{b.note}</div>
              </div>
            ))}
            <div className="rounded-xl border border-gold/40 bg-gradient-to-br from-[color-mix(in_oklab,var(--gold)_18%,var(--surface))] to-surface p-4">
              <div className="text-[10px] uppercase tracking-widest text-gold-foreground/80">Impact Substitute</div>
              <div className="mt-1 font-display text-xl">Floating wrist-spinner, on for the 13th over</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
