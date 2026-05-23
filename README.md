# Ember Bistro — AI Waiter

Conversational restaurant ordering app: React Native (Expo) frontend, Node/Express backend, Claude Haiku for natural-language cart control with a validated reducer.

## Quick start

### 1. Environment

```bash
cp .env.example .env
# Add ANTHROPIC_API_KEY to .env
```

### 2. Backend

```bash
cd backend
npm install
npm start
```

Runs on `http://localhost:3000`.

### 3. Frontend

```bash
cd frontend
npm install
npx expo start --tunnel
```

Metro proxies `/chat` to the backend so the phone can use one tunnel URL.

## Tests

```bash
# Full suite (42 scenarios) against Claude Haiku
node anthropic-test-runner.js

# Local Ollama (configure model in test-runner.js)
node test-runner.js
```

## Architecture

- **`backend/src/anthropicClient.js`** — Claude API + prompt caching
- **`backend/src/reducer.js`** — Applies model actions safely to cart state
- **`backend/src/formatCart.js`** — Cart → prompt text
- **`backend/src/prompt.js`** — System prompt and rules
- **`tests/final-tests.js`** — 42-scenario harness
