import { useState } from "react";
import { Shuffle, Sparkles, RefreshCcw } from "lucide-react";
import { useApp } from "@/lib/app-state";
import { generateAnthem, generateIdentity, generateJersey, generateMascot, generateSquad, randomizeForm } from "@/lib/mock";
import { SectionHeader } from "./SectionHeader";
import { toast } from "sonner";

const mascotStyles = ["Mythic beast", "Street fighter", "Royal warrior", "Animal totem"];
const anthemVibes = ["Aggressive", "Anthemic", "Folk-rock", "Stadium-EDM"];
const strategies = ["Powerplay assault", "Middle-overs squeeze", "Death-overs specialists", "Mystery spin core"];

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


export function Builder() {
  const { form, setForm, resetForm, setIdentity, setJersey, setMascot, setAnthem, setSquad } = useApp();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState("");
  
  // Name generation state
  const [nameMode, setNameMode] = useState<"manual" | "ai">("manual");
  const [nameOptions, setNameOptions] = useState<string[]>([]);
  const [generatingNames, setGeneratingNames] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.teamName.trim()) e.teamName = "Team name is required";
    if (!form.city.trim()) e.city = "Home city is required";
    if (!form.ethos.trim()) e.ethos = "Tell us the team ethos";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleGenerateNames = async () => {
    if (!form.city.trim()) {
      setErrors(prev => ({ ...prev, city: "Home city is required" }));
      toast.error("Specify home city to generate names");
      return;
    }
    if (!form.ethos.trim()) {
      setErrors(prev => ({ ...prev, ethos: "Team ethos is required" }));
      toast.error("Specify team ethos to generate names");
      return;
    }
    setGeneratingNames(true);
    try {
      const res = await generateTeamNames({
        city: form.city,
        ethos: form.ethos,
        mascotStyle: form.mascotStyle,
        colors: [form.primary, form.secondary]
      });
      setNameOptions(res.names);
      if (res.names.length > 0) {
        setForm({ teamName: res.names[0] });
        toast.success("Name options generated");
      }
    } catch (err: any) {
      toast.error("Failed to generate names. Check API settings.");
    } finally {
      setGeneratingNames(false);
    }
  };

  const onGenerate = async () => {
    if (!validate()) {
      toast.error("Fill the required fields to generate");
      return;
    }
    setLoading(true);
    try {
      // 1. Story/Backstory
      setLoadingStep("Writing franchise story...");
      const id = await generateIdentity(form);
      setIdentity(id);

      // 2. Home Jersey
      setLoadingStep("Designing home kit...");
      const jh = await generateJersey(form, "home");
      setJersey("home", jh);

      // 3. Away Jersey
      setLoadingStep("Designing away kit...");
      const ja = await generateJersey(form, "away");
      setJersey("away", ja);

      // 4. Mascot
      setLoadingStep("Creating mascot...");
      const m = await generateMascot(form);
      setMascot(m);

      // 5. Anthem
      setLoadingStep("Writing anthem lyrics...");
      const a = await generateAnthem(form);
      setAnthem(a);

      // 6. Squad
      setLoadingStep("Building playing XI squad...");
      const sq = await generateSquad(form);
      setSquad(sq);

      toast.success(`${id.name} generated successfully!`);
      setTimeout(() => document.getElementById("identity")?.scrollIntoView({ behavior: "smooth" }), 300);
    } catch (error: any) {
      toast.error(error.message || "Failed to generate franchise details");
    } finally {
      setLoading(false);
      setLoadingStep("");
    }
  };

  const input = "w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30";

  return (
    <section id="builder" className="border-b border-border bg-surface/30 py-16 sm:py-20 relative">
      {/* Loading Overlay */}
      {loading && (
        <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center min-h-[500px]">
          <div className="flex flex-col items-center max-w-md text-center p-6 bg-surface border border-border rounded-2xl shadow-xl animate-in fade-in zoom-in duration-300">
            <div className="relative flex h-16 w-16 items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-t-2 border-primary"></div>
              <Sparkles className="absolute h-5 w-5 text-primary animate-pulse" />
            </div>
            <h3 className="mt-6 text-lg font-bold text-foreground font-display">Generating Franchise</h3>
            <p className="mt-2 text-sm text-muted-foreground animate-pulse">{loadingStep || "Starting generation pipeline..."}</p>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader eyebrow="Step 01" title="Franchise Builder" kicker="Define the vision. We generate the identity, the kit, the mascot, the anthem, and the playing XI in one shot." />
        <div className="mt-10 grid gap-6 lg:grid-cols-[1.4fr,1fr]">
          <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
            <div className="grid gap-5 sm:grid-cols-2">
              
              {/* City Input First (Important since AI Name generation relies on City) */}
              <Field label="Home city *" id="city" error={errors.city}>
                <input id="city" className={input} value={form.city} onChange={(e) => setForm({ city: e.target.value })} placeholder="Bengaluru" />
              </Field>

              {/* Team Ethos Second */}
              <Field label="Team ethos *" id="ethos" error={errors.ethos}>
                <input id="ethos" className={input} value={form.ethos} onChange={(e) => setForm({ ethos: e.target.value })} placeholder="Fearless powerplay aggression" />
              </Field>

              {/* Team Name Mode Toggle & Input */}
              <div className="sm:col-span-2 border border-border bg-surface/50 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Team Name Mode</span>
                  <div className="flex rounded-md bg-accent p-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setNameMode("manual")}
                      className={`rounded px-2.5 py-1 font-medium transition ${nameMode === "manual" ? "bg-background text-foreground shadow" : "text-muted-foreground hover:text-foreground"}`}
                    >
                      Manual Input
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNameMode("ai");
                        if (nameOptions.length === 0) {
                          handleGenerateNames();
                        }
                      }}
                      className={`rounded px-2.5 py-1 font-medium transition ${nameMode === "ai" ? "bg-background text-foreground shadow" : "text-muted-foreground hover:text-foreground"}`}
                    >
                      AI Generated
                    </button>
                  </div>
                </div>

                {nameMode === "manual" ? (
                  <Field label="Team name *" id="teamName" error={errors.teamName}>
                    <input id="teamName" className={input} value={form.teamName} onChange={(e) => setForm({ teamName: e.target.value })} placeholder="Skyline Stormriders" />
                  </Field>
                ) : (
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <input
                          id="teamName"
                          className={`${input} bg-accent/40`}
                          value={form.teamName}
                          readOnly
                          placeholder="Select an AI generated name below"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleGenerateNames}
                        disabled={generatingNames}
                        className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-2 text-sm font-semibold transition hover:bg-accent disabled:opacity-50"
                        title="Regenerate Team Names"
                      >
                        <RefreshCcw className={`h-4 w-4 ${generatingNames ? "animate-spin" : ""}`} />
                        {nameOptions.length === 0 ? "Generate" : "Regenerate"}
                      </button>
                    </div>

                    {nameOptions.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">Pick a Franchise Name:</div>
                        <div className="flex flex-wrap gap-2">
                          {nameOptions.map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setForm({ teamName: opt })}
                              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition ${form.teamName === opt ? "bg-primary border-primary text-primary-foreground scale-[1.03]" : "bg-background border-border text-foreground hover:bg-accent"}`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <Field label="Strategy" id="strategy">
                <select id="strategy" className={input} value={form.strategy} onChange={(e) => setForm({ strategy: e.target.value })}>
                  {strategies.map((s) => <option key={s}>{s}</option>)}
                </select>
              </Field>

              <Field label="Mascot style" id="mascot">
                <select id="mascot" className={input} value={form.mascotStyle} onChange={(e) => setForm({ mascotStyle: e.target.value })}>
                  {mascotStyles.map((s) => <option key={s}>{s}</option>)}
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

              <div className="sm:col-span-2">
                <Field label="Anthem vibe" id="anthem">
                  <select id="anthem" className={input} value={form.anthemVibe} onChange={(e) => setForm({ anthemVibe: e.target.value })}>
                    {anthemVibes.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </Field>
              </div>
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
          <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Live palette preview</div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="aspect-square rounded-xl border border-border" style={{ background: form.primary }} />
                <div className="aspect-square rounded-xl border border-border" style={{ background: form.secondary }} />
              </div>
              <div className="mt-5 rounded-xl border border-border p-4" style={{ background: `linear-gradient(135deg, ${form.primary}, ${form.secondary})` }}>
                <div className="font-display text-2xl text-white drop-shadow font-bold">{form.teamName || "Your Franchise"}</div>
                <div className="text-xs uppercase tracking-widest text-white/80 font-semibold">{form.city || "Home City"}</div>
              </div>
            </div>
            <ul className="mt-5 space-y-2 text-xs text-muted-foreground border-t border-border pt-4">
              <li>• Identity, jersey, mascot, anthem & XI generate sequentially</li>
              <li>• Real-time AI integrations via serverless backend</li>
              <li>• Fully modular provider switching enabled</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
