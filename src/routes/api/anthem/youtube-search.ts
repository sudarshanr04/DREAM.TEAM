import { createAPIFileRoute } from "@tanstack/react-start/api";
import { searchYoutube } from "../../../lib/services/youtube-service";

export const Route = createAPIFileRoute("/api/anthem/youtube-search")({
  GET: async ({ request }) => {
    const startTime = Date.now();
    const requestId = `req-yt-search-${Math.random().toString(36).substring(2, 9)}`;
    const url = new URL(request.url);
    const query = url.searchParams.get("q");

    if (!query) {
      return new Response(
        JSON.stringify({
          success: false,
          data: null,
          error: "Query parameter 'q' is required",
          provider: "validation",
          requestId,
        }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    try {
      const result = await searchYoutube(query);
      const duration = Date.now() - startTime;

      console.log(`[API /api/anthem/youtube-search] Success. Provider: ${result.provider}. Duration: ${duration}ms.`);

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
          error: "Failed to search YouTube videos",
          provider: result.provider,
          requestId,
        }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    } catch (err: any) {
      console.error(`[API /api/anthem/youtube-search] System error:`, err);
      return new Response(
        JSON.stringify({
          success: false,
          data: null,
          error: "Internal server error during YouTube search",
          provider: "system",
          requestId,
        }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }
  },
});
