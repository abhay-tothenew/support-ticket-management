import { STATUSES } from '../constants/enums.js';

export const ALLOWED_TRANSITIONS = Object.freeze({
  open: ['in_progress', 'cancelled'],
  in_progress: ['resolved', 'cancelled'],
  resolved: ['closed'],
  closed: [],
  cancelled: [],
});

export function getAllowedTransitions(currentStatus) {
  if (!STATUSES.includes(currentStatus)) {
    return [];
  }

  return [...(ALLOWED_TRANSITIONS[currentStatus] ?? [])];
}
