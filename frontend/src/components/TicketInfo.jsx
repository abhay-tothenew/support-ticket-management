import { PRIORITY_LABELS, STATUS_LABELS } from '../constants/enums.js';
import { formatDate } from '../utils/formatDate.js';

export default function TicketInfo({ ticket }) {
  return (
    <section className="ticket-info">
      <h3 className="section-title">Ticket details</h3>
      <dl className="detail-grid">
        <div>
          <dt>Title</dt>
          <dd>{ticket.title}</dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd>
            <span className={`badge badge--status badge--${ticket.status}`}>
              {STATUS_LABELS[ticket.status] ?? ticket.status}
            </span>
          </dd>
        </div>
        <div>
          <dt>Priority</dt>
          <dd>
            <span className={`badge badge--priority badge--${ticket.priority}`}>
              {PRIORITY_LABELS[ticket.priority] ?? ticket.priority}
            </span>
          </dd>
        </div>
        <div>
          <dt>Assignee</dt>
          <dd>{ticket.assignedTo?.name ?? 'Unassigned'}</dd>
        </div>
        <div>
          <dt>Created by</dt>
          <dd>{ticket.createdBy?.name ?? 'Unknown'}</dd>
        </div>
        <div>
          <dt>Created</dt>
          <dd>{formatDate(ticket.createdAt)}</dd>
        </div>
        <div>
          <dt>Updated</dt>
          <dd>{formatDate(ticket.updatedAt)}</dd>
        </div>
        <div className="detail-grid__full">
          <dt>Description</dt>
          <dd className="ticket-description">{ticket.description}</dd>
        </div>
      </dl>
    </section>
  );
}
