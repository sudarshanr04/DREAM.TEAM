// Mock data + generators. Designed so a real LLM/image API can replace these later
// without touching UI components. All functions return promises with simulated latency.

export type FranchiseInput = {
  teamName: string;
  city: string;
  ethos: string;
  primary: string;
  secondary: string;
  mascotStyle: string;
  anthemVibe: string;
  strategy: string;
};

export type Identity = {
  name: string;
  city: string;
  tagline: string;
  backstory: string;
  traits: string[];
  stadium: string;
  fanNickname: string;
  rival: string;
  motto: string;
  powerRating: number;
};

export type Jersey = {
  primary: string;
  secondary: string;
  pattern: "stripes" | "chevron" | "shards" | "solid" | "gradient";
  fabric: string;
  name: string;
  number: string;
};

export type Mascot = {
  name: string;
  personality: string;
  signatureMove: string;
  chant: string;
  stance: "roar" | "leap" | "guard" | "celebrate";
};

export type Anthem = {
  title: string;
  verses: string[];
  chorus: string;
  tones: string[];
};

export type Player = {
  id: string;
  name: string;
  role: PlayerRole;
  battingStyle: string;
  bowlingStyle: string;
  nation: string;
  xFactor: string;
  bio: string;
  rating: number;
  stats: { bat: number; bowl: number; field: number };
  isCaptain?: boolean;
  isViceCaptain?: boolean;
  initials: string;
  accent: string;
};

export type PlayerRole =
  | "Opener"
  | "Middle Order"
  | "Finisher"
  | "Wicketkeeper"
  | "All-rounder"
  | "Pacer"
  | "Spinner";

const cities = ["Bengaluru", "Jaipur", "Kochi", "Pune", "Indore", "Visakhapatnam", "Guwahati", "Lucknow"];
const adjectives = ["Thunder", "Royal", "Phantom", "Tigers", "Titans", "Storm", "Sentinels", "Falcons", "Mavericks", "Riders"];
const taglines = [
  "Bowled by belief. Built by fire.",
  "One city. One roar. One franchise.",
  "Where strategy meets storm.",
  "Hit different. Win loud.",
  "Crafted in chaos. Forged in glory.",
];
const stadiums = ["Skyline Arena", "Monsoon Bowl", "Iron Fort", "Sunset Coliseum", "The Furnace"];
const traitsPool = ["Fearless", "Tactical", "Explosive", "Disciplined", "Cinematic", "Relentless", "Ice-cold", "Underdog spirit"];
const nicknames = ["The Pride", "The Roar", "Skyline Faithful", "Lightning Legion", "Iron Stand"];
const rivals = ["Mumbai Indians", "Chennai Super Kings", "Royal Challengers", "Kolkata Knight Riders"];
const mottos = ["Build the Storm.", "Play with Fire.", "Own the Night.", "Fear the Skyline."];

const firstNames = ["Arjun", "Vikram", "Rohan", "Aditya", "Kabir", "Ishaan", "Rahul", "Karthik", "Suryansh", "Devraj", "Yash", "Nikhil", "Riyan", "Tanish", "Veer", "Aryan"];
const lastNames = ["Sharma", "Patil", "Iyer", "Reddy", "Khan", "Singh", "Bose", "Nair", "Menon", "Joshi", "Verma", "Chauhan", "Pillai", "Rathore"];
const overseas = [
  { name: "Marcus Ashwell", nation: "AUS" },
  { name: "Theo Pretorius", nation: "RSA" },
  { name: "Liam Carter", nation: "ENG" },
  { name: "Jordan Blake", nation: "NZ" },
  { name: "Anwar Razzaq", nation: "PAK" },
];

const xFactors = [
  "360° hitter inside powerplay",
  "Yorker specialist at the death",
  "Reads spin like a metronome",
  "Knuckle-ball merchant",
  "Stand-and-deliver finisher",
  "Power-hitter against pace",
  "Mystery spin under lights",
  "Slip-cordon wizard",
];

const bios = [
  "Came up through age-group cricket with a reputation for ice in his veins.",
  "Switched from leather to white-ball T20 academy and never looked back.",
  "Built in domestic semi-finals; thrives when the stadium gets loud.",
  "Domestic season's leading run-getter with a strike rate above 165.",
  "Picked from a club net session by the head scout — pure raw pace.",
];

