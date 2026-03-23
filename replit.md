# Workspace

## Overview

pnpm workspace monorepo using TypeScript. This is a Japanese-language Interviewer Training Web Application where users practice interviewing AI candidates and receive feedback.

## App Features

- **Candidate Management**: Create/edit candidate profiles with name, experience, skills, self-introduction
- **AI Behavior Settings**: Set candidate level (Junior/Middle/Senior) and personality type (Honest/Nervous/Overconfident/Quiet)
- **Interview Session**: Chat-based interface where the interviewer asks questions and gets AI candidate responses
- **Feedback**: Session end generates a structured evaluation report with expandable "学びのポイント" insight cards
- **BYOK LLM**: Optional API key input (stored in React memory only, clears on reload)
- **All UI in Japanese**
- **Stateless**: All data (candidates, sessions, LLM keys) lives in React memory only — no database, no localStorage, clears on reload/tab close

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui (artifacts/web-app)
- **API framework**: Express 5 (artifacts/api-server)
- **State management**: React context + useReducer (AppContext.tsx)
- **Validation**: Zod (`zod/v4`)
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server (port 8080, path: /api)
│   ├── web-app/            # React + Vite frontend (path: /)
│   └── mockup-sandbox/     # Component preview sandbox
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   └── api-client-react/   # Generated plain async functions (no React Query)
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml     # pnpm workspace
├── tsconfig.base.json      # Shared TS options
├── tsconfig.json           # Root TS project references
└── package.json            # Root package with hoisted devDeps
```

## API Routes (Stateless)

Only two routes exist on the API server (no database, no CRUD):

- `GET /api/healthz` - health check
- `POST /api/chat` - send interviewer message, get AI candidate response (mock or LLM)
- `POST /api/feedback` - generate feedback for a completed session (mock or LLM)

LLM API key / provider / model are forwarded as request headers (`X-LLM-Provider`, `X-LLM-Key`, `X-LLM-Model`) from the browser. The server never stores them.

## Frontend State Architecture

- `src/context/AppContext.tsx` — global React context with `useReducer`; holds all candidates, sessions, and message lists
- `src/lib/llm-settings.ts` — module-level LLM settings (BYOK) stored in a plain variable; `setActiveLLMSettings()` / `getActiveLLMSettings()` functions
- `src/hooks/use-candidates.ts` — CRUD mutations dispatching to AppContext reducer
- `src/hooks/use-sessions.ts` — session/message mutations dispatching to AppContext reducer; `sendMessage` calls `/api/chat`, `generateFeedback` calls `/api/feedback`

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references. This means:

- **Always typecheck from the root** — run `pnpm run typecheck` (which runs `tsc --build --emitDeclarationOnly`). This builds the full dependency graph so that cross-package imports resolve correctly. Running `tsc` inside a single package will fail if its dependencies haven't been built yet.
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck; actual JS bundling is handled by esbuild/tsx/vite...etc, not `tsc`.
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array. `tsc --build` uses this to determine build order and skip up-to-date packages.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/web-app` (`@workspace/web-app`)

React + Vite frontend with Tailwind CSS and shadcn/ui. All UI in Japanese. Deployed at path `/`.

- Entry: `src/main.tsx`
- Pages: Home, Candidates, Session, Feedback
- Context: `src/context/AppContext.tsx` (global state, useReducer)
- Hooks: `src/hooks/use-candidates.ts`, `src/hooks/use-sessions.ts`
- Components: `src/components/CandidateFormDialog.tsx`, `src/components/layout/AppLayout.tsx`

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Stateless — no database. Routes in `src/routes/`.

- Entry: `src/index.ts` — reads `PORT`, starts Express
- App setup: `src/app.ts` — mounts CORS, JSON/urlencoded parsing, routes at `/api`
- Routes: `src/routes/health.ts`, `src/routes/chat.ts`, `src/routes/feedback.ts`
- Mock logic: `src/lib/mock-responses.ts` — generates level/personality-aware mock responses and feedback
- LLM integration: `src/lib/llm.ts` — uses forwarded headers to call real LLM when key provided

### `lib/api-spec` (`@workspace/api-spec`)

Owns the OpenAPI 3.1 spec (`openapi.yaml`) and the Orval config (`orval.config.ts`). Running codegen produces output into `lib/api-client-react/src/generated/` — plain async fetch functions (not React Query hooks).

Run codegen: `pnpm --filter @workspace/api-spec run codegen`

### `lib/api-client-react` (`@workspace/api-client-react`)

Generated plain async functions from the OpenAPI spec. Exports `sendChatMessage` and `generateFeedback`.

### `scripts` (`@workspace/scripts`)

Utility scripts package. Each script is a `.ts` file in `src/` with a corresponding npm script in `package.json`.

## Mock AI Design

The mock AI generates deterministic responses based on candidate level and personality. Located in `artifacts/api-server/src/lib/mock-responses.ts`:

- `generateMockResponse(ctx)` — generates candidate responses based on level and personality
- `generateMockFeedback(ctx)` — generates evaluation feedback based on session messages

When a real LLM API key is provided via the settings UI, the API server uses it instead of mock responses. The key travels as an HTTP request header — never stored server-side.

## Deployment

See `DEPLOYMENT.md` for full instructions. No database setup required.

- Frontend: Vercel (static build of `artifacts/web-app`)
- API: Render (Node.js Web Service, `render.yaml` at project root)
- Environment vars needed: `VITE_API_URL` (Vercel), `CORS_ORIGIN` (Render)
