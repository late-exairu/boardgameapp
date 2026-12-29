# TurnMemo — Frontend

React 19 + TypeScript (strict) + Vite + React Router. HTTP: native Fetch API only.

## Start

```bash
cd frontend
cp .env.example .env   # once; adjust if needed
npm install
npm run dev            # http://localhost:5173
```

| Script              | What it does                  |
| ------------------- | ----------------------------- |
| `npm run dev`       | Dev server with `/api` proxy  |
| `npm run build`     | Type-check + production build |
| `npm run typecheck` | TypeScript only               |
| `npm run lint`      | ESLint                        |
| `npm test`          | Vitest unit tests             |
| `npm run api:types` | Regenerate API types from the running backend (see below) |

## Environment

| Variable           | Used by         | Default / example       |
| ------------------ | --------------- | ----------------------- |
| `VITE_API_URL`     | API client      | `/api`                  |
| `API_PROXY_TARGET` | Vite dev server | `http://localhost:8080` |

`VITE_*` values end up in the browser bundle — never put secrets there.

Locally, the backend has CORS disabled, so keep `VITE_API_URL=/api`: the dev server proxies
`/api/*` to `API_PROXY_TARGET` and strips the `/api` prefix (`/api/auth/test` → `http://localhost:8080/auth/test`).
For a deployed build set `VITE_API_URL` to the real backend URL (the backend must then allow CORS, or be served
from the same origin).

## Structure

```
src/
  api/          client.ts (fetch wrapper, ApiError, token, CSRF, refresh), types.ts (DTO aliases),
                openapi.json + schema.d.ts (generated), queryKeys.ts,
                auth.ts, users.ts, games.ts, collections.ts — one module per backend area
  app/          router.tsx, paths.ts, guards.tsx (RequireAuth / GuestOnly), queryClient.ts,
                AuthLayout (auth screens), AppLayout + TabBar (logged-in shell)
  assets/icons/ SVG icons exported from the Figma file
  components/   ui/ — Button, TextField, SearchField, Banner, Icon, StatusMessage…; auth/ — AuthScreen
  features/     auth/ — AuthProvider + useAuth, validation, backend error mapping;
                collection/, games/, profile/ — TanStack Query hooks and helpers, GameCard
  pages/        route pages: auth/ (1.1–1.10), collection/ (2.1–2.2), profile/ (5.1–5.5), placeholders
  styles/       global.css — design tokens (CSS variables) and text styles (.t-h1, .t-body…)
  web/i18n/     all UI texts (en.ts is active) — do not hardcode strings in components
```

Styling: CSS Modules per component + tokens from `styles/global.css`. Design: Figma file "TurnMemo".

## API types (OpenAPI)

DTO types are generated from the backend's springdoc spec — don't write them by hand:

```bash
docker compose --profile dev up -d   # backend on :8080
npm run api:types                     # → src/api/openapi.json + src/api/schema.d.ts (commit both)
npm test                              # validation.contract.test.ts fails if form limits drifted
```

`src/api/types.ts` gives the generated schemas short names. Set `OPENAPI_URL` to use another backend.

## Server state and auth

- **TanStack Query** holds all server data. Hooks live next to their feature
  (`features/collection/queries.ts`, `features/games/queries.ts`); keys come from `api/queryKeys.ts`.
  Mutations invalidate the affected queries.
- **AuthProvider** (`features/auth/`) is the single source of truth for "who is logged in": `useAuth()`
  gives `status` (`loading` | `authenticated` | `guest`), `user` (from `GET /users/me`), `login`,
  `logout`, `logoutAll`. Guards and pages use it, never the token directly. Logging out clears the query cache.

## API client

```ts
import { apiClient, ApiError } from './api/client';

const user = await apiClient.get<UserResponse>('/some/path', { query: { page: 1 } });
await apiClient.post<UserResponse>('/auth/register', payload);   // objects are sent as JSON
await apiClient.delete<void>('/some/path/1');                     // 204 -> undefined

try { ... } catch (e) {
  if (e instanceof ApiError) console.log(e.status, e.message, e.data); // status 0 = network error
}
```

Auth flow (handled inside `client.ts`, pages don't need to care):

- **JWT** from `authApi.login()` is stored in `localStorage` and sent as `Authorization: Bearer <token>`
  unless `{ auth: false }` is passed (auth endpoints always use `auth: false`).
- **CSRF:** every POST/PUT/PATCH/DELETE sends the `XSRF-TOKEN` cookie value in `X-XSRF-TOKEN`. If the
  cookie is missing, the client first calls `GET /auth/csrf`.
- **Refresh:** a 401 on a request with `auth` triggers `POST /auth/refresh` (refresh token = HttpOnly
  cookie) and one retry. Parallel 401s share a single refresh. If refresh returns 401, the token is
  cleared, `onSessionEnded` listeners fire and the guards send the user to `/login`.
- **Several tabs:** the backend revokes the whole session if a rotated refresh token is reused, so
  refreshes must never overlap. Tabs take turns through a Web Lock (`navigator.locks`); a tab that
  waited checks whether another tab already stored a new token and then skips its own refresh.
  Login/logout in one tab reaches the others through the `storage` event.
- **Logout:** `authApi.logout()` → `POST /auth/logout`; `authApi.logoutAll()` → `POST /auth/logout-all`.
- **Password reset:** `authApi.forgotPassword()` → `POST /auth/forgot-password` (always 202); the email
  links to `/reset-password#token=…`; `authApi.resetPassword()` → `POST /auth/reset-password`, then the
  user logs in again. Locally the emails are in Mailpit: <http://localhost:8025>.

The API must be same-origin (`/api` via the Vite proxy or nginx): cookies and the CSRF token don't work
cross-origin. The dev proxy rewrites the refresh cookie path `/auth` → `/api/auth`.
