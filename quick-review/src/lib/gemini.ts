export type EnvMap = Record<string, string | undefined>;

export const DEFAULT_MODEL = "gemini-3.5-flash-lite";
export const DEFAULT_GROQ_MODEL = "qwen/qwen3.8-27b";

export function getGeminiApiKey(env: EnvMap = process.env): string | undefined {
  const key = env.GEMINI_API_KEY ?? env.GOOGLE_GENERATIVE_AI_API_KEY ?? env.GOOGLE_API_KEY;
  if (!key || !key.trim()) return undefined;
  return key.trim();
}

export function getGroqApiKey(env: EnvMap = process.env): string | undefined {
  const key = env.GROQ_API_KEY;
  if (!key || !key.trim()) return undefined;
  return key.trim();
}

export function getModelId(env: EnvMap = process.env): string {
  return env.GOOGLE_MODEL?.trim() || DEFAULT_MODEL;
}

export function getGroqModelId(env: EnvMap = process.env): string {
  return env.GROQ_MODEL?.trim() || DEFAULT_GROQ_MODEL;
}

export interface LlmClient {
  complete(input: { system: string; user: string }): Promise<string>;
}

export function createGeminiClient(
  apiKey: string,
  model: string,
  fetchFn: typeof fetch = fetch,
): LlmClient {
  return {
    async complete({ system, user }) {
      return callGemini({ system, user, model, apiKey, fetchFn });
    },
  };
}

export function createGroqClient(
  apiKey: string,
  model: string,
  fetchFn: typeof fetch = fetch,
): LlmClient {
  return {
    async complete({ system, user }) {
      return callGroq({ system, user, model, apiKey, fetchFn });
    },
  };
}

/**
 * Primary: Groq (qwen/qwen3.8-27b with reasoning hidden so JSON stays clean).
 * Fallback: Gemini Flash-Lite if Groq fails or rate-limits.
 * If only one key is configured, it uses that provider directly.
 */
export function createLlmClient(
  env: EnvMap = process.env,
  fetchFn: typeof fetch = fetch,
): LlmClient | undefined {
  const groqKey = getGroqApiKey(env);
  const geminiKey = getGeminiApiKey(env);

  if (groqKey && geminiKey) {
    const groq = createGroqClient(groqKey, getGroqModelId(env), fetchFn);
    const gemini = createGeminiClient(geminiKey, getModelId(env), fetchFn);
    return {
      async complete(input) {
        try {
          return await groq.complete(input);
        } catch {
          return await gemini.complete(input);
        }
      },
    };
  }

  if (groqKey) return createGroqClient(groqKey, getGroqModelId(env), fetchFn);
  if (geminiKey) return createGeminiClient(geminiKey, getModelId(env), fetchFn);
  return undefined;
}

function stripThinkingTags(text: string): string {
  return text.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
}

export async function callGroq(options: {
  system: string;
  user: string;
  model: string;
  apiKey: string;
  fetchFn?: typeof fetch;
}): Promise<string> {
  const fetchFn = options.fetchFn ?? fetch;
  const response = await fetchFn("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${options.apiKey}`,
    },
    body: JSON.stringify({
      model: options.model,
      temperature: 0.2,
      max_tokens: 4096,
      reasoning_format: "hidden",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: options.system },
        { role: "user", content: options.user },
      ],
    }),
  });
  if (!response.ok) throw new Error("The Groq model service is unavailable right now.");
  const payload = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const raw = payload.choices?.[0]?.message?.content?.trim() ?? "";
  const text = stripThinkingTags(raw);
  if (!text) throw new Error("The model returned an empty response.");
  return text;
}

export async function callGemini(options: {
  system: string;
  user: string;
  model: string;
  apiKey: string;
  fetchFn?: typeof fetch;
}): Promise<string> {
  const fetchFn = options.fetchFn ?? fetch;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(options.model)}:generateContent`;
  const response = await fetchFn(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": options.apiKey },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: options.system }] },
      contents: [{ role: "user", parts: [{ text: options.user }] }],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 8_192,
        responseMimeType: "application/json",
      },
    }),
  });
  if (!response.ok) throw new Error("The model service is unavailable right now.");
  const payload = (await response.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("").trim();
  if (!text) throw new Error("The model returned an empty response.");
  return text;
}