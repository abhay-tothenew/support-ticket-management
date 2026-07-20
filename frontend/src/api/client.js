const API_BASE = import.meta.env.DEV
  ? ''
  : import.meta.env.VITE_API_URL || 'http://localhost:5001';

export class ApiError extends Error {
  constructor(message, { code, details, status } = {}) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.details = details;
    this.status = status;
  }
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  let body = {};

  try {
    body = await response.json();
  } catch {
    body = {};
  }

  if (!response.ok) {
    throw new ApiError(body.error?.message || 'Request failed', {
      code: body.error?.code,
      details: body.error?.details ?? {},
      status: response.status,
    });
  }

  return body.data;
}

function toQueryString(params = {}) {
  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, value);
    }
  }

  const query = searchParams.toString();
  return query ? `?${query}` : '';
}

export const api = {
  getUsers() {
    return request('/api/users');
  },

  getTickets({ q, status } = {}) {
    return request(`/api/tickets${toQueryString({ q, status })}`);
  },

  getTicket(id) {
    return request(`/api/tickets/${id}`);
  },

  createTicket(payload) {
    return request('/api/tickets', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateTicket(id, payload) {
    return request(`/api/tickets/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  transitionTicketStatus(id, status) {
    return request(`/api/tickets/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  addComment(ticketId, payload) {
    return request(`/api/tickets/${ticketId}/comments`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};