const rand = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function generateIdentity(input: Partial<FranchiseInput>): Promise<Identity> {
  await wait(1100);
  const name = input.teamName?.trim() || `${rand(cities)} ${rand(adjectives)}`;
  const city = input.city?.trim() || rand(cities);
  const traits = [...traitsPool].sort(() => Math.random() - 0.5).slice(0, 4);
  return {
    name,
    city,
    tagline: rand(taglines),
    backstory: `${name} rise from the bylanes of ${city} — a franchise stitched together from street cricket prodigies, monsoon-soaked maidans, and a coaching philosophy that worships strategy over noise. Their ethos: ${input.ethos || "play fearless, finish smart"}.`,
    traits,
    stadium: `${rand(stadiums)}, ${city}`,
    fanNickname: rand(nicknames),
    rival: rand(rivals),
    motto: rand(mottos),
    powerRating: 78 + Math.floor(Math.random() * 18),
  };
}

export async function generateJersey(input: Partial<FranchiseInput>, kind: "home" | "away"): Promise<Jersey> {
  await wait(800);
  const patterns: Jersey["pattern"][] = ["stripes", "chevron", "shards", "solid", "gradient"];
  const fabrics = ["Dry-weave Mesh", "Aero-Knit", "Cool-Lite Poly", "Hex-Vent Tech"];
  const primary = input.primary || (kind === "home" ? "#0b3a8c" : "#f3f4f6");
  const secondary = input.secondary || (kind === "home" ? "#e11d48" : "#0b1d3a");
  return {
    primary: kind === "home" ? primary : secondary,
    secondary: kind === "home" ? secondary : primary,
    pattern: rand(patterns),
    fabric: rand(fabrics),
    name: (input.teamName || "STORM").toUpperCase().slice(0, 10),
    number: String(7 + Math.floor(Math.random() * 23)),
  };
}

const mascotNames = ["Blaze", "Tusker", "Vajra", "Hawk-Eye", "Storm", "Garuda", "Saber"];
const moves = ["The Helicopter Spin", "The Cover-Drive Strut", "The Bouncer Duck", "The Six-Salute"];
const chants = ["BOOM-BOOM-BLAZE!", "ROAR-WITH-ME!", "STRIKE! STRIKE! STRIKE!", "FORTRESS-UP!"];

export async function generateMascot(input: Partial<FranchiseInput>): Promise<Mascot> {
  await wait(900);
  const stances: Mascot["stance"][] = ["roar", "leap", "guard", "celebrate"];
  return {
    name: rand(mascotNames),
    personality: `${input.mascotStyle || "Fierce, cinematic"} with a sense of humor between overs.`,
    signatureMove: rand(moves),
    chant: rand(chants),
    stance: rand(stances),
  };
}

export async function generateAnthem(input: Partial<FranchiseInput>): Promise<Anthem> {
  await wait(1000);
  const tones = [input.anthemVibe || "Aggressive", "Loud", "Victory", "Crowd"].slice(0, 4);
  return {
    title: `${input.teamName || "Skyline"} — Rise of the Roar`,
    verses: [
      `From the maidan dust to the floodlit sky,\nWe stitched our name where the sixes fly.\n${input.city || "Skyline"} stands, no second tries —\nWatch the scoreboard kiss the night.`,
      `Captain calls, the bowler bends,\nLeather screams where the boundary ends.\nWe don't play for trophies — we play for friends,\nAnd a city that never pretends.`,
    ],
    chorus: `Rise! Rise! ${(input.teamName || "Skyline").toUpperCase()}!\nLight the stand, let the world hear us!\nOne ball, one swing, one fearless try —\nWe were built to electrify!`,
    tones,
  };
}

const roleOrder: PlayerRole[] = [
  "Opener", "Opener", "Middle Order", "Middle Order", "Wicketkeeper",
  "All-rounder", "All-rounder", "Finisher", "Spinner", "Pacer", "Pacer",
];

const batStyles = ["Right-hand bat", "Left-hand bat"];
const bowlStyles = ["Right-arm fast", "Left-arm orthodox", "Right-arm leg-spin", "Right-arm medium", "Left-arm pace", "Right-arm off-spin", "—"];
const accents = ["#0b3a8c", "#e11d48", "#d4a017", "#0e766e", "#7c3aed", "#ea580c"];

