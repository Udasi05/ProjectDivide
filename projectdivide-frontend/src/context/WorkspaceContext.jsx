import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { categorizeSprints, normalizeStatus } from '../utils/formatters.js';
import * as employeeApi from '../services/employeeService.js';
import * as sprintApi from '../services/sprintService.js';
import * as taskApi from '../services/taskService.js';
import * as demoStore from '../services/demoStore.js';
import { useToast } from './ToastContext.jsx';

const WorkspaceContext = createContext(null);

export function WorkspaceProvider({ children }) {
  const { showToast } = useToast();
  const [employees, setEmployees] = useState([]);
  const [sprints, setSprints] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [backendOnline, setBackendOnline] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const [lastError, setLastError] = useState('');
  const tasksRef = useRef(tasks);
  tasksRef.current = tasks;

  const loadFromBackend = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const [allEmployees, allSprints, allTasks] = await Promise.all([
        employeeApi.getAllEmployees(),
        sprintApi.getAllSprints(),
        taskApi.getAllTasks(),
      ]);
      setEmployees(allEmployees);
      setSprints(allSprints);
      setTasks(allTasks);
      setBackendOnline(true);
      setDemoMode(false);
      setLastError('');
      return true;
    } catch (err) {
      setBackendOnline(false);
      setLastError(err?.message || 'Unable to reach backend server on port 8080.');
      return false;
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  const syncFromDemo = useCallback(() => {
    const snap = demoStore.getDemoSnapshot();
    setEmployees(snap.employees);
    setSprints(snap.sprints);
    setTasks(snap.tasks);
  }, []);

  useEffect(() => {
    loadFromBackend();
  }, [loadFromBackend]);

  const enableDemoMode = useCallback(() => {
    demoStore.resetDemoStore();
    syncFromDemo();
    setDemoMode(true);
    setLoading(false);
    showToast('Sample data mode enabled. Changes are stored in memory only.', 'info');
  }, [syncFromDemo, showToast]);

  const exitDemoMode = useCallback(async () => {
    const ok = await loadFromBackend();
    if (!ok) {
      showToast('Backend is still unavailable on port 8080.', 'warning');
    } else {
      showToast('Connected to live Spring Boot backend.', 'success');
    }
    return ok;
  }, [loadFromBackend, showToast]);

  const refresh = useCallback(async () => {
    if (demoMode) {
      syncFromDemo();
      return true;
    }
    const ok = await loadFromBackend({ silent: true });
    if (!ok) {
      showToast('Could not refresh data from backend.', 'error');
    }
    return ok;
  }, [demoMode, loadFromBackend, showToast, syncFromDemo]);

  const categorized = useMemo(() => categorizeSprints(sprints, tasks), [sprints, tasks]);

  const employeeMap = useMemo(() => {
    const map = new Map();
    for (const emp of employees) {
      map.set(Number(emp.eid), emp);
    }
    return map;
  }, [employees]);

  const sprintMap = useMemo(() => {
    const map = new Map();
    for (const sp of sprints) {
      map.set(Number(sp.sprintId), sp);
    }
    return map;
  }, [sprints]);

  const createTask = useCallback(
    async (payload) => {
      try {
        if (demoMode) {
          demoStore.demoCreateTask(payload);
          syncFromDemo();
        } else {
          await taskApi.createTask(payload);
          await loadFromBackend({ silent: true });
        }
        showToast('Task created.', 'success');
        return true;
      } catch (err) {
        showToast(err?.message || 'Failed to create task.', 'error');
        return false;
      }
    },
    [demoMode, loadFromBackend, showToast, syncFromDemo]
  );

  const updateTask = useCallback(
    async (task) => {
      try {
        if (demoMode) {
          demoStore.demoUpdateTask(task);
          syncFromDemo();
        } else {
          await taskApi.updateTask(task);
          await loadFromBackend({ silent: true });
        }
        showToast('Task updated.', 'success');
        return true;
      } catch (err) {
        showToast(err?.message || 'Failed to update task.', 'error');
        return false;
      }
    },
    [demoMode, loadFromBackend, showToast, syncFromDemo]
  );

  const updateTaskStatus = useCallback(
    async (taskId, nextStatus) => {
      const canonical = normalizeStatus(nextStatus);
      const prevTask = tasksRef.current.find((item) => Number(item.taskId) === Number(taskId));
      const prevStatus = prevTask?.taskStatus;
      setTasks((prev) =>
        prev.map((item) =>
          Number(item.taskId) === Number(taskId)
            ? { ...item, taskStatus: canonical }
            : item
        )
      );

      try {
        if (demoMode) {
          demoStore.demoUpdateTaskStatus(taskId, canonical);
          syncFromDemo();
        } else {
          await taskApi.updateTaskStatus(taskId, canonical);
          await loadFromBackend({ silent: true });
        }
        showToast('Task status updated.', 'success');
        return true;
      } catch (err) {
        if (prevStatus !== undefined) {
          setTasks((prev) =>
            prev.map((item) =>
              Number(item.taskId) === Number(taskId)
                ? { ...item, taskStatus: prevStatus }
                : item
            )
          );
        }
        showToast(err?.message || 'Failed to update task status.', 'error');
        return false;
      }
    },
    [demoMode, loadFromBackend, showToast, syncFromDemo]
  );

  const deleteTask = useCallback(
    async (taskId) => {
      try {
        if (demoMode) {
          demoStore.demoDeleteTask(taskId);
          syncFromDemo();
        } else {
          await taskApi.deleteTask(taskId);
          await loadFromBackend({ silent: true });
        }
        showToast('Task deleted.', 'success');
        return true;
      } catch (err) {
        showToast(err?.message || 'Failed to delete task.', 'error');
        return false;
      }
    },
    [demoMode, loadFromBackend, showToast, syncFromDemo]
  );

  const createSprint = useCallback(
    async (payload) => {
      try {
        if (demoMode) {
          demoStore.demoCreateSprint(payload);
          syncFromDemo();
        } else {
          await sprintApi.createSprint(payload);
          await loadFromBackend({ silent: true });
        }
        showToast('Sprint created.', 'success');
        return true;
      } catch (err) {
        showToast(err?.message || 'Failed to create sprint.', 'error');
        return false;
      }
    },
    [demoMode, loadFromBackend, showToast, syncFromDemo]
  );

  const updateSprint = useCallback(
    async (id, payload) => {
      try {
        if (demoMode) {
          demoStore.demoUpdateSprint(id, payload);
          syncFromDemo();
        } else {
          await sprintApi.updateSprint(id, payload);
          await loadFromBackend({ silent: true });
        }
        showToast('Sprint updated.', 'success');
        return true;
      } catch (err) {
        showToast(err?.message || 'Failed to update sprint.', 'error');
        return false;
      }
    },
    [demoMode, loadFromBackend, showToast, syncFromDemo]
  );

  const startSprint = useCallback(
    async (sprintId) => {
      if (categorized.currentSprint && Number(categorized.currentSprint.sprintId) !== Number(sprintId)) {
        showToast('Stop the active sprint before starting another sprint.', 'warning');
        return false;
      }

      try {
        if (demoMode) {
          demoStore.demoStartSprint(sprintId);
          syncFromDemo();
        } else {
          const sprintTasks = await taskApi.getTasksBySprint(sprintId).catch(() =>
            tasks.filter((t) => Number(t.sprintId) === Number(sprintId))
          );
          await sprintApi.startSprint(sprintId);
          const empIds = (sprintTasks || []).map((t) => t.assignedTo).filter(Boolean);
          if (empIds.length > 0) {
            await employeeApi.setSprintIdForEmployees(empIds, sprintId).catch(() => null);
          }
          await loadFromBackend({ silent: true });
        }
        localStorage.setItem('sprintId', String(sprintId));
        showToast('Sprint started and tasks moved to To Do.', 'success');
        return true;
      } catch (err) {
        showToast(err?.message || 'Failed to start sprint.', 'error');
        return false;
      }
    },
    [categorized.currentSprint, demoMode, loadFromBackend, showToast, syncFromDemo, tasks]
  );

  const stopSprint = useCallback(
    async (sprintId) => {
      try {
        if (demoMode) {
          demoStore.demoStopSprint(sprintId);
          syncFromDemo();
        } else {
          await sprintApi.stopSprint(sprintId);
          await loadFromBackend({ silent: true });
        }
        if (localStorage.getItem('sprintId') === String(sprintId)) {
          localStorage.removeItem('sprintId');
        }
        showToast('Sprint stopped.', 'info');
        return true;
      } catch (err) {
        showToast(err?.message || 'Failed to stop sprint.', 'error');
        return false;
      }
    },
    [demoMode, loadFromBackend, showToast, syncFromDemo]
  );

  const deleteSprint = useCallback(
    async (sprintId) => {
      try {
        if (demoMode) {
          demoStore.demoDeleteSprint(sprintId);
          syncFromDemo();
        } else {
          await sprintApi.deleteSprint(sprintId);
          await loadFromBackend({ silent: true });
        }
        showToast('Sprint deleted.', 'success');
        return true;
      } catch (err) {
        showToast(err?.message || 'Failed to delete sprint.', 'error');
        return false;
      }
    },
    [demoMode, loadFromBackend, showToast, syncFromDemo]
  );

  const createEmployee = useCallback(
    async (payload) => {
      try {
        if (demoMode) {
          demoStore.demoCreateEmployee(payload);
          syncFromDemo();
        } else {
          await employeeApi.createEmployee(payload);
          await loadFromBackend({ silent: true });
        }
        showToast(
          demoMode
            ? 'Employee added to sample workspace.'
            : 'Employee created and login credentials emailed.',
          'success'
        );
        return true;
      } catch (err) {
        showToast(err?.message || 'Failed to create employee.', 'error');
        return false;
      }
    },
    [demoMode, loadFromBackend, showToast, syncFromDemo]
  );

  const editEmployee = useCallback(
    async (payload) => {
      try {
        if (demoMode) {
          demoStore.demoEditEmployee(payload);
          syncFromDemo();
          showToast('Employee updated.', 'success');
          return true;
        }
        await employeeApi.editEmployee(payload);
        await loadFromBackend({ silent: true });
        if (!payload.isAdmin) {
          showToast(
            'Note: Backend /employee/editEmployee only persists updates when the target record is marked as Admin.',
            'warning'
          );
        } else {
          showToast('Employee updated.', 'success');
        }
        return true;
      } catch (err) {
        showToast(err?.message || 'Failed to update employee.', 'error');
        return false;
      }
    },
    [demoMode, loadFromBackend, showToast, syncFromDemo]
  );

  const value = {
    employees,
    sprints,
    tasks,
    employeeMap,
    sprintMap,
    ...categorized,
    loading,
    backendOnline,
    demoMode,
    lastError,
    refresh,
    enableDemoMode,
    exitDemoMode,
    createTask,
    updateTask,
    updateTaskStatus,
    deleteTask,
    createSprint,
    updateSprint,
    startSprint,
    stopSprint,
    deleteSprint,
    createEmployee,
    editEmployee,
  };

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used inside WorkspaceProvider');
  return ctx;
}
