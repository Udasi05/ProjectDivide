import { useEffect, useState } from 'react';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import { Modal } from './Modal.jsx';

export function EmployeeModal({ open, onClose, editingEmployee = null }) {
  const { createEmployee, editEmployee, demoMode } = useWorkspace();

  const [form, setForm] = useState({
    ename: '',
    email: '',
    isAdmin: false,
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    if (editingEmployee) {
      setForm({
        ename: editingEmployee.ename || '',
        email: editingEmployee.email || '',
        isAdmin: Boolean(editingEmployee.isAdmin),
      });
    } else {
      setForm({
        ename: '',
        email: '',
        isAdmin: false,
      });
    }
  }, [open, editingEmployee]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.ename.trim()) {
      setError('Full name is required.');
      return;
    }
    if (!form.email.trim() || !form.email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    setError('');

    const ok = editingEmployee
      ? await editEmployee({
          eid: editingEmployee.eid,
          ename: form.ename.trim(),
          email: form.email.trim(),
          isAdmin: form.isAdmin,
          currentSprintId: editingEmployee.currentSprintId || 0,
        })
      : await createEmployee({
          ename: form.ename.trim(),
          email: form.email.trim(),
          isAdmin: form.isAdmin,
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
      title={editingEmployee ? `Edit Employee · ${editingEmployee.ename}` : 'Add Team Member'}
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
            form="employee-modal-form"
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting ? 'Saving…' : editingEmployee ? 'Save Changes' : 'Add Employee'}
          </button>
        </>
      }
    >
      <form id="employee-modal-form" onSubmit={handleSubmit} className="login-form">
        {error && <div className="alert-box">{error}</div>}

        {!editingEmployee && !demoMode && (
          <div className="alert-box info">
            The backend generates an initial password and emails login credentials to this address.
          </div>
        )}

        <div className="form-field">
          <label className="form-label" htmlFor="emp-name">
            Full name
          </label>
          <input
            id="emp-name"
            className="input-control"
            placeholder="e.g. Priya Sharma"
            value={form.ename}
            onChange={(e) => setForm((prev) => ({ ...prev, ename: e.target.value }))}
            required
          />
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="emp-email">
            Email address
          </label>
          <input
            id="emp-email"
            type="email"
            className="input-control"
            placeholder="name@company.com"
            value={form.email}
            onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
            required
          />
        </div>

        <label className="checkbox-row" htmlFor="emp-admin">
          <input
            id="emp-admin"
            type="checkbox"
            checked={form.isAdmin}
            onChange={(e) => setForm((prev) => ({ ...prev, isAdmin: e.target.checked }))}
          />
          <div>
            <strong style={{ display: 'block', fontSize: '13.5px', color: 'var(--text-primary)' }}>
              Administrator privileges
            </strong>
            <span className="form-hint">
              Admins can add or update team members and manage workspace sprints.
            </span>
          </div>
        </label>
      </form>
    </Modal>
  );
}
