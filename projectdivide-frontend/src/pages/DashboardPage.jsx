import { useMemo, useState } from 'react';
import {
  ArrowRightIcon,
  CalendarIcon,
  EditIcon,
  KanbanIcon,
  LayersIcon,
  PlusIcon,
} from '../components/Icons.jsx';
import { SprintStatusBadge, TaskStatusBadge } from '../components/StatusBadge.jsx';
import { TaskModal } from '../components/TaskModal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import {
  TASK_STATUSES,
  formatDate,
  formatDateRange,
  formatTaskKey,
  normalizeStatus,
  parseDateValue,
  statusKey,
  statusLabel,
  stripHtml,
} from '../utils/formatters.js';
import { useRouter } from '../utils/router.js';

export function DashboardPage() {
  const { navigate } = useRouter();
  const { currentUser, isAdmin } = useAuth();
  const {
    tasks,
    sprints,
    currentSprint,
    employeeMap,
    sprintMap,
    updateTaskStatus,
  } = useWorkspace();

  const [editingTask, setEditingTask] = useState(null);
  const [taskModalOpen, setTaskModalOpen] = useState(false);

  const myTasks = useMemo(() => {
    if (!currentUser) return [];
    return tasks.filter((t) => Number(t.assignedTo) === Number(currentUser.eid));
  }, [tasks, currentUser]);

  const grouped = useMemo(() => {
    const todo = [];
    const inProgress = [];
    const done = [];
    for (const task of myTasks) {
      const status = normalizeStatus(task.taskStatus);
      if (status === 'IN PROGRESS') inProgress.push(task);
      else if (status === 'DONE') done.push(task);
      else todo.push(task);
    }
    return { todo, inProgress, done };
  }, [myTasks]);

  const completionPct = myTasks.length
    ? Math.round((grouped.done.length / myTasks.length) * 100)
    : 0;

  const activeSprintProgress = useMemo(() => {
    if (!currentSprint) return { total: 0, done: 0, pct: 0 };
    const total = currentSprint.taskList.length;
    const done = currentSprint.taskList.filter(
      (t) => normalizeStatus(t.taskStatus) === 'DONE'
    ).length;
    return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
  }, [currentSprint]);

  const openCreateModal = () => {
    setEditingTask(null);
    setTaskModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setTaskModalOpen(true);
  };

  const columns = [
    { key: 'TODO', label: 'To Do', items: grouped.todo, emptyText: 'No tasks waiting to start.' },
    {
      key: 'IN PROGRESS',
      label: 'In Progress',
      items: grouped.inProgress,
      emptyText: 'No tasks currently in progress.',
    },
    { key: 'DONE', label: 'Done', items: grouped.done, emptyText: 'No completed tasks yet.' },
  ];

  return (
    <>
      {/* Active Sprint Banner */}
      <section className="dashboard-active-sprint">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <h2 style={{ fontSize: '17px', fontWeight: 700 }}>
              Welcome back, {currentUser?.ename}
            </h2>
            <span className={`badge ${isAdmin ? 'badge-admin' : 'badge-member'}`}>
              {isAdmin ? 'Administrator' : 'Team Member'}
            </span>
          </div>
          {currentSprint ? (
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
              <span>Active Sprint:</span>
              <strong style={{ color: 'var(--text-primary)' }}>{currentSprint.sprintTitle}</strong>
              <span>·</span>
              <span className="sprint-meta-item">
                <CalendarIcon size={13} />
                {formatDateRange(currentSprint.startDate, currentSprint.endDate)}
              </span>
            </p>
          ) : (
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              No sprint is currently active. Visit Sprints &amp; Backlog to start a planned cycle.
            </p>
          )}
        </div>

        {currentSprint ? (
          <div className="dashboard-sprint-progress">
            <div className="dashboard-sprint-progress-head">
              <span>Sprint completion</span>
              <span>
                {activeSprintProgress.done} / {activeSprintProgress.total} tasks ({activeSprintProgress.pct}%)
              </span>
            </div>
            <div className="progress-track">
              <div
                className={`progress-fill ${activeSprintProgress.pct === 100 ? 'done' : ''}`}
                style={{ width: `${activeSprintProgress.pct}%` }}
              />
            </div>
          </div>
        ) : (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => navigate('/sprints')}
          >
            <LayersIcon size={15} />
            <span>Open Sprints</span>
          </button>
        )}
      </section>

      {/* Personal KPI Strip */}
      <section className="kpi-grid">
        <article className="kpi-card">
          <div className="kpi-label">
            <span>My Total Tasks</span>
            <span className="kpi-bar" style={{ backgroundColor: '#2563EB' }} />
          </div>
          <strong className="kpi-value">{myTasks.length}</strong>
          <span className="kpi-detail">Across {sprints.length} workspace sprints</span>
        </article>

        <article className="kpi-card">
          <div className="kpi-label">
            <span>To Do</span>
            <span className="kpi-bar" style={{ backgroundColor: '#64748B' }} />
          </div>
          <strong className="kpi-value">{grouped.todo.length}</strong>
          <span className="kpi-detail">Queued and ready to pick up</span>
        </article>

        <article className="kpi-card">
          <div className="kpi-label">
            <span>In Progress</span>
            <span className="kpi-bar" style={{ backgroundColor: '#2563EB' }} />
          </div>
          <strong className="kpi-value">{grouped.inProgress.length}</strong>
          <span className="kpi-detail">Actively under development</span>
        </article>

        <article className="kpi-card">
          <div className="kpi-label">
            <span>Completed</span>
            <span className="kpi-bar" style={{ backgroundColor: '#10B981' }} />
          </div>
          <strong className="kpi-value">{grouped.done.length}</strong>
          <span className="kpi-detail">{completionPct}% personal completion rate</span>
        </article>
      </section>

      {/* My Tasks Breakdown Columns */}
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">My Tasks by Status</h2>
            <p className="card-subtitle">
              Quickly update task progress or jump to your interactive Kanban board.
            </p>
          </div>
          <div className="row-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => navigate('/my-kanban')}
            >
              <KanbanIcon size={15} />
              <span>My Kanban</span>
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={openCreateModal}>
              <PlusIcon size={15} />
              <span>Assign Task</span>
            </button>
          </div>
        </div>

        <div className="card-body">
          <div className="kanban-grid">
            {columns.map((col) => (
              <div key={col.key} className="kanban-column">
                <div className="kanban-col-header">
                  <div className="kanban-col-title">
                    <TaskStatusBadge status={col.key} />
                  </div>
                  <span className="kanban-col-count">{col.items.length}</span>
                </div>

                {col.items.length === 0 ? (
                  <div className="kanban-empty">{col.emptyText}</div>
                ) : (
                  col.items.map((task) => {
                    const sprint = sprintMap.get(Number(task.sprintId));
                    const assigner = employeeMap.get(Number(task.assignedFrom));
                    const desc = stripHtml(task.taskDesc);
                    return (
                      <article key={task.taskId} className="kanban-card" style={{ cursor: 'default' }}>
                        <div className="kanban-card-top">
                          <span className="task-key">
                            {formatTaskKey(task.taskId, sprint?.sprintTitle)}
                          </span>
                          <button
                            type="button"
                            className="icon-btn sm plain"
                            title="Edit task"
                            aria-label="Edit task"
                            onClick={() => openEditModal(task)}
                          >
                            <EditIcon size={14} />
                          </button>
                        </div>

                        <div className="kanban-card-title">{task.taskTitle}</div>
                        {desc && <div className="kanban-card-desc">{desc}</div>}

                        <div className="kanban-card-meta">
                          <span>{sprint ? sprint.sprintTitle : `Sprint #${task.sprintId}`}</span>
                          <span>{formatDate(task.createdAt)}</span>
                        </div>

                        <div className="kanban-card-footer">
                          <span style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                            From: {assigner ? assigner.ename : 'Workspace'}
                          </span>
                          <select
                            aria-label={`Change status for ${task.taskTitle}`}
                            className={`inline-status-select ${statusKey(task.taskStatus)}`}
                            value={normalizeStatus(task.taskStatus)}
                            onChange={(e) => updateTaskStatus(task.taskId, e.target.value)}
                          >
                            {TASK_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {statusLabel(st)}
                              </option>
                            ))}
                          </select>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Workspace Sprints Snapshot */}
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Recent Sprints</h2>
            <p className="card-subtitle">Current and upcoming sprint windows in this workspace.</p>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => navigate('/sprints')}
          >
            <span>Manage sprints</span>
            <ArrowRightIcon size={14} />
          </button>
        </div>

        <div className="table-wrap">
          {sprints.length === 0 ? (
            <div className="empty-state">
              <h3>No sprints created yet</h3>
              <p>Create your first sprint to organize tasks and track team velocity.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Sprint</th>
                  <th>Status</th>
                  <th>Schedule</th>
                  <th>Tasks</th>
                </tr>
              </thead>
              <tbody>
                {sprints.slice(0, 5).map((sp) => {
                  const sprintTasks = tasks.filter((t) => Number(t.sprintId) === Number(sp.sprintId));
                  const doneCount = sprintTasks.filter(
                    (t) => normalizeStatus(t.taskStatus) === 'DONE'
                  ).length;
                  const today = new Date();
                  today.setHours(0, 0, 0, 0);
                  const end = parseDateValue(sp.endDate);
                  if (end) end.setHours(0, 0, 0, 0);
                  const isHistory = !sp.activeYN && Boolean(end && end < today);
                  const badgeState = sp.activeYN ? 'active' : isHistory ? 'history' : 'draft';

                  return (
                    <tr key={sp.sprintId}>
                      <td>
                        <span className="cell-main">{sp.sprintTitle}</span>
                        <span className="cell-sub">
                          {stripHtml(sp.sprintDesc) || 'No sprint description'}
                        </span>
                      </td>
                      <td>
                        <SprintStatusBadge state={badgeState} />
                      </td>
                      <td>{formatDateRange(sp.startDate, sp.endDate)}</td>
                      <td>
                        <strong style={{ color: 'var(--text-primary)' }}>
                          {doneCount}/{sprintTasks.length}
                        </strong>{' '}
                        done
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <TaskModal
        open={taskModalOpen}
        editingTask={editingTask}
        initialAssigneeId={currentUser?.eid}
        onClose={() => setTaskModalOpen(false)}
      />
    </>
  );
}
