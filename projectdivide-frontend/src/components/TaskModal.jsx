import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import { TASK_STATUSES, normalizeStatus, statusLabel, stripHtml } from '../utils/formatters.js';
import { Modal } from './Modal.jsx';

export function TaskModal({
  open,
  onClose,
  editingTask = null,
  initialSprintId = '',
  initialAssigneeId = '',
}) {
  const { employees, sprints, currentSprint, createTask, updateTask } = useWorkspace();
  const { currentUser } = useAuth();

  const [form, setForm] = useState({
    taskTitle: '',
    taskDesc: '',
    sprintId: '',
    assignedTo: '',
    taskStatus: 'TODO',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const initKeyRef = useRef(null);

  useEffect(() => {
    if (!open) {
      initKeyRef.current = null;
      return;
    }
    const key = editingTask
      ? `edit-${editingTask.taskId}`
      : `new-${initialSprintId}-${initialAssigneeId}`;
    if (initKeyRef.current === key) return;
    initKeyRef.current = key;

    setError('');
    if (editingTask) {
      setForm({
        taskTitle: editingTask.taskTitle || '',
        taskDesc: stripHtml(editingTask.taskDesc || ''),
        sprintId: editingTask.sprintId ? String(editingTask.sprintId) : '',
        assignedTo: editingTask.assignedTo ? String(editingTask.assignedTo) : '',
        taskStatus: normalizeStatus(editingTask.taskStatus),
      });
    } else {
      const defaultSprint =
        initialSprintId ||
        currentSprint?.sprintId ||
        sprints[0]?.sprintId ||
        '';
      const defaultAssignee =
        initialAssigneeId ||
        currentUser?.eid ||
        employees[0]?.eid ||
        '';

      setForm({
        taskTitle: '',
        taskDesc: '',
        sprintId: defaultSprint ? String(defaultSprint) : '',
        assignedTo: defaultAssignee ? String(defaultAssignee) : '',
        taskStatus: 'TODO',
      });
    }
  }, [open, editingTask, initialSprintId, initialAssigneeId, currentSprint, sprints, currentUser, employees]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.taskTitle.trim()) {
      setError('Task title is required.');
      return;
    }
    if (!form.sprintId) {
      setError('Please select a sprint for this task.');
      return;
    }
    if (!form.assignedTo) {
      setError('Please assign this task to a team member.');
      return;
    }

    setSubmitting(true);
    setError('');

    const assignedFromId =
      editingTask?.assignedFrom ||
      currentUser?.eid ||
      employees.find((emp) => emp.isAdmin)?.eid ||
      Number(form.assignedTo);

    const ok = editingTask
      ? await updateTask({
          ...editingTask,
          taskTitle: form.taskTitle.trim(),
          taskDesc: form.taskDesc.trim(),
          sprintId: Number(form.sprintId),
          assignedTo: Number(form.assignedTo),
          assignedFrom: Number(assignedFromId),
          taskStatus: normalizeStatus(form.taskStatus),
          activeYN: true,
        })
      : await createTask({
          taskTitle: form.taskTitle.trim(),
          taskDesc: form.taskDesc.trim(),
          sprintId: Number(form.sprintId),
          assignedTo: Number(form.assignedTo),
          assignedFrom: Number(assignedFromId),
          taskStatus: normalizeStatus(form.taskStatus),
          activeYN: true,
        });

    setSubmitting(false);
    if (ok) {
      onClose();
    }
  };

  return (
    <Modal
      open={open}
      onClose={submitting ? undefined : onClose}
      title={editingTask ? `Edit Task · #${editingTask.taskId}` : 'Create New Task'}
      footer={
        <>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={submitting}
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="submit"
            form="task-modal-form"
            className="btn btn-primary"
            disabled={submitting || sprints.length === 0 || employees.length === 0}
          >
            {submitting ? 'Saving…' : editingTask ? 'Save Changes' : 'Create Task'}
          </button>
        </>
      }
    >
      <form id="task-modal-form" onSubmit={handleSubmit} className="login-form">
        {(sprints.length === 0 || employees.length === 0) && (
          <div className="alert-box">
            {sprints.length === 0
              ? 'Create at least one sprint before creating a task.'
              : 'Add at least one employee before assigning a task.'}
          </div>
        )}
        {error && <div className="alert-box">{error}</div>}

        <div className="form-field">
          <label className="form-label" htmlFor="task-title">
            Task title
          </label>
          <input
            id="task-title"
            className="input-control"
            placeholder="e.g. Implement sprint analytics summary"
            value={form.taskTitle}
            onChange={(e) => setForm((prev) => ({ ...prev, taskTitle: e.target.value }))}
            required
          />
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="task-desc">
            Description
          </label>
          <textarea
            id="task-desc"
            className="textarea-control"
            rows={4}
            placeholder="Describe acceptance criteria, scope, or implementation notes…"
            value={form.taskDesc}
            onChange={(e) => setForm((prev) => ({ ...prev, taskDesc: e.target.value }))}
          />
        </div>

        <div className="form-row">
          <div className="form-field">
            <label className="form-label" htmlFor="task-sprint">
              Sprint
            </label>
            <select
              id="task-sprint"
              className="select-control full"
              value={form.sprintId}
              onChange={(e) => setForm((prev) => ({ ...prev, sprintId: e.target.value }))}
              required
            >
              <option value="">Select a sprint</option>
              {sprints.map((sprint) => (
                <option key={sprint.sprintId} value={sprint.sprintId}>
                  {sprint.sprintTitle}
                  {sprint.activeYN ? ' (Active)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="task-assignee">
              Assign to
            </label>
            <select
              id="task-assignee"
              className="select-control full"
              value={form.assignedTo}
              onChange={(e) => setForm((prev) => ({ ...prev, assignedTo: e.target.value }))}
              required
            >
              <option value="">Select a team member</option>
              {employees.map((emp) => (
                <option key={emp.eid} value={emp.eid}>
                  {emp.ename}
                  {emp.isAdmin ? ' (Admin)' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="task-status">
            Status
          </label>
          <select
            id="task-status"
            className="select-control full"
            value={form.taskStatus}
            onChange={(e) => setForm((prev) => ({ ...prev, taskStatus: e.target.value }))}
          >
            {TASK_STATUSES.map((status) => (
              <option key={status} value={status}>
                {statusLabel(status)}
              </option>
            ))}
          </select>
        </div>
      </form>
    </Modal>
  );
}
