import { useEffect, useMemo, useState } from 'react';
import { EditIcon, PlusIcon, SearchIcon } from '../components/Icons.jsx';
import { TaskStatusBadge } from '../components/StatusBadge.jsx';
import { TaskModal } from '../components/TaskModal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import {
  TASK_STATUSES,
  formatDate,
  formatTaskKey,
  normalizeStatus,
  statusKey,
  statusLabel,
  stripHtml,
} from '../utils/formatters.js';

export function MyKanbanPage() {
  const { currentUser } = useAuth();
  const {
    tasks,
    sprints,
    currentSprint,
    sprintMap,
    employeeMap,
    updateTaskStatus,
  } = useWorkspace();

  const [sprintScope, setSprintScope] = useState(currentSprint ? 'active' : 'all');
  const [query, setQuery] = useState('');
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);
  const [taskModal, setTaskModal] = useState({ open: false, task: null });

  useEffect(() => {
    if (sprintScope === 'active' && !currentSprint) {
      setSprintScope('all');
    } else if (
      sprintScope !== 'active' &&
      sprintScope !== 'all' &&
      !sprints.some((sp) => String(sp.sprintId) === String(sprintScope))
    ) {
      setSprintScope('all');
    }
  }, [sprintScope, currentSprint, sprints]);

  const myTasks = useMemo(() => {
    if (!currentUser) return [];
    const q = query.trim().toLowerCase();

    return tasks.filter((task) => {
      if (Number(task.assignedTo) !== Number(currentUser.eid)) return false;

      if (sprintScope === 'active') {
        if (currentSprint && Number(task.sprintId) !== Number(currentSprint.sprintId)) {
          return false;
        }
      } else if (sprintScope !== 'all') {
        if (Number(task.sprintId) !== Number(sprintScope)) return false;
      }

      if (q) {
        const sprint = sprintMap.get(Number(task.sprintId));
        const title = (task.taskTitle || '').toLowerCase();
        const desc = stripHtml(task.taskDesc).toLowerCase();
        const key = formatTaskKey(task.taskId, sprint?.sprintTitle).toLowerCase();
        return (
          title.includes(q) ||
          desc.includes(q) ||
          key.includes(q) ||
          String(task.taskId).includes(q)
        );
      }
      return true;
    });
  }, [tasks, currentUser, sprintScope, currentSprint, query, sprintMap]);

  const columns = useMemo(
    () => [
      {
        status: 'TODO',
        label: 'To Do',
        items: myTasks.filter((t) => normalizeStatus(t.taskStatus) === 'TODO'),
      },
      {
        status: 'IN PROGRESS',
        label: 'In Progress',
        items: myTasks.filter((t) => normalizeStatus(t.taskStatus) === 'IN PROGRESS'),
      },
      {
        status: 'DONE',
        label: 'Done',
        items: myTasks.filter((t) => normalizeStatus(t.taskStatus) === 'DONE'),
      },
    ],
    [myTasks]
  );

  const handleDrop = async (e, targetStatus) => {
    e.preventDefault();
    setDragOverCol(null);
    const rawId = e.dataTransfer.getData('text/plain') || draggedTaskId;
    setDraggedTaskId(null);
    if (!rawId) return;
    const task = myTasks.find((t) => Number(t.taskId) === Number(rawId));
    if (!task || normalizeStatus(task.taskStatus) === targetStatus) return;
    await updateTaskStatus(task.taskId, targetStatus);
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
              placeholder="Filter my tasks…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <select
            aria-label="Filter by sprint"
            className="select-control"
            value={sprintScope}
            onChange={(e) => setSprintScope(e.target.value)}
          >
            {currentSprint && (
              <option value="active">Active Sprint ({currentSprint.sprintTitle})</option>
            )}
            <option value="all">All My Tasks</option>
            {sprints.map((sp) => (
              <option key={sp.sprintId} value={String(sp.sprintId)}>
                {sp.sprintTitle}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setTaskModal({ open: true, task: null })}
        >
          <PlusIcon size={15} />
          <span>New Task</span>
        </button>
      </div>

      <section className="kanban-grid">
        {columns.map((col) => (
          <div
            key={col.status}
            className={`kanban-column ${dragOverCol === col.status ? 'drag-over' : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverCol(col.status);
            }}
            onDragLeave={() => {
              if (dragOverCol === col.status) setDragOverCol(null);
            }}
            onDrop={(e) => handleDrop(e, col.status)}
          >
            <div className="kanban-col-header">
              <div className="kanban-col-title">
                <TaskStatusBadge status={col.status} />
              </div>
              <span className="kanban-col-count">{col.items.length}</span>
            </div>

            {col.items.length === 0 ? (
              <div className="kanban-empty">
                Drop a task here or move items to {col.label}
              </div>
            ) : (
              col.items.map((task) => {
                const sprint = sprintMap.get(Number(task.sprintId));
                const assigner = employeeMap.get(Number(task.assignedFrom));
                const desc = stripHtml(task.taskDesc);
                return (
                  <article
                    key={task.taskId}
                    draggable
                    onDragStart={(e) => {
                      setDraggedTaskId(String(task.taskId));
                      e.dataTransfer.setData('text/plain', String(task.taskId));
                    }}
                    onDragEnd={() => {
                      setDraggedTaskId(null);
                      setDragOverCol(null);
                    }}
                    className={`kanban-card ${
                      Number(draggedTaskId) === Number(task.taskId) ? 'dragging' : ''
                    }`}
                  >
                    <div className="kanban-card-top">
                      <span className="task-key">
                        {formatTaskKey(task.taskId, sprint?.sprintTitle)}
                      </span>
                      <button
                        type="button"
                        className="icon-btn sm plain"
                        title="Edit task"
                        aria-label="Edit task"
                        onClick={() => setTaskModal({ open: true, task })}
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
                        By {assigner ? assigner.ename : 'Workspace'}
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
      </section>

      <TaskModal
        open={taskModal.open}
        editingTask={taskModal.task}
        initialSprintId={
          sprintScope !== 'all' && sprintScope !== 'active'
            ? sprintScope
            : currentSprint?.sprintId || ''
        }
        initialAssigneeId={currentUser?.eid}
        onClose={() => setTaskModal({ open: false, task: null })}
      />
    </>
  );
}
