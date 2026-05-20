import { NormalizedResponse, TextGeneratorOptions } from "./provider-types";

// Safe JSON parser helper
function parseJsonSafe(text: string): any {
  try {
    // Look for JSON block in markdown
    const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/{[\s\S]*}/);
    const code = jsonMatch ? jsonMatch[0] : text;
    // Clean code fences if match was full block
    const cleaned = code.replace(/```json/g, "").replace(/```/g, "").trim();
    return JSON.parse(cleaned);
  } catch (e) {
    console.error("Failed to parse JSON from text:", text, e);
    return null;
  }
}

// Fetch helper with timeout and retries
async function fetchWithRetryAndTimeout(
  url: string,
  options: RequestInit,
  timeoutMs: number = 15000,
  maxRetries: number = 2
): Promise<Response> {
  let lastError: any = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const controller = new AbortController();
    const timerId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      if (attempt > 0) {
        console.warn(`[TextProvider] Retry attempt ${attempt} of ${maxRetries} for ${url}`);
      }

      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });

      clearTimeout(timerId);

      if (!response.ok) {
        throw new Error(`HTTP Error ${response.status}: ${await response.text()}`);
      }

      return response;
    } catch (err: any) {
      clearTimeout(timerId);
      lastError = err;

      const isTimeout = err.name === "AbortError";
      const errMsg = isTimeout ? `Request timed out after ${timeoutMs}ms` : err.message;
      console.warn(`[TextProvider] Attempt ${attempt} failed: ${errMsg}`);

      if (attempt < maxRetries) {
        // Exponential backoff delay
        const delay = Math.min(1000 * Math.pow(2, attempt), 8000);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError || new Error(`Request failed after ${maxRetries} retries`);
}

export async function generateText(
  options: TextGeneratorOptions,
  responseSchemaDesc?: string
): Promise<NormalizedResponse<any>> {
  const provider = (process.env.TEXT_PROVIDER || "").toLowerCase();
  const requestId = `text-${Math.random().toString(36).substring(2, 11)}`;
  const startTime = Date.now();

  const system = options.systemPrompt || "You are a helpful assistant.";
  const prompt = responseSchemaDesc
    ? `${options.userPrompt}\n\nRespond ONLY with a valid JSON object matching this schema:\n${responseSchemaDesc}\nDo not add conversational preamble or followups. Respond in pure JSON format.`
    : options.userPrompt;

  // 1. OpenAI Integration
  if (provider === "openai" && process.env.OPENAI_API_KEY) {
    try {
      const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
      const response = await fetchWithRetryAndTimeout(
        "https://api.openai.com/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: "system", content: system },
              { role: "user", content: prompt },
            ],
            temperature: options.temperature ?? 0.7,
            max_tokens: options.maxTokens ?? 1000,
            response_format: responseSchemaDesc ? { type: "json_object" } : undefined,
          }),
        }
      );

      const payload = await response.json();
      const content = payload.choices?.[0]?.message?.content || "";
      const duration = Date.now() - startTime;
      console.log(`[TextProvider] OpenAI request completed in ${duration}ms (ID: ${requestId})`);

      const parsed = responseSchemaDesc ? parseJsonSafe(content) : content;
      if (responseSchemaDesc && !parsed) {
        throw new Error("Invalid structured JSON response from OpenAI");
      }

      return {
        success: true,
        data: parsed,
        provider: `openai (${model})`,
        requestId,
      };
    } catch (error: any) {
      console.error(`[TextProvider] OpenAI error:`, error.message);
      return {
        success: false,
        data: null,
        error: `OpenAI provider failed to generate text: ${error.message}`,
        provider: "openai",
        requestId,
      };
    }
  }

  // 2. Anthropic Integration
  if (provider === "anthropic" && process.env.ANTHROPIC_API_KEY) {
    try {
      const model = process.env.ANTHROPIC_MODEL || "claude-3-5-sonnet-20241022";
      const response = await fetchWithRetryAndTimeout(
        "https://api.anthropic.com/v1/messages",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": process.env.ANTHROPIC_API_KEY,
            "anthropic-version": "2023-06-01",
          },
          body: JSON.stringify({
            model,
            system,
            messages: [{ role: "user", content: prompt }],
            max_tokens: options.maxTokens ?? 1000,
            temperature: options.temperature ?? 0.7,
          }),
        }
      );

      const payload = await response.json();
      const content = payload.content?.[0]?.text || "";
      const duration = Date.now() - startTime;
      console.log(`[TextProvider] Anthropic request completed in ${duration}ms (ID: ${requestId})`);

      const parsed = responseSchemaDesc ? parseJsonSafe(content) : content;
      if (responseSchemaDesc && !parsed) {
        throw new Error("Invalid structured JSON response from Anthropic");
      }

      return {
        success: true,
        data: parsed,
        provider: `anthropic (${model})`,
        requestId,
      };
    } catch (error: any) {
      console.error(`[TextProvider] Anthropic error:`, error.message);
      return {
        success: false,
        data: null,
        error: `Anthropic provider failed to generate text: ${error.message}`,
        provider: "anthropic",
        requestId,
      };
    }
  }

  // 3. Gemini Integration
  if (provider === "gemini" && process.env.GEMINI_API_KEY) {
    try {
      const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`;
      
      const response = await fetchWithRetryAndTimeout(
        url,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [{ text: `${system}\n\nUser request:\n${prompt}` }],
              },
            ],
            generationConfig: {
              temperature: options.temperature ?? 0.7,
              maxOutputTokens: options.maxTokens ?? 1000,
              responseMimeType: responseSchemaDesc ? "application/json" : "text/plain",
            },
          }),
        }
      );

      const payload = await response.json();
      const content = payload.candidates?.[0]?.content?.parts?.[0]?.text || "";
      const duration = Date.now() - startTime;
      console.log(`[TextProvider] Gemini request completed in ${duration}ms (ID: ${requestId})`);

      const parsed = responseSchemaDesc ? parseJsonSafe(content) : content;
      if (responseSchemaDesc && !parsed) {
        throw new Error("Invalid structured JSON response from Gemini");
      }

      return {
        success: true,
        data: parsed,
        provider: `gemini (${model})`,
        requestId,
      };
    } catch (error: any) {
      console.error(`[TextProvider] Gemini error:`, error.message);
      return {
        success: false,
        data: null,
        error: `Gemini provider failed to generate text: ${error.message}`,
        provider: "gemini",
        requestId,
      };
    }
  }

  // 4. Fallback Mock Provider
  const duration = Date.now() - startTime;
  console.log(`[TextProvider] Mock fallback used in ${duration}ms (ID: ${requestId})`);
  return {
    success: false,
    data: null,
    error: "No active Text API key configured or unknown provider. Enable OPENAI_API_KEY, ANTHROPIC_API_KEY, or GEMINI_API_KEY.",
    provider: "mock",
    requestId,
  };
}
