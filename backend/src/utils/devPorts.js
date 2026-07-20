import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PORTS_FILE = path.join(REPO_ROOT, '.dev-ports.json');

export function readDevPorts() {
  try {
    return JSON.parse(fs.readFileSync(PORTS_FILE, 'utf8'));
  } catch {
    return {};
  }
}

export function writeDevPorts(patch) {
  const current = readDevPorts();
  const next = {
    ...current,
    ...patch,
    updatedAt: new Date().toISOString(),
  };

  fs.writeFileSync(PORTS_FILE, `${JSON.stringify(next, null, 2)}\n`);
  return next;
}

export function getBackendPort() {
  const fromEnv = Number(process.env.PORT);
  if (fromEnv) return fromEnv;

  const fromFile = readDevPorts().backend;
  if (fromFile) return Number(fromFile);

  return 5001;
}
