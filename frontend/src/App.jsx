import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import Layout from './components/Layout.jsx';
import { ActingUserProvider } from './hooks/useActingUser.jsx';
import CreateTicketPage from './pages/CreateTicketPage.jsx';
import TicketDetailPage from './pages/TicketDetailPage.jsx';
import TicketListPage from './pages/TicketListPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <ActingUserProvider>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<TicketListPage />} />
            <Route path="tickets/new" element={<CreateTicketPage />} />
            <Route path="tickets/:id" element={<TicketDetailPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </ActingUserProvider>
    </BrowserRouter>
  );
}
