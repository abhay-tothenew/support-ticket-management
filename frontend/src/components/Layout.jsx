import { Link, Outlet } from 'react-router-dom';

import ActingUserSelect from './ActingUserSelect.jsx';

export default function Layout() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header__brand">
          <Link to="/" className="app-title">
            Support Tickets
          </Link>
        </div>

        <nav className="app-nav" aria-label="Main navigation">
          <Link to="/">Tickets</Link>
          <Link to="/tickets/new">New Ticket</Link>
        </nav>

        <div className="app-header__actions">
          <ActingUserSelect />
        </div>
      </header>

      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
