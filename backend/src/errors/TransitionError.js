import { AppError } from './AppError.js';

export class TransitionError extends AppError {
  constructor(fromStatus, toStatus) {
    super(
      'INVALID_STATUS_TRANSITION',
      `Cannot transition from '${fromStatus}' to '${toStatus}'`,
      400,
      { fromStatus, toStatus }
    );
    this.name = 'TransitionError';
  }
}
