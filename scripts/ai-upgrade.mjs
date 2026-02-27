#!/usr/bin/env node

/**
 * AI Dependency Upgrade Script
 *
 * Analyzes CI failure logs caused by breaking changes in dependency
 * upgrades (triggered by Dependabot) and applies AI-generated code fixes.
 *
 * Supports multiple AI providers: Gemini, Claude, OpenAI, GitHub Copilot.
 *
 * Usage:
 *   node scripts/ai-upgrade.mjs \
 *     --provider gemini \
 *     --package react-router-dom \
 *     --diff-file /tmp/package-diff.txt \
 *     --build-log ./ci-logs/build-output.log \
 *     --test-log ./ci-logs/test-output.log
 *
 * Providers & required env vars:
 *   --provider gemini   →  GEMINI_API_KEY
 *   --provider claude   →  ANTHROPIC_API_KEY
 *   --provider openai   →  OPENAI_API_KEY
 *   --provider copilot  →  GITHUB_TOKEN
 */

import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'fs';
import { join, resolve } from 'path';
import { parseArgs } from 'util';
import { loadProvider } from './providers/index.mjs';

// ============================================================
// CLI Argument Parsing
// ============================================================

const { values: args } = parseArgs({
  options: {
    provider: { type: 'string', default: 'gemini' },
    package: { type: 'string' },
    'diff-file': { type: 'string' },
    'build-log': { type: 'string' },
    'test-log': { type: 'string' },
  },
});

const PROVIDER = args['provider'] || process.env.AI_PROVIDER || 'gemini';
const PACKAGE_NAME = args['package'];
const DIFF_FILE = args['diff-file'];
const BUILD_LOG_FILE = args['build-log'];
const TEST_LOG_FILE = args['test-log'];

if (!PACKAGE_NAME) {
  console.error('Error: --package is required');
  process.exit(1);
}

// ============================================================
// Context Collection
// ============================================================

function readFileIfExists(filePath) {
  if (!filePath || !existsSync(filePath)) return '';
  return readFileSync(filePath, 'utf-8');
}

/**
 * Recursively find all relevant source files in the project.
 */
function getSourceFiles(dir, extensions = ['.js', '.jsx', '.ts', '.tsx', '.mjs'], result = []) {
  const ignores = ['node_modules', '.git', 'dist', 'build', 'scripts', '.github'];

  for (const entry of readdirSync(dir)) {
    if (ignores.includes(entry)) continue;

    const fullPath = join(dir, entry);
    const stat = statSync(fullPath);

    if (stat.isDirectory()) {
      getSourceFiles(fullPath, extensions, result);
    } else if (extensions.some((ext) => entry.endsWith(ext))) {
      result.push(fullPath);
    }
  }

  return result;
}

/**
 * Read source files and return their contents as a formatted string.
 */
function collectSourceContext(projectRoot) {
  const files = getSourceFiles(projectRoot);
  let context = '';

  for (const filePath of files) {
    const relativePath = filePath.replace(projectRoot + '/', '');
    const content = readFileSync(filePath, 'utf-8');
    context += `\n--- File: ${relativePath} ---\n${content}\n`;
  }

  return context;
}

// ============================================================
// Prompt Builder
// ============================================================

function buildPrompt({ packageName, packageDiff, buildLog, testLog, sourceFiles }) {
  return `You are an expert software engineer specializing in JavaScript/TypeScript dependency migrations.

## Task
A Dependabot PR bumped the package "${packageName}" to a new major version, which caused the CI build and/or tests to fail. Your job is to analyze the failure and produce the exact code changes needed to fix all breaking changes.

## Package Diff (from package.json)
\`\`\`diff
${packageDiff || 'No diff available'}
\`\`\`

## CI Build Log
\`\`\`
${buildLog || 'No build log available'}
\`\`\`

## CI Test Log
\`\`\`
${testLog || 'No test log available'}
\`\`\`

## Current Source Files
${sourceFiles}

## Instructions
1. Analyze the CI failure logs to identify all breaking changes
2. For each affected file, produce the complete updated file content
3. Follow the official migration guide for the package
4. Preserve all existing functionality — only change what's needed for the upgrade
5. Update imports, API calls, type references, and configurations as needed
6. If tests are affected, update them to work with the new API

## Output Format
Return your response as a JSON array of file changes. Each entry should have:
- "file": the relative file path (e.g. "src/App.jsx")
- "content": the complete new file content

Return ONLY the JSON array, no other text. Example:
\`\`\`json
[
  {
    "file": "src/App.jsx",
    "content": "import React from 'react';\\n..."
  }
]
\`\`\`

Important: Return the COMPLETE file contents, not patches or diffs. Include every line.`;
}

