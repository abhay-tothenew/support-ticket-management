import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { ApiError, api } from '../api/client.js';
import CommentForm from '../components/CommentForm.jsx';
import CommentList from '../components/CommentList.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Loading from '../components/Loading.jsx';
import StatusActions from '../components/StatusActions.jsx';
import TicketEditForm from '../components/TicketEditForm.jsx';
import TicketInfo from '../components/TicketInfo.jsx';

function mergeTicketUpdate(previous, updated) {
  return {
    ...updated,
    comments: previous?.comments ?? [],
  };
}

export default function TicketDetailPage() {
  const { id } = useParams();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);

  const loadTicket = useCallback(async () => {
    setLoading(true);
    setError('');
    setNotFound(false);

    try {
      const data = await api.getTicket(id);
      setTicket(data);
    } catch (err) {
      setTicket(null);

      if (err instanceof ApiError && err.status === 404) {
        setNotFound(true);
      } else {
        setError(err.message || 'Failed to load ticket');
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadTicket();
  }, [loadTicket]);

  const handleTicketUpdated = (updatedTicket) => {
    setTicket((current) => mergeTicketUpdate(current, updatedTicket));
  };

  const handleStatusUpdated = (updatedTicket) => {
    setTicket((current) => mergeTicketUpdate(current, updatedTicket));
  };

  if (loading) {
    return <Loading message="Loading ticket..." />;
  }

  if (notFound) {
    return (
      <section className="page">
        <ErrorMessage
          title="Ticket not found"
          message="The ticket you requested does not exist or may have been removed."
        />
        <p className="page-footer-link">
          <Link to="/">Back to ticket list</Link>
        </p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="page">
        <ErrorMessage title="Unable to load ticket" message={error} />
        <p className="page-footer-link">
          <Link to="/">Back to ticket list</Link>
        </p>
      </section>
    );
  }

  return (
    <section className="page ticket-detail">
      <div className="page-header">
        <h2>{ticket.title}</h2>
        <Link to="/" className="button button--secondary">
          Back to list
        </Link>
      </div>

      <div className="ticket-detail__layout">
        <TicketInfo ticket={ticket} />
        <StatusActions
          ticketId={ticket.id}
          currentStatus={ticket.status}
          onStatusUpdated={handleStatusUpdated}
        />
        <TicketEditForm ticket={ticket} onUpdated={handleTicketUpdated} />
        <CommentList comments={ticket.comments ?? []} />
        <CommentForm ticketId={ticket.id} onCommentAdded={loadTicket} />
      </div>
    </section>
  );
}
