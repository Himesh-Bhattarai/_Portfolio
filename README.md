# Himesh Bhattarai — Portfolio

Personal portfolio and engineering playground for **Himesh Bhattarai**, a
Kathmandu-based full-stack developer. It has its own auth, database-backed blog API,
and an in-progress AI admin agent (see [Roadmap](#roadmap)).

**Live:** himeshchanchal.com.np · **Location:** Kathmandu, Nepal

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router, Turbopack) |
| UI | React 19, Tailwind CSS, [Radix UI](https://www.radix-ui.com/) primitives, `shadcn`-style components |
| Motion / 3D | Framer Motion, Three.js (`@react-three/fiber`, `@react-three/drei`) |
| Forms | React Hook Form + Zod |
| Backend | Next.js API routes (`app/api/*`) |
| Database | PostgreSQL via Prisma ORM (Neon-compatible) |
| Auth | JWT (`jsonwebtoken`) in an httpOnly cookie, password hashing via `bcryptjs` |
| Content | Markdown rendering (`react-markdown`, `remark-gfm`, `rehype-sanitize`) |

## Features

- Responsive one-page portfolio: Hero, About, Work, Experience, Resume, Contact
- Light/dark theme (persisted, system-aware)
- Contact section with email and phone links
- Blog CMS API with admin-only write access (`app/api/blog`) — full CRUD, JWT-gated
- Cookie-based admin authentication (`app/api/admin-login`)
- AI search bar in the Hero section (`src/components/SearchBar.jsx`) — currently UI-only, becoming a full conversational admin agent (see Roadmap)

## Project Structure

```
app/
  layout.jsx, page.jsx       # App Router entry
  api/
    admin-login/              # Admin auth (JWT + httpOnly cookie)
    blog/                     # Blog CRUD, admin-gated
src/
  components/
    sections/                 # Hero, About, Work, Experience, Resume, Contact
    ui/                       # Radix-based primitives (button, card, badge)
    Navbar.jsx, Footer.jsx, Dashboard.jsx, SearchBar.jsx
  lib/                        # jwt.js, prisma.js, llm/ (scaffold)
  models/                     # Legacy MongoDB models for maintenance scripts
prisma/                       # PostgreSQL schema and migrations
mcp-server/                    # MCP tools and in-process server
public/                        # Images, logos, static assets
plan.md                        # Living spec for the AI + MCP admin agent
```

## Getting Started

```bash
npm install
cp .env.local.example .env.local   # fill in the values below
npx prisma migrate deploy
npm run db:seed
npm run dev
```

Runs at `http://localhost:3000`. `npm run build` for a production build,
`npm run lint` for ESLint.

### Automated checks

GitHub Actions runs lint, Prisma validation and migrations, a production build,
and HTTP/MCP integration tests against an isolated PostgreSQL service. The
tests never use Neon: `TEST_DATABASE_URL` must point to `localhost` or
`127.0.0.1` and a disposable database named `portfolio_test`.

For a local run, start a separate PostgreSQL instance and create a disposable
`portfolio_test` database. Set `DATABASE_URL` and `DIRECT_URL` to its URL,
then run `npx prisma migrate deploy`, `npm run db:seed`, and `npm run build`.
Set `TEST_DATABASE_URL` to the same local URL and run `npm test`. Never point
these commands at a database containing valuable data. The current ESLint
configuration is a small baseline of correctness checks, not a full style or
React ruleset.

### Environment Variables

All in `.env.local` (gitignored).

| Variable | Required for | Notes |
|---|---|---|
| `ADMIN_ID` | admin login | plain string (e.g. an email) |
| `ADMIN_PASSWORD` | admin login | must be a **bcrypt hash**, not plaintext |
| `JWT_SECRET` | admin login | signs the session cookie |
| `DATABASE_URL` | application | PostgreSQL connection string; use Neon's pooled endpoint for runtime |
| `DIRECT_URL` | Prisma migrations | Direct (non-pooled) PostgreSQL connection string; defaults to `DATABASE_URL` |
| `MONGODB_URI` | legacy scripts only | MongoDB connection for old maintenance scripts; not used by the application |
| `LLM_PROVIDER`, `OLLAMA_BASE_URL`, `OLLAMA_MODEL`, `ANTHROPIC_API_KEY` | AI admin agent (not built yet) | see `plan.md` |

The initial Prisma migration creates `Content`, `Project`, and `Blog` tables.
The homepage and project case studies store their nested content in JSONB;
blog fields are individual columns. `npm run db:seed` inserts the checked-in
homepage and seven project case studies only when the records do not exist.
It does not copy existing MongoDB records. Project banners come from the
checked-in homepage data; screenshots previously stored only in MongoDB may
need to be added again. Historical MongoDB maintenance scripts remain in
`scripts/` and do not update PostgreSQL.

On Vercel, configure `DATABASE_URL` and `DIRECT_URL` in the appropriate
environments. Run `npx prisma migrate deploy` against the intended database
before deploying the application; seed a new database once before using it.
The build generates Prisma Client but does not run migrations or seed data.

## Commit Convention

Commits follow the `status(###): summary` format documented in
[STATUS_COMMIT](https://github.com/Himesh-Bhattarai/STATUS_COMMIT) — the
number communicates the actual reliability of the change (e.g. `101`
scaffolding, `301` new feature, `601` bug fixed), not just what changed.

## Roadmap

Full design and current build status live in [`plan.md`](./plan.md).
In short:

- **AI admin agent** — a real MCP server exposing tools (search projects,
  manage the blog) to a chat agent in the Hero search bar. Only the site
  owner can trigger admin actions (login, create/edit/delete blog posts),
  gated by a real server-side session + passkey/OTP 2FA — never by what
  the AI "believes" about the conversation. Starting on local Ollama,
  moving to Claude once the tool-calling flow is validated.
- **Project showcase pages** — case-study pages exist; the scoped AI
  assistant remains under development.

## License

Personal project — all rights reserved.
