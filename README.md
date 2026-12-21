# Boardgameapp

Spring Boot API plus a React/Vite frontend. The recommended dev environment uses Docker Compose (MySQL, Java 25, Node 24) with source mounted from the host, so you only need Docker, not Java, Maven, Node, or npm.

## Prerequisites

- Docker with the Compose plugin
- Git
- OpenSSL

## Setup

If `.env` doesn't exist, create it from the example:

```sh
cp .env.example .env
```

Then set `MYSQL_PASSWORD` to a local value and `JWT_SECRET` to the output of `openssl rand -hex 32`. `.env` is Git-ignored; never commit real credentials.

```sh
MYSQL_PASSWORD=replace_with_your_password

JWT_SECRET=replace_with_`openssl rand -hex 32`_output
JWT_EXPIRATION=3600000

```

## Run

```sh
docker compose --profile dev up -d
docker compose --profile dev logs -f backend frontend   # follow startup
```

The first run downloads images and dependencies and initializes MySQL.

| Service  | Address                 |
| -------- | ----------------------- |
| Frontend | <http://localhost:5173> |
| Backend  | <http://localhost:8080> |
| MySQL    | `127.0.0.1:3307`        |

- Vite proxies `/api/*` to the backend, stripping the `/api` prefix. Health check: <http://localhost:8080/auth/test> returns `Ok`.
- Liquibase runs migrations on backend start, and Hibernate only validates the schema. Make schema changes through Liquibase changelogs.
- Source directories are bind-mounted; the frontend uses polling in Docker so file changes trigger hot reload even when the host filesystem doesn't forward watch events.
  Dependencies and backend build output live in named Docker volumes.

## Production containers

The production Dockerfiles build a Java runtime image and a static frontend served by unprivileged Nginx. The frontend proxies `/api/*` to the backend within the Compose network, and the database and backend ports are not published to the host.

Set strong, unique `MYSQL_PASSWORD` and `JWT_SECRET` values in `.env`, then build and start the production stack:

```sh
docker compose -f compose.prod.yaml up -d --build
```

The frontend is bound to [http://127.0.0.1:8081](127.0.0.1:8081); put a TLS-terminating reverse proxy in front of it for public access. Production data is stored separately from the development database volume. Stop the stack without deleting data with:

```sh
docker compose -f compose.prod.yaml down
```

## Docker Hub images

On pushes to `main`, GitHub Actions publishes the backend and frontend images to Docker Hub as `DOCKERHUB_USERNAME/boardgameapp-backend` and `DOCKERHUB_USERNAME/boardgameapp-frontend`, tagged with both `latest` and the commit SHA. Pull requests build the images but do not publish them.

To enable publishing, add `DOCKERHUB_USERNAME` and a Docker Hub access token as the `DOCKERHUB_TOKEN` secret in the repository's GitHub Actions secrets.

## Checks

Backend (H2 in-memory DB). Stop the running backend first to avoid clashing build output:

```sh
docker compose --profile dev stop backend
docker compose --profile dev run --rm --no-deps backend ./mvnw -B verify
docker compose --profile dev start backend
```

Frontend:

```sh
docker compose --profile dev exec frontend npm run typecheck
docker compose --profile dev exec frontend npm run lint
docker compose --profile dev exec frontend npm run test
docker compose --profile dev exec frontend npm run build
```

GitHub Actions runs the same checks on pull requests and pushes to `main`.

## Stop

```sh
docker compose --profile dev down
```

The MySQL volume is preserved. **Don't add `-v` unless you want to delete the local database.**

## Optional: run on the host

Run only the database in Docker:

```sh
docker compose up -d --wait mysql
```

Install Java 25 and Node 24 (versions are in `.java-version` and `frontend/.nvmrc`), copy `frontend/.env.example` to `frontend/.env`, then run `./mvnw spring-boot:run` in `backend/` and `npm ci && npm run dev` in `frontend/`.