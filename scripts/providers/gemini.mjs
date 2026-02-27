/**
 * AI Provider: Google Gemini
 *
 * Uses the @google/genai SDK.
 * Requires: GEMINI_API_KEY environment variable.
 */

export const PROVIDER_NAME = 'gemini';
export const DISPLAY_NAME = 'Google Gemini';
export const ENV_KEY = 'GEMINI_API_KEY';
export const PACKAGE = '@google/genai';
export const MODEL = 'gemini-2.5-flash';

export function validate() {
  if (!process.env[ENV_KEY]) {
    throw new Error(`Missing environment variable: ${ENV_KEY}. Get one at https://ai.google.dev`);
  }
}

export async function call(prompt) {
  const { GoogleGenAI } = await import('@google/genai');
  const ai = new GoogleGenAI({ apiKey: process.env[ENV_KEY] });

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: {
      temperature: 0.1,
      maxOutputTokens: 65536,
    },
  });

  return response.text;
}
