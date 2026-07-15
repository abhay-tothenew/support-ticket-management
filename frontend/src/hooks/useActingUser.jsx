import { createContext, useContext, useEffect, useState } from 'react';

import { api } from '../api/client.js';

const STORAGE_KEY = 'actingUserId';

const ActingUserContext = createContext(null);

export function ActingUserProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [actingUserId, setActingUserIdState] = useState(
    () => localStorage.getItem(STORAGE_KEY) || ''
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadUsers() {
      try {
        const data = await api.getUsers();

        if (cancelled) {
          return;
        }

        setUsers(data);

        const storedId = localStorage.getItem(STORAGE_KEY);
        const storedUser = data.find((user) => user.id === storedId);

        if (storedUser) {
          setActingUserIdState(storedUser.id);
        } else if (data.length > 0) {
          setActingUserIdState(data[0].id);
          localStorage.setItem(STORAGE_KEY, data[0].id);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to load users');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadUsers();

    return () => {
      cancelled = true;
    };
  }, []);

  const setActingUserId = (userId) => {
    setActingUserIdState(userId);
    localStorage.setItem(STORAGE_KEY, userId);
  };

  const actingUser = users.find((user) => user.id === actingUserId) ?? null;

  return (
    <ActingUserContext.Provider
      value={{
        users,
        actingUser,
        actingUserId,
        setActingUserId,
        loading,
        error,
      }}
    >
      {children}
    </ActingUserContext.Provider>
  );
}

export function useActingUser() {
  const context = useContext(ActingUserContext);

  if (!context) {
    throw new Error('useActingUser must be used within ActingUserProvider');
  }

  return context;
}
