import { NormalizedResponse } from "./provider-types";

export interface ImageGeneratorOptions {
  prompt: string;
  size?: "256x256" | "512x512" | "1024x1024";
}

export interface ImageJobResponse {
  jobId: string;
  status: "pending" | "processing" | "ready" | "failed";
  imageUrl?: string;
  progress?: number;
}

// In-memory store for simulated delay or Replicate job tracking
const mockImageJobs = new Map<string, { start: number; prompt: string; size: string }>();

export async function createImageJob(
  options: ImageGeneratorOptions
): Promise<NormalizedResponse<ImageJobResponse>> {
  const provider = (process.env.IMAGE_PROVIDER || "").toLowerCase();
  const apiKey = process.env.IMAGE_PROVIDER_API_KEY || process.env.OPENAI_API_KEY || process.env.REPLICATE_API_TOKEN || "";
  const requestId = `img-job-create-${Math.random().toString(36).substring(2, 11)}`;
  const startTime = Date.now();
  const size = options.size || "512x512";

  // 1. Replicate (Flux or SDXL) Integration - Async Job Pattern
  if (provider === "replicate" && apiKey) {
    try {
      const response = await fetch("https://api.replicate.com/v1/predictions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${apiKey}`,
        },
        body: JSON.stringify({
          // black-forest-labs/flux-schnell model version
          version: "057b73c0e922e2e7ad8495cd7b7ecf5f473d10472024f7a1b1b22e1b8b8094b7",
          input: {
            prompt: options.prompt,
            go_fast: true,
            num_outputs: 1,
            aspect_ratio: "1:1",
            output_format: "webp",
            output_quality: 80,
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`Replicate Image HTTP Error: ${response.status} ${await response.text()}`);
      }

      const payload = await response.json();
      const jobId = payload.id;
      const status = payload.status === "succeeded" ? "ready" : "pending";
      const imageUrl = payload.output?.[0] || undefined;

      const duration = Date.now() - startTime;
      console.log(`[ImageProvider] Replicate image job created in ${duration}ms (ID: ${requestId})`);

      return {
        success: true,
        data: {
          jobId,
          status,
          imageUrl,
        },
        provider: "replicate",
        requestId,
      };
    } catch (error: any) {
      console.error(`[ImageProvider] Replicate error:`, error.message);
      // Fall through to other providers or mock
    }
  }

  // 2. OpenAI DALL-E Integration - Instant Pattern (often resolves synchronously in 3-10s)
  if (provider === "openai" && apiKey) {
    try {
      const response = await fetch("https://api.openai.com/v1/images/generations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "dall-e-3",
          prompt: options.prompt,
          n: 1,
          size,
        }),
      });

      if (!response.ok) {
        throw new Error(`DALL-E HTTP Error: ${response.status} ${await response.text()}`);
      }

      const payload = await response.json();
      const imageUrl = payload.data?.[0]?.url || "";
      const duration = Date.now() - startTime;
      console.log(`[ImageProvider] DALL-E request completed in ${duration}ms (ID: ${requestId})`);

      if (!imageUrl) {
        throw new Error("No image URL in OpenAI response");
      }

      return {
        success: true,
        data: {
          jobId: `dalle-${Math.random().toString(36).substring(2, 9)}`,
          status: "ready",
          imageUrl,
        },
        provider: "openai (dall-e-3)",
        requestId,
      };
    } catch (error: any) {
      console.error(`[ImageProvider] DALL-E error:`, error.message);
    }
  }

  // 3. Pollinations AI - Instant Free Pattern
  if (provider === "pollinations" || !apiKey) {
    try {
      const seed = Math.floor(Math.random() * 1000000);
      const encodedPrompt = encodeURIComponent(options.prompt);
      const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=512&height=512&nologo=true&seed=${seed}&enhance=true`;
      
      const duration = Date.now() - startTime;
      console.log(`[ImageProvider] Pollinations AI URL generated in ${duration}ms (ID: ${requestId})`);

      return {
        success: true,
        data: {
          jobId: `poll-${seed}`,
          status: "ready",
          imageUrl,
        },
        provider: "pollinations",
        requestId,
      };
    } catch (error: any) {
      console.error(`[ImageProvider] Pollinations error:`, error.message);
    }
  }

  // 4. Mock Fallback Job
  const jobId = `mock-img-${Math.random().toString(36).substring(2, 11)}`;
  mockImageJobs.set(jobId, { start: Date.now(), prompt: options.prompt, size });
  
  const duration = Date.now() - startTime;
  console.log(`[ImageProvider] Mock image job created in ${duration}ms (ID: ${requestId})`);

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

export async function getImageJobStatus(
  jobId: string
): Promise<NormalizedResponse<ImageJobResponse>> {
  const provider = (process.env.IMAGE_PROVIDER || "").toLowerCase();
  const apiKey = process.env.IMAGE_PROVIDER_API_KEY || process.env.OPENAI_API_KEY || process.env.REPLICATE_API_TOKEN || "";
  const requestId = `img-job-poll-${Math.random().toString(36).substring(2, 11)}`;
  const startTime = Date.now();

  // 1. Mock Job status check
  if (jobId.startsWith("mock-img-")) {
    const job = mockImageJobs.get(jobId);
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
    // Simulate a 4-second image generation time
    const progress = Math.min(Math.round((elapsed / 4000) * 100), 100);
    const status = progress >= 100 ? "ready" : "processing";
    
    // Generate a beautiful fallback via pollinations once ready
    const seed = Math.floor(Math.random() * 1000000);
    const encodedPrompt = encodeURIComponent(job.prompt);
    const imageUrl = status === "ready" 
      ? `https://image.pollinations.ai/prompt/${encodedPrompt}?width=512&height=512&nologo=true&seed=${seed}` 
      : undefined;

    return {
      success: true,
      data: {
        jobId,
        status,
        imageUrl,
        progress,
      },
      provider: "mock",
      requestId,
    };
  }

  // 2. Pollinations or DALL-E (already generated instantly)
  if (jobId.startsWith("poll-") || jobId.startsWith("dalle-")) {
    return {
      success: true,
      data: {
        jobId,
        status: "ready",
        // The image is already resolved, status is instant
      },
      provider: provider,
      requestId,
    };
  }

  // 3. Replicate Prediction Status Integration
  if (provider === "replicate" && apiKey) {
    try {
      const response = await fetch(`https://api.replicate.com/v1/predictions/${jobId}`, {
        method: "GET",
        headers: {
          Authorization: `Token ${apiKey}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Replicate prediction query failed: ${response.status}`);
      }

      const payload = await response.json();
      let status: ImageJobResponse["status"] = "pending";
      if (payload.status === "succeeded") status = "ready";
      else if (payload.status === "failed" || payload.status === "canceled") status = "failed";
      else if (payload.status === "processing") status = "processing";

      const imageUrl = payload.output?.[0] || undefined;

      return {
        success: true,
        data: {
          jobId,
          status,
          imageUrl,
        },
        provider: "replicate",
        requestId,
      };
    } catch (error: any) {
      console.error(`[ImageProvider] Replicate poll error:`, error.message);
    }
  }

  // Fallback default
  return {
    success: false,
    data: { jobId, status: "failed" },
    error: "Unknown image generation status query",
    provider: "mock",
    requestId,
  };
}
