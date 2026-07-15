import { Link, useParams } from 'react-router-dom';

export default function TicketDetailPage() {
  const { id } = useParams();

  return (
    <section className="page">
      <div className="page-header">
        <h2>Ticket Detail</h2>
        <Link to="/" className="button button--secondary">
          Back to list
        </Link>
      </div>

      <p className="page-placeholder">
        Detail view for ticket <code>{id}</code> will be implemented in Phase 8.
      </p>
    </section>
  );
}
