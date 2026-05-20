import { useMemo, useState } from "react";
import { Crown, Filter, Scale, Search, Sparkles, Star, X } from "lucide-react";
import { useApp } from "@/lib/app-state";
import { generateSquad, type Player, type PlayerRole } from "@/lib/mock";
import { SectionHeader } from "./SectionHeader";
import { PlayerCard } from "./PlayerCard";
import { EmptyState } from "./Identity";
import { toast } from "sonner";

const roles: ("All" | PlayerRole)[] = ["All", "Opener", "Middle Order", "Finisher", "Wicketkeeper", "All-rounder", "Pacer", "Spinner"];

export function SquadBuilder() {
  const { squad, setSquad, form } = useApp();
  const [q, setQ] = useState("");
  const [role, setRole] = useState<(typeof roles)[number]>("All");
  const [sort, setSort] = useState<"rating" | "role">("rating");
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState<Player | null>(null);

  const filtered = useMemo(() => {
    let list = squad.filter((p) => (role === "All" ? true : p.role === role));
    if (q.trim()) list = list.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()));
    list = [...list].sort((a, b) => (sort === "rating" ? b.rating - a.rating : a.role.localeCompare(b.role)));
    return list;
  }, [squad, q, role, sort]);

  const regen = async () => {
    setLoading(true);
    const s = await generateSquad(form);
    setSquad(s);
    setLoading(false);
    toast.success("New Playing XI generated");
  };

  const autoBalance = () => {
    if (!squad.length) return;
    toast("Squad rebalanced for power-play impact");
    setSquad([...squad].sort((a, b) => b.rating - a.rating));
  };

  return (
    <section id="squad" className="border-b border-border py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader eyebrow="Step 06" title="AI Squad Builder" kicker="A complete playing XI with roles, x-factors, captaincy tags, and fantasy-card visuals." />

        {!squad.length ? (
          <EmptyState message="Generate the team — the AI squad will populate here as 11 collectible cards." />
        ) : (
          <>
            <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 lg:flex-row lg:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search players…"
                  className="w-full rounded-md border border-input bg-background py-2.5 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring/30"
                  aria-label="Search players"
                />
              </div>
              <div className="flex items-center gap-2 overflow-x-auto">
                <Filter className="h-4 w-4 shrink-0 text-muted-foreground" />
                {roles.map((r) => (
                  <button
                    key={r}
                    onClick={() => setRole(r)}
                    className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                      role === r ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:bg-accent"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <select value={sort} onChange={(e) => setSort(e.target.value as any)} className="rounded-md border border-input bg-background px-3 py-2 text-sm">
                <option value="rating">Sort: Rating</option>
                <option value="role">Sort: Role</option>
              </select>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <button onClick={regen} disabled={loading} className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60">
                <Sparkles className="h-4 w-4" /> {loading ? "Generating XI…" : "Generate New XI"}
              </button>
              <button onClick={autoBalance} className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-4 py-2 text-sm font-semibold hover:bg-accent">
                <Scale className="h-4 w-4" /> Auto Balance Squad
              </button>
              <a href="#strategy" className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-4 py-2 text-sm font-semibold hover:bg-accent">
                View Lineup Strategy
              </a>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {loading
                ? Array.from({ length: 10 }).map((_, i) => (
                    <div key={i} className="h-64 animate-pulse rounded-xl border border-border bg-surface" />
                  ))
                : filtered.map((p) => <PlayerCard key={p.id} player={p} onClick={() => setActive(p)} />)}
            </div>

            {!filtered.length && !loading && (
              <div className="mt-6 rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                No players match your filters.
              </div>
            )}
          </>
        )}
      </div>

      {active && <PlayerDrawer player={active} onClose={() => setActive(null)} />}
    </section>
  );
}

function PlayerDrawer({ player, onClose }: { player: Player; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-background/70 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${player.name} details`}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg overflow-hidden rounded-t-2xl border border-border bg-surface sm:rounded-2xl"
      >
        <button onClick={onClose} aria-label="Close" className="absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-md bg-background/80 hover:bg-accent">
          <X className="h-4 w-4" />
        </button>
        <div
          className="h-40 relative"
          style={{ background: `linear-gradient(135deg, ${player.accent}, color-mix(in oklab, ${player.accent} 35%, #000))` }}
        >
          <div className="absolute inset-0 stadium-grid opacity-30" />
          <div className="absolute bottom-3 left-4">
            <div className="font-display text-6xl text-white/90 drop-shadow">{player.initials}</div>
          </div>
          {player.isCaptain && (
            <span className="absolute right-14 top-3 inline-flex items-center gap-1 rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold-foreground">
              <Crown className="h-3 w-3" /> Captain
            </span>
          )}
          {player.isViceCaptain && (
            <span className="absolute right-14 top-3 inline-flex items-center gap-1 rounded-full bg-foreground px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-background">
              <Star className="h-3 w-3" /> Vice
            </span>
          )}
        </div>
        <div className="space-y-4 p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{player.role} · {player.nation}</div>
              <h3 className="font-display text-3xl">{player.name}</h3>
            </div>
            <div className="rounded-md border border-border bg-background px-2.5 py-1 font-display text-2xl">{player.rating}</div>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">{player.bio}</p>
          <div className="rounded-xl border border-border bg-background p-3">
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">X-Factor</div>
            <div className="mt-1 font-display text-lg">{player.xFactor}</div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(["bat", "bowl", "field"] as const).map((k) => (
              <div key={k} className="rounded-md border border-border bg-background p-3 text-center">
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{k}</div>
                <div className="font-display text-xl">{player.stats[k]}</div>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-md border border-border p-2"><span className="text-muted-foreground">Batting:</span> {player.battingStyle}</div>
            <div className="rounded-md border border-border p-2"><span className="text-muted-foreground">Bowling:</span> {player.bowlingStyle}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
