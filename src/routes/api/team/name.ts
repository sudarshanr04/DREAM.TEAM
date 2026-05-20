import { createAPIFileRoute } from "@tanstack/react-start/api";
import { z } from "zod";
import { generateText } from "../../../lib/services/text-provider";

const nameRequestSchema = z.object({
  city: z.string().min(1, "City is required"),
  ethos: z.string().min(1, "Ethos is required"),
  colors: z.array(z.string()).optional(),
  mascotStyle: z.string().optional(),
});

export const Route = createAPIFileRoute("/api/team/name")({
  POST: async ({ request }) => {
    const startTime = Date.now();
    const requestId = `req-name-${Math.random().toString(36).substring(2, 9)}`;
    
    try {
      const body = await request.json();
      const parsed = nameRequestSchema.safeParse(body);
      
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

      const { city, ethos, mascotStyle } = parsed.data;

      // 1. Prompt building
      const userPrompt = `Generate 3 to 5 highly creative and catch IPL cricket team names for the city of "${city}".
Ethos of the team: "${ethos}"
Mascot style: "${mascotStyle || 'Not specified'}"
Keep them sounding premium, modern, and high-impact.`;

      const schemaDesc = `{\n  "names": ["Name 1", "Name 2", "Name 3"]\n}`;

      // 2. Text generation
      const result = await generateText({
        systemPrompt: "You are an expert sports branding designer. You craft high-impact franchise names.",
        userPrompt,
        temperature: 0.8,
      }, schemaDesc);

      const duration = Date.now() - startTime;
      
      if (result.success && result.data && Array.isArray(result.data.names)) {
        console.log(`[API /api/team/name] Success. Provider: ${result.provider}. Duration: ${duration}ms.`);
        return new Response(
          JSON.stringify({
            success: true,
            data: { names: result.data.names },
            provider: result.provider,
            requestId,
          }),
          { headers: { "Content-Type": "application/json" } }
        );
      }

      // Fallback if provider fails or returns invalid structure
      const defaultNames = [
        `${city} Thunder`,
        `${city} Titans`,
        `${city} Sentinels`,
        `${city} Mavericks`,
      ];
      console.log(`[API /api/team/name] Fallback activated. Provider: mock. Duration: ${duration}ms.`);

      return new Response(
        JSON.stringify({
          success: true,
          data: { names: defaultNames },
          provider: "mock-fallback",
          requestId,
        }),
        { headers: { "Content-Type": "application/json" } }
      );
    } catch (err: any) {
      console.error(`[API /api/team/name] System error:`, err);
      return new Response(
        JSON.stringify({
          success: false,
          data: null,
          error: "Internal server error during name generation",
          provider: "system",
          requestId,
        }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }
  },
});
