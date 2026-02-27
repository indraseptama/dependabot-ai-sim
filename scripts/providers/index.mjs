/**
 * Provider Registry
 *
 * Central registry that maps provider names to their modules.
 * Each provider must export: PROVIDER_NAME, DISPLAY_NAME, ENV_KEY, PACKAGE, MODEL, validate(), call(prompt)
 */

const PROVIDERS = {
  gemini: () => import('./gemini.mjs'),
  claude: () => import('./claude.mjs'),
  openai: () => import('./openai.mjs'),
  copilot: () => import('./copilot.mjs'),
};

/**
 * Load a provider module by name.
 * @param {string} name - Provider name (gemini, claude, openai, copilot)
 * @returns {Promise<object>} - The provider module
 */
export async function loadProvider(name) {
  const loader = PROVIDERS[name];
  if (!loader) {
    const available = Object.keys(PROVIDERS).join(', ');
    throw new Error(`Unknown AI provider: "${name}". Available: ${available}`);
  }
  return loader();
}

/**
 * List all available provider names.
 */
export function listProviders() {
  return Object.keys(PROVIDERS);
}
