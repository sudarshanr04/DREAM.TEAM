import { createAPIFileRoute } from "@tanstack/react-start/api";
import { z } from "zod";
import { generateText } from "../../../lib/services/text-provider";

const descriptionRequestSchema = z.object({
  teamName: z.string().min(1, "Team name is required"),
  city: z.string().min(1, "City is required"),
  ethos: z.string().min(1, "Ethos is required"),
  tagline: z.string().optional(),
  motto: z.string().optional(),
});

export const Route = createAPIFileRoute("/api/team/description")({
  POST: async ({ request }) => {
    const startTime = Date.now();
    const requestId = `req-desc-${Math.random().toString(36).substring(2, 9)}`;

    try {
      const body = await request.json();
      const parsed = descriptionRequestSchema.safeParse(body);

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

      const { teamName, city, ethos, tagline, motto } = parsed.data;

      const userPrompt = `Write a high-quality, professional, single-paragraph backstory/summary describing the identity of the IPL cricket team "${teamName}" representing "${city}".
Ethos of the team: "${ethos}"
Tagline: "${tagline || ''}"
Motto: "${motto || ''}"

Focus on the backstory, their recruitment philosophy (e.g. gully talent to analytical coaching), and how they represent the spirit of "${city}". Write in a cinematic, epic, sports-journalism style. Keep it under 100 words.`;

      const schemaDesc = `{\n  "description": "A paragraph summary describing the franchise identity."\n}`;

      const result = await generateText({
        systemPrompt: "You are a senior sports journalist and sports copywriter. Write a clean single-paragraph team description.",
        userPrompt,
        temperature: 0.75,
      }, schemaDesc);

      const duration = Date.now() - startTime;

      if (result.success && result.data && typeof result.data.description === "string") {
        console.log(`[API /api/team/description] Success. Provider: ${result.provider}. Duration: ${duration}ms.`);
        return new Response(
          JSON.stringify({
            success: true,
            data: { description: result.data.description },
            provider: result.provider,
            requestId,
          }),
          { headers: { "Content-Type": "application/json" } }
        );
      }

      // Safe Fallback
      const defaultDesc = `Born from street-cricket showdowns and tactical masterclasses, the ${teamName} represent ${city}'s unwavering passion for the game. Built on a philosophy of fearless play, analytical drafting, and clinical execution, this franchise aims to redefine T20 cricket, bringing a trophy home with an ethos centered around "${ethos}".`;
      console.log(`[API /api/team/description] Fallback activated. Provider: mock. Duration: ${duration}ms.`);

      return new Response(
        JSON.stringify({
          success: true,
          data: { description: defaultDesc },
          provider: "mock-fallback",
          requestId,
        }),
        { headers: { "Content-Type": "application/json" } }
      );
    } catch (err: any) {
      console.error(`[API /api/team/description] System error:`, err);
      return new Response(
        JSON.stringify({
          success: false,
          data: null,
          error: "Internal server error during description generation",
          provider: "system",
          requestId,
        }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }
  },
});
