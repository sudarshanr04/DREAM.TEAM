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
  headshotUrl?: string;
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

// Standard API fetcher helper
async function callApi<T>(path: string, body?: any, method = "POST"): Promise<T> {
  const options: RequestInit = {
    method,
    headers: {
      "Content-Type": "application/json",
    },
  };
  if (body) {
    options.body = JSON.stringify(body);
  }
  const res = await fetch(path, options);
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error! Status: ${res.status}`);
  }
  const payload = await res.json();
  if (!payload.success) {
    throw new Error(payload.error || "API returned failure");
  }
  return payload.data as T;
}

export async function generateIdentity(input: Partial<FranchiseInput>): Promise<Identity> {
  return callApi<Identity>("/api/team/branding", input);
}

export async function generateTeamDescription(input: {
  teamName: string;
  city: string;
  ethos: string;
  tagline?: string;
  motto?: string;
}): Promise<{ description: string }> {
  return callApi<{ description: string }>("/api/team/description", input);
}

export async function generateTeamNames(input: {
  city: string;
  ethos: string;
  mascotStyle?: string;
  colors?: string[];
}): Promise<{ names: string[] }> {
  return callApi<{ names: string[] }>("/api/team/name", input);
}

async function pollImageJob(jobId: string, fallbackUrl?: string): Promise<string> {
  if (!jobId) return fallbackUrl || "";
  const maxPolls = 20;
  for (let poll = 0; poll < maxPolls; poll++) {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    try {
      const res = await fetch(`/api/image/status?jobId=${encodeURIComponent(jobId)}`);
      if (res.ok) {
        const payload = await res.json();
        if (payload.success && payload.data) {
          const { status, imageUrl } = payload.data;
          if (status === "ready" && imageUrl) {
            return imageUrl;
          }
          if (status === "failed") {
            break;
          }
        }
      }
    } catch (err) {
      console.warn("[Client Polling] error:", err);
    }
  }
  return fallbackUrl || "";
}

export async function generateJersey(input: Partial<FranchiseInput>, kind: "home" | "away"): Promise<Jersey> {
  const result = await callApi<Jersey & { jobId?: string; imageStatus?: string }>("/api/jersey/generate", {
    teamName: input.teamName,
    primary: input.primary,
    secondary: input.secondary,
    pattern: input.pattern,
    kind,
  });

  if (result.imageStatus === "pending" && result.jobId) {
    const finalUrl = await pollImageJob(result.jobId, result.imageUrl);
    result.imageUrl = finalUrl;
  }
  return result;
}

export async function generateMascot(input: Partial<FranchiseInput>): Promise<Mascot & { imageUrl?: string }> {
  const result = await callApi<Mascot & { imageUrl?: string; jobId?: string; imageStatus?: string }>("/api/mascot/generate", {
    teamName: input.teamName,
    mascotStyle: input.mascotStyle,
    primary: input.primary,
  });

  if (result.imageStatus === "pending" && result.jobId) {
    const finalUrl = await pollImageJob(result.jobId, result.imageUrl);
    result.imageUrl = finalUrl;
  }
  return result;
}

export async function generateAnthem(input: Partial<FranchiseInput>): Promise<Anthem> {
  return callApi<Anthem>("/api/anthem/lyrics", input);
}

export async function generateSquad(input?: Partial<FranchiseInput>): Promise<Player[]> {
  const result = await callApi<{ players: Player[] }>("/api/players/generate", {
    teamName: input?.teamName || "Skyline Stormriders",
    ethos: input?.ethos || "Fearless powerplay aggression",
    strategy: input?.strategy || "Powerplay assault",
  });
  return result.players;
}

export async function generatePlayerHeadshot(playerName: string, role: string, accent?: string): Promise<{ headshotUrl: string }> {
  const result = await callApi<{ headshotUrl: string; jobId?: string; imageStatus?: string }>("/api/players/headshots", {
    playerName,
    role,
    accent,
  });

  if (result.imageStatus === "pending" && result.jobId) {
    const finalUrl = await pollImageJob(result.jobId, result.headshotUrl);
    result.headshotUrl = finalUrl;
  }
  return result;
}

export async function generateAnthemAudio(lyrics: string, vibe: string, title: string): Promise<{ jobId: string; status: string; audioUrl?: string }> {
  return callApi<{ jobId: string; status: string; audioUrl?: string }>("/api/anthem/audio", {
    lyrics,
    vibe,
    title,
  });
}

export async function pollAnthemAudio(jobId: string): Promise<{ jobId: string; status: string; audioUrl?: string; progress?: number }> {
  const res = await fetch(`/api/anthem/audio?jobId=${encodeURIComponent(jobId)}`);
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error! Status: ${res.status}`);
  }
  const payload = await res.json();
  if (!payload.success) {
    throw new Error(payload.error || "API returned failure");
  }
  return payload.data;
}

