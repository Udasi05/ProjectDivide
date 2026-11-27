import { useEffect, useState } from 'react';
import { Layout } from './components/Layout.jsx';
import { TaskModal } from './components/TaskModal.jsx';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { WorkspaceProvider, useWorkspace } from './context/WorkspaceContext.jsx';
import { AnalyticsPage } from './pages/AnalyticsPage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { EmployeesPage } from './pages/EmployeesPage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { MyKanbanPage } from './pages/MyKanbanPage.jsx';
import { SprintsBacklogPage } from './pages/SprintsBacklogPage.jsx';
import { TasksPage } from './pages/TasksPage.jsx';
import { TeamKanbanPage } from './pages/TeamKanbanPage.jsx';
import { RouterProvider, useRouter } from './utils/router.js';

function AppShell() {
  const { path, navigate } = useRouter();
  const { loading, backendOnline, demoMode } = useWorkspace();
  const { isAuthenticated } = useAuth();
  const [quickTaskOpen, setQuickTaskOpen] = useState(false);

  useEffect(() => {
    if (isAuthenticated && path === '/login') {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, path, navigate]);

  if (loading && !backendOnline && !demoMode) {
    return (
      <div className="offline-screen">
        <div className="offline-card">
          <span className="brand-square" style={{ width: '40px', height: '40px', fontSize: '15px' }}>
            PD
          </span>
          <h1 style={{ fontSize: '18px', fontWeight: 700 }}>Loading Project Divide…</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '13.5px' }}>
            Checking connection to the workspace server.
          </p>
        </div>
      </div>
    );
  }

  if ((!backendOnline && !demoMode) || !isAuthenticated || path === '/login') {
    return <LoginPage />;
  }

  let pageView = <DashboardPage />;
  if (path === '/sprints') pageView = <SprintsBacklogPage />;
  else if (path === '/my-kanban') pageView = <MyKanbanPage />;
  else if (path === '/team-kanban') pageView = <TeamKanbanPage />;
  else if (path === '/tasks') pageView = <TasksPage />;
  else if (path === '/employees') pageView = <EmployeesPage />;
  else if (path === '/analytics') pageView = <AnalyticsPage />;

  return (
    <>
      <Layout onNewTask={() => setQuickTaskOpen(true)}>{pageView}</Layout>
      <TaskModal open={quickTaskOpen} onClose={() => setQuickTaskOpen(false)} />
    </>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <ToastProvider>
        <WorkspaceProvider>
          <AuthProvider>
            <AppShell />
          </AuthProvider>
        </WorkspaceProvider>
      </ToastProvider>
    </RouterProvider>
  );
}
