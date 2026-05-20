import { createAPIFileRoute } from "@tanstack/react-start/api";
import { z } from "zod";
import { generateText } from "../../../lib/services/text-provider";

const lyricsRequestSchema = z.object({
  teamName: z.string().min(1, "Team name is required"),
  city: z.string().min(1, "City is required"),
  anthemVibe: z.string().min(1, "Anthem vibe is required"),
  ethos: z.string().min(1, "Ethos is required"),
});

export const Route = createAPIFileRoute("/api/anthem/lyrics")({
  POST: async ({ request }) => {
    const startTime = Date.now();
    const requestId = `req-lyr-${Math.random().toString(36).substring(2, 9)}`;

    try {
      const body = await request.json();
      const parsed = lyricsRequestSchema.safeParse(body);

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

      const { teamName, city, anthemVibe, ethos } = parsed.data;

      const userPrompt = `Write the lyrics for a stadium cricket anthem chant for the IPL team "${teamName}" from the city "${city}".
Vibe of the song: "${anthemVibe}"
Ethos of the team: "${ethos}"

The anthem structure must include:
1. title: A high-impact title (e.g. "${teamName} — Rise of the Roar").
2. verses: An array of exactly 2 verses. Each verse should be 4 short lines, capturing the team's home city pride and stadium roar.
3. chorus: A powerful, repetitive chorus hook (4 lines) that the crowd in the stand can scream.
4. tones: An array of 3-4 tone tags (e.g., ["Aggressive", "Anthemic", "Stadium-EDM"]).`;

      const schemaDesc = `{
  "title": "string",
  "verses": ["string", "string"],
  "chorus": "string",
  "tones": ["string", "string", "string"]
}`;

      const result = await generateText({
        systemPrompt: "You are an expert songwriter who creates iconic sports stadium anthems. Respond only in valid JSON.",
        userPrompt,
        temperature: 0.8,
      }, schemaDesc);

      const duration = Date.now() - startTime;

      if (result.success && result.data && result.data.title && Array.isArray(result.data.verses) && result.data.chorus) {
        console.log(`[API /api/anthem/lyrics] Success. Provider: ${result.provider}. Duration: ${duration}ms.`);
        return new Response(
          JSON.stringify({
            success: true,
            data: result.data,
            provider: result.provider,
            requestId,
          }),
          { headers: { "Content-Type": "application/json" } }
        );
      }

      // Safe Fallback
      const defaultAnthem = {
        title: `${teamName} — Rise of the Roar`,
        verses: [
          `From the maidan dust to the floodlit sky,\nWe stitched our name where the sixes fly.\n${city} stands, no second tries —\nWatch the scoreboard kiss the night.`,
          `Captain calls, the bowler bends,\nLeather screams where the boundary ends.\nWe don't play for trophies — we play for friends,\nAnd a city that never pretends.`,
        ],
        chorus: `Rise! Rise! ${teamName.toUpperCase()}!\nLight the stand, let the world hear us!\nOne ball, one swing, one fearless try —\nWe were built to electrify!`,
        tones: [anthemVibe, "Anthemic", "Victory", "Crowd"],
      };
      console.log(`[API /api/anthem/lyrics] Fallback activated. Provider: mock. Duration: ${duration}ms.`);

      return new Response(
        JSON.stringify({
          success: true,
          data: defaultAnthem,
          provider: "mock-fallback",
          requestId,
        }),
        { headers: { "Content-Type": "application/json" } }
      );
    } catch (err: any) {
      console.error(`[API /api/anthem/lyrics] System error:`, err);
      return new Response(
        JSON.stringify({
          success: false,
          data: null,
          error: "Internal server error during lyrics generation",
          provider: "system",
          requestId,
        }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }
  },
});
