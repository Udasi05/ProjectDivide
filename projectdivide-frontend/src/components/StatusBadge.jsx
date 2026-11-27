import { statusKey, statusLabel } from '../utils/formatters.js';

export function TaskStatusBadge({ status }) {
  const key = statusKey(status);
  return (
    <span className={`badge badge-${key}`}>
      <span className="badge-dot" />
      {statusLabel(status)}
    </span>
  );
}

export function SprintStatusBadge({ state }) {
  if (state === 'active') {
    return (
      <span className="badge badge-done">
        <span className="badge-dot" />
        Active
      </span>
    );
  }
  if (state === 'history') {
    return (
      <span className="badge badge-todo">
        <span className="badge-dot" />
        Completed
      </span>
    );
  }
  return (
    <span className="badge badge-draft">
      <span className="badge-dot" />
      Draft
    </span>
  );
}

export function RoleBadge({ isAdmin }) {
  return (
    <span className={`badge ${isAdmin ? 'badge-admin' : 'badge-member'}`}>
      {isAdmin ? 'Admin' : 'Member'}
    </span>
  );
}
