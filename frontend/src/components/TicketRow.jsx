import { Link } from 'react-router-dom';

import { PRIORITY_LABELS, STATUS_LABELS } from '../constants/enums.js';
import { formatDate } from '../utils/formatDate.js';

export default function TicketRow({ ticket }) {
  return (
    <tr>
      <td>
        <Link to={`/tickets/${ticket.id}`} className="ticket-link">
          {ticket.title}
        </Link>
      </td>
      <td>
        <span className={`badge badge--status badge--${ticket.status}`}>
          {STATUS_LABELS[ticket.status] ?? ticket.status}
        </span>
      </td>
      <td>
        <span className={`badge badge--priority badge--${ticket.priority}`}>
          {PRIORITY_LABELS[ticket.priority] ?? ticket.priority}
        </span>
      </td>
      <td>{ticket.assignedTo?.name ?? 'Unassigned'}</td>
      <td>{formatDate(ticket.updatedAt)}</td>
    </tr>
  );
}
