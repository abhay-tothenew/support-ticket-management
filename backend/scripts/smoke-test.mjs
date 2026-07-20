import { resolveApiBase } from '../src/utils/resolveApiBase.js';

const API = resolveApiBase();

async function request(method, path, body) {
  const response = await fetch(`${API}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });

  let data = {};
  try {
    data = await response.json();
  } catch {
    data = {};
  }

  return { status: response.status, data };
}

const results = [];

function record(name, pass, detail = '') {
  results.push({ name, pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
}

try {
  const health = await request('GET', '/api/health');
  record('GET /api/health', health.status === 200 && health.data.data?.database === 'connected');

  const users = await request('GET', '/api/users');
  record('GET /api/users', users.status === 200 && users.data.data?.length >= 3);
  const userId = users.data.data?.[0]?.id;

  const tickets = await request('GET', '/api/tickets');
  record('GET /api/tickets', tickets.status === 200 && tickets.data.data?.length >= 1);
  const ticketId = tickets.data.data?.[0]?.id;

  const search = await request('GET', '/api/tickets?q=login');
  record('GET /api/tickets?q=login', search.status === 200);

  const filter = await request('GET', '/api/tickets?status=open');
  record('GET /api/tickets?status=open', filter.status === 200);

  const empty = await request('GET', '/api/tickets?q=zzznomatchzzz');
  record('GET empty search', empty.status === 200 && empty.data.data?.length === 0);

  const detail = await request('GET', `/api/tickets/${ticketId}`);
  record('GET /api/tickets/:id', detail.status === 200 && Array.isArray(detail.data.data?.comments));

  const rejectStatusPatch = await request('PATCH', `/api/tickets/${ticketId}`, { status: 'closed' });
  record(
    'PATCH rejects status',
    rejectStatusPatch.status === 400 && rejectStatusPatch.data.error?.code === 'VALIDATION_ERROR'
  );

  const openTicket = tickets.data.data.find((t) => t.status === 'open');
  if (openTicket) {
    const validTransition = await request('PATCH', `/api/tickets/${openTicket.id}/status`, {
      status: 'in_progress',
    });
    record(
      'PATCH valid transition',
      validTransition.status === 200 && validTransition.data.data?.status === 'in_progress'
    );

    const invalidTransition = await request('PATCH', `/api/tickets/${openTicket.id}/status`, {
      status: 'closed',
    });
    record(
      'PATCH invalid transition',
      invalidTransition.status === 400 &&
        invalidTransition.data.error?.code === 'INVALID_STATUS_TRANSITION'
    );

    await request('PATCH', `/api/tickets/${openTicket.id}/status`, { status: 'open' }).catch(() => {});
  } else {
    record('PATCH valid transition', false, 'no open ticket in seed');
    record('PATCH invalid transition', false, 'no open ticket in seed');
  }

  const created = await request('POST', '/api/tickets', {
    title: 'E2E smoke ticket',
    description: 'Created during Phase 9 API smoke test run',
    priority: 'medium',
    createdBy: userId,
  });
  record('POST /api/tickets', created.status === 201, `id=${created.data.data?.id}`);
  const newId = created.data.data?.id;

  if (newId) {
    const updated = await request('PATCH', `/api/tickets/${newId}`, {
      title: 'E2E smoke ticket updated',
    });
    record('PATCH /api/tickets/:id', updated.status === 200 && updated.data.data?.status === 'open');

    const comment = await request('POST', `/api/tickets/${newId}/comments`, {
      message: 'Smoke test comment',
      createdBy: userId,
    });
    record('POST /api/tickets/:id/comments', comment.status === 201);
  }

  const notFound = await request('GET', '/api/tickets/000000000000000000000000');
  record('GET 404 ticket', notFound.status === 404);
} catch (error) {
  record('Smoke test runner', false, error.message);
}

const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
process.exit(failed.length > 0 ? 1 : 0);
