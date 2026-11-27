import { useMemo, useState } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog.jsx';
import {
  ArrowRightIcon,
  CalendarIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  EditIcon,
  LayersIcon,
  PlayIcon,
  PlusIcon,
  SearchIcon,
  StopIcon,
  TrashIcon,
} from '../components/Icons.jsx';
import { MoveTaskModal } from '../components/MoveTaskModal.jsx';
import { SprintModal } from '../components/SprintModal.jsx';
import { SprintStatusBadge } from '../components/StatusBadge.jsx';
import { TaskModal } from '../components/TaskModal.jsx';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import {
  TASK_STATUSES,
  formatDate,
  formatDateRange,
  formatTaskKey,
  getDurationDays,
  getInitials,
  normalizeStatus,
  statusKey,
  statusLabel,
  stripHtml,
} from '../utils/formatters.js';

export function SprintsBacklogPage() {
  const {
    activeSprints,
    currentSprint,
    draftSprints,
    historySprints,
    backlogTasks,
    employeeMap,
    startSprint,
    stopSprint,
    deleteSprint,
    updateTaskStatus,
    deleteTask,
  } = useWorkspace();

  const [query, setQuery] = useState('');
  const [sections, setSections] = useState({
    current: true,
    drafts: true,
    backlog: true,
    history: false,
  });
  const [expandedSprints, setExpandedSprints] = useState({});

  const [sprintModal, setSprintModal] = useState({ open: false, sprint: null });
  const [taskModal, setTaskModal] = useState({ open: false, task: null, sprintId: '' });
  const [moveTask, setMoveTask] = useState(null);
  const [confirmState, setConfirmState] = useState(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const normalizedQuery = query.trim().toLowerCase();

  const matchesTask = (task, sprintTitle = '') => {
    if (!normalizedQuery) return true;
    const title = (task.taskTitle || '').toLowerCase();
    const desc = stripHtml(task.taskDesc).toLowerCase();
    const key = formatTaskKey(task.taskId, sprintTitle || task.sprintTitle).toLowerCase();
    return (
      title.includes(normalizedQuery) ||
      desc.includes(normalizedQuery) ||
      key.includes(normalizedQuery) ||
      String(task.taskId).includes(normalizedQuery)
    );
  };

  const filterSprintList = (list) => {
    if (!normalizedQuery) return list;
    return list
      .map((sp) => {
        const sprintMatches =
          (sp.sprintTitle || '').toLowerCase().includes(normalizedQuery) ||
          stripHtml(sp.sprintDesc).toLowerCase().includes(normalizedQuery);
        const filteredTasks = sprintMatches
          ? sp.taskList
          : sp.taskList.filter((t) => matchesTask(t, sp.sprintTitle));
        if (!sprintMatches && filteredTasks.length === 0) return null;
        return { ...sp, taskList: filteredTasks };
      })
      .filter(Boolean);
  };

  const filteredActive = useMemo(() => filterSprintList(activeSprints), [activeSprints, normalizedQuery]);
  const filteredDrafts = useMemo(() => filterSprintList(draftSprints), [draftSprints, normalizedQuery]);
  const filteredHistory = useMemo(() => filterSprintList(historySprints), [historySprints, normalizedQuery]);
  const filteredBacklog = useMemo(() => backlogTasks.filter((t) => matchesTask(t)), [backlogTasks, normalizedQuery]);

  const toggleSection = (key) => {
    setSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const isSprintOpen = (sprintId, defaultOpen = false) => {
    if (Object.prototype.hasOwnProperty.call(expandedSprints, sprintId)) {
      return expandedSprints[sprintId];
    }
    return defaultOpen;
  };

  const toggleSprint = (sprintId, defaultOpen = false) => {
    setExpandedSprints((prev) => {
      const current = Object.prototype.hasOwnProperty.call(prev, sprintId)
        ? prev[sprintId]
        : defaultOpen;
      return { ...prev, [sprintId]: !current };
    });
  };

  const handleConfirm = async () => {
    if (!confirmState) return;
    setConfirmBusy(true);
    if (confirmState.type === 'stop-sprint') {
      await stopSprint(confirmState.id);
    } else if (confirmState.type === 'delete-sprint') {
      await deleteSprint(confirmState.id);
    } else if (confirmState.type === 'delete-task') {
      await deleteTask(confirmState.id);
    }
    setConfirmBusy(false);
    setConfirmState(null);
  };

  const renderSprintCard = (sprint, mode) => {
    const open = isSprintOpen(sprint.sprintId, mode === 'active');
    const total = sprint.taskList.length;
    const done = sprint.taskList.filter((t) => normalizeStatus(t.taskStatus) === 'DONE').length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    const readOnly = mode === 'history';

    return (
      <div key={sprint.sprintId} className="sprint-box">
        <div
          className="sprint-box-header"
          onClick={() => toggleSprint(sprint.sprintId, mode === 'active')}
        >
          <div className="sprint-box-left">
            <span style={{ marginTop: '2px', color: 'var(--text-muted)' }}>
              {open ? <ChevronDownIcon size={16} /> : <ChevronRightIcon size={16} />}
            </span>
            <div className="sprint-box-info">
              <div className="sprint-title-row">
                <h4>{sprint.sprintTitle}</h4>
                <SprintStatusBadge state={mode} />
              </div>
              <div className="sprint-meta-row">
                <span className="sprint-meta-item">
                  <CalendarIcon size={13} />
                  {formatDateRange(sprint.startDate, sprint.endDate)}
                </span>
                <span>{getDurationDays(sprint.startDate, sprint.endDate)} days</span>
                <span>
                  {done}/{total} tasks done ({pct}%)
                </span>
              </div>
            </div>
          </div>

          <div
            className="sprint-box-actions"
            onClick={(e) => e.stopPropagation()}
          >
            {mode === 'draft' && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={currentSprint !== null}
                title={
                  currentSprint
                    ? 'Stop the active sprint before starting another sprint'
                    : 'Start this sprint'
                }
                onClick={() => startSprint(sprint.sprintId)}
              >
                <PlayIcon size={14} />
                <span>Start Sprint</span>
              </button>
            )}

            {mode === 'active' && (
              <button
                type="button"
                className="btn btn-danger-outline btn-sm"
                onClick={() =>
                  setConfirmState({
                    type: 'stop-sprint',
                    id: sprint.sprintId,
                    title: 'Stop Active Sprint',
                    message: `Stop "${sprint.sprintTitle}"? Any incomplete tasks will move to the backlog if the sprint end date has passed.`,
                    confirmLabel: 'Stop Sprint',
                  })
                }
              >
                <StopIcon size={14} />
                <span>Stop Sprint</span>
              </button>
            )}

            {!readOnly && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  setTaskModal({ open: true, task: null, sprintId: sprint.sprintId })
                }
              >
                <PlusIcon size={14} />
                <span>Add Task</span>
              </button>
            )}

            <button
              type="button"
              className="icon-btn sm"
              title="Edit sprint"
              aria-label="Edit sprint"
              onClick={() => setSprintModal({ open: true, sprint })}
            >
              <EditIcon size={14} />
            </button>

            <button
              type="button"
              className="icon-btn sm danger"
              title="Delete sprint"
              aria-label="Delete sprint"
              onClick={() =>
                setConfirmState({
                  type: 'delete-sprint',
                  id: sprint.sprintId,
                  title: 'Delete Sprint',
                  message: `Delete "${sprint.sprintTitle}"? This permanently removes the sprint from the backend.`,
                  confirmLabel: 'Delete Sprint',
                })
              }
            >
              <TrashIcon size={14} />
            </button>
          </div>
        </div>

        {open && (
          <div className="sprint-box-body">
            {stripHtml(sprint.sprintDesc) && (
              <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)' }}>
                {stripHtml(sprint.sprintDesc)}
              </p>
            )}

            <div className="progress-track">
              <div
                className={`progress-fill ${pct === 100 ? 'done' : ''}`}
                style={{ width: `${pct}%` }}
              />
            </div>

            <div className="sprint-stats-strip">
              <div className="sprint-stat-tile">
                <strong>{total}</strong>
                <span>Total Tasks</span>
              </div>
              <div className="sprint-stat-tile">
                <strong>{done}</strong>
                <span>Completed</span>
              </div>
              <div className="sprint-stat-tile">
                <strong>{total - done}</strong>
                <span>Remaining</span>
              </div>
            </div>

            {sprint.taskList.length === 0 ? (
              <div className="kanban-empty">
                No tasks in this sprint yet.{' '}
                {!readOnly && 'Click "Add Task" to schedule work here.'}
              </div>
            ) : (
              <div className="sprint-task-list">
                {sprint.taskList.map((task) => {
                  const assignee = employeeMap.get(Number(task.assignedTo));
                  const isDone = normalizeStatus(task.taskStatus) === 'DONE';
                  return (
                    <div key={task.taskId} className="sprint-task-row">
                      <div className="sprint-task-main">
                        <div className="sprint-task-top">
                          <span className="task-key">
                            {formatTaskKey(task.taskId, sprint.sprintTitle)}
                          </span>
                          <span className={`sprint-task-title ${isDone ? 'done' : ''}`}>
                            {task.taskTitle}
                          </span>
                        </div>
                        {stripHtml(task.taskDesc) && (
                          <span className="cell-sub">{stripHtml(task.taskDesc)}</span>
                        )}
                      </div>

                      <div className="sprint-task-right">
                        <span className="person-cell" title={assignee?.ename || 'Unassigned'}>
                          <span className="avatar sm">
                            {getInitials(assignee?.ename || 'U')}
                          </span>
                          <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                            {assignee ? assignee.ename : `User #${task.assignedTo}`}
                          </span>
                        </span>

                        <select
                          aria-label={`Status for ${task.taskTitle}`}
                          className={`inline-status-select ${statusKey(task.taskStatus)}`}
                          value={normalizeStatus(task.taskStatus)}
                          disabled={readOnly}
                          onChange={(e) => updateTaskStatus(task.taskId, e.target.value)}
                        >
                          {TASK_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {statusLabel(st)}
                            </option>
                          ))}
                        </select>

                        {!readOnly && (
                          <div className="row-actions">
                            <button
                              type="button"
                              className="icon-btn sm"
                              title="Edit task"
                              aria-label="Edit task"
                              onClick={() =>
                                setTaskModal({
                                  open: true,
                                  task,
                                  sprintId: sprint.sprintId,
                                })
                              }
                            >
                              <EditIcon size={14} />
                            </button>
                            <button
                              type="button"
                              className="icon-btn sm danger"
                              title="Delete task"
                              aria-label="Delete task"
                              onClick={() =>
                                setConfirmState({
                                  type: 'delete-task',
                                  id: task.taskId,
                                  title: 'Delete Task',
                                  message: `Delete "${task.taskTitle}" permanently?`,
                                  confirmLabel: 'Delete Task',
                                })
                              }
                            >
                              <TrashIcon size={14} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    );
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
              placeholder="Search sprints or tasks…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setSprintModal({ open: true, sprint: null })}
        >
          <PlusIcon size={15} />
          <span>Create Sprint</span>
        </button>
      </div>

      {/* Current Active Sprint */}
      <section className="accordion-section">
        <button
          type="button"
          className={`accordion-header ${sections.current ? 'expanded' : ''}`}
          onClick={() => toggleSection('current')}
        >
          <div className="accordion-title-wrap">
            {sections.current ? <ChevronDownIcon size={16} /> : <ChevronRightIcon size={16} />}
            <span className="accordion-title">Current Active Sprint</span>
            <span className="accordion-count">{filteredActive.length}</span>
          </div>
        </button>

        {sections.current && (
          <div className="accordion-body">
            {filteredActive.length === 0 ? (
              <div className="empty-state" style={{ padding: '24px 12px' }}>
                <div className="empty-icon">
                  <LayersIcon size={18} />
                </div>
                <h3>No active sprint</h3>
                <p>Start a sprint from the Drafts section below to kick off a sprint cycle.</p>
              </div>
            ) : (
              filteredActive.map((sp) => renderSprintCard(sp, 'active'))
            )}
          </div>
        )}
      </section>

      {/* Draft / Planned Sprints */}
      <section className="accordion-section">
        <button
          type="button"
          className={`accordion-header ${sections.drafts ? 'expanded' : ''}`}
          onClick={() => toggleSection('drafts')}
        >
          <div className="accordion-title-wrap">
            {sections.drafts ? <ChevronDownIcon size={16} /> : <ChevronRightIcon size={16} />}
            <span className="accordion-title">Planned &amp; Draft Sprints</span>
            <span className="accordion-count">{filteredDrafts.length}</span>
          </div>
        </button>

        {sections.drafts && (
          <div className="accordion-body">
            {filteredDrafts.length === 0 ? (
              <div className="empty-state" style={{ padding: '24px 12px' }}>
                <h3>No draft sprints</h3>
                <p>Create a new sprint to plan upcoming tasks and schedules.</p>
              </div>
            ) : (
              filteredDrafts.map((sp) => renderSprintCard(sp, 'draft'))
            )}
          </div>
        )}
      </section>

      {/* Backlog (incomplete tasks from ended sprints) */}
      <section className="accordion-section">
        <button
          type="button"
          className={`accordion-header ${sections.backlog ? 'expanded' : ''}`}
          onClick={() => toggleSection('backlog')}
        >
          <div className="accordion-title-wrap">
            {sections.backlog ? <ChevronDownIcon size={16} /> : <ChevronRightIcon size={16} />}
            <span className="accordion-title">Backlog</span>
            <span className="accordion-count">
              {filteredBacklog.length} {filteredBacklog.length === 1 ? 'task' : 'tasks'}
            </span>
          </div>
        </button>

        {sections.backlog && (
          <div className="accordion-body">
            {filteredBacklog.length === 0 ? (
              <div className="empty-state" style={{ padding: '24px 12px' }}>
                <h3>Backlog is clear</h3>
                <p>Incomplete tasks from past sprints automatically appear here for re-scheduling.</p>
              </div>
            ) : (
              <div className="sprint-task-list">
                {filteredBacklog.map((task) => {
                  const assignee = employeeMap.get(Number(task.assignedTo));
                  return (
                    <div key={task.taskId} className="sprint-task-row">
                      <div className="sprint-task-main">
                        <div className="sprint-task-top">
                          <span className="task-key">
                            {formatTaskKey(task.taskId, task.sprintTitle)}
                          </span>
                          <span className="sprint-task-title">{task.taskTitle}</span>
                        </div>
                        <span className="cell-sub">
                          {stripHtml(task.taskDesc) || 'Carried over from completed sprint'} · Created{' '}
                          {formatDate(task.createdAt)}
                        </span>
                      </div>

                      <div className="sprint-task-right">
                        <span className="person-cell">
                          <span className="avatar sm">
                            {getInitials(assignee?.ename || 'U')}
                          </span>
                          <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                            {assignee ? assignee.ename : `User #${task.assignedTo}`}
                          </span>
                        </span>

                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setMoveTask(task)}
                        >
                          <span>Move to Sprint</span>
                          <ArrowRightIcon size={13} />
                        </button>

                        <button
                          type="button"
                          className="icon-btn sm danger"
                          title="Delete task"
                          aria-label="Delete task"
                          onClick={() =>
                            setConfirmState({
                              type: 'delete-task',
                              id: task.taskId,
                              title: 'Delete Backlog Task',
                              message: `Delete "${task.taskTitle}" permanently?`,
                              confirmLabel: 'Delete Task',
                            })
                          }
                        >
                          <TrashIcon size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>

      {/* History */}
      <section className="accordion-section">
        <button
          type="button"
          className={`accordion-header ${sections.history ? 'expanded' : ''}`}
          onClick={() => toggleSection('history')}
        >
          <div className="accordion-title-wrap">
            {sections.history ? <ChevronDownIcon size={16} /> : <ChevronRightIcon size={16} />}
            <span className="accordion-title">Completed Sprint History</span>
            <span className="accordion-count">{filteredHistory.length}</span>
          </div>
        </button>

        {sections.history && (
          <div className="accordion-body">
            {filteredHistory.length === 0 ? (
              <div className="empty-state" style={{ padding: '24px 12px' }}>
                <h3>No completed sprints yet</h3>
                <p>Past sprints with end dates before today appear here as a read-only archive.</p>
              </div>
            ) : (
              filteredHistory.map((sp) => renderSprintCard(sp, 'history'))
            )}
          </div>
        )}
      </section>

      <SprintModal
        open={sprintModal.open}
        editingSprint={sprintModal.sprint}
        onClose={() => setSprintModal({ open: false, sprint: null })}
      />

      <TaskModal
        open={taskModal.open}
        editingTask={taskModal.task}
        initialSprintId={taskModal.sprintId}
        onClose={() => setTaskModal({ open: false, task: null, sprintId: '' })}
      />

      <MoveTaskModal
        open={Boolean(moveTask)}
        task={moveTask}
        onClose={() => setMoveTask(null)}
      />

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title || ''}
        message={confirmState?.message || ''}
        confirmLabel={confirmState?.confirmLabel || 'Confirm'}
        busy={confirmBusy}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmState(null)}
      />
    </>
  );
}
