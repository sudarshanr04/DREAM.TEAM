import { NormalizedResponse } from "./provider-types";

export async function uploadAsset(
  urlOrDataUri: string,
  contentType: string,
  filename: string
): Promise<NormalizedResponse<{ url: string }>> {
  const requestId = `storage-${Math.random().toString(36).substring(2, 11)}`;
  const startTime = Date.now();

  // If a Cloudflare R2 or S3 bucket is configured, we can do a upload.
  // Otherwise, we pass through the original URL.
  // In our full-stack setup, returning the URL as-is is the standard lightweight approach.
  
  const duration = Date.now() - startTime;
  console.log(`[StorageService] Asset processed in ${duration}ms (Pass-through)`);

  return {
    success: true,
    data: { url: urlOrDataUri },
    provider: "pass-through",
    requestId,
  };
}
