# Workspace

## Overview

pnpm workspace monorepo using TypeScript. This is a Japanese-language Interviewer Training Web Application where users practice interviewing AI candidates and receive feedback.

## App Features

- **Candidate Management**: Create/edit candidate profiles with name, experience, skills, self-introduction
- **AI Behavior Settings**: Set candidate level (Junior/Middle/Senior) and personality type (Honest/Nervous/Overconfident/Quiet)
- **Interview Session**: Chat-based interface where the interviewer asks questions and gets mock AI responses
- **Feedback**: Session end generates a structured evaluation report (mock-based, designed for future LLM integration)
- **All UI in Japanese**

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui (artifacts/web-app)
- **API framework**: Express 5 (artifacts/api-server)
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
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
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml     # pnpm workspace
├── tsconfig.base.json      # Shared TS options
├── tsconfig.json           # Root TS project references
└── package.json            # Root package with hoisted devDeps
```

## DB Schema

- `candidates` - Candidate profiles with level and personality settings
- `sessions` - Interview sessions linked to candidates
- `messages` - Chat messages within sessions (interviewer and candidate roles)

## API Routes

- `GET/POST /api/candidates` - List/create candidates
- `GET/PUT/DELETE /api/candidates/:id` - Get/update/delete candidate
- `GET/POST /api/sessions` - List/create sessions
- `GET/DELETE /api/sessions/:id` - Get session with messages/delete
- `POST /api/sessions/:id/end` - End a session
- `POST /api/sessions/:id/messages` - Send question, get mock response
- `GET /api/sessions/:id/feedback` - Get mock feedback for completed session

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
- Hooks: `src/hooks/use-candidates.ts`, `src/hooks/use-sessions.ts`
- Components: `src/components/CandidateFormDialog.tsx`, `src/components/layout/AppLayout.tsx`

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes live in `src/routes/` and use `@workspace/api-zod` for request and response validation and `@workspace/db` for persistence.

- Entry: `src/index.ts` — reads `PORT`, starts Express
- App setup: `src/app.ts` — mounts CORS, JSON/urlencoded parsing, routes at `/api`
- Routes: `src/routes/candidates.ts`, `src/routes/sessions.ts` (includes messages and feedback)
- Mock logic: `src/lib/mock-responses.ts` — generates level/personality-aware mock responses and feedback
- Depends on: `@workspace/db`, `@workspace/api-zod`

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL. Exports a Drizzle client instance and schema models.

- `src/schema/candidates.ts` — candidates table
- `src/schema/sessions.ts` — sessions table
- `src/schema/messages.ts` — messages table

### `lib/api-spec` (`@workspace/api-spec`)

Owns the OpenAPI 3.1 spec (`openapi.yaml`) and the Orval config (`orval.config.ts`). Running codegen produces output into two sibling packages:

1. `lib/api-client-react/src/generated/` — React Query hooks + fetch client
2. `lib/api-zod/src/generated/` — Zod schemas

Run codegen: `pnpm --filter @workspace/api-spec run codegen`

### `lib/api-zod` (`@workspace/api-zod`)

Generated Zod schemas from the OpenAPI spec. Used by `api-server` for response validation.

### `lib/api-client-react` (`@workspace/api-client-react`)

Generated React Query hooks and fetch client from the OpenAPI spec.

### `scripts` (`@workspace/scripts`)

Utility scripts package. Each script is a `.ts` file in `src/` with a corresponding npm script in `package.json`.

## Mock AI Design

The mock AI is designed to be replaced by a real LLM in the future. The interface is in `artifacts/api-server/src/lib/mock-responses.ts`:

- `generateMockResponse(ctx)` — generates candidate responses based on level and personality
- `generateMockFeedback(ctx)` — generates evaluation feedback based on session messages

To integrate a real LLM, replace these functions with LLM API calls while keeping the same interface.
