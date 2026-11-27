import { useEffect, useMemo, useState } from 'react';
import {
  ChevronDownIcon,
  ChevronRightIcon,
  EditIcon,
  PlusIcon,
  SearchIcon,
} from '../components/Icons.jsx';
import { RoleBadge, TaskStatusBadge } from '../components/StatusBadge.jsx';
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

export function TeamKanbanPage() {
  const {
    employees,
    sprints,
    tasks,
    currentSprint,
    sprintMap,
    updateTask,
    updateTaskStatus,
  } = useWorkspace();

  const [viewMode, setViewMode] = useState('swimlane'); // 'swimlane' | 'unified'
  const [sprintFilter, setSprintFilter] = useState(
    currentSprint ? String(currentSprint.sprintId) : 'all'
  );
  const [employeeFilter, setEmployeeFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [collapsedLanes, setCollapsedLanes] = useState({});
  const [dragState, setDragState] = useState(null); // { taskId, dropZone }
  const [taskModal, setTaskModal] = useState({ open: false, task: null, assigneeId: '' });

  useEffect(() => {
    if (
      sprintFilter !== 'all' &&
      !sprints.some((sp) => String(sp.sprintId) === String(sprintFilter))
    ) {
      setSprintFilter(currentSprint ? String(currentSprint.sprintId) : 'all');
    }
  }, [sprintFilter, sprints, currentSprint]);

  const filteredTasks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tasks.filter((task) => {
      if (sprintFilter !== 'all' && Number(task.sprintId) !== Number(sprintFilter)) {
        return false;
      }
      if (employeeFilter !== 'all' && Number(task.assignedTo) !== Number(employeeFilter)) {
        return false;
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
  }, [tasks, sprintFilter, employeeFilter, query, sprintMap]);

  const visibleEmployees = useMemo(() => {
    if (employeeFilter === 'all') return employees;
    return employees.filter((e) => Number(e.eid) === Number(employeeFilter));
  }, [employees, employeeFilter]);

  const toggleLane = (eid) => {
    setCollapsedLanes((prev) => ({ ...prev, [eid]: !prev[eid] }));
  };

  const setAllLanes = (expand) => {
    const next = {};
    for (const emp of employees) {
      next[emp.eid] = !expand;
    }
    setCollapsedLanes(next);
  };

  const handleDrop = async (e, targetStatus, zoneKey, targetEmployeeId = null) => {
    e.preventDefault();
    const rawId = e.dataTransfer.getData('text/plain') || dragState?.taskId;
    setDragState(null);
    if (!rawId) return;
    const task = tasks.find((t) => Number(t.taskId) === Number(rawId));
    if (!task) return;
    const sameStatus = normalizeStatus(task.taskStatus) === targetStatus;
    const changingAssignee =
      targetEmployeeId !== null && Number(task.assignedTo) !== Number(targetEmployeeId);

    if (changingAssignee) {
      await updateTask({
        ...task,
        assignedTo: Number(targetEmployeeId),
        taskStatus: targetStatus,
      });
    } else if (!sameStatus) {
      await updateTaskStatus(task.taskId, targetStatus);
    }
  };

  const renderCard = (task, showAssignee = false) => {
    const sprint = sprintMap.get(Number(task.sprintId));
    const emp = employees.find((e) => Number(e.eid) === Number(task.assignedTo));
    const desc = stripHtml(task.taskDesc);

    return (
      <article
        key={task.taskId}
        draggable
        onDragStart={(e) => {
          setDragState({ taskId: String(task.taskId), dropZone: null });
          e.dataTransfer.setData('text/plain', String(task.taskId));
        }}
        onDragEnd={() => setDragState(null)}
        className={`kanban-card ${
          Number(dragState?.taskId) === Number(task.taskId) ? 'dragging' : ''
        }`}
      >
        <div className="kanban-card-top">
          <span className="task-key">{formatTaskKey(task.taskId, sprint?.sprintTitle)}</span>
          <button
            type="button"
            className="icon-btn sm plain"
            title="Edit task"
            aria-label="Edit task"
            onClick={() => setTaskModal({ open: true, task, assigneeId: task.assignedTo })}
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
          {showAssignee ? (
            <span className="person-cell">
              <span className="avatar sm">{getInitials(emp?.ename || 'U')}</span>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                {emp ? emp.ename : `User #${task.assignedTo}`}
              </span>
            </span>
          ) : (
            <span style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
              Task #{task.taskId}
            </span>
          )}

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
              placeholder="Search team tasks…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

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
                {sp.activeYN ? ' (Active)' : ''}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by team member"
            className="select-control"
            value={employeeFilter}
            onChange={(e) => setEmployeeFilter(e.target.value)}
          >
            <option value="all">All Team Members</option>
            {employees.map((emp) => (
              <option key={emp.eid} value={String(emp.eid)}>
                {emp.ename}
              </option>
            ))}
          </select>

          <div className="segmented-control" role="tablist" aria-label="Board layout">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'swimlane'}
              className={`segmented-btn ${viewMode === 'swimlane' ? 'active' : ''}`}
              onClick={() => setViewMode('swimlane')}
            >
              By Employee
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'unified'}
              className={`segmented-btn ${viewMode === 'unified' ? 'active' : ''}`}
              onClick={() => setViewMode('unified')}
            >
              Unified Board
            </button>
          </div>
        </div>

        <div className="row-actions">
          {viewMode === 'swimlane' && (
            <>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setAllLanes(true)}
              >
                Expand All
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setAllLanes(false)}
              >
                Collapse All
              </button>
            </>
          )}
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => setTaskModal({ open: true, task: null, assigneeId: '' })}
          >
            <PlusIcon size={14} />
            <span>Assign Task</span>
          </button>
        </div>
      </div>

      {viewMode === 'unified' ? (
        <section className="kanban-grid">
          {TASK_STATUSES.map((status) => {
            const items = filteredTasks.filter((t) => normalizeStatus(t.taskStatus) === status);
            const zoneKey = `unified-${status}`;
            return (
              <div
                key={status}
                className={`kanban-column ${dragState?.dropZone === zoneKey ? 'drag-over' : ''}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragState((prev) => ({ ...(prev || {}), dropZone: zoneKey }));
                }}
                onDragLeave={() => {
                  if (dragState?.dropZone === zoneKey) {
                    setDragState((prev) => ({ ...(prev || {}), dropZone: null }));
                  }
                }}
                onDrop={(e) => handleDrop(e, status, zoneKey)}
              >
                <div className="kanban-col-header">
                  <div className="kanban-col-title">
                    <TaskStatusBadge status={status} />
                  </div>
                  <span className="kanban-col-count">{items.length}</span>
                </div>
                {items.length === 0 ? (
                  <div className="kanban-empty">No {statusLabel(status)} tasks</div>
                ) : (
                  items.map((task) => renderCard(task, true))
                )}
              </div>
            );
          })}
        </section>
      ) : (
        <section className="swimlane-list">
          {visibleEmployees.length === 0 ? (
            <div className="card empty-state">
              <h3>No team members found</h3>
              <p>Add team members in Employees to organize tasks by assignee.</p>
            </div>
          ) : (
            visibleEmployees.map((emp) => {
              const empTasks = filteredTasks.filter(
                (t) => Number(t.assignedTo) === Number(emp.eid)
              );
              const todo = empTasks.filter((t) => normalizeStatus(t.taskStatus) === 'TODO');
              const inProgress = empTasks.filter(
                (t) => normalizeStatus(t.taskStatus) === 'IN PROGRESS'
              );
              const done = empTasks.filter((t) => normalizeStatus(t.taskStatus) === 'DONE');
              const isExpanded = !collapsedLanes[emp.eid];

              return (
                <article key={emp.eid} className="swimlane-card">
                  <button
                    type="button"
                    className="swimlane-header"
                    onClick={() => toggleLane(emp.eid)}
                  >
                    <div className="swimlane-user">
                      {isExpanded ? <ChevronDownIcon size={16} /> : <ChevronRightIcon size={16} />}
                      <span className="avatar">{getInitials(emp.ename)}</span>
                      <div>
                        <strong style={{ fontSize: '14px', color: 'var(--text-primary)' }}>
                          {emp.ename}
                        </strong>
                        <span className="cell-sub">{emp.email || `Employee #${emp.eid}`}</span>
                      </div>
                      <RoleBadge isAdmin={emp.isAdmin} />
                    </div>

                    <div className="swimlane-stats">
                      <span className="badge badge-todo">{todo.length} To Do</span>
                      <span className="badge badge-in-progress">
                        {inProgress.length} In Progress
                      </span>
                      <span className="badge badge-done">{done.length} Done</span>
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="swimlane-body">
                      <div className="kanban-grid">
                        {[
                          { status: 'TODO', items: todo },
                          { status: 'IN PROGRESS', items: inProgress },
                          { status: 'DONE', items: done },
                        ].map((col) => {
                          const zoneKey = `emp-${emp.eid}-${col.status}`;
                          return (
                            <div
                              key={col.status}
                              style={{ minHeight: '140px' }}
                              className={`kanban-column ${
                                dragState?.dropZone === zoneKey ? 'drag-over' : ''
                              }`}
                              onDragOver={(e) => {
                                e.preventDefault();
                                setDragState((prev) => ({ ...(prev || {}), dropZone: zoneKey }));
                              }}
                              onDragLeave={() => {
                                if (dragState?.dropZone === zoneKey) {
                                  setDragState((prev) => ({ ...(prev || {}), dropZone: null }));
                                }
                              }}
                              onDrop={(e) => handleDrop(e, col.status, zoneKey, emp.eid)}
                            >
                              <div className="kanban-col-header">
                                <div className="kanban-col-title">
                                  <TaskStatusBadge status={col.status} />
                                </div>
                                <span className="kanban-col-count">{col.items.length}</span>
                              </div>
                              {col.items.length === 0 ? (
                                <div className="kanban-empty" style={{ padding: '18px 10px' }}>
                                  No items
                                </div>
                              ) : (
                                col.items.map((task) => renderCard(task, false))
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </section>
      )}

      <TaskModal
        open={taskModal.open}
        editingTask={taskModal.task}
        initialSprintId={sprintFilter !== 'all' ? sprintFilter : currentSprint?.sprintId || ''}
        initialAssigneeId={taskModal.assigneeId}
        onClose={() => setTaskModal({ open: false, task: null, assigneeId: '' })}
      />
    </>
  );
}
