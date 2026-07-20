/**
 * T-901 — Verify seeded data persists after backend restart.
 * Prerequisites: backend was running; script stops it, restarts, and compares API snapshots.
 */
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import { resolveApiBase } from '../src/utils/resolveApiBase.js';

const API = resolveApiBase();
const BACKEND_PORT = new URL(API).port || '5001';
const BACKEND_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const STARTUP_TIMEOUT_MS = 30_000;
const POLL_INTERVAL_MS = 500;

async function request(pathname) {
  const response = await fetch(`${API}${pathname}`);
  const body = await response.json();
  return { status: response.status, body };
}

async function waitForHealth() {
  const deadline = Date.now() + STARTUP_TIMEOUT_MS;
  while (Date.now() < deadline) {
    try {
      const { status, body } = await request('/api/health');
      if (status === 200 && body.data?.database === 'connected') return true;
    } catch {
      // server not ready
    }
    await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS));
  }
  return false;
}

function snapshotKey(data) {
  const tickets = (data.tickets ?? []).map((t) => ({
    id: t._id,
    title: t.title,
    status: t.status,
  }));
  const users = (data.users ?? []).map((u) => ({ id: u._id, email: u.email }));
  return JSON.stringify({ tickets, users });
}

async function captureSnapshot() {
  const [usersRes, ticketsRes] = await Promise.all([
    request('/api/users'),
    request('/api/tickets'),
  ]);

  if (usersRes.status !== 200 || ticketsRes.status !== 200) {
    throw new Error(`Snapshot failed: users=${usersRes.status} tickets=${ticketsRes.status}`);
  }

  return {
    users: usersRes.body.data,
    tickets: ticketsRes.body.data,
    key: snapshotKey({
      users: usersRes.body.data,
      tickets: ticketsRes.body.data,
    }),
    userCount: usersRes.body.data.length,
    ticketCount: ticketsRes.body.data.length,
  };
}

function startBackend() {
  return spawn('node', ['src/server.js'], {
    cwd: BACKEND_DIR,
    stdio: 'ignore',
    detached: true,
    env: { ...process.env },
  });
}

async function stopBackendOnPort() {
  const script = `
    $conn = Get-NetTCPConnection -LocalPort ${BACKEND_PORT} -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($conn) {
      Stop-Process -Id $conn.OwningProcess -Force -ErrorAction SilentlyContinue
      Start-Sleep -Seconds 2
      'stopped'
    } else {
      'not_running'
    }
  `;
  const proc = spawn('powershell', ['-NoProfile', '-Command', script], { stdio: ['ignore', 'pipe', 'pipe'] });
  const output = await new Promise((resolve, reject) => {
    let out = '';
    proc.stdout.on('data', (d) => { out += d; });
    proc.on('close', (code) => (code === 0 ? resolve(out.trim()) : reject(new Error(`stop failed: ${code}`))));
  });
  return output;
}

console.log('T-901 — Restart persistence test\n');

let before;
try {
  before = await captureSnapshot();
  console.log(`Before restart: ${before.userCount} users, ${before.ticketCount} tickets`);
} catch (err) {
  console.error(`FAIL — Could not snapshot before restart. Is the backend running on :${BACKEND_PORT}?`);
  console.error(err.message);
  process.exit(1);
}

const stopResult = await stopBackendOnPort();
console.log(`Backend stop: ${stopResult}`);

const child = startBackend();
child.unref();
console.log(`Backend restarted (pid ${child.pid})`);

const healthy = await waitForHealth();
if (!healthy) {
  console.error('FAIL — Backend did not become healthy within timeout');
  process.exit(1);
}

let after;
try {
  after = await captureSnapshot();
  console.log(`After restart: ${after.userCount} users, ${after.ticketCount} tickets`);
} catch (err) {
  console.error('FAIL — Could not snapshot after restart');
  console.error(err.message);
  process.exit(1);
}

const pass =
  before.key === after.key &&
  before.userCount >= 3 &&
  before.ticketCount >= 5;

if (pass) {
  console.log('\nPASS — Data persisted across backend restart (users + tickets unchanged)');
  process.exit(0);
}

console.error('\nFAIL — Data mismatch after restart');
console.error(`Before key length: ${before.key.length}, After: ${after.key.length}`);
process.exit(1);
