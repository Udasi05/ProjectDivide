import { useMemo, useState } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog.jsx';
import { EditIcon, PlusIcon, SearchIcon, TrashIcon } from '../components/Icons.jsx';
import { TaskModal } from '../components/TaskModal.jsx';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import {
  TASK_STATUSES,
  formatDate,
  formatTaskKey,
  getInitials,
  normalizeStatus,
  statusKey,
  statusLabel,
  stripHtml,
} from '../utils/formatters.js';

export function TasksPage() {
  const {
    tasks,
    sprints,
    employees,
    sprintMap,
    employeeMap,
    updateTaskStatus,
    deleteTask,
  } = useWorkspace();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sprintFilter, setSprintFilter] = useState('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');

  const [taskModal, setTaskModal] = useState({ open: false, task: null });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const filteredTasks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...tasks]
      .filter((task) => {
        if (statusFilter !== 'all' && normalizeStatus(task.taskStatus) !== statusFilter) {
          return false;
        }
        if (sprintFilter !== 'all' && Number(task.sprintId) !== Number(sprintFilter)) {
          return false;
        }
        if (assigneeFilter !== 'all' && Number(task.assignedTo) !== Number(assigneeFilter)) {
          return false;
        }
        if (q) {
          const title = (task.taskTitle || '').toLowerCase();
          const desc = stripHtml(task.taskDesc).toLowerCase();
          return title.includes(q) || desc.includes(q) || String(task.taskId).includes(q);
        }
        return true;
      })
      .sort((a, b) => Number(b.taskId) - Number(a.taskId));
  }, [tasks, query, statusFilter, sprintFilter, assigneeFilter]);

  const hasFilters =
    query.trim() !== '' ||
    statusFilter !== 'all' ||
    sprintFilter !== 'all' ||
    assigneeFilter !== 'all';

  const clearFilters = () => {
    setQuery('');
    setStatusFilter('all');
    setSprintFilter('all');
    setAssigneeFilter('all');
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    await deleteTask(deleteTarget.taskId);
    setDeleting(false);
    setDeleteTarget(null);
  };

  return (
    <>
      <div className="page-toolbar">
        <div className="filter-bar">
          <div className="search-input-wrap">
            <SearchIcon size={15} />
            <input
              type="search"
              className="search-input"
              placeholder="Search tasks by title, description, or ID…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <select
            aria-label="Filter by status"
            className="select-control"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            {TASK_STATUSES.map((st) => (
              <option key={st} value={st}>
                {statusLabel(st)}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by sprint"
            className="select-control"
            value={sprintFilter}
            onChange={(e) => setSprintFilter(e.target.value)}
          >
            <option value="all">All Sprints</option>
            {sprints.map((sp) => (
              <option key={sp.sprintId} value={String(sp.sprintId)}>
                {sp.sprintTitle}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by assignee"
            className="select-control"
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
          >
            <option value="all">All Assignees</option>
            {employees.map((emp) => (
              <option key={emp.eid} value={String(emp.eid)}>
                {emp.ename}
              </option>
            ))}
          </select>

          {hasFilters && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setTaskModal({ open: true, task: null })}
        >
          <PlusIcon size={15} />
          <span>Create Task</span>
        </button>
      </div>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Tasks Directory</h2>
            <p className="card-subtitle">
              Showing {filteredTasks.length} of {tasks.length} workspace tasks
            </p>
          </div>
        </div>

        <div className="table-wrap">
          {filteredTasks.length === 0 ? (
            <div className="empty-state">
              <h3>No matching tasks</h3>
              <p>
                {hasFilters
                  ? 'Try adjusting or clearing your active filters.'
                  : 'Create a task to get work moving in your workspace.'}
              </p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Sprint</th>
                  <th>Assignee</th>
                  <th>Created</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTasks.map((task) => {
                  const sprint = sprintMap.get(Number(task.sprintId));
                  const assignee = employeeMap.get(Number(task.assignedTo));
                  const assigner = employeeMap.get(Number(task.assignedFrom));
                  const desc = stripHtml(task.taskDesc);

                  return (
                    <tr key={task.taskId}>
                      <td style={{ maxWidth: '340px' }}>
                        <span className="task-key">
                          {formatTaskKey(task.taskId, sprint?.sprintTitle)}
                        </span>
                        <span className="cell-main">{task.taskTitle}</span>
                        {desc && (
                          <span
                            className="cell-sub"
                            style={{
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {desc}
                          </span>
                        )}
                      </td>
                      <td>
                        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                          {sprint ? sprint.sprintTitle : `Sprint #${task.sprintId}`}
                        </span>
                        {assigner && (
                          <span className="cell-sub">By {assigner.ename}</span>
                        )}
                      </td>
                      <td>
                        <span className="person-cell">
                          <span className="avatar sm">
                            {getInitials(assignee?.ename || 'U')}
                          </span>
                          <span>{assignee ? assignee.ename : `User #${task.assignedTo}`}</span>
                        </span>
                      </td>
                      <td>{formatDate(task.createdAt)}</td>
                      <td>
                        <select
                          aria-label={`Status for ${task.taskTitle}`}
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
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="icon-btn sm"
                            title="Edit task"
                            aria-label="Edit task"
                            onClick={() => setTaskModal({ open: true, task })}
                          >
                            <EditIcon size={14} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn sm danger"
                            title="Delete task"
                            aria-label="Delete task"
                            onClick={() => setDeleteTarget(task)}
                          >
                            <TrashIcon size={14} />
                          </button>
                        </div>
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
        open={taskModal.open}
        editingTask={taskModal.task}
        onClose={() => setTaskModal({ open: false, task: null })}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Task"
        message={`Delete "${deleteTarget?.taskTitle}" permanently?`}
        confirmLabel="Delete Task"
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
