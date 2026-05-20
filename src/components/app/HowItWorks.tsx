import { SectionHeader } from "./SectionHeader";

const steps = [
  { n: "01", t: "Define vision", d: "Name, city, ethos, palette — the inputs the AI riffs on." },
  { n: "02", t: "Generate identity", d: "Backstory, tagline, traits, stadium, rivalry — all in one shot." },
  { n: "03", t: "Design kit & mascot", d: "Home/away jerseys plus a totem character with a chant." },
  { n: "04", t: "Build the anthem", d: "Verse + hook + tone tags, ready for an audio model." },
  { n: "05", t: "Pick the XI", d: "11 fantasy cards with roles, x-factors and tactical breakdown." },
];

export function HowItWorks() {
  return (
    <section id="how" className="border-b border-border bg-surface/30 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader eyebrow="Flow" title="How it works" kicker="Five moves, one cinematic reveal." />
        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((s) => (
            <li key={s.n} className="relative rounded-xl border border-border bg-surface p-5">
              <div className="font-display text-3xl text-crimson">{s.n}</div>
              <div className="mt-2 font-display text-xl">{s.t}</div>
              <div className="mt-1 text-sm text-muted-foreground">{s.d}</div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
