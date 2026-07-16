import { useState } from 'react';

import { ApiError, api } from '../api/client.js';
import { STATUS_LABELS } from '../constants/enums.js';
import { getAllowedTransitions } from '../utils/statusTransition.js';
import ErrorMessage from './ErrorMessage.jsx';

export default function StatusActions({ ticketId, currentStatus, onStatusUpdated }) {
  const [transitioningTo, setTransitioningTo] = useState(null);
  const [error, setError] = useState('');

  const allowedTransitions = getAllowedTransitions(currentStatus);

  const handleTransition = async (nextStatus) => {
    setTransitioningTo(nextStatus);
    setError('');

    try {
      const updatedTicket = await api.transitionTicketStatus(ticketId, nextStatus);
      onStatusUpdated(updatedTicket);
    } catch (err) {
      if (err instanceof ApiError && err.code === 'INVALID_STATUS_TRANSITION') {
        setError(err.message);
      } else {
        setError(err.message || 'Failed to update status');
      }
    } finally {
      setTransitioningTo(null);
    }
  };

  if (allowedTransitions.length === 0) {
    return (
      <section className="status-actions">
        <h3 className="section-title">Status</h3>
        <p className="status-actions__terminal">No further status changes are available.</p>
      </section>
    );
  }

  return (
    <section className="status-actions">
      <h3 className="section-title">Change status</h3>
      {error ? <ErrorMessage title="Status change failed" message={error} /> : null}
      <div className="status-actions__buttons">
        {allowedTransitions.map((status) => (
          <button
            key={status}
            type="button"
            className="button button--secondary"
            disabled={transitioningTo !== null}
            onClick={() => handleTransition(status)}
          >
            {transitioningTo === status
              ? 'Updating...'
              : `Move to ${STATUS_LABELS[status] ?? status}`}
          </button>
        ))}
      </div>
    </section>
  );
}
