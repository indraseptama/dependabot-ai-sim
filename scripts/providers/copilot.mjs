/**
 * AI Provider: GitHub Copilot (via GitHub Models API)
 *
 * Uses the @azure/openai or the OpenAI SDK pointed at GitHub's endpoint.
 * Requires: GITHUB_TOKEN environment variable (with Copilot access).
 *
 * GitHub Models API uses an OpenAI-compatible REST API at:
 *   https://models.inference.ai.azure.com
 */

export const PROVIDER_NAME = 'copilot';
export const DISPLAY_NAME = 'GitHub Copilot';
export const ENV_KEY = 'GITHUB_TOKEN';
export const PACKAGE = 'openai';  // Reuses OpenAI SDK with custom base URL
export const MODEL = 'gpt-4o';

export function validate() {
  if (!process.env[ENV_KEY]) {
    throw new Error(
      `Missing environment variable: ${ENV_KEY}. ` +
      `For GitHub Actions, this is available automatically. ` +
      `For local use, create a PAT at https://github.com/settings/tokens`
    );
  }
}

export async function call(prompt) {
  const { default: OpenAI } = await import('openai');

  const client = new OpenAI({
    apiKey: process.env[ENV_KEY],
    baseURL: 'https://models.inference.ai.azure.com',
  });

  const response = await client.chat.completions.create({
    model: MODEL,
    temperature: 0.1,
    max_tokens: 16384,
    messages: [
      {
        role: 'system',
        content: 'You are an expert software engineer specializing in JavaScript/TypeScript dependency migrations. Return only valid JSON.',
      },
      {
        role: 'user',
        content: prompt,
      },
    ],
  });

  return response.choices[0]?.message?.content || '';
}
