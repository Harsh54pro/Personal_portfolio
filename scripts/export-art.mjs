// Runs scripts/art-source/export.ts through Vite's module runner (no extra tools needed).
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';

await runnerImport(fileURLToPath(new URL('./art-source/export.ts', import.meta.url)));
