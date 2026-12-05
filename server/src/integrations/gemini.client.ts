import { GoogleGenerativeAI, type Part, type ResponseSchema } from '@google/generative-ai';
import process from 'node:process';

const DEFAULT_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

function getModel(responseSchema?: ResponseSchema, modelName = DEFAULT_MODEL) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  return genAI.getGenerativeModel({
    model: modelName,
    ...(responseSchema
      ? {
          generationConfig: {
            responseMimeType: 'application/json',
            responseSchema,
          },
        }
      : {}),
  });
}

export async function generateGeminiContent(prompt: string): Promise<string> {
  try {
    const model = getModel();
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('404')) {
      const fallbackModel = getModel(undefined, 'gemini-flash-latest');
      const result = await fallbackModel.generateContent(prompt);
      return result.response.text();
    }
    throw err;
  }
}

export async function generateStructuredGeminiJSON<T>(
  prompt: string,
  responseSchema: ResponseSchema
): Promise<T> {
  try {
    const model = getModel(responseSchema);
    const result = await model.generateContent(prompt);
    const raw = result.response.text();
    return JSON.parse(raw) as T;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('404')) {
      const fallbackModel = getModel(responseSchema, 'gemini-flash-latest');
      const result = await fallbackModel.generateContent(prompt);
      return JSON.parse(result.response.text()) as T;
    }
    throw err;
  }
}

export async function generateStructuredGeminiJSONFromParts<T>(
  parts: Array<string | Part>,
  responseSchema: ResponseSchema
): Promise<T> {
  try {
    const model = getModel(responseSchema);
    const result = await model.generateContent(parts);
    const raw = result.response.text();
    return JSON.parse(raw) as T;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('404')) {
      const fallbackModel = getModel(responseSchema, 'gemini-flash-latest');
      const result = await fallbackModel.generateContent(parts);
      return JSON.parse(result.response.text()) as T;
    }
    throw err;
  }
}
