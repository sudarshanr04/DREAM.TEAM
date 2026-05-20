import { Bot, Brain, Image as Img, Music2, Shield, Sparkles } from "lucide-react";
import { SectionHeader } from "./SectionHeader";

const cards = [
  { icon: Bot, name: "OpenAI", role: "Branding · backstory · lyrics", status: "Connect later" },
  { icon: Brain, name: "Anthropic", role: "Longform structured outputs", status: "Connect later" },
  { icon: Sparkles, name: "Gemini", role: "Variation & alt-takes", status: "Connect later" },
  { icon: Img, name: "Image Model API", role: "Jersey · mascot · headshots", status: "Backend pending" },
  { icon: Music2, name: "Suno / Udio", role: "Anthem audio production", status: "Backend pending" },
  { icon: Shield, name: "Moderation & Upscaler", role: "Asset pipeline polish", status: "Optional" },
];

export function Integrations() {
  return (
    <section id="integrations" className="border-b border-border py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader eyebrow="Roadmap" title="LLM + Media API Integrations Ready" kicker="The UI is provider-agnostic. Drop in a key, swap the mock function, and the same screens light up with real generations." />

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((c) => (
            <div key={c.name} className="group relative overflow-hidden rounded-2xl border border-border bg-surface p-5 transition hover:-translate-y-0.5 hover:border-foreground/30">
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-crimson text-primary-foreground">
                  <c.icon className="h-5 w-5" />
                </div>
                <span className="rounded-full border border-dashed border-border bg-background px-2 py-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">
                  {c.status}
                </span>
              </div>
              <div className="mt-4 font-display text-2xl">{c.name}</div>
              <div className="text-sm text-muted-foreground">{c.role}</div>
            </div>
          ))}
        </div>
        <p className="mt-6 text-center text-xs text-muted-foreground">
          No real API keys ship with this build. Mock generators sit behind a clean interface so providers can be added without UI churn.
        </p>
      </div>
    </section>
  );
}
