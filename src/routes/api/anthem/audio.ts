import { createAPIFileRoute } from "@tanstack/react-start/api";
import { z } from "zod";
import { createMusicJob, getMusicJobStatus } from "../../../lib/services/music-provider";

const audioPostSchema = z.object({
  lyrics: z.string().min(1, "Lyrics is required"),
  vibe: z.string().min(1, "Vibe is required"),
  title: z.string().min(1, "Title is required"),
});

export const Route = createAPIFileRoute("/api/anthem/audio")({
  POST: async ({ request }) => {
    const startTime = Date.now();
    const requestId = `req-aud-post-${Math.random().toString(36).substring(2, 9)}`;

    try {
      const body = await request.json();
      const parsed = audioPostSchema.safeParse(body);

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

      const { lyrics, vibe, title } = parsed.data;
      const result = await createMusicJob(lyrics, vibe, title);
      const duration = Date.now() - startTime;

      console.log(`[API /api/anthem/audio POST] Success. Provider: ${result.provider}. Duration: ${duration}ms.`);

      if (result.success && result.data) {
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

      return new Response(
        JSON.stringify({
          success: false,
          data: null,
          error: "Failed to initialize music generation job",
          provider: result.provider,
          requestId,
        }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    } catch (err: any) {
      console.error(`[API /api/anthem/audio POST] System error:`, err);
      return new Response(
        JSON.stringify({
          success: false,
          data: null,
          error: "Internal server error during audio initialization",
          provider: "system",
          requestId,
        }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }
  },
  
  GET: async ({ request }) => {
    const startTime = Date.now();
    const requestId = `req-aud-get-${Math.random().toString(36).substring(2, 9)}`;
    const url = new URL(request.url);
    const jobId = url.searchParams.get("jobId");

    if (!jobId) {
      return new Response(
        JSON.stringify({
          success: false,
          data: null,
          error: "Query parameter 'jobId' is required",
          provider: "validation",
          requestId,
        }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    try {
      const result = await getMusicJobStatus(jobId);
      const duration = Date.now() - startTime;

      console.log(`[API /api/anthem/audio GET] Polled. Provider: ${result.provider}. Duration: ${duration}ms.`);

      if (result.success && result.data) {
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

      return new Response(
        JSON.stringify({
          success: false,
          data: null,
          error: result.error || "Failed to query music job status",
          provider: result.provider,
          requestId,
        }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    } catch (err: any) {
      console.error(`[API /api/anthem/audio GET] System error:`, err);
      return new Response(
        JSON.stringify({
          success: false,
          data: null,
          error: "Internal server error during audio status polling",
          provider: "system",
          requestId,
        }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }
  },
});
