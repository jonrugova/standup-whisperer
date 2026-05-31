# Standup Whisperer

A developer productivity tool that converts messy work notes into clean Yesterday / Today / Blockers standup updates using AI.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/standup-whisperer run dev` — run the frontend (port 25035)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL`, `AI_INTEGRATIONS_OPENAI_BASE_URL`, `AI_INTEGRATIONS_OPENAI_API_KEY`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 19, Vite, Tailwind CSS, shadcn/ui, TanStack Query, wouter
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- AI: OpenAI GPT-5-mini via Replit AI Integrations
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — API contract (source of truth)
- `lib/db/src/schema/standups.ts` — standups table (id, rawNotes, yesterday[], today[], blockers[], createdAt)
- `artifacts/api-server/src/routes/standup.ts` — standup generation + history routes
- `artifacts/standup-whisperer/src/` — React frontend (Home + History pages)
- `lib/integrations-openai-ai-server/` — OpenAI SDK wrapper (auto-provisioned via Replit)

## Architecture decisions

- Contract-first API: OpenAPI spec → Orval codegen → typed React Query hooks + Zod schemas
- Standup generation uses OpenAI GPT-5-mini; returns structured JSON (yesterday/today/blockers arrays)
- Standups are persisted to Postgres so users can review history and delete entries
- AI Integration uses Replit-managed OpenAI credentials — no user API key needed

## Product

- Main page: paste messy notes → click Generate Standup → see clean Yesterday/Today/Blockers output with copy button
- History page: browse all past standups, delete individual entries, empty state when none exist

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After any OpenAPI spec change, always re-run `pnpm --filter @workspace/api-spec run codegen`
- The `integrations-openai-ai-react` lib requires `@types/react` as a devDependency (added to its package.json)
- Body schemas in OpenAPI must use entity-shaped names (e.g. `StandupInput`), never `<OperationId>Body` — causes TS2308 collision

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- See `README.md` for full setup, deployment, and prompt documentation
