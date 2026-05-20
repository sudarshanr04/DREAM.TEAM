import { useState } from "react";
import { Heart, Shuffle, Sparkles } from "lucide-react";
import { useApp } from "@/lib/app-state";
import { generateMascot, type Mascot as M } from "@/lib/mock";
import { SectionHeader } from "./SectionHeader";
import { EmptyState } from "./Identity";
import { toast } from "sonner";

const stances: M["stance"][] = ["roar", "leap", "guard", "celebrate"];

function MascotArt({ stance, color = "var(--gold)" }: { stance: M["stance"]; color?: string }) {
  // Stylized totem mark, varies by stance
  return (
    <svg viewBox="0 0 240 240" className="h-full w-full">
      <defs>
        <radialGradient id="mg" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor={color} stopOpacity="0.9" />
          <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.85" />
        </radialGradient>
      </defs>
      <circle cx="120" cy="130" r="100" fill="url(#mg)" opacity="0.18" />
      {/* head shield */}
      <path d="M120 30 L200 80 V150 C200 200 160 220 120 230 C80 220 40 200 40 150 V80 Z" fill="url(#mg)" />
      {/* eyes */}
      <circle cx="95" cy="115" r="9" fill="var(--background)" />
      <circle cx="145" cy="115" r="9" fill="var(--background)" />
      <circle cx="95" cy="115" r="3.5" fill="var(--crimson)" />
      <circle cx="145" cy="115" r="3.5" fill="var(--crimson)" />
      {/* mouth varies */}
      {stance === "roar" && <path d="M90 155 Q120 195 150 155 L142 175 H98 Z" fill="var(--crimson)" />}
      {stance === "leap" && <path d="M95 160 Q120 175 145 160" stroke="var(--background)" strokeWidth="5" fill="none" />}
      {stance === "guard" && <rect x="95" y="160" width="50" height="8" fill="var(--background)" />}
      {stance === "celebrate" && <path d="M90 150 Q120 185 150 150" stroke="var(--background)" strokeWidth="6" fill="none" />}
      {/* crown ridge */}
      <path d="M90 60 L110 40 L120 55 L130 40 L150 60 Z" fill="var(--background)" opacity="0.85" />
    </svg>
  );
}

export function MascotSection() {
  const { mascot, setMascot, form } = useApp();
  const [loading, setLoading] = useState(false);
  const [fav, setFav] = useState(false);

  const regen = async () => {
    setLoading(true);
    try {
      const m = await generateMascot(form);
      setMascot(m);
      toast.success(`Mascot generated: ${m.name}`);
    } catch (e: any) {
      toast.error("Failed to generate mascot: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="mascot" className="border-b border-border py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader eyebrow="Step 04" title="Mascot Spotlight" kicker="Generate a totem character with a name, signature move, and a chant the stand can shout." />

        {!mascot ? (
          <EmptyState message="No mascot yet. Generate the team to summon your totem." />
        ) : (
          <div className="mt-10 grid gap-6 lg:grid-cols-[1fr,1.1fr]">
            <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-[color-mix(in_oklab,var(--crimson)_18%,var(--surface))] to-surface p-6 sm:p-10 flex flex-col justify-between min-h-[350px]">
              <div className="absolute inset-0 spotlight opacity-50" aria-hidden />
              
              {loading ? (
                <div className="flex-1 flex flex-col items-center justify-center space-y-4 py-8">
                  <div className="h-64 w-64 rounded-2xl border border-dashed border-muted-foreground/30 flex items-center justify-center animate-pulse bg-muted/20">
                    <Sparkles className="h-8 w-8 text-muted-foreground animate-spin" />
                  </div>
                  <div className="text-xs uppercase tracking-widest text-muted-foreground animate-pulse">
                    Summoning custom sports totem...
                  </div>
                </div>
              ) : (
                <>
                  <div className="relative mx-auto aspect-square max-w-sm w-full flex items-center justify-center">
                    {mascot.imageUrl ? (
                      <div className="relative group w-full flex flex-col items-center justify-center">
                        <img 
                          src={mascot.imageUrl} 
                          alt={mascot.name} 
                          className="mx-auto max-h-[300px] rounded-xl object-cover shadow-2xl transition duration-500 hover:scale-105"
                          loading="lazy"
                        />
                        <button
                          onClick={() => setMascot({ ...mascot, imageUrl: undefined })}
                          className="absolute top-2 right-2 rounded bg-black/60 hover:bg-black px-2 py-1 text-[10px] font-bold text-white transition z-10"
                        >
                          Show SVG
                        </button>
                      </div>
                    ) : (
                      <MascotArt stance={mascot.stance} />
                    )}
                  </div>
                  <div className="relative mt-2 text-center text-xs uppercase tracking-[0.22em] text-muted-foreground">
                    {mascot.imageUrl ? "AI Generated Illustration" : `Stance · ${mascot.stance}`}
                  </div>
                </>
              )}
            </div>

            <div className="space-y-6 rounded-2xl border border-border bg-surface p-6 sm:p-8">
              <div>
                <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Mascot</div>
                <h3 className="font-display text-5xl">{mascot.name}</h3>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">{mascot.personality}</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-border bg-background p-4">
                  <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Signature Move</div>
                  <div className="mt-1 font-display text-xl">{mascot.signatureMove}</div>
                </div>
                <div className="rounded-xl border border-border bg-background p-4">
                  <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Crowd Chant</div>
                  <div className="mt-1 font-display text-xl text-crimson">{mascot.chant}</div>
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Stance variations</div>
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {stances.map((s) => (
                    <button
                      key={s}
                      onClick={() => setMascot({ ...mascot, stance: s })}
                      className={`aspect-square overflow-hidden rounded-lg border p-2 transition ${
                        mascot.stance === s ? "border-primary ring-2 ring-ring/40" : "border-border hover:border-foreground/30"
                      }`}
                      aria-label={`Stance ${s}`}
                    >
                      <MascotArt stance={s} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button onClick={regen} disabled={loading} className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60">
                  <Sparkles className="h-4 w-4" /> {loading ? "Generating…" : "Generate Mascot"}
                </button>
                <button onClick={() => setMascot({ ...mascot, stance: stances[(stances.indexOf(mascot.stance) + 1) % stances.length] })} className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-4 py-2.5 text-sm font-semibold hover:bg-accent">
                  <Shuffle className="h-4 w-4" /> Shuffle Style
                </button>
                <button onClick={() => { setFav((f) => !f); toast(fav ? "Removed from favorites" : "Saved to favorites"); }} className={`inline-flex items-center gap-2 rounded-md border px-4 py-2.5 text-sm font-semibold transition ${fav ? "border-crimson bg-crimson text-crimson-foreground" : "border-border bg-surface hover:bg-accent"}`}>
                  <Heart className={`h-4 w-4 ${fav ? "fill-current" : ""}`} /> {fav ? "Saved" : "Save Favorite"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
