import { Copy, RefreshCcw, Pencil } from "lucide-react";
import { useState } from "react";
import { useApp } from "@/lib/app-state";
import { generateIdentity } from "@/lib/mock";
import { SectionHeader } from "./SectionHeader";
import { toast } from "sonner";

export function Identity() {
  const { identity, form, setIdentity } = useApp();
  const [loading, setLoading] = useState(false);

  const copy = async () => {
    if (!identity) return;
    await navigator.clipboard.writeText(
      `${identity.name} — ${identity.city}\n${identity.tagline}\n\n${identity.backstory}`,
    );
    toast.success("Identity copied to clipboard");
  };

  const regen = async () => {
    setLoading(true);
    const id = await generateIdentity(form);
    setIdentity(id);
    setLoading(false);
    toast("Identity regenerated");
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
              <p className="mt-5 text-sm leading-relaxed text-muted-foreground">{identity.backstory}</p>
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
