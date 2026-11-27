import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useWorkspace } from './WorkspaceContext.jsx';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { employees, loading, backendOnline, demoMode } = useWorkspace();

  const [loggedInUserId, setLoggedInUserId] = useState(() => {
    const raw = localStorage.getItem('loggedInUserId');
    const parsed = raw ? parseInt(raw, 10) : NaN;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  });

  const currentUser = useMemo(() => {
    if (!loggedInUserId) return null;
    return employees.find((emp) => Number(emp.eid) === Number(loggedInUserId)) || null;
  }, [employees, loggedInUserId]);

  useEffect(() => {
    if (loading || (!backendOnline && !demoMode)) return;
    if (loggedInUserId && employees.length > 0 && !currentUser) {
      localStorage.removeItem('loggedInUserId');
      localStorage.removeItem('isAdmin');
      setLoggedInUserId(null);
    } else if (currentUser) {
      localStorage.setItem('isAdmin', JSON.stringify(Boolean(currentUser.isAdmin)));
    }
  }, [backendOnline, currentUser, demoMode, employees.length, loading, loggedInUserId]);

  const selectEmployee = useCallback((employee) => {
    if (!employee) return;
    localStorage.setItem('loggedInUserId', String(employee.eid));
    localStorage.setItem('isAdmin', JSON.stringify(Boolean(employee.isAdmin)));
    setLoggedInUserId(Number(employee.eid));
  }, []);

  const loginWithCredentials = useCallback(
    (email, password) => {
      const normalizedEmail = String(email || '').trim().toLowerCase();
      const rawPassword = String(password || '');
      const matched = employees.find(
        (emp) =>
          String(emp.email || '').trim().toLowerCase() === normalizedEmail &&
          String(emp.password || '') === rawPassword
      );
      if (!matched) {
        return { ok: false, error: 'Invalid email or password.' };
      }
      selectEmployee(matched);
      return { ok: true, user: matched };
    },
    [employees, selectEmployee]
  );

  const logout = useCallback(() => {
    localStorage.removeItem('loggedInUserId');
    localStorage.removeItem('isAdmin');
    setLoggedInUserId(null);
  }, []);

  const value = {
    loggedInUserId,
    currentUser,
    isAuthenticated: Boolean(currentUser),
    isAdmin: Boolean(currentUser?.isAdmin),
    loginWithCredentials,
    selectEmployee,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
