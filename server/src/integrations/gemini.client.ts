import {
  GoogleGenerativeAI,
  type GenerationConfig,
  type Part,
  type ResponseSchema,
} from '@google/generative-ai';
import process from 'node:process';

const PRIMARY_MODEL = process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite';
const FALLBACK_MODELS = ['gemini-flash-lite-latest', 'gemini-flash-latest'];

type FastGenerationConfig = GenerationConfig & {
  thinkingConfig?: { thinkingBudget: number };
};

function getModel(
  modelName: string,
  responseSchema?: ResponseSchema,
  disableThinking = false
) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  const generationConfig: FastGenerationConfig = {};
  if (responseSchema) {
    generationConfig.responseMimeType = 'application/json';
    generationConfig.responseSchema = responseSchema;
  }
  if (disableThinking) {
    generationConfig.thinkingConfig = { thinkingBudget: 0 };
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  return genAI.getGenerativeModel({
    model: modelName,
    ...(Object.keys(generationConfig).length > 0 ? { generationConfig } : {}),
  });
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`${label} timed out after ${timeoutMs}ms`));
    }, timeoutMs);

    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

function isRetryableModelError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('404') ||
    msg.includes('503') ||
    msg.includes('400') ||
    msg.includes('timed out') ||
    msg.includes('UNAVAILABLE')
  );
}

async function runWithFallback(
  input: string | Array<string | Part>,
  responseSchema?: ResponseSchema,
  timeoutMs = 10000
): Promise<string> {
  const candidates: Array<{ model: string; disableThinking: boolean }> = [
    { model: PRIMARY_MODEL, disableThinking: true },
    ...FALLBACK_MODELS.filter((m) => m !== PRIMARY_MODEL).map((m) => ({
      model: m,
      disableThinking: false,
    })),
  ];

  let lastError: unknown;
  for (const candidate of candidates) {
    try {
      const model = getModel(candidate.model, responseSchema, candidate.disableThinking);
      const result = await withTimeout(
        model.generateContent(input),
        timeoutMs,
        candidate.model
      );
      return result.response.text();
    } catch (err) {
      lastError = err;
      if (!isRetryableModelError(err)) {
        throw err;
      }
    }
  }

  throw lastError;
}

export async function generateGeminiContent(prompt: string): Promise<string> {
  return runWithFallback(prompt);
}

export async function generateStructuredGeminiJSON<T>(
  prompt: string,
  responseSchema: ResponseSchema,
  timeoutMs = 10000
): Promise<T> {
  const raw = await runWithFallback(prompt, responseSchema, timeoutMs);
  return JSON.parse(raw) as T;
}

export async function generateStructuredGeminiJSONFromParts<T>(
  parts: Array<string | Part>,
  responseSchema: ResponseSchema,
  timeoutMs = 12000
): Promise<T> {
  const raw = await runWithFallback(parts, responseSchema, timeoutMs);
  return JSON.parse(raw) as T;
}
