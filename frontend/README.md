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
  api/          client.ts (fetch wrapper, ApiError, token storage), types.ts (DTOs),
                auth.ts, games.ts — one module per backend area
  app/          router.tsx, paths.ts, AppLayout.tsx (application shell)
  pages/        route pages (placeholders until designs are ready)
  web/i18n/     all UI texts — do not hardcode strings in components
```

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

The JWT from `authApi.login()` is stored in `localStorage` and sent as `Authorization: Bearer <token>`
on every request unless `{ auth: false }` is passed.
