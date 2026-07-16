import { Link } from 'react-router-dom';

import TicketForm from '../components/TicketForm.jsx';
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

      {!actingUser ? (
        <ErrorMessage
          title="Acting user required"
          message="Select an acting user in the header before creating a ticket."
        />
      ) : (
        <TicketForm />
      )}
    </section>
  );
}
