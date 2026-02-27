/**
 * AI Provider: OpenAI (GPT-4o / ChatGPT)
 *
 * Uses the openai package.
 * Requires: OPENAI_API_KEY environment variable.
 */

export const PROVIDER_NAME = 'openai';
export const DISPLAY_NAME = 'OpenAI GPT';
export const ENV_KEY = 'OPENAI_API_KEY';
export const PACKAGE = 'openai';
export const MODEL = 'gpt-4o';

export function validate() {
  if (!process.env[ENV_KEY]) {
    throw new Error(`Missing environment variable: ${ENV_KEY}. Get one at https://platform.openai.com/api-keys`);
  }
}

export async function call(prompt) {
  const { default: OpenAI } = await import('openai');
  const client = new OpenAI({ apiKey: process.env[ENV_KEY] });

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
