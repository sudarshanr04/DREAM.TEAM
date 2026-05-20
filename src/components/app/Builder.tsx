import { useState } from "react";
import { Shuffle, Sparkles, RefreshCcw } from "lucide-react";
import { useApp } from "@/lib/app-state";
import { generateAnthem, generateIdentity, generateJersey, generateMascot, generateSquad, randomizeForm } from "@/lib/mock";
import { SectionHeader } from "./SectionHeader";
import { toast } from "sonner";

const mascotStyles = ["Mythic beast", "Street fighter", "Royal warrior", "Animal totem"];
const anthemVibes = ["Aggressive", "Anthemic", "Folk-rock", "Stadium-EDM"];
const strategies = ["Powerplay assault", "Middle-overs squeeze", "Death-overs specialists", "Mystery spin core"];

export function Builder() {
  const { form, setForm, resetForm, setIdentity, setJersey, setMascot, setAnthem, setSquad } = useApp();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.teamName.trim()) e.teamName = "Team name is required";
    if (!form.city.trim()) e.city = "Home city is required";
    if (!form.ethos.trim()) e.ethos = "Tell us the team ethos";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onGenerate = async () => {
    if (!validate()) {
      toast.error("Fill the required fields to generate");
      return;
    }
    setLoading(true);
    try {
      const [id, jh, ja, m, a, sq] = await Promise.all([
        generateIdentity(form),
        generateJersey(form, "home"),
        generateJersey(form, "away"),
        generateMascot(form),
        generateAnthem(form),
        generateSquad(form),
      ]);
      setIdentity(id);
      setJersey("home", jh);
      setJersey("away", ja);
      setMascot(m);
      setAnthem(a);
      setSquad(sq);
      toast.success(`${id.name} generated`);
      setTimeout(() => document.getElementById("identity")?.scrollIntoView({ behavior: "smooth" }), 100);
    } finally {
      setLoading(false);
    }
  };

  return (
    <BuilderInner
      loading={loading}
      errors={errors}
      onGenerate={onGenerate}
    />
  );
}

const inputCls = "w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30";

function Field({
  label, id, children, error,
}: { label: string; id: string; children: React.ReactNode; error?: string }) {
  return (
    <label htmlFor={id} className="block">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
        {error && <span className="text-[11px] text-crimson">{error}</span>}
      </div>
      {children}
    </label>
  );
}

function BuilderInner({
  loading, errors, onGenerate,
}: { loading: boolean; errors: Record<string, string>; onGenerate: () => void }) {
  const { form, setForm, resetForm } = useApp();
  const input = inputCls;

  return (
    <section id="builder" className="border-b border-border bg-surface/30 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader eyebrow="Step 01" title="Franchise Builder" kicker="Define the vision. We generate the identity, the kit, the mascot, the anthem, and the playing XI in one shot." />
        <div className="mt-10 grid gap-6 lg:grid-cols-[1.4fr,1fr]">
          <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Team name *" id="teamName" error={errors.teamName}>
                <input id="teamName" className={input} value={form.teamName} onChange={(e) => setForm({ teamName: e.target.value })} placeholder="Skyline Stormriders" />
              </Field>
              <Field label="Home city *" id="city" error={errors.city}>
                <input id="city" className={input} value={form.city} onChange={(e) => setForm({ city: e.target.value })} placeholder="Bengaluru" />
              </Field>
              <Field label="Team ethos *" id="ethos" error={errors.ethos}>
                <input id="ethos" className={input} value={form.ethos} onChange={(e) => setForm({ ethos: e.target.value })} placeholder="Fearless powerplay aggression" />
              </Field>
              <Field label="Strategy" id="strategy">
                <select id="strategy" className={input} value={form.strategy} onChange={(e) => setForm({ strategy: e.target.value })}>
                  {strategies.map((s) => <option key={s}>{s}</option>)}
                </select>
              </Field>
              <Field label="Primary color" id="primary">
                <div className="flex items-center gap-2">
                  <input type="color" id="primary" className="h-10 w-12 cursor-pointer rounded-md border border-input bg-background" value={form.primary} onChange={(e) => setForm({ primary: e.target.value })} />
                  <input className={input} value={form.primary} onChange={(e) => setForm({ primary: e.target.value })} />
                </div>
              </Field>
              <Field label="Secondary color" id="secondary">
                <div className="flex items-center gap-2">
                  <input type="color" id="secondary" className="h-10 w-12 cursor-pointer rounded-md border border-input bg-background" value={form.secondary} onChange={(e) => setForm({ secondary: e.target.value })} />
                  <input className={input} value={form.secondary} onChange={(e) => setForm({ secondary: e.target.value })} />
                </div>
              </Field>
              <Field label="Mascot style" id="mascot">
                <select id="mascot" className={input} value={form.mascotStyle} onChange={(e) => setForm({ mascotStyle: e.target.value })}>
                  {mascotStyles.map((s) => <option key={s}>{s}</option>)}
                </select>
              </Field>
              <Field label="Anthem vibe" id="anthem">
                <select id="anthem" className={input} value={form.anthemVibe} onChange={(e) => setForm({ anthemVibe: e.target.value })}>
                  {anthemVibes.map((s) => <option key={s}>{s}</option>)}
                </select>
              </Field>
            </div>

            <div className="mt-7 flex flex-wrap gap-2">
              <button
                onClick={onGenerate}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-70"
              >
                <Sparkles className="h-4 w-4" />
                {loading ? "Generating…" : "Generate Team Identity"}
              </button>
              <button
                onClick={() => { setForm(randomizeForm()); setErrors({}); toast("Form randomized"); }}
                className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-4 py-3 text-sm font-semibold transition hover:bg-accent"
              >
                <Shuffle className="h-4 w-4" /> Randomize
              </button>
              <button
                onClick={() => { resetForm(); setErrors({}); }}
                className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-4 py-3 text-sm font-semibold transition hover:bg-accent"
              >
                <RefreshCcw className="h-4 w-4" /> Reset
              </button>
            </div>
          </div>

          {/* Palette preview */}
          <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Live palette preview</div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="aspect-square rounded-xl border border-border" style={{ background: form.primary }} />
              <div className="aspect-square rounded-xl border border-border" style={{ background: form.secondary }} />
            </div>
            <div className="mt-5 rounded-xl border border-border p-4" style={{ background: `linear-gradient(135deg, ${form.primary}, ${form.secondary})` }}>
              <div className="font-display text-2xl text-white drop-shadow">{form.teamName || "Your Franchise"}</div>
              <div className="text-xs uppercase tracking-widest text-white/80">{form.city || "Home City"}</div>
            </div>
            <ul className="mt-5 space-y-2 text-xs text-muted-foreground">
              <li>• Identity, jersey, mascot, anthem & XI generate in parallel</li>
              <li>• Outputs are mock-generated client-side</li>
              <li>• Wiring for OpenAI / Anthropic / Gemini is ready</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
