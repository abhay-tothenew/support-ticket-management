import { useState } from 'react';

import { ApiError, api } from '../api/client.js';
import { useActingUser } from '../hooks/useActingUser.jsx';
import ErrorMessage from './ErrorMessage.jsx';

export default function CommentForm({ ticketId, onCommentAdded }) {
  const { actingUser } = useActingUser();
  const [message, setMessage] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!actingUser) {
      setSubmitError('Select an acting user in the header before adding a comment.');
      return;
    }

    const trimmed = message.trim();

    if (!trimmed) {
      setFieldError('Message is required');
      return;
    }

    if (trimmed.length > 2000) {
      setFieldError('Message must be at most 2000 characters');
      return;
    }

    setSubmitting(true);
    setSubmitError('');
    setFieldError('');

    try {
      await api.addComment(ticketId, {
        message: trimmed,
        createdBy: actingUser.id,
      });

      setMessage('');
      onCommentAdded();
    } catch (error) {
      if (error instanceof ApiError && error.code === 'VALIDATION_ERROR') {
        setFieldError(error.details?.message || error.message);
        setSubmitError(error.message);
      } else {
        setSubmitError(error.message || 'Failed to add comment');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="comment-form-section">
      <h3 className="section-title">Add comment</h3>
      <form className="comment-form" onSubmit={handleSubmit} noValidate>
        {submitError ? <ErrorMessage title="Could not add comment" message={submitError} /> : null}

        <div className="form-field">
          <label htmlFor={`comment-message-${ticketId}`}>Message</label>
          <textarea
            id={`comment-message-${ticketId}`}
            rows={4}
            value={message}
            onChange={(event) => {
              setMessage(event.target.value);
              setFieldError('');
              setSubmitError('');
            }}
            aria-invalid={Boolean(fieldError)}
          />
          {fieldError ? <p className="field-error">{fieldError}</p> : null}
        </div>

        <div className="form-actions">
          <button type="submit" className="button button--primary" disabled={submitting}>
            {submitting ? 'Posting...' : 'Add comment'}
          </button>
        </div>
      </form>
    </section>
  );
}
