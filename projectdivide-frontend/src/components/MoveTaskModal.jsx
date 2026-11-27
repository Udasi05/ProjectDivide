import { useEffect, useRef, useState } from 'react';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import { formatDateRange } from '../utils/formatters.js';
import { Modal } from './Modal.jsx';

export function MoveTaskModal({ open, task, onClose }) {
  const { activeSprints, draftSprints, sprints, updateTask } = useWorkspace();
  const candidateSprints = [...activeSprints, ...draftSprints];
  const targetOptions = candidateSprints.length > 0 ? candidateSprints : sprints;

  const [sprintId, setSprintId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const initTaskIdRef = useRef(null);

  useEffect(() => {
    if (!open || !task) {
      initTaskIdRef.current = null;
      return;
    }
    if (initTaskIdRef.current === task.taskId) return;
    initTaskIdRef.current = task.taskId;
    const preferred = targetOptions.find((s) => Number(s.sprintId) !== Number(task.sprintId));
    setSprintId(preferred ? String(preferred.sprintId) : targetOptions[0] ? String(targetOptions[0].sprintId) : '');
  }, [open, task, sprints]);

  const handleMove = async (e) => {
    e.preventDefault();
    if (!task || !sprintId) return;
    setSubmitting(true);
    const ok = await updateTask({
      ...task,
      sprintId: Number(sprintId),
      taskStatus: 'TODO',
      activeYN: true,
    });
    setSubmitting(false);
    if (ok) onClose();
  };

  return (
    <Modal
      open={open && Boolean(task)}
      onClose={submitting ? undefined : onClose}
      title="Move Task to Sprint"
      size="sm"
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
            form="move-task-form"
            className="btn btn-primary"
            disabled={submitting || !sprintId}
          >
            {submitting ? 'Moving…' : 'Move Task'}
          </button>
        </>
      }
    >
      <form id="move-task-form" onSubmit={handleMove} className="login-form">
        <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)' }}>
          Move <strong style={{ color: 'var(--text-primary)' }}>{task?.taskTitle}</strong> into an active or planned sprint. Its status will be reset to To Do.
        </p>

        <div className="form-field">
          <label className="form-label" htmlFor="move-sprint-select">
            Destination sprint
          </label>
          <select
            id="move-sprint-select"
            className="select-control full"
            value={sprintId}
            onChange={(e) => setSprintId(e.target.value)}
            required
          >
            <option value="">Select a sprint</option>
            {targetOptions.map((sprint) => (
              <option key={sprint.sprintId} value={sprint.sprintId}>
                {sprint.sprintTitle} ({sprint.activeYN ? 'Active' : 'Draft'} · {formatDateRange(sprint.startDate, sprint.endDate)})
              </option>
            ))}
          </select>
        </div>
      </form>
    </Modal>
  );
}
