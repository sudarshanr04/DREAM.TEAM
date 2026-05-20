import { createAPIFileRoute } from "@tanstack/react-start/api";
import { z } from "zod";
import { createImageJob, getImageJobStatus } from "../../../lib/services/image-provider";

const headshotRequestSchema = z.object({
  playerName: z.string().min(1, "Player name is required"),
  role: z.string().min(1, "Role is required"),
  accent: z.string().optional(),
});

export const Route = createAPIFileRoute("/api/players/headshots")({
  POST: async ({ request }) => {
    const startTime = Date.now();
    const requestId = `req-hds-${Math.random().toString(36).substring(2, 9)}`;

    try {
      const body = await request.json();
      const parsed = headshotRequestSchema.safeParse(body);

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

      const { playerName, role, accent } = parsed.data;

      // Build a detailed headshot prompt
      const imagePrompt = `Close-up athletic headshot photo of a male professional cricket player named "${playerName}". Wearing a modern athletic sports jersey with color highlights in ${accent || '#0b3a8c'}. Dynamic lighting, athletic build, professional portrait, clean background, stadium lights bokeh in distance.`;

      const jobResult = await createImageJob({
        prompt: imagePrompt,
        size: "256x256",
      });

      let headshotUrl = "";
      let jobId = "";
      let imageStatus = "ready";

      if (jobResult.success && jobResult.data) {
        if (jobResult.data.status === "ready") {
          headshotUrl = jobResult.data.imageUrl || "";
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
                headshotUrl = statusResult.data.imageUrl || "";
              }
            } else {
              break;
            }
            attempts++;
          }
        }
      }

      const duration = Date.now() - startTime;
      console.log(`[API /api/players/headshots] Success. Provider: ${jobResult.provider}. Duration: ${duration}ms.`);

      return new Response(
        JSON.stringify({
          success: true,
          data: {
            headshotUrl,
            jobId,
            imageStatus,
          },
          provider: jobResult.provider,
          requestId,
        }),
        { headers: { "Content-Type": "application/json" } }
      );
    } catch (err: any) {
      console.error(`[API /api/players/headshots] System error:`, err);
      return new Response(
        JSON.stringify({
          success: false,
          data: null,
          error: "Internal server error during headshot generation",
          provider: "system",
          requestId,
        }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }
  },
});
