import { createAPIFileRoute } from "@tanstack/react-start/api";
import { z } from "zod";
import { generateText } from "../../../lib/services/text-provider";
import { createImageJob, getImageJobStatus } from "../../../lib/services/image-provider";

const jerseyRequestSchema = z.object({
  teamName: z.string().min(1, "Team name is required"),
  primary: z.string().min(1, "Primary color is required"),
  secondary: z.string().min(1, "Secondary color is required"),
  pattern: z.enum(["stripes", "chevron", "shards", "solid", "gradient"]).optional(),
  kind: z.enum(["home", "away"]),
});

export const Route = createAPIFileRoute("/api/jersey/generate")({
  POST: async ({ request }) => {
    const startTime = Date.now();
    const requestId = `req-jrsy-${Math.random().toString(36).substring(2, 9)}`;

    try {
      const body = await request.json();
      const parsed = jerseyRequestSchema.safeParse(body);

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

      const { teamName, primary, secondary, pattern, kind } = parsed.data;

      // 1. Text Recommendation for Tech Specs
      const userPrompt = `Choose design details for an IPL cricket jersey.
Team: "${teamName}"
Primary color: "${primary}"
Secondary color: "${secondary}"
Kind: "${kind}" (home or away)
Choose a matching fabric technology name (like "Aero-Knit", "Dry-weave Mesh", "Cool-Lite Poly", "Hex-Vent Tech") and a short wordmark name (max 10 uppercase characters, based on "${teamName}").`;

      const schemaDesc = `{
  "fabric": "string",
  "name": "string",
  "number": "string"
}`;

      const textResult = await generateText({
        systemPrompt: "You are a professional apparel branding consultant. Respond only in valid JSON.",
        userPrompt,
        temperature: 0.7,
      }, schemaDesc);

      const fabricList = ["Aero-Knit", "Dry-weave Mesh", "Cool-Lite Poly", "Hex-Vent Tech"];
      const defaultName = teamName.toUpperCase().slice(0, 10).trim() || "STORM";
      const defaultNumber = String(7 + Math.floor(Math.random() * 23));

      let fabric = fabricList[Math.floor(Math.random() * fabricList.length)];
      let name = defaultName;
      let numStr = defaultNumber;

      if (textResult.success && textResult.data) {
        if (textResult.data.fabric) fabric = textResult.data.fabric;
        if (textResult.data.name) name = textResult.data.name.toUpperCase().slice(0, 10);
        if (textResult.data.number) numStr = String(textResult.data.number);
      }

      const returnPattern = pattern || (kind === "home" ? "chevron" : "shards");

      // 2. Generate Jersey Concept Art (Image Generation)
      const imagePrompt = `Sleek high-fidelity professional sportswear apparel product showcase for a custom IPL cricket team jersey kit named "${teamName}". Jersey style: "${kind}" kit. Primary color ${primary}, secondary color ${secondary}. Pattern style: "${returnPattern}". Minimal clean studio background, professional athletic presentation, flat lay kit.`;

      const jobResult = await createImageJob({ prompt: imagePrompt });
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

      const finalJersey = {
        primary: kind === "home" ? primary : secondary,
        secondary: kind === "home" ? secondary : primary,
        pattern: returnPattern,
        fabric,
        name,
        number: numStr,
        imageUrl,
        jobId,
        imageStatus,
      };

      const duration = Date.now() - startTime;
      console.log(`[API /api/jersey/generate] Success. Text: ${textResult.provider}. Image: ${jobResult.provider}. Duration: ${duration}ms.`);

      return new Response(
        JSON.stringify({
          success: true,
          data: finalJersey,
          provider: `${textResult.provider} + ${jobResult.provider}`,
          requestId,
        }),
        { headers: { "Content-Type": "application/json" } }
      );
    } catch (err: any) {
      console.error(`[API /api/jersey/generate] System error:`, err);
      return new Response(
        JSON.stringify({
          success: false,
          data: null,
          error: "Internal server error during jersey design",
          provider: "system",
          requestId,
        }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }
  },
});
