# BriefReady

**Extract requirements. Never invent them.**

BriefReady is an AI-powered Scope Intelligence Platform built for Round 2 of the HackTheFuture Hackathon by **Team Sloggers** (Bhanu Prakash Patnam, IIITDM Kurnool). It converts vague, informal client requests into structured, evidence-linked, editable project briefs—separating **Confirmed**, **Unclear**, and **Missing** requirements while enforcing deterministic verification in application code.

---

## Architecture

- **Frontend (`client/`)**: React 19, Vite 7, Tailwind CSS v4, Lucide icons, pure client-side 9-section brief assembler.
- **Backend (`server/`)**: Node.js, Express, Zod schema validation, rate limiting, Google Gemini REST adapter, deterministic evidence verifier, classification rule engine, and project-type gap catalogue.

## Environment Variables

### Backend (`server/.env`)

Copy `server/.env.example` to `server/.env`:

```env
PORT=8787
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
ALLOWED_ORIGIN=http://localhost:5173
LLM_TIMEOUT_MS=25000
RATE_LIMIT_MAX=30
RATE_LIMIT_WINDOW_MS=900000
```

### Frontend (`client/.env`)

Copy `client/.env.example` to `client/.env`:

```env
VITE_API_BASE_URL=http://localhost:8787
```

## Local Setup

```bash
# Install dependencies
npm --prefix server install
npm --prefix client install

# Run backend (port 8787)
npm run dev:server

# Run frontend (port 5173)
npm run dev:client
```

## Running Tests & Build

```bash
# Run all backend (11 Vitest + Supertest) and frontend (2 Vitest) tests
npm test

# Build frontend production bundle
npm run build
```

## API Endpoints

- `GET /api/health` — Returns service status, Gemini key configuration boolean, and model name.
- `POST /api/analyze` — Accepts `{ "requestText": "..." }` (max 5,000 chars) and returns verified requirements, ambiguity flags, context-aware missing decisions, deliverables, and prioritised clarification questions.

## Deployment

- **Frontend**: Configured for Vercel (`vercel.json`) with `client/dist` output.
- **Backend**: Configured for Render (`render.yaml`) running `server/src/index.js`.

## Third-Party Libraries & Licences

- React, React DOM (MIT)
- Vite, Tailwind CSS, Lucide React (MIT)
- Express, CORS, dotenv, express-rate-limit, Zod (MIT)
- Vitest, Supertest, Testing Library (MIT)
