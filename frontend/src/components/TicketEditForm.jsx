import { useEffect, useState } from 'react';

import { ApiError, api } from '../api/client.js';
import { PRIORITIES, PRIORITY_LABELS } from '../constants/enums.js';
import { useActingUser } from '../hooks/useActingUser.jsx';
import { validateTicketFields } from '../utils/validateTicketFields.js';
import ErrorMessage from './ErrorMessage.jsx';

function toFormValues(ticket) {
  return {
    title: ticket.title ?? '',
    description: ticket.description ?? '',
    priority: ticket.priority ?? 'medium',
    assignedTo: ticket.assignedTo?.id ?? '',
  };
}

export default function TicketEditForm({ ticket, onUpdated }) {
  const { users } = useActingUser();
  const [form, setForm] = useState(() => toFormValues(ticket));
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setForm(toFormValues(ticket));
    setFieldErrors({});
    setSubmitError('');
  }, [ticket]);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => {
      const next = { ...current };
      delete next[field];
      return next;
    });
    setSubmitError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationErrors = validateTicketFields(form);

    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setSubmitError('');
    setFieldErrors({});

    try {
      const updatedTicket = await api.updateTicket(ticket.id, {
        title: form.title.trim(),
        description: form.description.trim(),
        priority: form.priority,
        assignedTo: form.assignedTo || null,
      });

      onUpdated(updatedTicket);
    } catch (error) {
      if (error instanceof ApiError && error.code === 'VALIDATION_ERROR') {
        setFieldErrors(error.details ?? {});
        setSubmitError(error.message);
      } else {
        setSubmitError(error.message || 'Failed to update ticket');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="ticket-edit">
      <h3 className="section-title">Edit ticket</h3>
      <form className="ticket-form" onSubmit={handleSubmit} noValidate>
        {submitError ? (
          <ErrorMessage title="Could not update ticket" message={submitError} />
        ) : null}

        <div className="form-field">
          <label htmlFor={`edit-title-${ticket.id}`}>Title</label>
          <input
            id={`edit-title-${ticket.id}`}
            type="text"
            value={form.title}
            onChange={(event) => updateField('title', event.target.value)}
            aria-invalid={Boolean(fieldErrors.title)}
          />
          {fieldErrors.title ? <p className="field-error">{fieldErrors.title}</p> : null}
        </div>

        <div className="form-field">
          <label htmlFor={`edit-description-${ticket.id}`}>Description</label>
          <textarea
            id={`edit-description-${ticket.id}`}
            rows={5}
            value={form.description}
            onChange={(event) => updateField('description', event.target.value)}
            aria-invalid={Boolean(fieldErrors.description)}
          />
          {fieldErrors.description ? (
            <p className="field-error">{fieldErrors.description}</p>
          ) : null}
        </div>

        <div className="form-field">
          <label htmlFor={`edit-priority-${ticket.id}`}>Priority</label>
          <select
            id={`edit-priority-${ticket.id}`}
            value={form.priority}
            onChange={(event) => updateField('priority', event.target.value)}
          >
            {PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {PRIORITY_LABELS[priority]}
              </option>
            ))}
          </select>
          {fieldErrors.priority ? <p className="field-error">{fieldErrors.priority}</p> : null}
        </div>

        <div className="form-field">
          <label htmlFor={`edit-assignedTo-${ticket.id}`}>Assignee</label>
          <select
            id={`edit-assignedTo-${ticket.id}`}
            value={form.assignedTo}
            onChange={(event) => updateField('assignedTo', event.target.value)}
          >
            <option value="">Unassigned</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name} ({user.role})
              </option>
            ))}
          </select>
          {fieldErrors.assignedTo ? (
            <p className="field-error">{fieldErrors.assignedTo}</p>
          ) : null}
        </div>

        <div className="form-actions">
          <button type="submit" className="button button--primary" disabled={submitting}>
            {submitting ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>
    </section>
  );
}