export async function generateSquad(_input?: Partial<FranchiseInput>): Promise<Player[]> {
  await wait(1300);
  const overseasIdx = new Set<number>();
  while (overseasIdx.size < 4) overseasIdx.add(Math.floor(Math.random() * 11));

  const players: Player[] = roleOrder.map((role, i) => {
    const isOverseas = overseasIdx.has(i);
    const o = isOverseas ? rand(overseas) : null;
    const fn = o ? o.name.split(" ")[0] : rand(firstNames);
    const ln = o ? o.name.split(" ")[1] : rand(lastNames);
    const nation = o ? o.nation : "IND";
    const isBowler = role === "Pacer" || role === "Spinner";
    const isKeeper = role === "Wicketkeeper";
    return {
      id: `p-${i}-${Math.random().toString(36).slice(2, 7)}`,
      name: `${fn} ${ln}`,
      role,
      battingStyle: rand(batStyles),
      bowlingStyle: isBowler ? (role === "Spinner" ? rand(["Right-arm leg-spin", "Left-arm orthodox", "Right-arm off-spin"]) : rand(["Right-arm fast", "Left-arm pace", "Right-arm medium"])) : isKeeper ? "—" : rand(bowlStyles),
      nation,
      xFactor: rand(xFactors),
      bio: rand(bios),
      rating: 72 + Math.floor(Math.random() * 25),
      stats: {
        bat: isBowler ? 30 + Math.floor(Math.random() * 25) : 70 + Math.floor(Math.random() * 25),
        bowl: isBowler ? 75 + Math.floor(Math.random() * 22) : 25 + Math.floor(Math.random() * 35),
        field: 60 + Math.floor(Math.random() * 35),
      },
      initials: `${fn[0]}${ln[0]}`,
      accent: accents[i % accents.length],
    };
  });

  // captain = highest rated batter middle-order/opener
  const cap = [...players].sort((a, b) => b.rating - a.rating)[0];
  cap.isCaptain = true;
  const vc = [...players].filter((p) => p.id !== cap.id).sort((a, b) => b.rating - a.rating)[0];
  vc.isViceCaptain = true;
  return players;
}

export function randomizeForm(): FranchiseInput {
  const palettes = [
    ["#0b3a8c", "#e11d48"],
    ["#0e766e", "#d4a017"],
    ["#111827", "#f59e0b"],
    ["#7c2d12", "#fde68a"],
    ["#1e3a8a", "#facc15"],
  ];
  const p = rand(palettes);
  return {
    teamName: `${rand(cities)} ${rand(adjectives)}`,
    city: rand(cities),
    ethos: rand(["Fearless powerplay aggression", "Pace-driven, fielding-first", "Spin trap on slow tracks", "Finisher-led death overs"]),
    primary: p[0],
    secondary: p[1],
    mascotStyle: rand(["Mythic beast", "Street fighter", "Royal warrior", "Animal totem"]),
    anthemVibe: rand(["Aggressive", "Anthemic", "Folk-rock", "Stadium-EDM"]),
    strategy: rand(["Powerplay assault", "Middle-overs squeeze", "Death-overs specialists", "Mystery spin core"]),
  };
}

export const DEMO_FRANCHISE = {
  identity: {
    name: "Skyline Stormriders",
    city: "Bengaluru",
    tagline: "Bowled by belief. Built by fire.",
    backstory:
      "Born from rooftop tape-ball nights and floodlit weekend leagues, the Skyline Stormriders are Bengaluru's answer to cricket without compromise — a young, ruthlessly analytical franchise that turned a startup-city ethos into a T20 doctrine. They scout from gully to academy, prize impact over reputation, and play every over like the scoreboard is personal.",
    traits: ["Fearless", "Tactical", "Explosive", "Underdog spirit"],
    stadium: "Skyline Arena, Bengaluru",
    fanNickname: "The Lightning Legion",
    rival: "Royal Challengers",
    motto: "Own the Night.",
    powerRating: 91,
  } as Identity,
  jerseyHome: {
    primary: "#0b3a8c", secondary: "#e11d48", pattern: "chevron", fabric: "Aero-Knit",
    name: "STORM", number: "07",
  } as Jersey,
  jerseyAway: {
    primary: "#f4f4f5", secondary: "#0b3a8c", pattern: "shards", fabric: "Dry-weave Mesh",
    name: "STORM", number: "07",
  } as Jersey,
  mascot: {
    name: "Vajra",
    personality: "A mythic thunder-lion with a strategist's calm and a finisher's swagger.",
    signatureMove: "The Six-Salute",
    chant: "STRIKE! STRIKE! STRIKE!",
    stance: "roar" as const,
  } as Mascot,
  anthem: {
    title: "Skyline Stormriders — Rise of the Roar",
    verses: [
      "From the maidan dust to the floodlit sky,\nWe stitched our name where the sixes fly.\nBengaluru stands, no second tries —\nWatch the scoreboard kiss the night.",
      "Captain calls, the bowler bends,\nLeather screams where the boundary ends.\nWe don't play for trophies — we play for friends,\nAnd a city that never pretends.",
    ],
    chorus: "Rise! Rise! STORMRIDERS!\nLight the stand, let the world hear us!\nOne ball, one swing, one fearless try —\nWe were built to electrify!",
    tones: ["Aggressive", "Anthemic", "Victory", "Crowd"],
  } as Anthem,
};
