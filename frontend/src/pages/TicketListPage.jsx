import { Link } from 'react-router-dom';

import { useActingUser } from '../hooks/useActingUser.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Loading from '../components/Loading.jsx';

export default function TicketListPage() {
  const { actingUser, loading, error } = useActingUser();

  if (loading) {
    return <Loading message="Loading..." />;
  }

  if (error) {
    return <ErrorMessage title="Unable to start" message={error} />;
  }

  return (
    <section className="page">
      <div className="page-header">
        <h2>Tickets</h2>
        <Link to="/tickets/new" className="button button--primary">
          Create ticket
        </Link>
      </div>

      <p className="page-placeholder">
        Ticket list, search, and filters will be implemented in Phase 7.
        {actingUser ? ` Acting as ${actingUser.name}.` : ''}
      </p>
    </section>
  );
}
