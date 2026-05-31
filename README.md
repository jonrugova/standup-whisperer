# Standup Whisperer

A developer productivity tool that converts messy work notes into clean, structured daily standup updates using AI.

---

## What It Does

Paste your raw notes — however disorganized — and Standup Whisperer uses GPT to produce a clean standup in seconds:

**Yesterday** — what you completed  
**Today** — what you're working on  
**Blockers** — what's in your way

Your standup history is saved so you can review past entries anytime.

---

## Setup Instructions

### Prerequisites

- [Node.js 20+](https://nodejs.org/)
- [pnpm](https://pnpm.io/) (`npm install -g pnpm`)
- A PostgreSQL database (Replit's built-in DB recommended)
- Replit AI Integrations (for OpenAI access) **or** your own OpenAI API key

### Environment Variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `AI_INTEGRATIONS_OPENAI_BASE_URL` | OpenAI API base URL (auto-set on Replit) |
| `AI_INTEGRATIONS_OPENAI_API_KEY` | OpenAI API key (auto-set on Replit) |

### Running Locally

```bash
# Install dependencies
pnpm install

# Push the database schema
pnpm --filter @workspace/db run push

# Start the API server (port 5000)
pnpm --filter @workspace/api-server run dev

# Start the frontend (in a separate terminal)
pnpm --filter @workspace/standup-whisperer run dev
```

The app will be available at `http://localhost:<PORT>/`.

---

## How to Deploy on Replit

1. Open this project on [Replit](https://replit.com)
2. Ensure the **OpenAI AI Integration** is connected (Settings → Integrations)
3. Click **Publish** in the top-right corner
4. Replit will build, migrate the production database, and deploy automatically

Your app will be live at `https://<your-repl>.replit.app`.

---

## Project Structure

```
├── artifacts/
│   ├── api-server/          # Express 5 API server
│   │   └── src/routes/
│   │       └── standup.ts   # Standup generation & history routes
│   └── standup-whisperer/   # React + Vite frontend
│       └── src/
│           ├── pages/       # Home (generator) + History pages
│           └── index.css    # Theme tokens
├── lib/
│   ├── api-spec/
│   │   └── openapi.yaml     # API contract (source of truth)
│   ├── api-client-react/    # Generated React Query hooks
│   ├── api-zod/             # Generated Zod validation schemas
│   ├── db/                  # Drizzle ORM schema + client
│   └── integrations-openai-ai-server/  # OpenAI SDK wrapper
```

---

## Stack

- **Frontend:** React 19, Vite, Tailwind CSS, shadcn/ui, TanStack Query
- **Backend:** Express 5, Node.js 24, TypeScript 5.9
- **Database:** PostgreSQL + Drizzle ORM
- **AI:** OpenAI GPT-5-mini via Replit AI Integrations
- **Validation:** Zod, Orval (contract-first codegen from OpenAPI)

---

## AI Prompts Used During Development

### Standup Generation System Prompt

```
You are a helpful assistant that converts messy work notes into a clean standup format.

Given raw notes, extract and organize them into three categories:
- yesterday: things completed or worked on yesterday/recently
- today: things planned for today or in progress
- blockers: anything blocking progress or waiting on something

Return ONLY valid JSON with this exact structure:
{
  "yesterday": ["item 1", "item 2"],
  "today": ["item 1", "item 2"],
  "blockers": ["item 1", "item 2"]
}

Rules:
- Each item should be a concise, action-oriented phrase starting with a capital letter
- If there are no items for a category, return an empty array
- Do not include any text outside the JSON
- Keep items brief but meaningful
- Use professional language
```

### Standup Generation User Prompt

```
Convert these notes into a standup:

<raw_notes>
```

---

## Future Improvements

- **Team standups** — share standups with a Slack or email integration
- **Custom format** — let users define their own standup template sections
- **Recurring reminders** — browser notifications or email reminders at a set time each morning
- **Export** — download standup history as Markdown or CSV
- **Keyboard shortcut** — trigger generation with Cmd+Enter
- **Tone settings** — formal, casual, or emoji-friendly output modes
- **AI improvement loop** — thumbs up/down feedback to refine the AI output over time
