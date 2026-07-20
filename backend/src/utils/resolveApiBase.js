import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PORTS_FILE = path.join(REPO_ROOT, '.dev-ports.json');

export function resolveApiBase() {
  const envPort = Number(process.env.PORT || process.env.API_PORT);
  if (envPort) {
    return `http://localhost:${envPort}`;
  }

  try {
    const data = JSON.parse(fs.readFileSync(PORTS_FILE, 'utf8'));
    if (data.backend) {
      return `http://localhost:${data.backend}`;
    }
  } catch {
    // fall through
  }

  return 'http://localhost:5001';
}
