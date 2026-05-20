import { createAPIFileRoute } from "@tanstack/react-start/api";
import { z } from "zod";
import { generateText } from "../../../lib/services/text-provider";
import { createImageJob, getImageJobStatus } from "../../../lib/services/image-provider";

const mascotRequestSchema = z.object({
  teamName: z.string().min(1, "Team name is required"),
  mascotStyle: z.string().min(1, "Mascot style is required"),
  primary: z.string().optional(),
});

export const Route = createAPIFileRoute("/api/mascot/generate")({
  POST: async ({ request }) => {
    const startTime = Date.now();
    const requestId = `req-msc-${Math.random().toString(36).substring(2, 9)}`;

    try {
      const body = await request.json();
      const parsed = mascotRequestSchema.safeParse(body);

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

      const { teamName, mascotStyle, primary } = parsed.data;

      // 1. Generate mascot details using text LLM
      const userPrompt = `Create a mascot character profile for the IPL cricket team "${teamName}".
Mascot style: "${mascotStyle}"

Provide the following JSON structure:
1. name: A fierce and catchy name (e.g. "Blaze", "Vajra").
2. personality: A short description of personality and swagger.
3. signatureMove: A signature dance or cricket move between overs (e.g. "The Helicopter Spin", "The Six-Salute").
4. chant: Crowd chant word / phrase (e.g. "BOOM-BOOM-BLAZE!").
5. stance: One of "roar", "leap", "guard", "celebrate".`;

      const schemaDesc = `{
  "name": "string",
  "personality": "string",
  "signatureMove": "string",
  "chant": "string",
  "stance": "roar" | "leap" | "guard" | "celebrate"
}`;

      const textResult = await generateText({
        systemPrompt: "You are a creative character design lead. Respond only in valid JSON.",
        userPrompt,
        temperature: 0.75,
      }, schemaDesc);

      let mascotDetails = {
        name: "Vajra",
        personality: `A fierce ${mascotStyle} character with high energy.`,
        signatureMove: "The Helicopter Spin",
        chant: "BOOM-BOOM-BLAZE!",
        stance: "roar" as "roar" | "leap" | "guard" | "celebrate",
      };

      if (textResult.success && textResult.data) {
        const d = textResult.data;
        if (d.name && d.personality && d.signatureMove && d.chant && d.stance) {
          mascotDetails = d;
        }
      }

      // 2. Generate Mascot Image Visual using Image API
      const imagePrompt = `Sleek modern sports mascot emblem logo of ${mascotDetails.name}, representing the style of a "${mascotStyle}" for the team "${teamName}". Vibrant sports logo design, high-quality, solid color background, vector athletic style. Color theme: ${primary || '#0b3a8c'}.`;
      
      const jobResult = await createImageJob({
        prompt: imagePrompt,
        size: "512x512",
      });

      let imageUrl = "";
      let jobId = "";
      let imageStatus = "ready";

      if (jobResult.success && jobResult.data) {
        if (jobResult.data.status === "ready") {
          imageUrl = jobResult.data.imageUrl || "";
        } else {
          jobId = jobResult.data.jobId;
          imageStatus = jobResult.data.status;

          // Server-side polling loop to try resolving synchronously (up to 5s)
          let attempts = 0;
          while (attempts < 5 && imageStatus !== "ready" && imageStatus !== "failed") {
            await new Promise((resolve) => setTimeout(resolve, 1000));
            const statusResult = await getImageJobStatus(jobId);
            if (statusResult.success) {
              imageStatus = statusResult.data.status;
              if (imageStatus === "ready") {
                imageUrl = statusResult.data.imageUrl || "";
              }
            } else {
              break;
            }
            attempts++;
          }
        }
      }

      const finalMascot = {
        ...mascotDetails,
        imageUrl,
        jobId,
        imageStatus,
      };

      const duration = Date.now() - startTime;
      console.log(`[API /api/mascot/generate] Success. Text: ${textResult.provider}. Image: ${jobResult.provider}. Duration: ${duration}ms.`);

      return new Response(
        JSON.stringify({
          success: true,
          data: finalMascot,
          provider: `${textResult.provider} + ${jobResult.provider}`,
          requestId,
        }),
        { headers: { "Content-Type": "application/json" } }
      );
    } catch (err: any) {
      console.error(`[API /api/mascot/generate] System error:`, err);
      return new Response(
        JSON.stringify({
          success: false,
          data: null,
          error: "Internal server error during mascot generation",
          provider: "system",
          requestId,
        }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }
  },
});
