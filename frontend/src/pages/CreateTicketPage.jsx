import { Link } from 'react-router-dom';

import { useActingUser } from '../hooks/useActingUser.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Loading from '../components/Loading.jsx';

export default function CreateTicketPage() {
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
        <h2>Create Ticket</h2>
        <Link to="/" className="button button--secondary">
          Back to list
        </Link>
      </div>

      <p className="page-placeholder">
        Create ticket form will be implemented in Phase 7.
        {actingUser
          ? ` New tickets will be created by ${actingUser.name}.`
          : ' Select an acting user in the header.'}
      </p>
    </section>
  );
}
