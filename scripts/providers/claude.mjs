/**
 * AI Provider: Anthropic Claude
 *
 * Uses the @anthropic-ai/sdk package.
 * Requires: ANTHROPIC_API_KEY environment variable.
 */

export const PROVIDER_NAME = 'claude';
export const DISPLAY_NAME = 'Anthropic Claude';
export const ENV_KEY = 'ANTHROPIC_API_KEY';
export const PACKAGE = '@anthropic-ai/sdk';
export const MODEL = 'claude-sonnet-4-20250514';

export function validate() {
  if (!process.env[ENV_KEY]) {
    throw new Error(`Missing environment variable: ${ENV_KEY}. Get one at https://console.anthropic.com`);
  }
}

export async function call(prompt) {
  const { default: Anthropic } = await import('@anthropic-ai/sdk');
  const client = new Anthropic({ apiKey: process.env[ENV_KEY] });

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 16384,
    temperature: 0.1,
    messages: [
      {
        role: 'user',
        content: prompt,
      },
    ],
  });

  // Claude returns an array of content blocks
  return response.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('\n');
}
