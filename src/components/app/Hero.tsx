import { ArrowRight, PlayCircle, Sparkles } from "lucide-react";
import { useApp } from "@/lib/app-state";
import { toast } from "sonner";

export function Hero() {
  const { loadDemo, identity } = useApp();
  return (
    <section id="top" className="relative overflow-hidden border-b border-border">
      <div className="absolute inset-0 spotlight opacity-60" aria-hidden />
      <div className="absolute inset-x-0 bottom-0 h-24 pitch-stripes opacity-30" aria-hidden />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr,0.9fr] lg:py-24">
        <div>
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-surface/80 px-3 py-1 text-xs text-muted-foreground backdrop-blur">
            <Sparkles className="h-3 w-3 text-gold" />
            Hackathon Build · AI-powered franchise studio
          </div>
          <h1 className="font-display text-5xl leading-[0.95] tracking-wide sm:text-6xl md:text-7xl lg:text-[88px]">
            Build Your Own
            <span className="block bg-gradient-to-r from-[var(--primary)] via-foreground to-[var(--crimson)] bg-clip-text text-transparent">
              IPL Team.
            </span>
          </h1>
          <p className="mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">
            From the franchise crest to the playing XI — generate a complete cricket identity in one
            cinematic flow. Branding, jerseys, mascot, anthem, squad. Built for judges. Wired for APIs.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="#builder"
              className="inline-flex items-center gap-2 rounded-md bg-crimson px-5 py-3 text-sm font-semibold text-crimson-foreground transition hover:opacity-90"
            >
              Start Building <ArrowRight className="h-4 w-4" />
            </a>
            <button
              onClick={async () => {
                await loadDemo();
                toast.success("Demo team loaded — Skyline Stormriders");
                document.getElementById("identity")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-5 py-3 text-sm font-semibold text-foreground transition hover:bg-accent"
            >
              <PlayCircle className="h-4 w-4" /> View Demo Team
            </button>
          </div>
          <dl className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              ["Franchise", identity?.name ?? "Skyline Stormriders"],
              ["City", identity?.city ?? "Bengaluru"],
              ["Mascot", "Vajra"],
              ["Power", `${identity?.powerRating ?? 91}`],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg border border-border bg-surface/80 p-3 backdrop-blur">
                <dt className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{k}</dt>
                <dd className="mt-1 truncate font-display text-xl">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Visual hero card */}
        <div className="relative">
          <div className="relative mx-auto aspect-[4/5] max-w-md overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-[color-mix(in_oklab,var(--primary)_30%,var(--surface))] to-[color-mix(in_oklab,var(--crimson)_22%,var(--surface))] shadow-2xl">
            <div className="absolute inset-0 stadium-grid opacity-40" aria-hidden />
            <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
              <div className="rounded-md bg-background/70 px-2 py-1 text-[10px] font-semibold uppercase tracking-widest backdrop-blur">
                Live Preview
              </div>
              <div className="rounded-md bg-gold px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-gold-foreground">
                Power 91
              </div>
            </div>
            <div className="absolute inset-x-0 bottom-0 p-5">
              <div className="text-xs uppercase tracking-[0.2em] text-foreground/60">Bengaluru</div>
              <div className="font-display text-5xl leading-none">SKYLINE</div>
              <div className="font-display text-4xl leading-none text-crimson">STORMRIDERS</div>
              <div className="mt-3 text-sm text-muted-foreground">"Bowled by belief. Built by fire."</div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {["Fearless", "Tactical", "Explosive"].map((t) => (
                  <span key={t} className="rounded-full border border-border bg-background/60 px-2 py-0.5 text-[10px] uppercase tracking-wider backdrop-blur">
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <svg viewBox="0 0 200 200" className="absolute right-6 top-1/2 h-40 -translate-y-1/2 opacity-90">
              <defs>
                <linearGradient id="heroLogo" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="var(--gold)" />
                  <stop offset="100%" stopColor="var(--crimson)" />
                </linearGradient>
              </defs>
              <path d="M100 10 L180 50 V110 C180 150 140 180 100 190 C60 180 20 150 20 110 V50 Z" fill="url(#heroLogo)" opacity="0.95" />
              <path d="M70 80 L100 70 L130 80 L120 130 L100 120 L80 130 Z" fill="var(--background)" opacity="0.95" />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
