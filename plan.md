# Portfolio roadmap

## Current state

- The Next.js app uses Prisma and PostgreSQL. The homepage reads one `Content`
  JSON record; case studies use `Project` records keyed by slug; blogs use
  the `Blog` table. Legacy MongoDB maintenance scripts do not update PostgreSQL.
- The Neon development branch has the schema and seed data. The seed inserts
  missing records only; it does not import existing MongoDB content or update
  records already in PostgreSQL. Review project details and screenshots.
- The contact section uses email and phone links. The public MCP email-draft
  tool generates a `mailto:` link; it does not send email.
- The MCP server and chat route exist, but the hero search bar is not wired
  to chat and both provider implementations are stubs. Project-specific AI
  assistants are also placeholders.

## AI and admin agent

The goal is a portfolio assistant that answers public questions and allows the
owner to manage blog content conversationally. Use the existing MCP server and
provider interface; authorization must depend on a signed server-side session,
never on the model's claims about the conversation.

1. Implement and test a provider behind the common `chat({ message, tools,
   isAuthenticated, callTool })` interface; the original plan starts with
   Ollama and considers Claude after the tool flow is validated.
2. Connect the search UI to `/api/chat` with loading and error handling.
3. Design the login flow so passwords and session tokens are not exposed to
   the model or returned in conversation. Issue an HTTP-only session cookie
   only after authentication succeeds, and validate it on every admin action.
4. Add rate limiting and the planned second factor: WebAuthn/passkeys, with
   email OTP fallback after choosing and configuring an email provider.
5. Test anonymous access, prompt-injection attempts, invalid tokens, expired
   sessions, repeated login failures, and authenticated blog operations.

## Before production

- Configure separate development/preview and production database connections
  in Vercel. Apply migrations and seed intentionally before switching traffic.
- Review case-study accuracy and media; some original screenshots existed only
  in MongoDB and are not restored by the PostgreSQL seed.
- Complete the `/uses` page and refresh `/now`.
- Extend the baseline ESLint rules and HTTP/MCP integration tests; review
  dependency security updates and add more coverage as features are built.
- Add project-scoped assistants when the main chat and security flow are ready.
