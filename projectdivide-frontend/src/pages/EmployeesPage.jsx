import { useMemo, useState } from 'react';
import { EmployeeModal } from '../components/EmployeeModal.jsx';
import { EditIcon, PlusIcon, SearchIcon, UsersIcon } from '../components/Icons.jsx';
import { RoleBadge } from '../components/StatusBadge.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import { getInitials, normalizeStatus } from '../utils/formatters.js';

export function EmployeesPage() {
  const { isAdmin, currentUser } = useAuth();
  const { employees, tasks, sprintMap, currentSprint } = useWorkspace();

  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [modal, setModal] = useState({ open: false, employee: null });

  const adminCount = useMemo(
    () => employees.filter((e) => Boolean(e.isAdmin)).length,
    [employees]
  );

  const activeSprintMembers = useMemo(() => {
    if (!currentSprint) return 0;
    return employees.filter(
      (e) => Number(e.currentSprintId) === Number(currentSprint.sprintId)
    ).length;
  }, [employees, currentSprint]);

  const filteredEmployees = useMemo(() => {
    const q = query.trim().toLowerCase();
    return employees.filter((emp) => {
      if (roleFilter === 'admin' && !emp.isAdmin) return false;
      if (roleFilter === 'member' && emp.isAdmin) return false;
      if (q) {
        const name = (emp.ename || '').toLowerCase();
        const email = (emp.email || '').toLowerCase();
        return name.includes(q) || email.includes(q);
      }
      return true;
    });
  }, [employees, query, roleFilter]);

  return (
    <>
      <section className="kpi-grid cols-3">
        <article className="kpi-card">
          <div className="kpi-label">
            <span>Total Team Members</span>
            <span className="kpi-bar" style={{ backgroundColor: '#2563EB' }} />
          </div>
          <strong className="kpi-value">{employees.length}</strong>
          <span className="kpi-detail">Registered in workspace</span>
        </article>

        <article className="kpi-card">
          <div className="kpi-label">
            <span>Administrators</span>
            <span className="kpi-bar" style={{ backgroundColor: '#0D9488' }} />
          </div>
          <strong className="kpi-value">{adminCount}</strong>
          <span className="kpi-detail">Full employee &amp; sprint control</span>
        </article>

        <article className="kpi-card">
          <div className="kpi-label">
            <span>In Active Sprint</span>
            <span className="kpi-bar" style={{ backgroundColor: '#10B981' }} />
          </div>
          <strong className="kpi-value">{activeSprintMembers}</strong>
          <span className="kpi-detail">
            {currentSprint ? currentSprint.sprintTitle : 'No active sprint'}
          </span>
        </article>
      </section>

      <div className="page-toolbar">
        <div className="filter-bar">
          <div className="search-input-wrap">
            <SearchIcon size={15} />
            <input
              type="search"
              className="search-input"
              placeholder="Search employees by name or email…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <select
            aria-label="Filter by role"
            className="select-control"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="all">All Roles</option>
            <option value="admin">Admins Only</option>
            <option value="member">Members Only</option>
          </select>
        </div>

        {isAdmin ? (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setModal({ open: true, employee: null })}
          >
            <PlusIcon size={15} />
            <span>Add Employee</span>
          </button>
        ) : (
          <span className="badge badge-member">
            View-only directory (Admin role required to add or edit)
          </span>
        )}
      </div>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Team Directory</h2>
            <p className="card-subtitle">
              Showing {filteredEmployees.length} of {employees.length} team members
            </p>
          </div>
        </div>

        <div className="table-wrap">
          {filteredEmployees.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <UsersIcon size={18} />
              </div>
              <h3>No matching employees</h3>
              <p>Try adjusting your search or role filter.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Current Sprint</th>
                  <th>Assigned Tasks</th>
                  {isAdmin && <th style={{ textAlign: 'right' }}>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.map((emp) => {
                  const empTasks = tasks.filter((t) => Number(t.assignedTo) === Number(emp.eid));
                  const openTasks = empTasks.filter(
                    (t) => normalizeStatus(t.taskStatus) !== 'DONE'
                  ).length;
                  const sprint = emp.currentSprintId
                    ? sprintMap.get(Number(emp.currentSprintId))
                    : null;
                  const isYou = currentUser && Number(currentUser.eid) === Number(emp.eid);

                  return (
                    <tr key={emp.eid}>
                      <td>
                        <span className="person-cell">
                          <span className="avatar">{getInitials(emp.ename)}</span>
                          <span>
                            <span className="cell-main">
                              {emp.ename}{' '}
                              {isYou && (
                                <span style={{ color: 'var(--primary)', fontSize: '11.5px' }}>
                                  (You)
                                </span>
                              )}
                            </span>
                            <span className="cell-sub">ID #{emp.eid}</span>
                          </span>
                        </span>
                      </td>
                      <td>{emp.email || '—'}</td>
                      <td>
                        <RoleBadge isAdmin={emp.isAdmin} />
                      </td>
                      <td>{sprint ? sprint.sprintTitle : 'Not assigned'}</td>
                      <td>
                        <strong style={{ color: 'var(--text-primary)' }}>{empTasks.length}</strong>{' '}
                        total ({openTasks} open)
                      </td>
                      {isAdmin && (
                        <td style={{ textAlign: 'right' }}>
                          <button
                            type="button"
                            className="icon-btn sm"
                            title="Edit employee"
                            aria-label={`Edit ${emp.ename}`}
                            onClick={() => setModal({ open: true, employee: emp })}
                          >
                            <EditIcon size={14} />
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <EmployeeModal
        open={modal.open}
        editingEmployee={modal.employee}
        onClose={() => setModal({ open: false, employee: null })}
      />
    </>
  );
}
