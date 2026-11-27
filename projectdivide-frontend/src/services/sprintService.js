import { ApiError, request } from './api.js';

export function normalizeSprint(sprint) {
  if (!sprint) return null;
  return {
    ...sprint,
    sprintId: Number(sprint.sprintId),
    sprintTitle: sprint.sprintTitle || '',
    sprintDesc: sprint.sprintDesc || '',
    activeYN: Boolean(sprint.activeYN),
  };
}

export async function getAllSprints() {
  const data = await request('/sprint/getAllSprints');
  return Array.isArray(data) ? data.map(normalizeSprint) : [];
}

export async function getActiveSprint() {
  try {
    const data = await request('/sprint/getActiveSprint');
    return normalizeSprint(data);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      return null;
    }
    throw err;
  }
}

export async function createSprint({ sprintTitle, sprintDesc, startDate, endDate }) {
  return request('/sprint/createSprint', {
    method: 'POST',
    body: {
      sprintTitle,
      sprintDesc: sprintDesc || '',
      startDate,
      endDate,
      activeYN: false,
    },
  });
}

export async function updateSprint(id, { sprintTitle, sprintDesc, startDate, endDate, activeYN }) {
  return request(`/sprint/updateSprint/${id}`, {
    method: 'PUT',
    body: {
      sprintId: Number(id),
      sprintTitle,
      sprintDesc: sprintDesc || '',
      startDate,
      endDate,
      activeYN: Boolean(activeYN),
    },
  });
}

export async function startSprint(id) {
  return request(`/sprint/startSprint/${id}`, {
    method: 'PUT',
  });
}

export async function stopSprint(id) {
  return request(`/sprint/stopSprint/${id}`, {
    method: 'PUT',
  });
}

export async function deleteSprint(id) {
  return request(`/sprint/deleteSprint/${id}`, {
    method: 'DELETE',
  });
}
