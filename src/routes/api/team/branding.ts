import { createAPIFileRoute } from "@tanstack/react-start/api";
import { z } from "zod";
import { generateText } from "../../../lib/services/text-provider";

const brandingRequestSchema = z.object({
  teamName: z.string().min(1, "Team name is required"),
  city: z.string().min(1, "City is required"),
  ethos: z.string().min(1, "Ethos is required"),
  mascotStyle: z.string().optional(),
});

export const Route = createAPIFileRoute("/api/team/branding")({
  POST: async ({ request }) => {
    const startTime = Date.now();
    const requestId = `req-brand-${Math.random().toString(36).substring(2, 9)}`;

    try {
      const body = await request.json();
      const parsed = brandingRequestSchema.safeParse(body);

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

      const { teamName, city, ethos, mascotStyle } = parsed.data;

      const userPrompt = `Create a sports branding package for the IPL cricket team "${teamName}" representing the city of "${city}".
Ethos: "${ethos}"
Mascot: "${mascotStyle || 'Not specified'}"

Generate the following branding parameters:
1. tagline: A short cinematic slogan (e.g. "Bowled by belief. Built by fire.").
2. traits: Array of exactly 4 traits (e.g., ["Fearless", "Tactical", "Explosive", "Disciplined"]).
3. stadium: A majestic home ground stadium name in "${city}" (e.g. "Sunset Coliseum, ${city}").
4. fanNickname: Official fan army name (e.g., "The Pride", "The Roar").
5. rival: Traditional rival team name from existing IPL teams (e.g. "Mumbai Indians", "Chennai Super Kings").
6. motto: Short brand motto (e.g., "Own the Night.", "Play with Fire.").
7. powerRating: An overall franchise power score out of 100 between 75 and 99.`;

      const schemaDesc = `{
  "tagline": "string",
  "traits": ["string", "string", "string", "string"],
  "stadium": "string",
  "fanNickname": "string",
  "rival": "string",
  "motto": "string",
  "powerRating": 88
}`;

      const result = await generateText({
        systemPrompt: "You are a professional franchise branding system. Respond only in valid JSON.",
        userPrompt,
        temperature: 0.7,
      }, schemaDesc);

      const duration = Date.now() - startTime;

      if (result.success && result.data && typeof result.data === "object") {
        const d = result.data;
        if (d.tagline && Array.isArray(d.traits) && d.stadium && d.fanNickname && d.rival && d.motto && typeof d.powerRating === "number") {
          console.log(`[API /api/team/branding] Success. Provider: ${result.provider}. Duration: ${duration}ms.`);
          return new Response(
            JSON.stringify({
              success: true,
              data: d,
              provider: result.provider,
              requestId,
            }),
            { headers: { "Content-Type": "application/json" } }
          );
        }
      }

      // Safe Fallback
      const defaultTraits = ["Fearless", "Tactical", "Explosive", "Relentless"];
      const defaultBranding = {
        tagline: "Bowled by belief. Built by fire.",
        traits: defaultTraits,
        stadium: `Skyline Stadium, ${city}`,
        fanNickname: "The Lightning Legion",
        rival: "Chennai Super Kings",
        motto: "Play with Fire.",
        powerRating: 84 + Math.floor(Math.random() * 12),
      };
      console.log(`[API /api/team/branding] Fallback activated. Provider: mock. Duration: ${duration}ms.`);

      return new Response(
        JSON.stringify({
          success: true,
          data: defaultBranding,
          provider: "mock-fallback",
          requestId,
        }),
        { headers: { "Content-Type": "application/json" } }
      );
    } catch (err: any) {
      console.error(`[API /api/team/branding] System error:`, err);
      return new Response(
        JSON.stringify({
          success: false,
          data: null,
          error: "Internal server error during branding generation",
          provider: "system",
          requestId,
        }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }
  },
});
