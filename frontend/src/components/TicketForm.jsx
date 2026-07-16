import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { ApiError, api } from '../api/client.js';
import { PRIORITIES, PRIORITY_LABELS } from '../constants/enums.js';
import { useActingUser } from '../hooks/useActingUser.jsx';
import { validateTicketFields } from '../utils/validateTicketFields.js';
import ErrorMessage from './ErrorMessage.jsx';

const INITIAL_FORM = {
  title: '',
  description: '',
  priority: 'medium',
  assignedTo: '',
};

export default function TicketForm() {
  const navigate = useNavigate();
  const { actingUser, users } = useActingUser();
  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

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

    if (!actingUser) {
      setSubmitError('Select an acting user in the header before creating a ticket.');
      return;
    }

    const validationErrors = validateTicketFields(form);

    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setSubmitError('');
    setFieldErrors({});

    try {
      const ticket = await api.createTicket({
        title: form.title.trim(),
        description: form.description.trim(),
        priority: form.priority,
        assignedTo: form.assignedTo || null,
        createdBy: actingUser.id,
      });

      navigate(`/tickets/${ticket.id}`);
    } catch (error) {
      if (error instanceof ApiError && error.code === 'VALIDATION_ERROR') {
        setFieldErrors(error.details ?? {});
        setSubmitError(error.message);
      } else {
        setSubmitError(error.message || 'Failed to create ticket');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="ticket-form" onSubmit={handleSubmit} noValidate>
      {submitError ? (
        <ErrorMessage title="Could not create ticket" message={submitError} />
      ) : null}

      <div className="form-field">
        <label htmlFor="title">Title</label>
        <input
          id="title"
          type="text"
          value={form.title}
          onChange={(event) => updateField('title', event.target.value)}
          aria-invalid={Boolean(fieldErrors.title)}
          aria-describedby={fieldErrors.title ? 'title-error' : undefined}
        />
        {fieldErrors.title ? (
          <p id="title-error" className="field-error">
            {fieldErrors.title}
          </p>
        ) : null}
      </div>

      <div className="form-field">
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          rows={5}
          value={form.description}
          onChange={(event) => updateField('description', event.target.value)}
          aria-invalid={Boolean(fieldErrors.description)}
          aria-describedby={fieldErrors.description ? 'description-error' : undefined}
        />
        {fieldErrors.description ? (
          <p id="description-error" className="field-error">
            {fieldErrors.description}
          </p>
        ) : null}
      </div>

      <div className="form-field">
        <label htmlFor="priority">Priority</label>
        <select
          id="priority"
          value={form.priority}
          onChange={(event) => updateField('priority', event.target.value)}
          aria-invalid={Boolean(fieldErrors.priority)}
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
        <label htmlFor="assignedTo">Assignee</label>
        <select
          id="assignedTo"
          value={form.assignedTo}
          onChange={(event) => updateField('assignedTo', event.target.value)}
          aria-invalid={Boolean(fieldErrors.assignedTo)}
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
          {submitting ? 'Creating...' : 'Create ticket'}
        </button>
      </div>
    </form>
  );
}
