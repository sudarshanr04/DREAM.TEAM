import { createAPIFileRoute } from "@tanstack/react-start/api";
import { z } from "zod";
import { generateText } from "../../../lib/services/text-provider";

const squadRequestSchema = z.object({
  teamName: z.string().min(1, "Team name is required"),
  ethos: z.string().min(1, "Ethos is required"),
  strategy: z.string().min(1, "Strategy is required"),
});

const roleOrder = [
  "Opener", "Opener", "Middle Order", "Middle Order", "Wicketkeeper",
  "All-rounder", "All-rounder", "Finisher", "Spinner", "Pacer", "Pacer",
];

const batStyles = ["Right-hand bat", "Left-hand bat"];
const bowlStyles = [
  "Right-arm fast", "Left-arm pace", "Right-arm leg-spin", 
  "Left-arm orthodox", "Right-arm off-spin", "Right-arm medium", "—"
];

const accents = ["#0b3a8c", "#e11d48", "#d4a017", "#0e766e", "#7c3aed", "#ea580c"];

export const Route = createAPIFileRoute("/api/players/generate")({
  POST: async ({ request }) => {
    const startTime = Date.now();
    const requestId = `req-ply-${Math.random().toString(36).substring(2, 9)}`;

    try {
      const body = await request.json();
      const parsed = squadRequestSchema.safeParse(body);

      if (!parsed.success) {
        return new Response(
          JSON.stringify({
            success: false,
            data: null,
            error: "Validation failed: " + parsed.error.issues.map(i => i.message).join(", "),
            provider: "validation",
            requestId,
          }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        );
      }

      const { teamName, ethos, strategy } = parsed.data;

      // Let's generate a list of creative names & details for 11 cricket players using LLM
      const userPrompt = `Create an 11-player squad roster for the cricket team "${teamName}".
Ethos: "${ethos}"
Strategy: "${strategy}"

Provide a JSON object containing an array "players" of exactly 11 items. Each item must have:
- name: A realistic cricket player name (primarily Indian names, with 4 overseas names).
- nation: "IND" or overseas country code like "AUS", "RSA", "ENG", "NZ", "WI". (Exactly 4 must be non-IND).
- xFactor: A short phrase describing their special skill in the game (e.g. "360° hitter inside powerplay", "Yorker specialist").
- bio: A short one-sentence backstory.`;

      const schemaDesc = `{
  "players": [
    {
      "name": "Arjun Sharma",
      "nation": "IND",
      "xFactor": "Yorker specialist at the death",
      "bio": "Domestic season's leading run-getter with a strike rate above 165."
    }
  ]
}`;

      const textResult = await generateText({
        systemPrompt: "You are a professional cricket squad analyst. Respond only in valid JSON.",
        userPrompt,
        temperature: 0.8,
      }, schemaDesc);

      let squadList: any[] = [];
      if (textResult.success && textResult.data && Array.isArray(textResult.data.players)) {
        squadList = textResult.data.players;
      }

      // Build out full player items (stats, captaincy, initials) matching the standard UI format
      const mockFirstNames = ["Vikram", "Rohan", "Kabir", "Aditya", "Ishaan", "Rahul", "Karthik", "Devraj", "Yash", "Nikhil"];
      const mockLastNames = ["Sharma", "Patil", "Iyer", "Reddy", "Khan", "Singh", "Bose", "Nair", "Menon", "Joshi"];
      
      const finalPlayers = roleOrder.map((role, i) => {
        const item = squadList[i] || {};
        const name = item.name || `${mockFirstNames[i % mockFirstNames.length]} ${mockLastNames[i % mockLastNames.length]}`;
        const nation = item.nation || (i >= 7 ? "IND" : (i % 3 === 0 ? "AUS" : "IND"));
        const xFactor = item.xFactor || "Clinical under pressure";
        const bio = item.bio || "Came up through age-group cricket with a reputation for ice in his veins.";

        const names = name.split(" ");
        const initials = `${names[0]?.[0] || "P"}${names[1]?.[0] || ""}`;

        const isBowler = role === "Pacer" || role === "Spinner";
        const isKeeper = role === "Wicketkeeper";

        // Assign stats based on role
        const batRating = isBowler ? 30 + Math.floor(Math.random() * 25) : 70 + Math.floor(Math.random() * 25);
        const bowlRating = isBowler ? 75 + Math.floor(Math.random() * 22) : 25 + Math.floor(Math.random() * 35);
        const fieldRating = 60 + Math.floor(Math.random() * 35);
        const rating = Math.max(batRating, bowlRating, fieldRating) + Math.floor(Math.random() * 5);

        return {
          id: `p-${i}-${Math.random().toString(36).slice(2, 7)}`,
          name,
          role,
          battingStyle: batStyles[i % batStyles.length],
          bowlingStyle: isBowler 
            ? (role === "Spinner" ? "Right-arm leg-spin" : "Right-arm fast") 
            : (isKeeper ? "—" : "Right-arm medium"),
          nation,
          xFactor,
          bio,
          rating,
          stats: {
            bat: batRating,
            bowl: bowlRating,
            field: fieldRating,
          },
          initials,
          accent: accents[i % accents.length],
        };
      });

      // Appoint captain & vice captain
      const sorted = [...finalPlayers].sort((a, b) => b.rating - a.rating);
      const capId = sorted[0].id;
      const vcId = sorted[1].id;

      finalPlayers.forEach(p => {
        if (p.id === capId) p.isCaptain = true;
        if (p.id === vcId) p.isViceCaptain = true;
      });

      const duration = Date.now() - startTime;
      console.log(`[API /api/players/generate] Success. Text provider: ${textResult.provider}. Duration: ${duration}ms.`);

      return new Response(
        JSON.stringify({
          success: true,
          data: { players: finalPlayers },
          provider: textResult.provider || "mock-squad-analyst",
          requestId,
        }),
        { headers: { "Content-Type": "application/json" } }
      );
    } catch (err: any) {
      console.error(`[API /api/players/generate] System error:`, err);
      return new Response(
        JSON.stringify({
          success: false,
          data: null,
          error: "Internal server error during players generation",
          provider: "system",
          requestId,
        }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }
  },
});
