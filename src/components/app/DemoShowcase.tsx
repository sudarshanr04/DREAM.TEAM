import { useApp } from "@/lib/app-state";
import { SectionHeader } from "./SectionHeader";
import { toast } from "sonner";

export function DemoShowcase() {
  const { loadDemo } = useApp();
  return (
    <section id="demo" className="border-b border-border py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader eyebrow="Showcase" title="Meet the Skyline Stormriders" kicker="A fully pre-built example so judges can see the entire flow in one click." />

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { k: "Franchise", v: "Skyline Stormriders" },
            { k: "City", v: "Bengaluru" },
            { k: "Mascot", v: "Vajra · Roar stance" },
            { k: "Captain", v: "Arjun Sharma" },
            { k: "Stadium", v: "Skyline Arena" },
            { k: "Power", v: "91 / 100" },
            { k: "Strategy", v: "Powerplay assault" },
            { k: "Anthem", v: "Rise of the Roar" },
          ].map((s) => (
            <div key={s.k} className="rounded-xl border border-border bg-surface p-4">
              <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{s.k}</div>
              <div className="mt-1 font-display text-xl">{s.v}</div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          <button
            onClick={async () => {
              await loadDemo();
              toast.success("Demo team loaded");
              document.getElementById("identity")?.scrollIntoView({ behavior: "smooth" });
            }}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            Load Demo Team
          </button>
          <a href="#builder" className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-5 py-3 text-sm font-semibold hover:bg-accent">
            Build Your Own
          </a>
        </div>
      </div>
    </section>
  );
}