export async function searchYoutube(query: string): Promise<{ videos: { videoId: string; title: string; thumbnail: string; channelTitle: string }[] }> {
  const res = await fetch(`/api/anthem/youtube-search?q=${encodeURIComponent(query)}`);
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error! Status: ${res.status}`);
  }
  const payload = await res.json();
  if (!payload.success) {
    throw new Error(payload.error || "API returned failure");
  }
  return payload.data;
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
  squad: [
    {
      id: "p-demo-0",
      name: "Arjun Sharma",
      role: "Opener",
      battingStyle: "Right-hand bat",
      bowlingStyle: "—",
      nation: "IND",
      xFactor: "360° hitter inside powerplay",
      bio: "Came up through age-group cricket with a reputation for ice in his veins.",
      rating: 94,
      stats: { bat: 95, bowl: 12, field: 88 },
      initials: "AS",
      accent: "#0b3a8c",
      isCaptain: true,
    },
    {
      id: "p-demo-1",
      name: "Vikram Patil",
      role: "Opener",
      battingStyle: "Left-hand bat",
      bowlingStyle: "Right-arm off-spin",
      nation: "IND",
      xFactor: "Aggressive lofted cover drives",
      bio: "Switched from leather to white-ball T20 academy and never looked back.",
      rating: 86,
      stats: { bat: 88, bowl: 45, field: 78 },
      initials: "VP",
      accent: "#e11d48",
    },
    {
      id: "p-demo-2",
      name: "Marcus Ashwell",
      role: "Middle Order",
      battingStyle: "Right-hand bat",
      bowlingStyle: "Right-arm medium",
      nation: "AUS",
      xFactor: "Reads spin like a metronome",
      bio: "Built in domestic semi-finals; thrives when the stadium gets loud.",
      rating: 91,
      stats: { bat: 92, bowl: 30, field: 85 },
      initials: "MA",
      accent: "#d4a017",
      isViceCaptain: true,
    },
    {
      id: "p-demo-3",
      name: "Rohan Iyer",
      role: "Middle Order",
      battingStyle: "Left-hand bat",
      bowlingStyle: "—",
      nation: "IND",
      xFactor: "Anchor who accelerates at will",
      bio: "Domestic season's leading run-getter with a strike rate above 165.",
      rating: 84,
      stats: { bat: 85, bowl: 10, field: 80 },
      initials: "RI",
      accent: "#0e766e",
    },
    {
      id: "p-demo-4",
      name: "Kabir Khan",
      role: "Wicketkeeper",
      battingStyle: "Right-hand bat",
      bowlingStyle: "—",
      nation: "IND",
      xFactor: "Lightning fast stumping under 0.1s",
      bio: "Picked from a club net session by the head scout — raw dynamic energy.",
      rating: 88,
      stats: { bat: 82, bowl: 0, field: 95 },
      initials: "KK",
      accent: "#7c3aed",
    },
    {
      id: "p-demo-5",
      name: "Anwar Razzaq",
      role: "All-rounder",
      battingStyle: "Left-hand bat",
      bowlingStyle: "Right-arm fast",
      nation: "PAK",
      xFactor: "145km/h seam + power hitting at #6",
      bio: "Veteran of global T20 leagues, bringing ice-cold execution.",
      rating: 90,
      stats: { bat: 84, bowl: 89, field: 82 },
      initials: "AR",
      accent: "#ea580c",
    },
    {
      id: "p-demo-6",
      name: "Aditya Singh",
      role: "All-rounder",
      battingStyle: "Right-hand bat",
      bowlingStyle: "Right-arm leg-spin",
      nation: "IND",
      xFactor: "Mystery googly that turns both ways",
      bio: "Discovered in local corporate leagues, now a premier spin option.",
      rating: 82,
      stats: { bat: 75, bowl: 84, field: 80 },
      initials: "AS",
      accent: "#0b3a8c",
    },
    {
      id: "p-demo-7",
      name: "Liam Carter",
      role: "Finisher",
      battingStyle: "Left-hand bat",
      bowlingStyle: "—",
      nation: "ENG",
      xFactor: "Stand-and-deliver power hitter",
      bio: "Holds the record for most sixes in the death overs this calendar year.",
      rating: 89,
      stats: { bat: 91, bowl: 15, field: 82 },
      initials: "LC",
      accent: "#e11d48",
    },
    {
      id: "p-demo-8",
      name: "Devraj Verma",
      role: "Spinner",
      battingStyle: "Right-hand bat",
      bowlingStyle: "Left-arm orthodox",
      nation: "IND",
      xFactor: "Carrom ball specialist under lights",
      bio: "Consistently maintains an economy rate below 6.2 in powerplays.",
      rating: 85,
      stats: { bat: 45, bowl: 88, field: 75 },
      initials: "DV",
      accent: "#d4a017",
    },
    {
      id: "p-demo-9",
      name: "Theo Pretorius",
      role: "Pacer",
      battingStyle: "Right-hand bat",
      bowlingStyle: "Right-arm fast",
      nation: "RSA",
      xFactor: "Steep bounce from back of a length",
      bio: "Regular spearhead of the national team fast bowling battery.",
      rating: 91,
      stats: { bat: 32, bowl: 93, field: 84 },
      initials: "TP",
      accent: "#0e766e",
    },
    {
      id: "p-demo-10",
      name: "Nikhil Verma",
      role: "Pacer",
      battingStyle: "Right-hand bat",
      bowlingStyle: "Left-arm pace",
      nation: "IND",
      xFactor: "Inswinging yorker specialist at the death",
      bio: "Domestic speedster who clocking 148km/h regularly.",
      rating: 87,
      stats: { bat: 28, bowl: 89, field: 76 },
      initials: "NV",
      accent: "#7c3aed",
    },
  ] as Player[],
};
