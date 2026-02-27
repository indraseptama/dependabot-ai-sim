# Dependabot AI Auto-Upgrade

An AI-powered system that automatically creates Pull Requests to fix breaking changes when Dependabot bumps dependencies. Supports **multiple AI providers**: Google Gemini, Anthropic Claude, OpenAI GPT, and GitHub Copilot.

## How It Works

```
Dependabot PR → CI Fails (breaking changes) → AI analyzes logs → AI creates fix PR → CI passes → Merge
```

1. **Dependabot** detects outdated packages and creates a PR
2. **CI workflow** runs build + tests — fails due to breaking changes
3. **AI upgrade workflow** triggers automatically:
   - Downloads CI failure logs
   - Collects source code context
   - Calls the configured AI provider to analyze failures
   - Applies AI-generated code fixes
   - Creates a new PR with the fixes

## AI Provider Selection

Switch providers by changing **one line** in `.github/workflows/ai-upgrade.yml`:

```yaml
env:
  AI_PROVIDER: gemini  # ← Change to: gemini | claude | openai | copilot
```

Or run the script locally with the `--provider` flag:

```bash
node scripts/ai-upgrade.mjs --provider claude --package react-router-dom
```

### Available Providers

| Provider | `AI_PROVIDER` | Required Secret | SDK |
|---|---|---|---|
| Google Gemini | `gemini` | `GEMINI_API_KEY` | `@google/genai` |
| Anthropic Claude | `claude` | `ANTHROPIC_API_KEY` | `@anthropic-ai/sdk` |
| OpenAI GPT-4o | `openai` | `OPENAI_API_KEY` | `openai` |
| GitHub Copilot | `copilot` | `GITHUB_TOKEN` (built-in) | `openai` |

> **Adding a custom provider:** Create a new file in `scripts/providers/` following the same interface as the others (export `validate()` and `call(prompt)`), then register it in `scripts/providers/index.mjs`.

## Intentionally Outdated Packages

| Package | Pinned Version | Latest | Breaking Change |
|---|---|---|---|
| `react-router-dom` | 5.3.4 | 6.x | `Switch` → `Routes`, `useHistory` → `useNavigate` |
| `axios` | 0.27.2 | 1.x | Interceptor types, header API changes |
| `date-fns` | 2.30.0 | 3.x | ESM-only, import changes |

## Setup

### Prerequisites
- Node.js 20+
- A GitHub repository
- An API key for your chosen AI provider

### Steps

```bash
# 1. Clone / initialize
git clone <your-repo-url>
cd dependabot-ai-sim

# 2. Install dependencies
npm install

# 3. Run locally
npm run dev

# 4. Run tests
npm test
```

### GitHub Secrets

Configure these in your repo's **Settings → Secrets and variables → Actions**:

| Secret | Required For | Where to get it |
|---|---|---|
| `GH_PAT` | All providers | [github.com/settings/tokens](https://github.com/settings/tokens) (needs `repo` scope) |
| `GEMINI_API_KEY` | Gemini | [ai.google.dev](https://ai.google.dev) |
| `ANTHROPIC_API_KEY` | Claude | [console.anthropic.com](https://console.anthropic.com) |
| `OPENAI_API_KEY` | OpenAI | [platform.openai.com/api-keys](https://platform.openai.com/api-keys) |
| `GITHUB_TOKEN` | Copilot | Automatically available in GitHub Actions |

> Only set the secret for your chosen provider. The others are optional.

### Enable Dependabot

Dependabot is configured via `.github/dependabot.yml`. Once the repo is pushed to GitHub, Dependabot will automatically detect the outdated packages and start creating PRs.

## Project Structure

```
├── .github/
│   ├── dependabot.yml              # Dependabot config
│   └── workflows/
│       ├── ci.yml                  # CI: build + test
│       └── ai-upgrade.yml         # AI upgrade (provider-configurable)
├── scripts/
│   ├── ai-upgrade.mjs             # Main AI script
│   ├── package.json
│   └── providers/
│       ├── index.mjs              # Provider registry
│       ├── gemini.mjs             # Google Gemini
│       ├── claude.mjs             # Anthropic Claude
│       ├── openai.mjs             # OpenAI GPT-4o
│       └── copilot.mjs            # GitHub Copilot
├── src/
│   ├── App.jsx                    # React app (react-router v5 API)
│   ├── App.test.jsx               # Tests (break on upgrade)
│   ├── pages/                     # Page components using old APIs
│   ├── services/api.js            # Axios v0.x patterns
│   └── utils/dates.js             # date-fns v2 patterns
└── package.json
```

## Running the AI Script Manually

```bash
# Set your API key
export GEMINI_API_KEY="your-key-here"

# Run with Gemini (default)
node scripts/ai-upgrade.mjs --package react-router-dom

# Run with Claude
export ANTHROPIC_API_KEY="your-key-here"
node scripts/ai-upgrade.mjs --provider claude --package react-router-dom

# Run with OpenAI
export OPENAI_API_KEY="your-key-here"
node scripts/ai-upgrade.mjs --provider openai --package axios

# Run with full options
node scripts/ai-upgrade.mjs \
  --provider gemini \
  --package react-router-dom \
  --build-log ./build-output.log \
  --test-log ./test-output.log \
  --diff-file ./package-diff.txt
```

## License

MIT
