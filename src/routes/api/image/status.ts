import { createAPIFileRoute } from "@tanstack/react-start/api";
import { z } from "zod";
import { getImageJobStatus } from "../../../lib/services/image-provider";

export const Route = createAPIFileRoute("/api/image/status")({
  GET: async ({ request }) => {
    const startTime = Date.now();
    const requestId = `req-img-status-${Math.random().toString(36).substring(2, 9)}`;

    try {
      const url = new URL(request.url);
      const jobId = url.searchParams.get("jobId");

      if (!jobId) {
        return new Response(
          JSON.stringify({
            success: false,
            data: null,
            error: "jobId query parameter is required",
            provider: "validation",
            requestId,
          }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        );
      }

      const result = await getImageJobStatus(jobId);
      const duration = Date.now() - startTime;

      if (result.success) {
        console.log(`[API /api/image/status] Success for ${jobId}. Status: ${result.data.status}. Duration: ${duration}ms.`);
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
          data: result.data,
          error: result.error || "Failed to fetch image job status",
          provider: result.provider,
          requestId,
        }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    } catch (err: any) {
      console.error(`[API /api/image/status] System error:`, err);
      return new Response(
        JSON.stringify({
          success: false,
          data: null,
          error: "Internal server error during image job query",
          provider: "system",
          requestId,
        }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }
  },
});
