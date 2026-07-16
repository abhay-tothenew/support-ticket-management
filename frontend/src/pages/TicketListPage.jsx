import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { api } from '../api/client.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Loading from '../components/Loading.jsx';
import SearchBar from '../components/SearchBar.jsx';
import StatusFilter from '../components/StatusFilter.jsx';
import TicketList from '../components/TicketList.jsx';
import { useDebouncedValue } from '../hooks/useDebouncedValue.js';

export default function TicketListPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatuses, setSelectedStatuses] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const debouncedQuery = useDebouncedValue(searchQuery, 300);
  const statusParam =
    selectedStatuses.length > 0 ? selectedStatuses.join(',') : undefined;

  useEffect(() => {
    let cancelled = false;

    async function loadTickets() {
      setLoading(true);
      setError('');

      try {
        const data = await api.getTickets({
          q: debouncedQuery.trim() || undefined,
          status: statusParam,
        });

        if (!cancelled) {
          setTickets(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to load tickets');
          setTickets([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadTickets();

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, statusParam]);

  return (
    <section className="page">
      <div className="page-header">
        <h2>Tickets</h2>
        <Link to="/tickets/new" className="button button--primary">
          Create ticket
        </Link>
      </div>

      <div className="list-toolbar">
        <SearchBar value={searchQuery} onChange={setSearchQuery} />
        <StatusFilter
          selectedStatuses={selectedStatuses}
          onChange={setSelectedStatuses}
        />
      </div>

      {loading ? <Loading message="Loading tickets..." /> : null}

      {!loading && error ? (
        <ErrorMessage title="Unable to load tickets" message={error} />
      ) : null}

      {!loading && !error ? <TicketList tickets={tickets} /> : null}
    </section>
  );
}
