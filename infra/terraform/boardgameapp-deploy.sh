#!/usr/bin/env bash
set -Eeuo pipefail

if [[ "$EUID" -ne 0 ]]; then
    echo "Run this script as root." >&2
    exit 1
fi

IMAGE_TAG="${1:-}"
GITHUB_REPOSITORY="${2:-}"
if [[ "$IMAGE_TAG" != "latest" && ! "$IMAGE_TAG" =~ ^[0-9a-f]{40}$ ]]; then
    echo "Usage: boardgameapp-deploy <40-character-commit-sha|latest>" >&2
    exit 2
fi

if [[ ! "$GITHUB_REPOSITORY" =~ ^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$ ]]; then
    echo "Expected a GitHub owner/repository value." >&2
    exit 2
fi

SOURCE_REF="$IMAGE_TAG"
if [[ "$IMAGE_TAG" == "latest" ]]; then
    SOURCE_REF=main
fi

COMPOSE_FILE=/opt/boardgameapp/compose.prod.yaml
ENV_FILE=/opt/boardgameapp/.env
COMPOSE_TEMP="${COMPOSE_FILE}.tmp"
curl --fail --silent --show-error --location \
    "https://raw.githubusercontent.com/$GITHUB_REPOSITORY/$SOURCE_REF/compose.prod.yaml" \
    --output "$COMPOSE_TEMP"
install -o root -g root -m 0644 "$COMPOSE_TEMP" "$COMPOSE_FILE"
rm -f "$COMPOSE_TEMP"

IMAGE_TAG="$IMAGE_TAG" docker compose -f "$COMPOSE_FILE" pull
if [[ ! -f "$ENV_FILE" ]]; then
    echo "Application environment file not found: $ENV_FILE" >&2
    exit 1
fi

if grep -q '^IMAGE_TAG=' "$ENV_FILE"; then
    sed -i "s/^IMAGE_TAG=.*/IMAGE_TAG=$IMAGE_TAG/" "$ENV_FILE"
else
    printf '\nIMAGE_TAG=%s\n' "$IMAGE_TAG" >> "$ENV_FILE"
fi
chmod 600 "$ENV_FILE"

docker compose -f "$COMPOSE_FILE" up -d --remove-orphans
printf 'Deployed boardgameapp images tagged %s\n' "$IMAGE_TAG"
