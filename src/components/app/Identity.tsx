import { Copy, RefreshCcw, Pencil } from "lucide-react";
import { useState } from "react";
import { useApp } from "@/lib/app-state";
import { generateIdentity, generateTeamDescription } from "@/lib/mock";
import { SectionHeader } from "./SectionHeader";
import { toast } from "sonner";

export function Identity() {
  const { identity, form, setIdentity } = useApp();
  const [loading, setLoading] = useState(false);
  const [loadingDesc, setLoadingDesc] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [tempBackstory, setTempBackstory] = useState("");

  const copy = async () => {
    if (!identity) return;
    await navigator.clipboard.writeText(
      `${identity.name} — ${identity.city}\n${identity.tagline}\n\n${identity.backstory}`,
    );
    toast.success("Identity copied to clipboard");
  };

  const regen = async () => {
    setLoading(true);
    try {
      const id = await generateIdentity(form);
      setIdentity(id);
      toast.success("Identity regenerated");
    } catch (e: any) {
      toast.error("Failed to regenerate identity");
    } finally {
      setLoading(false);
    }
  };

  const regenDescription = async () => {
    if (!identity) return;
    setLoadingDesc(true);
    try {
      const res = await generateTeamDescription({
        teamName: identity.name,
        city: identity.city,
        ethos: form.ethos,
        tagline: identity.tagline,
        motto: identity.motto,
      });
      setIdentity({ ...identity, backstory: res.description });
      toast.success("Franchise description regenerated");
    } catch (e: any) {
      toast.error("Failed to regenerate description");
    } finally {
      setLoadingDesc(false);
    }
  };

  return (
    <section id="identity" className="border-b border-border py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader eyebrow="Step 02" title="Team Identity" kicker="Franchise name, tagline, backstory, brand traits, fanbase — produced with one prompt." />

        {!identity ? (
          <EmptyState message="Generate or load the demo team to see the franchise identity reveal." />
        ) : (
          <div className="mt-10 grid gap-6 lg:grid-cols-3 animate-in fade-in-50 duration-500">
            <div className="lg:col-span-2 rounded-2xl border border-border bg-surface p-6 sm:p-8">
              <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">{identity.city} · Power {identity.powerRating}</div>
              <h3 className="mt-1 font-display text-4xl sm:text-5xl">{identity.name}</h3>
              <p className="mt-2 text-lg italic text-crimson">"{identity.tagline}"</p>
              
              {/* Editable Team Description Box */}
              <div className="mt-5 border border-border bg-background/50 rounded-xl p-4 relative">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] uppercase tracking-[0.18em] font-semibold text-muted-foreground">Franchise Description</span>
                  {!isEditing && (
                    <div className="flex items-center gap-3">
                      <button
                        onClick={regenDescription}
                        disabled={loadingDesc}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline disabled:opacity-50"
                        title="Regenerate only this description"
                      >
                        <RefreshCcw className={`h-3 w-3 ${loadingDesc ? "animate-spin" : ""}`} /> Regenerate
                      </button>
                      <button
                        onClick={() => {
                          setTempBackstory(identity.backstory);
                          setIsEditing(true);
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
                      >
                        <Pencil className="h-3 w-3" /> Edit
                      </button>
                    </div>
                  )}
                </div>
                
                {isEditing ? (
                  <div className="space-y-3">
                    <textarea
                      className="w-full min-h-[100px] rounded-lg border border-input bg-background p-3 text-sm text-foreground outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30"
                      value={tempBackstory}
                      onChange={(e) => setTempBackstory(e.target.value)}
                      placeholder="Enter team description..."
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setIdentity({ ...identity, backstory: tempBackstory });
                          setIsEditing(false);
                          toast.success("Description updated");
                        }}
                        className="rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:opacity-90"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setIsEditing(false)}
                        className="rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-semibold hover:bg-accent"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm leading-relaxed text-muted-foreground">{identity.backstory}</p>
                )}
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {identity.traits.map((t) => (
                  <span key={t} className="rounded-full border border-border bg-background px-3 py-1 text-xs uppercase tracking-wider">{t}</span>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                <button onClick={copy} className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-3 py-2 text-xs font-semibold transition hover:bg-accent">
                  <Copy className="h-3.5 w-3.5" /> Copy
                </button>
                <button onClick={regen} disabled={loading} className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-3 py-2 text-xs font-semibold transition hover:bg-accent disabled:opacity-60">
                  <RefreshCcw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> {loading ? "Regenerating" : "Regenerate"}
                </button>
                <a href="#builder" className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-3 py-2 text-xs font-semibold transition hover:bg-accent">
                  <Pencil className="h-3.5 w-3.5" /> Edit inputs
                </a>
              </div>
            </div>
            <div className="grid gap-3">
              <Stat label="Home Stadium" value={identity.stadium} />
              <Stat label="Fan Nickname" value={identity.fanNickname} />
              <Stat label="Heritage Rivalry" value={identity.rival} />
              <Stat label="Team Motto" value={identity.motto} accent />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={`rounded-xl border border-border p-4 ${accent ? "bg-gradient-to-br from-[color-mix(in_oklab,var(--crimson)_20%,var(--surface))] to-surface" : "bg-surface"}`}>
      <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{label}</div>
      <div className="mt-1 font-display text-2xl">{value}</div>
    </div>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="mt-10 rounded-2xl border border-dashed border-border bg-surface/50 p-10 text-center">
      <p className="text-sm text-muted-foreground">{message}</p>
      <a href="#builder" className="mt-4 inline-block rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90">
        Go to Builder
      </a>
    </div>
  );
}
