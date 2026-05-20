import type { Player } from "@/lib/mock";
import { Crown, Star } from "lucide-react";

export function PlayerCard({ player, onClick }: { player: Player; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className="group relative flex w-full flex-col overflow-hidden rounded-xl border border-border bg-surface text-left transition hover:-translate-y-0.5 hover:border-foreground/30 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div
        className="relative h-32 overflow-hidden w-full"
        style={{ background: `linear-gradient(135deg, ${player.accent}, color-mix(in oklab, ${player.accent} 40%, #000))` }}
      >
        {player.headshotUrl ? (
          <img 
            src={player.headshotUrl} 
            alt={player.name} 
            className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="absolute inset-0 stadium-grid opacity-30" />
        )}
        
        {/* Transparent dark overlay for readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent z-10" />

        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-3 z-20">
          <div className="font-display text-5xl text-white/95 drop-shadow">
            {!player.headshotUrl && player.initials}
          </div>
          <div className="rounded-md bg-black/50 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-white/90">
            {player.nation}
          </div>
        </div>
        {player.isCaptain && (
          <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold-foreground z-20 shadow-sm">
            <Crown className="h-3 w-3" /> Captain
          </span>
        )}
        {player.isViceCaptain && (
          <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-foreground px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-background z-20 shadow-sm">
            <Star className="h-3 w-3" /> Vice
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3 z-20">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-sm font-semibold leading-tight">{player.name}</div>
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{player.role}</div>
          </div>
          <div className="rounded-md border border-border bg-background px-1.5 py-0.5 font-display text-base leading-none text-foreground font-bold">
            {player.rating}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-1 pt-1">
          {(["bat", "bowl", "field"] as const).map((k) => (
            <div key={k} className="rounded-md bg-muted px-1.5 py-1 text-center">
              <div className="text-[9px] uppercase tracking-wider text-muted-foreground">{k}</div>
              <div className="text-xs font-semibold">{player.stats[k]}</div>
            </div>
          ))}
        </div>
      </div>
    </button>
  );
}
