import { normalizeStatus } from '../utils/formatters.js';
import { request } from './api.js';

export function normalizeTask(task) {
  if (!task) return null;
  return {
    ...task,
    taskId: Number(task.taskId),
    assignedTo: Number(task.assignedTo || 0),
    assignedFrom: Number(task.assignedFrom || 0),
    sprintId: Number(task.sprintId || 0),
    taskTitle: task.taskTitle || '',
    taskDesc: task.taskDesc || '',
    taskStatus: normalizeStatus(task.taskStatus),
    activeYN: Boolean(task.activeYN),
  };
}

export async function getAllTasks() {
  const data = await request('/tasks/all');
  return Array.isArray(data) ? data.map(normalizeTask) : [];
}

export async function getTaskById(id) {
  const data = await request(`/tasks/${id}`);
  return normalizeTask(data);
}

export async function getTasksByEmployee(employeeId) {
  const data = await request(`/tasks/employee/${employeeId}`);
  return Array.isArray(data) ? data.map(normalizeTask) : [];
}

export async function getTasksBySprint(sprintId) {
  const data = await request(`/tasks/bySprintId/${sprintId}`);
  return Array.isArray(data) ? data.map(normalizeTask) : [];
}

export async function createTask({
  taskTitle,
  taskDesc,
  assignedTo,
  assignedFrom,
  sprintId,
  taskStatus = 'TODO',
  activeYN = true,
}) {
  return request('/tasks/create', {
    method: 'POST',
    body: {
      taskTitle,
      taskDesc: taskDesc || '',
      assignedTo: Number(assignedTo),
      assignedFrom: Number(assignedFrom || assignedTo),
      sprintId: Number(sprintId),
      taskStatus: normalizeStatus(taskStatus),
      activeYN: Boolean(activeYN),
    },
  });
}

export async function updateTask(task) {
  return request('/tasks/update', {
    method: 'PUT',
    body: {
      ...task,
      taskId: Number(task.taskId),
      assignedTo: Number(task.assignedTo),
      assignedFrom: Number(task.assignedFrom || task.assignedTo),
      sprintId: Number(task.sprintId),
      taskStatus: normalizeStatus(task.taskStatus),
      activeYN: Boolean(task.activeYN ?? true),
    },
  });
}

export async function updateTaskStatus(taskId, taskStatus) {
  return request('/tasks/updateStatus', {
    method: 'PUT',
    body: {
      taskId: Number(taskId),
      taskStatus: normalizeStatus(taskStatus),
    },
  });
}

export async function deleteTask(id) {
  return request(`/tasks/delete/${id}`, {
    method: 'DELETE',
  });
}
