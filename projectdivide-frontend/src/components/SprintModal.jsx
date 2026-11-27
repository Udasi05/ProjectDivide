import { useEffect, useState } from 'react';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import { formatDateInput, stripHtml } from '../utils/formatters.js';
import { Modal } from './Modal.jsx';

export function SprintModal({ open, onClose, editingSprint = null }) {
  const { createSprint, updateSprint } = useWorkspace();

  const [form, setForm] = useState({
    sprintTitle: '',
    startDate: '',
    endDate: '',
    sprintDesc: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    if (editingSprint) {
      setForm({
        sprintTitle: editingSprint.sprintTitle || '',
        startDate: formatDateInput(editingSprint.startDate),
        endDate: formatDateInput(editingSprint.endDate),
        sprintDesc: stripHtml(editingSprint.sprintDesc || ''),
      });
    } else {
      const today = new Date();
      const twoWeeks = new Date();
      twoWeeks.setDate(today.getDate() + 14);
      setForm({
        sprintTitle: '',
        startDate: formatDateInput(today),
        endDate: formatDateInput(twoWeeks),
        sprintDesc: '',
      });
    }
  }, [open, editingSprint]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.sprintTitle.trim()) {
      setError('Sprint title is required.');
      return;
    }
    if (!form.startDate || !form.endDate) {
      setError('Start and end dates are required.');
      return;
    }
    if (form.endDate < form.startDate) {
      setError('End date must be on or after the start date.');
      return;
    }

    setSubmitting(true);
    setError('');

    const payload = {
      sprintTitle: form.sprintTitle.trim(),
      startDate: form.startDate,
      endDate: form.endDate,
      sprintDesc: form.sprintDesc.trim(),
      activeYN: Boolean(editingSprint?.activeYN),
    };

    const ok = editingSprint
      ? await updateSprint(editingSprint.sprintId, payload)
      : await createSprint(payload);

    setSubmitting(false);
    if (ok) {
      onClose();
    }
  };

  return (
    <Modal
      open={open}
      onClose={submitting ? undefined : onClose}
      title={editingSprint ? `Edit Sprint · ${editingSprint.sprintTitle}` : 'Create New Sprint'}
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
            form="sprint-modal-form"
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting ? 'Saving…' : editingSprint ? 'Save Sprint' : 'Create Sprint'}
          </button>
        </>
      }
    >
      <form id="sprint-modal-form" onSubmit={handleSubmit} className="login-form">
        {error && <div className="alert-box">{error}</div>}

        <div className="form-field">
          <label className="form-label" htmlFor="sprint-title">
            Sprint title
          </label>
          <input
            id="sprint-title"
            className="input-control"
            placeholder="e.g. Sprint 4 · Customer Portal"
            value={form.sprintTitle}
            onChange={(e) => setForm((prev) => ({ ...prev, sprintTitle: e.target.value }))}
            required
          />
        </div>

        <div className="form-row">
          <div className="form-field">
            <label className="form-label" htmlFor="sprint-start">
              Start date
            </label>
            <input
              id="sprint-start"
              type="date"
              className="input-control"
              value={form.startDate}
              onChange={(e) => setForm((prev) => ({ ...prev, startDate: e.target.value }))}
              required
            />
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="sprint-end">
              End date
            </label>
            <input
              id="sprint-end"
              type="date"
              className="input-control"
              value={form.endDate}
              onChange={(e) => setForm((prev) => ({ ...prev, endDate: e.target.value }))}
              required
            />
          </div>
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="sprint-desc">
            Sprint goal & description
          </label>
          <textarea
            id="sprint-desc"
            className="textarea-control"
            rows={4}
            placeholder="Outline the sprint goals and deliverables…"
            value={form.sprintDesc}
            onChange={(e) => setForm((prev) => ({ ...prev, sprintDesc: e.target.value }))}
          />
        </div>
      </form>
    </Modal>
  );
}
