import { STATUSES } from '../constants/enums.js';
import { TransitionError } from '../errors/TransitionError.js';

export const STATUS_CLOSED = 'closed';
export const STATUS_CANCELLED = 'cancelled';

export const TERMINAL_STATUSES = Object.freeze([
  STATUS_CLOSED,
  STATUS_CANCELLED,
]);

export const ALLOWED_TRANSITIONS = Object.freeze({
  open: ['in_progress', 'cancelled'],
  in_progress: ['resolved', 'cancelled'],
  resolved: ['closed'],
  [STATUS_CLOSED]: [],
  [STATUS_CANCELLED]: [],
});

export function getAllowedTransitions(currentStatus) {
  if (!STATUSES.includes(currentStatus)) {
    return [];
  }

  return [...(ALLOWED_TRANSITIONS[currentStatus] ?? [])];
}

export function canTransition(fromStatus, toStatus) {
  return getAllowedTransitions(fromStatus).includes(toStatus);
}

export function assertValidTransition(fromStatus, toStatus) {
  if (!canTransition(fromStatus, toStatus)) {
    throw new TransitionError(fromStatus, toStatus);
  }
}
