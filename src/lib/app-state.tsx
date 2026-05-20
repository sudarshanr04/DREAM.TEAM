import { createContext, useContext, useMemo, useState, ReactNode } from "react";
import type { Anthem, FranchiseInput, Identity, Jersey, Mascot, Player } from "./mock";
import { DEMO_FRANCHISE, generateSquad } from "./mock";

type State = {
  form: FranchiseInput;
  setForm: (f: Partial<FranchiseInput>) => void;
  resetForm: () => void;
  identity: Identity | null;
  setIdentity: (i: Identity | null) => void;
  jerseyHome: Jersey | null;
  jerseyAway: Jersey | null;
  setJersey: (kind: "home" | "away", j: Jersey) => void;
  mascot: Mascot | null;
  setMascot: (m: Mascot | null) => void;
  anthem: Anthem | null;
  setAnthem: (a: Anthem | null) => void;
  squad: Player[];
  setSquad: (p: Player[]) => void;
  loadDemo: () => Promise<void>;
};

const initial: FranchiseInput = {
  teamName: "",
  city: "",
  ethos: "",
  primary: "#0b3a8c",
  secondary: "#e11d48",
  mascotStyle: "Mythic beast",
  anthemVibe: "Anthemic",
  strategy: "Powerplay assault",
};

const Ctx = createContext<State | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [form, setFormState] = useState<FranchiseInput>(initial);
  const [identity, setIdentity] = useState<Identity | null>(null);
  const [jerseyHome, setHome] = useState<Jersey | null>(null);
  const [jerseyAway, setAway] = useState<Jersey | null>(null);
  const [mascot, setMascot] = useState<Mascot | null>(null);
  const [anthem, setAnthem] = useState<Anthem | null>(null);
  const [squad, setSquad] = useState<Player[]>([]);

  const value = useMemo<State>(
    () => ({
      form,
      setForm: (f) => setFormState((prev) => ({ ...prev, ...f })),
      resetForm: () => setFormState(initial),
      identity, setIdentity,
      jerseyHome, jerseyAway,
      setJersey: (k, j) => (k === "home" ? setHome(j) : setAway(j)),
      mascot, setMascot,
      anthem, setAnthem,
      squad, setSquad,
      loadDemo: async () => {
        setIdentity(DEMO_FRANCHISE.identity);
        setHome(DEMO_FRANCHISE.jerseyHome);
        setAway(DEMO_FRANCHISE.jerseyAway);
        setMascot(DEMO_FRANCHISE.mascot);
        setAnthem(DEMO_FRANCHISE.anthem);
        const s = await generateSquad();
        setSquad(s);
      },
    }),
    [form, identity, jerseyHome, jerseyAway, mascot, anthem, squad],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp outside provider");
  return v;
}
