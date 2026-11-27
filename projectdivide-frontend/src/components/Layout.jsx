import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import { getInitials } from '../utils/formatters.js';
import { useRouter } from '../utils/router.js';
import {
  BarChartIcon,
  CheckSquareIcon,
  DashboardIcon,
  KanbanIcon,
  LayersIcon,
  LogOutIcon,
  MenuIcon,
  PanelLeftIcon,
  PlusIcon,
  RefreshIcon,
  TeamKanbanIcon,
  UsersIcon,
} from './Icons.jsx';

const NAV_GROUPS = [
  {
    label: 'Workspace',
    items: [
      { path: '/dashboard', label: 'Dashboard', icon: DashboardIcon },
      { path: '/sprints', label: 'Sprints & Backlog', icon: LayersIcon },
      { path: '/tasks', label: 'All Tasks', icon: CheckSquareIcon },
    ],
  },
  {
    label: 'Agile Boards',
    items: [
      { path: '/my-kanban', label: 'My Kanban', icon: KanbanIcon },
      { path: '/team-kanban', label: 'Team Kanban', icon: TeamKanbanIcon },
    ],
  },
  {
    label: 'Management',
    items: [
      { path: '/employees', label: 'Employees', icon: UsersIcon },
      { path: '/analytics', label: 'Analytics', icon: BarChartIcon },
    ],
  },
];

const PAGE_META = {
  '/dashboard': {
    title: 'Dashboard',
    subtitle: 'Your personal workload, status breakdown, and active sprint progress',
  },
  '/sprints': {
    title: 'Sprints & Backlog',
    subtitle: 'Plan cycles, start or stop active sprints, and manage backlog items',
  },
  '/tasks': {
    title: 'All Tasks',
    subtitle: 'Search, filter, create, and update every task across the workspace',
  },
  '/my-kanban': {
    title: 'My Kanban',
    subtitle: 'Drag cards across columns or update status directly on your board',
  },
  '/team-kanban': {
    title: 'Team Kanban',
    subtitle: 'Inspect work across team members and track sprint execution',
  },
  '/employees': {
    title: 'Employees',
    subtitle: 'Workspace directory, role permissions, and team assignments',
  },
  '/analytics': {
    title: 'Analytics & Reports',
    subtitle: 'Delivery velocity, status mix, workload distribution, and task durations',
  },
};

export function Layout({ children, onNewTask }) {
  const { path, navigate } = useRouter();
  const { currentUser, isAdmin, logout } = useAuth();
  const { currentSprint, backendOnline, demoMode, refresh, exitDemoMode } = useWorkspace();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const meta = PAGE_META[path] || PAGE_META['/dashboard'];

  const handleNav = (targetPath) => {
    navigate(targetPath);
    setMobileOpen(false);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const handleSignOut = () => {
    setMenuOpen(false);
    logout();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <div
        className={`mobile-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-brand">
          <button
            type="button"
            className="brand-mark-wrap"
            onClick={() => handleNav('/dashboard')}
            title="Project Divide Dashboard"
          >
            <span className="brand-square">PD</span>
            {!collapsed && (
              <span className="brand-text">
                <span className="brand-title">Project Divide</span>
                <span className="brand-sub">Sprint & Task Hub</span>
              </span>
            )}
          </button>

          <button
            type="button"
            className="icon-btn sm plain desktop-collapse-btn"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => setCollapsed((c) => !c)}
          >
            <PanelLeftIcon size={16} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              {collapsed ? (
                <div className="nav-group-divider" aria-hidden="true" />
              ) : (
                <div className="nav-group-label">{group.label}</div>
              )}
              <div className="nav-list">
                {group.items.map((item) => {
                  const IconComponent = item.icon;
                  const active = path === item.path;
                  return (
                    <button
                      key={item.path}
                      type="button"
                      className={`nav-item ${active ? 'active' : ''}`}
                      onClick={() => handleNav(item.path)}
                      title={collapsed ? item.label : undefined}
                      aria-current={active ? 'page' : undefined}
                    >
                      <IconComponent size={18} />
                      {!collapsed && <span>{item.label}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="connection-pill" title={demoMode ? 'Sample Data Mode' : backendOnline ? 'Backend connected' : 'Backend unavailable'}>
            <span
              className={`connection-dot ${
                backendOnline ? 'online' : demoMode ? '' : 'offline'
              }`}
            />
            {!collapsed && (
              <span>
                {demoMode ? 'Sample Mode' : backendOnline ? 'API Connected' : 'API Offline'}
              </span>
            )}
          </div>
        </div>
      </aside>

      <div className="main-area">
        {demoMode && (
          <div className="demo-banner">
            <div className="demo-banner-info">
              <strong>Sample Data Mode:</strong>
              <span>
                Spring Boot backend on port 8080 is not connected. Changes stay in memory.
              </span>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={exitDemoMode}
            >
              Try Reconnecting
            </button>
          </div>
        )}

        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              aria-label="Open navigation menu"
              onClick={() => setMobileOpen(true)}
            >
              <MenuIcon size={18} />
            </button>
            <div className="topbar-title-group">
              <h1 className="topbar-title">{meta.title}</h1>
              <span className="topbar-subtitle">{meta.subtitle}</span>
            </div>
          </div>

          <div className="topbar-right">
            <span className={`active-sprint-chip ${currentSprint ? '' : 'none'}`}>
              <span
                className="badge-dot"
                style={{ backgroundColor: currentSprint ? 'var(--done-dot)' : 'var(--text-muted)' }}
              />
              {currentSprint ? `Active: ${currentSprint.sprintTitle}` : 'No active sprint'}
            </span>

            <button
              type="button"
              className="btn btn-primary btn-sm"
              aria-label="New Task"
              title="New Task"
              onClick={onNewTask}
            >
              <PlusIcon size={15} />
              <span className="topbar-new-task-label">New Task</span>
            </button>

            <button
              type="button"
              className="icon-btn"
              aria-label="Refresh workspace data"
              title="Refresh workspace data"
              onClick={handleRefresh}
              disabled={refreshing}
            >
              <RefreshIcon size={15} />
            </button>

            {currentUser && (
              <div className="user-menu-wrapper" ref={menuRef}>
                <button
                  type="button"
                  className="user-menu-trigger"
                  onClick={() => setMenuOpen((o) => !o)}
                  aria-expanded={menuOpen}
                >
                  <span className="avatar">{getInitials(currentUser.ename)}</span>
                  <span className="user-trigger-name">{currentUser.ename}</span>
                </button>

                {menuOpen && (
                  <div className="user-dropdown">
                    <div className="user-dropdown-header">
                      <strong>{currentUser.ename}</strong>
                      <span>{currentUser.email || `Employee #${currentUser.eid}`}</span>
                      <span style={{ marginTop: '4px', fontWeight: 600, color: 'var(--primary)' }}>
                        {isAdmin ? 'Administrator' : 'Team Member'}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="dropdown-item"
                      onClick={() => {
                        setMenuOpen(false);
                        handleNav('/my-kanban');
                      }}
                    >
                      <KanbanIcon size={15} />
                      <span>My Kanban Board</span>
                    </button>
                    <button
                      type="button"
                      className="dropdown-item danger"
                      onClick={handleSignOut}
                    >
                      <LogOutIcon size={15} />
                      <span>Switch User / Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
