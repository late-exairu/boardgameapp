// Downloads the backend OpenAPI spec (springdoc) into src/api/openapi.json.
// Usage: npm run api:types   (backend must be running; override the URL with OPENAPI_URL)
import { writeFile } from 'node:fs/promises';

const url = process.env.OPENAPI_URL ?? 'http://localhost:8080/v3/api-docs';
const target = new URL('../src/api/openapi.json', import.meta.url);

let response;
try {
  response = await fetch(url);
} catch (error) {
  console.error(`Cannot reach ${url}. Start the backend first (docker compose --profile dev up -d).`);
  console.error(error.message);
  process.exit(1);
}
if (!response.ok) {
  console.error(`${url} answered ${response.status} ${response.statusText}`);
  process.exit(1);
}

const spec = await response.json();
// Pretty-printed and without the server URL, so regenerating on another machine gives no diff.
delete spec.servers;
await writeFile(target, `${JSON.stringify(spec, null, 2)}\n`);
console.log(`Saved ${url} -> src/api/openapi.json`);
