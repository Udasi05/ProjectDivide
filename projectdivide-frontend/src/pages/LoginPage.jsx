import { useState } from 'react';
import { AlertIcon, RefreshIcon } from '../components/Icons.jsx';
import { RoleBadge } from '../components/StatusBadge.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import { getInitials } from '../utils/formatters.js';
import { useRouter } from '../utils/router.js';

export function LoginPage() {
  const { navigate } = useRouter();
  const {
    employees,
    backendOnline,
    demoMode,
    lastError,
    refresh,
    enableDemoMode,
    createEmployee,
  } = useWorkspace();
  const { loginWithCredentials, selectEmployee } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [creatingAdmin, setCreatingAdmin] = useState(false);
  const [error, setError] = useState('');
  const [retrying, setRetrying] = useState(false);

  const handleCreateInitialAdmin = async (e) => {
    e.preventDefault();
    setError('');
    if (!adminName.trim() || !adminEmail.trim().includes('@')) {
      setError('Enter a valid name and email address to create the initial admin account.');
      return;
    }
    setCreatingAdmin(true);
    const ok = await createEmployee({
      ename: adminName.trim(),
      email: adminEmail.trim(),
      isAdmin: true,
    });
    setCreatingAdmin(false);
    if (ok) {
      setAdminName('');
      setAdminEmail('');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const result = loginWithCredentials(email, password);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    navigate('/dashboard', { replace: true });
  };

  const handleQuickSelect = (emp) => {
    selectEmployee(emp);
    navigate('/dashboard', { replace: true });
  };

  const handleRetry = async () => {
    setRetrying(true);
    await refresh();
    setRetrying(false);
  };

  if (!backendOnline && !demoMode) {
    return (
      <div className="offline-screen">
        <div className="offline-card">
          <div className="empty-icon" style={{ color: 'var(--warning-dot)', backgroundColor: 'var(--warning-bg)', borderColor: 'var(--warning-border)' }}>
            <AlertIcon size={22} />
          </div>
          <span className="brand-square" style={{ width: '40px', height: '40px', fontSize: '15px' }}>
            PD
          </span>
          <h1 style={{ fontSize: '20px', fontWeight: 700 }}>Backend Server Offline</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.6 }}>
            Project Divide could not reach the Spring Boot API at{' '}
            <code>http://localhost:8080</code>. Start the backend server and retry, or explore the
            new React workspace using built-in sample data.
          </p>
          {lastError && (
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{lastError}</p>
          )}
          <div className="offline-actions">
            <button
              type="button"
              className="btn btn-primary"
              disabled={retrying}
              onClick={handleRetry}
            >
              <RefreshIcon size={15} />
              <span>{retrying ? 'Checking…' : 'Retry Connection'}</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={enableDemoMode}
            >
              Explore with Sample Data
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <div className="brand-square" style={{ width: '42px', height: '42px', fontSize: '16px' }}>
            PD
          </div>
          <h1>Sign in to Project Divide</h1>
          <p>Clean sprint planning, task boards, and delivery tracking.</p>
        </div>

        {demoMode && (
          <div className="alert-box info">
            Running in Sample Data Mode. Sign in with any profile below or use password{' '}
            <code>password123</code>.
          </div>
        )}

        {error && <div className="alert-box">{error}</div>}

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-field">
            <label className="form-label" htmlFor="login-email">
              Email address
            </label>
            <input
              id="login-email"
              type="email"
              className="input-control"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="login-password">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              className="input-control"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '10px 14px' }}>
            Sign In
          </button>
        </form>

        {employees.length > 0 ? (
          <div className="quick-profiles">
            <span className="quick-profiles-label">Quick Workspace Sign-In</span>
            <div className="quick-profile-list">
              {employees.map((emp) => (
                <button
                  key={emp.eid}
                  type="button"
                  className="quick-profile-btn"
                  onClick={() => handleQuickSelect(emp)}
                >
                  <div className="quick-profile-left">
                    <span className="avatar">{getInitials(emp.ename)}</span>
                    <div className="quick-profile-meta">
                      <strong>{emp.ename}</strong>
                      <span>{emp.email || `Employee #${emp.eid}`}</span>
                    </div>
                  </div>
                  <RoleBadge isAdmin={emp.isAdmin} />
                </button>
              ))}
            </div>
          </div>
        ) : (
          backendOnline &&
          !demoMode && (
            <form className="quick-profiles" onSubmit={handleCreateInitialAdmin}>
              <span className="quick-profiles-label">Create Initial Admin Account</span>
              <p className="form-hint">
                No employees exist in the database yet. Create an initial admin account to get
                started (login credentials are emailed by the backend).
              </p>
              <div className="form-field">
                <label className="form-label" htmlFor="init-admin-name">
                  Full name
                </label>
                <input
                  id="init-admin-name"
                  className="input-control"
                  placeholder="e.g. Harsh Ahuja"
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  required
                />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="init-admin-email">
                  Email address
                </label>
                <input
                  id="init-admin-email"
                  type="email"
                  className="input-control"
                  placeholder="admin@company.com"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  required
                />
              </div>
              <button
                type="submit"
                className="btn btn-secondary"
                disabled={creatingAdmin}
                style={{ width: '100%' }}
              >
                {creatingAdmin ? 'Creating Admin…' : 'Create Initial Admin Account'}
              </button>
            </form>
          )
        )}
      </div>
    </div>
  );
}
