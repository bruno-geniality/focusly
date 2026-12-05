# Focusly

**Clarity to prioritize. Focus to execute.**

Focusly is a personal productivity web app: quick task capture, daily planning with up to
three priorities, a persistent focus timer and honest, data-driven insights. It ships in
Brazilian Portuguese (default) and English.

## Status

| Phase | Scope | State |
|---|---|---|
| 0 | Project audit and plan | Done |
| 1 | Foundation: design system, themes, i18n, layout, auth, schema, RLS | **Done** |
| 2 | Onboarding, Inbox, tasks, daily planning, dashboard | Next |
| 3 | Focus Mode (persistent timer, distraction log) | Planned |
| 4 | Insights | Planned |
| 5 | Polish, accessibility, e2e and security tests | Planned |

Sections not yet built show an honest "coming in a later release" state; no button in the
app is a placeholder.

## Technology stack

- **Next.js 16** (App Router, `src/proxy.ts` replaces middleware) · React 19 · TypeScript (strict)
- **Tailwind CSS 4** with Focusly design tokens · shadcn/ui-style components on **Radix** · **Lucide** icons · **Geist** font
- **Supabase**: Postgres, Auth (cookie sessions via `@supabase/ssr`), Row Level Security
- **next-intl** (locale-prefixed routes `/pt-BR/…`, `/en/…`) · **Zod** · **next-themes** · **sonner**
- **Vitest** for unit tests (Playwright e2e arrives in Phase 5)

## Getting started

Requirements: Node 20+ and pnpm 10.

```bash
pnpm install
cp .env.example .env.local   # then fill in the values below
pnpm dev                     # http://localhost:3000
```

### Environment variables

| Variable | Where to find it |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase → Project Settings → API Keys → publishable key (`sb_publishable_…`) |
| `NEXT_PUBLIC_SITE_URL` | Public URL of the app, e.g. `http://localhost:3000` or your Vercel domain |

Both Supabase values are safe in the browser; data is protected by RLS. **Never** add the
service-role/secret key to this app. `.env.local` is git-ignored.

### Supabase Auth configuration (manual, one time)

In Supabase → Authentication → URL Configuration:

- **Site URL**: your production URL.
- **Redirect URLs**: add `http://localhost:3000/auth/confirm` and
  `https://<your-domain>/auth/confirm` (wildcards like `https://*.vercel.app/auth/confirm`
  are fine for previews).

Recommended: Authentication → Policies → enable **leaked password protection**.

Email links land on `/auth/confirm`, which supports both the PKCE `code` flow and
`token_hash` email templates.

## Commands

| Command | What it does |
|---|---|
| `pnpm dev` | Development server |
| `pnpm build` / `pnpm start` | Production build / serve it |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | TypeScript, no emit |
| `pnpm test` | Unit tests (Vitest) |
| `pnpm db:types` | Regenerate `src/types/database.ts` from the live schema (needs `supabase login`) |

## Database

Migrations live in `supabase/migrations/` and are the source of truth.

- `20261205000000_remove_legacy_schema.sql` removes a decommissioned app that previously
  used the same Supabase project. Every statement is guarded, so it is a no-op elsewhere.
- `20261205000100_core_schema.sql` creates `profiles`, `tasks`, `daily_plans`,
  `daily_priorities`, `focus_sessions` and `distractions`, with RLS on every table.

Apply them to a new project with the Supabase CLI:

```bash
pnpm exec supabase init   # first time only, creates supabase/config.toml
pnpm exec supabase link --project-ref <project-ref>
pnpm exec supabase db push
pnpm db:types
```

### Security model

- RLS on every table; policies compare `user_id` to `auth.uid()`. Anonymous users have no
  table privileges at all.
- Child rows reference parents through composite foreign keys on `(id, user_id)`, so the
  database itself rejects a priority, focus session or distraction that points at another
  user's task or session.
- A daily plan holds at most three priorities (positions 1–3, unique per plan).
- At most one running/paused focus session per user (partial unique index).
- `focus_sessions` is read-only for clients; state changes will go through server-side
  functions in Phase 3 so timestamps come from the database clock.
- `tasks.completed_at` is set by a trigger, not by the client.
- A trigger creates a `profiles` row for every new auth user.

## Project structure

```text
messages/                 pt-BR.json, en.json (key parity is unit-tested)
src/
  app/[locale]/(auth)/    login, signup, forgot-password
  app/[locale]/(app)/     authenticated shell: dashboard, inbox, tasks, focus, insights, settings
  app/[locale]/reset-password
  app/auth/confirm/       email-link callback (route handler)
  components/ui/          design-system primitives
  components/layout/      sidebar, mobile drawer, header, page header
  components/shared/      providers, empty state, form field…
  features/<feature>/     actions, queries and components per feature
  i18n/                   routing, request config, navigation helpers
  lib/                    env, supabase clients, validations, routes, dates
  proxy.ts                i18n + session refresh + optimistic route guard
supabase/migrations/
tests/unit/
```

## Architecture decisions

- **Cache Components disabled.** `create-next-app` enables it by default in Next 16, but
  every Focusly page is per-user and reads the auth cookie, so there is no static shell to
  prerender. Turning it off keeps data loading simple; revisit if public pages are added.
- **Proxy guards are optimistic.** `src/proxy.ts` redirects signed-out users, but the
  authenticated layout and every server action verify the user again with `getClaims()`.
- **Language preference.** An explicit choice is saved to `profiles.locale` and the
  `NEXT_LOCALE` cookie; on sign-in the account's language wins. `Accept-Language` is used
  only before any choice exists.
- **Theme preference.** Saved to `profiles.theme` and applied on every authenticated page,
  so it follows the user across devices. Light is the default.
- **shadcn/ui components are vendored by hand.** The shadcn registry was unreachable from
  the build environment, so the components in `src/components/ui` were written to the
  shadcn pattern on top of the `radix-ui` package. They can be replaced with
  `pnpm dlx shadcn add <component>` later without changing call sites.
- **`daily_priorities.user_id`** is an extra column (not in the original spec) so that
  composite foreign keys can enforce same-owner rules declaratively.
- **Focus settings live on `profiles`** as typed columns rather than JSON, so the database
  validates ranges.

## Deployment (Vercel)

1. Import the GitHub repository in Vercel (framework: Next.js, package manager: pnpm).
2. Add the three environment variables for Production and Preview, with
   `NEXT_PUBLIC_SITE_URL` set to the deployment's URL.
3. Add the deployment's `/auth/confirm` URL to Supabase's redirect URLs.
4. Deploy.
