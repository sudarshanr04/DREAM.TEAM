import { useState } from "react";
import { Download, RefreshCcw, Repeat } from "lucide-react";
import { useApp } from "@/lib/app-state";
import { generateJersey, type Jersey } from "@/lib/mock";
import { SectionHeader } from "./SectionHeader";
import { JerseyMock } from "./JerseyMock";
import { EmptyState } from "./Identity";
import { toast } from "sonner";

const patterns: Jersey["pattern"][] = ["chevron", "stripes", "shards", "solid", "gradient"];

export function JerseyStudio() {
  const { jerseyHome, jerseyAway, setJersey, form } = useApp();
  const [tab, setTab] = useState<"home" | "away">("home");
  const [view, setView] = useState<"front" | "back">("front");
  const [loading, setLoading] = useState(false);
  const jersey = tab === "home" ? jerseyHome : jerseyAway;

  const regen = async () => {
    if (!jersey) return;
    setLoading(true);
    try {
      const j = await generateJersey({
        ...form,
        primary: jersey.primary,
        secondary: jersey.secondary,
        pattern: jersey.pattern,
      }, tab);
      setJersey(tab, j);
      toast.success("New jersey design generated");
    } catch (e: any) {
      toast.error("Failed to generate jersey: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  const updatePattern = (p: Jersey["pattern"]) => {
    if (!jersey) return;
    setJersey(tab, { ...jersey, pattern: p });
  };

  const updateColor = (k: "primary" | "secondary", v: string) => {
    if (!jersey) return;
    setJersey(tab, { ...jersey, [k]: v });
  };

  const download = () => toast("Mockup queued — full PNG export wires in when backend lands");

  return (
    <section id="jersey" className="border-b border-border bg-surface/30 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader eyebrow="Step 03" title="Jersey Studio" kicker="Home & away kits, pattern and palette controls, front/back views." />

        <div className="mt-8 flex items-center gap-2 rounded-lg border border-border bg-surface p-1 sm:w-fit">
          {(["home", "away"] as const).map((k) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={`flex-1 rounded-md px-4 py-2 text-sm font-semibold capitalize transition sm:flex-none ${
                tab === k ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent"
              }`}
            >
              {k} jersey
            </button>
          ))}
        </div>

        {!jersey ? (
          <EmptyState message="Generate the team or load the demo to unlock the kit studio." />
        ) : (
          <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr,1fr]">
            <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-[color-mix(in_oklab,var(--primary)_18%,var(--surface))] to-surface p-6 sm:p-8 flex flex-col justify-between min-h-[400px]">
              <div className="absolute inset-0 stadium-grid opacity-30" aria-hidden />
              
              {loading ? (
                <div className="flex-1 flex flex-col items-center justify-center space-y-4 py-8">
                  <div className="h-64 w-64 rounded-2xl border border-dashed border-muted-foreground/30 flex items-center justify-center animate-pulse bg-muted/20">
                    <RefreshCcw className="h-8 w-8 text-muted-foreground animate-spin" />
                  </div>
                  <div className="text-xs uppercase tracking-widest text-muted-foreground animate-pulse">
                    Rendering custom apparel concept art...
                  </div>
                </div>
              ) : (
                <>
                  <div className="relative mx-auto aspect-square max-w-md w-full flex items-center justify-center">
                    {jersey.imageUrl ? (
                      <div className="relative group w-full flex flex-col items-center justify-center">
                        <img 
                          src={jersey.imageUrl} 
                          alt={`${jersey.name} Jersey Kit`} 
                          className="mx-auto max-h-[320px] rounded-xl object-cover shadow-2xl transition duration-500 hover:scale-105"
                          loading="lazy"
                        />
                        <button
                          onClick={() => setJersey(tab, { ...jersey, imageUrl: undefined })}
                          className="absolute top-2 right-2 rounded bg-black/60 hover:bg-black px-2 py-1 text-[10px] font-bold text-white transition z-10"
                        >
                          Show SVG Mock
                        </button>
                      </div>
                    ) : (
                      <JerseyMock jersey={jersey} view={view} />
                    )}
                  </div>
                  <div className="relative mt-4 flex flex-wrap items-center justify-between gap-3 w-full">
                    <div className="text-xs uppercase tracking-widest text-muted-foreground">
                      {jersey.fabric} · {jersey.pattern}
                    </div>
                    {!jersey.imageUrl && (
                      <button onClick={() => setView((v) => (v === "front" ? "back" : "front"))} className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-3 py-2 text-xs font-semibold hover:bg-accent">
                        <Repeat className="h-3.5 w-3.5" /> Toggle {view === "front" ? "back" : "front"}
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>

            <div className="space-y-5 rounded-2xl border border-border bg-surface p-6 sm:p-8">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Colors</div>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <ColorSwatch label="Primary" value={jersey.primary} onChange={(v) => updateColor("primary", v)} />
                  <ColorSwatch label="Secondary" value={jersey.secondary} onChange={(v) => updateColor("secondary", v)} />
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Pattern</div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {patterns.map((p) => (
                    <button
                      key={p}
                      onClick={() => updatePattern(p)}
                      className={`rounded-full border px-3 py-1.5 text-xs font-semibold capitalize transition ${
                        jersey.pattern === p ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:bg-accent"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-border bg-background p-3">
                  <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Fabric</div>
                  <div className="mt-1 font-display text-lg">{jersey.fabric}</div>
                </div>
                <div className="rounded-lg border border-border bg-background p-3">
                  <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Wordmark</div>
                  <div className="mt-1 font-display text-lg">{jersey.name} · {jersey.number}</div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <button onClick={regen} disabled={loading} className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60">
                  <RefreshCcw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Regenerate Design
                </button>
                <button onClick={download} className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-4 py-2.5 text-sm font-semibold hover:bg-accent">
                  <Download className="h-4 w-4" /> Download Mockup
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function ColorSwatch({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="mt-2 flex items-center gap-2 rounded-md border border-border bg-background p-2">
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="h-8 w-10 cursor-pointer rounded" />
        <span className="text-xs font-mono">{value}</span>
      </div>
    </label>
  );
}
