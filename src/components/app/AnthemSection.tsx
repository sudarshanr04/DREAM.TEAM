import { useState } from "react";
import { Copy, Music, RefreshCcw, Volume2 } from "lucide-react";
import { useApp } from "@/lib/app-state";
import { generateAnthem } from "@/lib/mock";
import { SectionHeader } from "./SectionHeader";
import { EmptyState } from "./Identity";
import { toast } from "sonner";

export function AnthemSection() {
  const { anthem, setAnthem, form } = useApp();
  const [loading, setLoading] = useState(false);

  const regen = async () => {
    setLoading(true);
    const a = await generateAnthem(form);
    setAnthem(a);
    setLoading(false);
    toast("Anthem regenerated");
  };

  const copy = async () => {
    if (!anthem) return;
    await navigator.clipboard.writeText(
      `${anthem.title}\n\n${anthem.verses.join("\n\n")}\n\nChorus:\n${anthem.chorus}`,
    );
    toast.success("Lyrics copied");
  };

  return (
    <section id="anthem" className="border-b border-border bg-surface/30 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader eyebrow="Step 05" title="Anthem Generator" kicker="Stadium chants written with a hook. Wire Suno or Udio later for the full track." />

        {!anthem ? (
          <EmptyState message="No anthem yet — generate the team to unlock the chant." />
        ) : (
          <div className="mt-10 grid gap-6 lg:grid-cols-[1.2fr,1fr]">
            <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Anthem</div>
                  <h3 className="font-display text-3xl sm:text-4xl">{anthem.title}</h3>
                </div>
                <Music className="h-6 w-6 text-crimson" />
              </div>
              <div className="mt-5 flex flex-wrap gap-1.5">
                {anthem.tones.map((t) => (
                  <span key={t} className="rounded-full border border-border bg-background px-2.5 py-1 text-[10px] uppercase tracking-wider">{t}</span>
                ))}
              </div>
              <div className="mt-6 space-y-5">
                {anthem.verses.map((v, i) => (
                  <div key={i} className="rounded-xl border border-border bg-background p-4">
                    <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Verse {i + 1}</div>
                    <pre className="mt-2 whitespace-pre-wrap font-sans text-sm leading-relaxed">{v}</pre>
                  </div>
                ))}
                <div className="rounded-xl border border-crimson/50 bg-gradient-to-br from-[color-mix(in_oklab,var(--crimson)_18%,var(--surface))] to-surface p-4">
                  <div className="text-[10px] uppercase tracking-widest text-crimson">Chorus hook</div>
                  <pre className="mt-2 whitespace-pre-wrap font-display text-2xl leading-snug">{anthem.chorus}</pre>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                <button onClick={regen} disabled={loading} className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60">
                  <RefreshCcw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Generate Lyrics
                </button>
                <button onClick={copy} className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-4 py-2.5 text-sm font-semibold hover:bg-accent">
                  <Copy className="h-4 w-4" /> Copy Lyrics
                </button>
                <button onClick={regen} className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-4 py-2.5 text-sm font-semibold hover:bg-accent">
                  <RefreshCcw className="h-4 w-4" /> Regenerate
                </button>
              </div>
            </div>

            <div className="space-y-4 rounded-2xl border border-border bg-surface p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-crimson text-primary-foreground">
                  <Volume2 className="h-6 w-6" />
                </div>
                <div>
                  <div className="font-display text-xl">Audio workflow</div>
                  <div className="text-xs text-muted-foreground">Coming in v2 — Suno / Udio integration</div>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                The anthem lyrics generator is ready to forward structured prompts to an audio model.
                We render a chorus hook, tone tags, and verse blocks so a downstream service can compose
                a stadium-ready track.
              </p>
              <button onClick={() => toast("Audio workflow placeholder — backend pending")} className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-border bg-background px-4 py-3 text-sm font-semibold text-muted-foreground hover:bg-accent">
                Open audio workflow
              </button>
              <div className="rounded-md border border-border bg-background p-3 text-[11px] text-muted-foreground">
                Note: audio generation integration can be connected later — UI fields, tones, and chorus
                blocks are already structured for Suno/Udio prompt construction.
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
