import { createContext, createElement, useCallback, useContext, useEffect, useState } from 'react';

const RouterContext = createContext({
  path: '/dashboard',
  navigate: () => {},
});

const ROUTE_ALIASES = {
  '/': '/dashboard',
  '/dashboard': '/dashboard',
  '/login': '/login',
  '/sprints': '/sprints',
  '/backlog': '/sprints',
  '/my-kanban': '/my-kanban',
  '/team-kanban': '/team-kanban',
  '/view-all-kanban': '/team-kanban',
  '/tasks': '/tasks',
  '/create-task': '/tasks',
  '/create-project': '/tasks',
  '/employees': '/employees',
  '/create-employee': '/employees',
  '/analytics': '/analytics',
};

export function normalizeRoute(pathname) {
  if (!pathname) return '/dashboard';
  const cleaned = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  return ROUTE_ALIASES[cleaned] || '/dashboard';
}

export function RouterProvider({ children }) {
  const [path, setPath] = useState(() => normalizeRoute(window.location.pathname));

  useEffect(() => {
    const normalized = normalizeRoute(window.location.pathname);
    if (window.location.pathname !== normalized) {
      window.history.replaceState({}, '', normalized);
    }

    const handlePopState = () => {
      setPath(normalizeRoute(window.location.pathname));
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((to, options = {}) => {
    const nextPath = normalizeRoute(to);
    if (nextPath !== window.location.pathname) {
      if (options.replace) {
        window.history.replaceState({}, '', nextPath);
      } else {
        window.history.pushState({}, '', nextPath);
      }
    }
    setPath(nextPath);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return createElement(RouterContext.Provider, { value: { path, navigate } }, children);
}

export function useRouter() {
  return useContext(RouterContext);
}
