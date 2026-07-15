import { useActingUser } from '../hooks/useActingUser.jsx';
import Loading from './Loading.jsx';
import ErrorMessage from './ErrorMessage.jsx';

export default function ActingUserSelect() {
  const { users, actingUserId, setActingUserId, loading, error } = useActingUser();

  if (loading) {
    return <Loading message="Loading users..." />;
  }

  if (error) {
    return <ErrorMessage title="Users unavailable" message={error} />;
  }

  if (users.length === 0) {
    return <span className="acting-user-empty">No users found</span>;
  }

  return (
    <label className="acting-user-select">
      <span>Acting as</span>
      <select
        value={actingUserId}
        onChange={(event) => setActingUserId(event.target.value)}
        aria-label="Select acting user"
      >
        {users.map((user) => (
          <option key={user.id} value={user.id}>
            {user.name} ({user.role})
          </option>
        ))}
      </select>
    </label>
  );
}