// ============================================================
// Response Parser
// ============================================================

function parseAIResponse(responseText) {
  let jsonStr = responseText;

  // Remove markdown code block wrapper if present
  const jsonMatch = responseText.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonMatch) {
    jsonStr = jsonMatch[1].trim();
  }

  try {
    const changes = JSON.parse(jsonStr);

    if (!Array.isArray(changes)) {
      throw new Error('Expected JSON array');
    }

    for (const change of changes) {
      if (!change.file || typeof change.content !== 'string') {
        throw new Error(`Invalid change entry: missing 'file' or 'content'`);
      }
    }

    return changes;
  } catch (err) {
    console.error('❌ Failed to parse AI response:', err.message);
    console.error('   Raw response (first 500 chars):', responseText.slice(0, 500));
    return null;
  }
}

// ============================================================
// Apply Changes
// ============================================================

function applyChanges(changes, projectRoot) {
  console.log(`\n📝 Applying ${changes.length} file change(s):\n`);

  for (const change of changes) {
    const filePath = resolve(projectRoot, change.file);
    console.log(`   ✏️  ${change.file}`);

    try {
      writeFileSync(filePath, change.content, 'utf-8');
    } catch (err) {
      console.error(`   ❌ Failed to write ${change.file}: ${err.message}`);
    }
  }
}

// ============================================================
// Main
// ============================================================

async function main() {
  const projectRoot = resolve(process.cwd());

  // 1. Load AI provider
  console.log('🚀 AI Dependency Upgrade Script');
  console.log(`   Package:  ${PACKAGE_NAME}`);
  console.log(`   Provider: ${PROVIDER}`);
  console.log(`   Project:  ${projectRoot}`);
  console.log('');

  const provider = await loadProvider(PROVIDER);
  console.log(`🤖 Using ${provider.DISPLAY_NAME} (model: ${provider.MODEL})`);

  // Validate API key
  provider.validate();
  console.log(`   ✓ ${provider.ENV_KEY} is set\n`);

  // 2. Collect context
  console.log('📋 Collecting context...');
  const packageDiff = readFileIfExists(DIFF_FILE);
  const buildLog = readFileIfExists(BUILD_LOG_FILE);
  const testLog = readFileIfExists(TEST_LOG_FILE);
  const sourceFiles = collectSourceContext(projectRoot);

  console.log(`   Package diff:  ${packageDiff.length} chars`);
  console.log(`   Build log:     ${buildLog.length} chars`);
  console.log(`   Test log:      ${testLog.length} chars`);
  console.log(`   Source files:  ${sourceFiles.length} chars`);

  // 3. Build prompt
  const prompt = buildPrompt({
    packageName: PACKAGE_NAME,
    packageDiff,
    buildLog,
    testLog,
    sourceFiles,
  });

  // 4. Call AI provider
  console.log(`\n🧠 Calling ${provider.DISPLAY_NAME}...`);
  console.log(`   Prompt length: ${prompt.length} characters`);

  const response = await provider.call(prompt);
  console.log(`   Response length: ${response.length} characters`);

  // 5. Parse response
  console.log('\n🔍 Parsing AI response...');
  const changes = parseAIResponse(response);

  if (!changes || changes.length === 0) {
    console.log('⚠️  No changes generated by AI. Manual intervention may be needed.');
    process.exit(1);
  }

  console.log(`   Found ${changes.length} file(s) to update`);

  // 6. Apply changes
  applyChanges(changes, projectRoot);

  console.log('\n✅ AI upgrade complete!');
  console.log(`   Provider: ${provider.DISPLAY_NAME}`);
  console.log(`   Modified ${changes.length} file(s) for ${PACKAGE_NAME} migration`);
}

main().catch((err) => {
  console.error('\n💥 AI upgrade failed:', err.message);
  console.error(err.stack);
  process.exit(1);
});
