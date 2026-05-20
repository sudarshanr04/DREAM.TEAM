import { NormalizedResponse } from "./provider-types";

export interface YouTubeVideoInfo {
  videoId: string;
  title: string;
  thumbnail: string;
  channelTitle: string;
}

export async function searchYoutube(query: string): Promise<NormalizedResponse<{ videos: YouTubeVideoInfo[] }>> {
  const apiKey = process.env.YOUTUBE_API_KEY;
  const requestId = `yt-${Math.random().toString(36).substring(2, 11)}`;
  const startTime = Date.now();

  // 1. YouTube Data API v3 Integration
  if (apiKey) {
    try {
      const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(
        query
      )}&type=video&maxResults=4&key=${apiKey}`;

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`YouTube API error: ${response.status} ${await response.text()}`);
      }

      const payload = await response.json();
      const videos: YouTubeVideoInfo[] = (payload.items || []).map((item: any) => ({
        videoId: item.id?.videoId || "",
        title: item.snippet?.title || "",
        thumbnail: item.snippet?.thumbnails?.medium?.url || item.snippet?.thumbnails?.default?.url || "",
        channelTitle: item.snippet?.channelTitle || "",
      }));

      const duration = Date.now() - startTime;
      console.log(`[YouTubeService] YouTube API completed in ${duration}ms (ID: ${requestId})`);

      return {
        success: true,
        data: { videos },
        provider: "youtube_api",
        requestId,
      };
    } catch (error: any) {
      console.error(`[YouTubeService] API failure:`, error.message);
    }
  }

  // 2. Mock Fallback (designed for cricket stadium vibes/anthems)
  const duration = Date.now() - startTime;
  console.log(`[YouTubeService] Mock reference loaded in ${duration}ms (ID: ${requestId})`);

  // Create customized mock matches based on query keywords
  const lowerQuery = query.toLowerCase();
  let videos: YouTubeVideoInfo[] = [];

  if (lowerQuery.includes("rcb") || lowerQuery.includes("bengaluru") || lowerQuery.includes("stormriders")) {
    videos = [
      {
        videoId: "q82s8n3x9Hw",
        title: "RCB Anthem - Jeetega Jeetega Official Video",
        thumbnail: "https://images.unsplash.com/photo-1540747737956-3787257e91da?auto=format&fit=crop&w=400&h=225&q=80",
        channelTitle: "Royal Challengers Bengaluru",
      },
      {
        videoId: "1G4isv_Fylg",
        title: "Chinnaswamy Stadium Crowd Roar Compilation",
        thumbnail: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=400&h=225&q=80",
        channelTitle: "Cricket Vlogs India",
      },
    ];
  } else {
    videos = [
      {
        videoId: "3xH1u3u9Lw8",
        title: "IPL Official Theme Song - Cinematic Stadium Mix",
        thumbnail: "https://images.unsplash.com/photo-1540747737956-3787257e91da?auto=format&fit=crop&w=400&h=225&q=80",
        channelTitle: "IPL T20",
      },
      {
        videoId: "d2v7n_8vLxk",
        title: "Best Stadium Anthems & Sports Chants of All Time",
        thumbnail: "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=400&h=225&q=80",
        channelTitle: "Sports Tunes",
      },
    ];
  }

  return {
    success: true,
    data: { videos },
    provider: "mock",
    requestId,
  };
}
