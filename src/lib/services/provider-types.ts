export interface NormalizedResponse<T> {
  success: boolean;
  data: T;
  error?: string;
  provider: string;
  requestId: string;
}

export interface TextGeneratorOptions {
  systemPrompt?: string;
  userPrompt: string;
  temperature?: number;
  maxTokens?: number;
}
