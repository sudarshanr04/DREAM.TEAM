import { NormalizedResponse } from "./provider-types";

export interface MusicJobResponse {
  jobId: string;
  status: "pending" | "processing" | "ready" | "failed";
  audioUrl?: string;
  progress?: number; // percentage
}

// In-memory store for mock jobs to simulate polling latency
const mockJobs = new Map<string, { start: number; lyrics: string; vibe: string }>();

export async function createMusicJob(
  lyrics: string,
  vibe: string,
  title: string
): Promise<NormalizedResponse<MusicJobResponse>> {
  const provider = (process.env.MUSIC_PROVIDER || "").toLowerCase();
  const requestId = `music-create-${Math.random().toString(36).substring(2, 11)}`;
  const startTime = Date.now();

  // 1. Replicate MusicGen integration
  if (provider === "replicate" && process.env.REPLICATE_API_TOKEN) {
    try {
      const prompt = `A stadium ${vibe} cricket team anthem chant. High energy, crowd roaring, singing: ${title}. ${lyrics.slice(0, 150)}`;
      const response = await fetch("https://api.replicate.com/v1/predictions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${process.env.REPLICATE_API_TOKEN}`,
        },
        body: JSON.stringify({
          // meta/musicgen version: stereo-large or melody-large
          version: "b05b5c17992e7713f0de62caf33e10db2e20d5e5b22b10a2aab87261a0ea4c3c",
          input: {
            prompt,
            duration: 20,
            model_version: "stereo-melody",
            output_format: "mp3",
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`Replicate HTTP Error: ${response.status} ${await response.text()}`);
      }

      const payload = await response.json();
      const jobId = payload.id;
      const status = payload.status === "succeeded" ? "ready" : "pending";
      const audioUrl = payload.output || undefined;

      const duration = Date.now() - startTime;
      console.log(`[MusicProvider] Replicate prediction created in ${duration}ms (ID: ${requestId})`);

      return {
        success: true,
        data: {
          jobId,
          status,
          audioUrl,
        },
        provider: "replicate",
        requestId,
      };
    } catch (error: any) {
      console.error(`[MusicProvider] Replicate error:`, error.message);
      // Fall through to mock
    }
  }

  // 2. Suno / Udio custom bridge integration (if configured)
  if (provider === "suno" && process.env.SUNO_API_URL) {
    try {
      const response = await fetch(`${process.env.SUNO_API_URL}/api/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.SUNO_API_KEY || ""}`,
        },
        body: JSON.stringify({
          prompt: `${title} - ${vibe} cricket anthem chant: ${lyrics}`,
          make_instrumental: false,
          wait_audio: false,
        }),
      });

      if (response.ok) {
        const payload = await response.json();
        // Assume response format { id: "job-...", status: "pending" } or similar
        const jobId = payload.id || payload.task_id || `suno-${Math.random().toString(36).substring(2, 9)}`;
        console.log(`[MusicProvider] Suno task created (ID: ${requestId})`);
        return {
          success: true,
          data: {
            jobId,
            status: "pending",
          },
          provider: "suno",
          requestId,
        };
      }
    } catch (error: any) {
      console.error(`[MusicProvider] Suno bridge error:`, error.message);
    }
  }

  // 3. Fallback Mock Provider
  const jobId = `mock-job-${Math.random().toString(36).substring(2, 11)}`;
  mockJobs.set(jobId, { start: Date.now(), lyrics, vibe });
  
  const duration = Date.now() - startTime;
  console.log(`[MusicProvider] Mock job created in ${duration}ms (ID: ${requestId})`);

  return {
    success: true,
    data: {
      jobId,
      status: "pending",
    },
    provider: "mock",
    requestId,
  };
}

export async function getMusicJobStatus(
  jobId: string
): Promise<NormalizedResponse<MusicJobResponse>> {
  const provider = (process.env.MUSIC_PROVIDER || "").toLowerCase();
  const requestId = `music-poll-${Math.random().toString(36).substring(2, 11)}`;
  const startTime = Date.now();

  // 1. Check if mock job
  if (jobId.startsWith("mock-job-")) {
    const job = mockJobs.get(jobId);
    if (!job) {
      return {
        success: false,
        data: { jobId, status: "failed" },
        error: "Job not found",
        provider: "mock",
        requestId,
      };
    }

    const elapsed = Date.now() - job.start;
    // Simulate a 8-second generation time
    const progress = Math.min(Math.round((elapsed / 8000) * 100), 100);
    const status = progress >= 100 ? "ready" : "processing";
    
    // Default royalty-free athletic / stadium rock music files for demo
    const sampleAudios = [
      "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
      "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
      "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    ];
    const audioUrl = status === "ready" ? sampleAudios[Math.floor(Math.random() * sampleAudios.length)] : undefined;

    return {
      success: true,
      data: {
        jobId,
        status,
        audioUrl,
        progress,
      },
      provider: "mock",
      requestId,
    };
  }

  // 2. Replicate Status Integration
  if (provider === "replicate" && process.env.REPLICATE_API_TOKEN) {
    try {
      const response = await fetch(`https://api.replicate.com/v1/predictions/${jobId}`, {
        method: "GET",
        headers: {
          Authorization: `Token ${process.env.REPLICATE_API_TOKEN}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Replicate status check failed: ${response.status}`);
      }

      const payload = await response.json();
      let status: MusicJobResponse["status"] = "pending";
      if (payload.status === "succeeded") status = "ready";
      else if (payload.status === "failed" || payload.status === "canceled") status = "failed";
      else if (payload.status === "processing") status = "processing";

      const audioUrl = payload.output || undefined;

      return {
        success: true,
        data: {
          jobId,
          status,
          audioUrl,
        },
        provider: "replicate",
        requestId,
      };
    } catch (error: any) {
      console.error(`[MusicProvider] Replicate status check error:`, error.message);
    }
  }

  // 3. Suno/Udio Bridge Status Integration
  if (provider === "suno" && process.env.SUNO_API_URL) {
    try {
      const response = await fetch(`${process.env.SUNO_API_URL}/api/feed?id=${jobId}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${process.env.SUNO_API_KEY || ""}`,
        },
      });

      if (response.ok) {
        const payload = await response.json();
        // Expect an array or object containing item statuses
        const item = Array.isArray(payload) ? payload[0] : payload;
        let status: MusicJobResponse["status"] = "pending";
        if (item.status === "complete" || item.audio_url) status = "ready";
        else if (item.status === "error") status = "failed";

        return {
          success: true,
          data: {
            jobId,
            status,
            audioUrl: item.audio_url || undefined,
          },
          provider: "suno",
          requestId,
        };
      }
    } catch (error: any) {
      console.error(`[MusicProvider] Suno status check error:`, error.message);
    }
  }

  // Fallback default
  return {
    success: false,
    data: { jobId, status: "failed" },
    error: "Unknown audio generation provider status query",
    provider: "mock",
    requestId,
  };
}
