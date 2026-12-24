<h1 align="center">🎲 Boardgameapp</h1>

<p align="center">
  <b>A Spring Boot API with a React/Vite frontend.</b><br>
  Develop entirely in Docker Compose: no local Java, Maven, Node or npm required.
</p>

<p align="center">
  <img alt="Java 25" src="https://img.shields.io/badge/Java-25-ED8B00?style=flat-square&logo=openjdk&logoColor=white">
  <img alt="Spring Boot 4.2" src="https://img.shields.io/badge/Spring%20Boot-4.2-6DB33F?style=flat-square&logo=springboot&logoColor=white">
  <img alt="Hibernate" src="https://img.shields.io/badge/Hibernate-ORM-59666C?style=flat-square&logo=hibernate&logoColor=white">
  <img alt="Liquibase" src="https://img.shields.io/badge/Liquibase-migrations-2962FF?style=flat-square&logo=liquibase&logoColor=white">
  <img alt="MySQL 8.4" src="https://img.shields.io/badge/MySQL-8.4-4479A1?style=flat-square&logo=mysql&logoColor=white">
  <br>
  <img alt="React 19" src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black">
  <img alt="TypeScript 5.9" src="https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white">
  <img alt="Vite 7" src="https://img.shields.io/badge/Vite-7-646CFF?style=flat-square&logo=vite&logoColor=white">
  <img alt="Node.js 24" src="https://img.shields.io/badge/Node.js-24-5FA04E?style=flat-square&logo=nodedotjs&logoColor=white">
  <br>
  <img alt="Docker Compose" src="https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white">
  <img alt="Nginx" src="https://img.shields.io/badge/Nginx-unprivileged-009639?style=flat-square&logo=nginx&logoColor=white">
  <a href="https://github.com/late-exairu/boardgameapp/actions/workflows/ci.yml"><img alt="CI status" src="https://github.com/late-exairu/boardgameapp/actions/workflows/ci.yml/badge.svg?branch=main"></a>
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-3a3a3a?style=flat-square"></a>
</p>

<p align="center">
  <a href="#-prerequisites">Prerequisites</a> ·
  <a href="#-quick-start">Quick start</a> ·
  <a href="#-architecture">Architecture</a> ·
  <a href="#-production">Production</a> ·
  <a href="#-docker-hub-images">Docker Hub</a> ·
  <a href="#-checks">Checks</a> ·
  <a href="#-stop">Stop</a> ·
  <a href="#-run-on-the-host-optional">Run on host</a>
</p>

---

<table>
  <tr>
    <td width="33%" valign="top">
      <h3>🐳 Docker-first</h3>
      MySQL, Java 25 and Node 24 run in containers, with source mounted from the host.
    </td>
    <td width="33%" valign="top">
      <h3>🔥 Hot reload</h3>
      The frontend polls for changes, even when the host doesn't forward watch events.
    </td>
    <td width="33%" valign="top">
      <h3>🚢 Ship-ready</h3>
      Production Dockerfiles, plus images published to Docker Hub by GitHub Actions.
    </td>
  </tr>
</table>

## 📋 Prerequisites

- [Docker](https://docs.docker.com/get-docker/) with the Compose plugin
- [Git](https://git-scm.com/)
- [OpenSSL](https://www.openssl.org/)

## 🚀 Quick start

### 1. Configure

If `.env` doesn't exist, create it from the example:

```sh
cp .env.example .env
```

Set `MYSQL_PASSWORD` to a local value and `JWT_SECRET` to the output of `openssl rand -hex 32`:

```sh
MYSQL_PASSWORD=replace_with_your_password

JWT_SECRET=replace_with_openssl_rand_hex_32_output
JWT_EXPIRATION=3600000
```

> [!WARNING]
> `.env` is Git-ignored. Never commit real credentials.

### 2. Run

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

**Health check:** <http://localhost:8080/auth/test> returns `Ok`.

## 🧱 Architecture

```mermaid
flowchart LR
    B([Browser]) --> F["React + Vite<br>:5173"]
    F -- "/api/*" --> A["Spring Boot API<br>:8080"]
    A --> D[("MySQL<br>:3307 on host")]
```

- Vite proxies `/api/*` to the backend, stripping the `/api` prefix.
- Liquibase runs migrations on backend start, and Hibernate only validates the schema.
- Source directories are bind-mounted. The frontend uses polling in Docker so file changes trigger hot reload.
- Dependencies and backend build output live in named Docker volumes.

> [!IMPORTANT]
> Make schema changes through Liquibase changelogs.

## 🚢 Production

The production Dockerfiles build a Java runtime image and a static frontend served by unprivileged Nginx. The frontend proxies `/api/*` to the backend within the Compose network, and the database and backend ports are not published to the host.

Set `DOCKERHUB_USERNAME`, `MYSQL_PASSWORD`, and `JWT_SECRET` in `.env`. Use the Docker Hub username configured in GitHub Actions. The production images must be publicly pullable by the VM:

```sh
docker compose -f compose.prod.yaml pull
docker compose -f compose.prod.yaml up -d
```

The frontend is bound to <http://127.0.0.1:8081>.

> [!IMPORTANT]
> Put a TLS-terminating reverse proxy in front of it for public access.

Production data is stored separately from the development database volume. Stop the stack without deleting data with:

```sh
docker compose -f compose.prod.yaml down
```

## 📦 Docker Hub images

On pushes to `main`, GitHub Actions publishes both images, tagged with `latest` and the commit SHA. Once the Azure OIDC settings described in [the Terraform deployment guide](./infra/terraform/README.md) are configured, the workflow deploys that exact commit-tagged image to the VM after the tests pass. Pull requests build the images but do not publish or deploy them.

| Component | Image                                        |
| --------- | -------------------------------------------- |
| Backend   | `DOCKERHUB_USERNAME/boardgameapp-backend`    |
| Frontend  | `DOCKERHUB_USERNAME/boardgameapp-frontend`   |

<details>
<summary><b>Enable publishing</b></summary>
<br>

Add `DOCKERHUB_USERNAME` and a Docker Hub access token as the `DOCKERHUB_TOKEN` secret in the repository's GitHub Actions secrets.

</details>

## 🧪 Checks

GitHub Actions runs these checks on pull requests and pushes to `main`.

### Backend

Tests use an H2 in-memory DB. Stop the running backend first to avoid clashing build output:

```sh
docker compose --profile dev stop backend
docker compose --profile dev run --rm --no-deps backend ./mvnw -B verify
docker compose --profile dev start backend
```

### Frontend

```sh
docker compose --profile dev exec frontend npm run typecheck
docker compose --profile dev exec frontend npm run lint
docker compose --profile dev exec frontend npm run test
docker compose --profile dev exec frontend npm run build
```

## 🛑 Stop

```sh
docker compose --profile dev down
```

The MySQL volume is preserved.

> [!CAUTION]
> Don't add `-v` unless you want to delete the local database.

## 💻 Run on the host (optional)

<details>
<summary><b>Run only the database in Docker</b></summary>
<br>

1. Start MySQL:

   ```sh
   docker compose up -d --wait mysql
   ```

2. Install Java 25 and Node 24 (versions are in `backend/.java-version` and `frontend/.nvmrc`).
3. Copy `frontend/.env.example` to `frontend/.env`.
4. Start the backend:

   ```sh
   cd backend && ./mvnw spring-boot:run
   ```

5. In another terminal, start the frontend:

   ```sh
   cd frontend && npm ci && npm run dev
   ```

</details>

## 📄 License

Released under the [MIT License](LICENSE).