import { request } from './api.js';

export function normalizeEmployee(emp) {
  if (!emp) return null;
  const isAdmin = Boolean(emp.isAdmin ?? emp.admin);
  return {
    ...emp,
    eid: Number(emp.eid),
    ename: emp.ename || '',
    email: emp.email || '',
    currentSprintId: Number(emp.currentSprintId || 0),
    isAdmin,
  };
}

export async function getAllEmployees() {
  const data = await request('/employee/getAllEmployees');
  return Array.isArray(data) ? data.map(normalizeEmployee) : [];
}

export async function getEmployeeById(id) {
  const data = await request(`/employee/${id}`);
  return normalizeEmployee(data);
}

export async function createEmployee({ ename, email, isAdmin, currentSprintId = 0 }) {
  const adminFlag = Boolean(isAdmin);
  return request('/employee/createEmployee', {
    method: 'POST',
    body: {
      ename,
      email,
      isAdmin: adminFlag,
      admin: adminFlag,
      currentSprintId,
    },
  });
}

export async function editEmployee({ eid, ename, email, isAdmin, currentSprintId = 0 }) {
  const adminFlag = Boolean(isAdmin);
  return request('/employee/editEmployee', {
    method: 'PUT',
    body: {
      eid: Number(eid),
      ename,
      email,
      isAdmin: adminFlag,
      admin: adminFlag,
      currentSprintId: Number(currentSprintId || 0),
    },
  });
}

export async function setSprintIdForEmployees(employeeIds, sprintId) {
  const uniqueIds = Array.from(
    new Set((employeeIds || []).map((id) => Number(id)).filter((id) => id > 0))
  );
  if (!uniqueIds.length) return null;

  return request('/employee/setSprintIdForEmployees', {
    method: 'PUT',
    body: {
      sprintId: Number(sprintId),
      employeeIds: uniqueIds,
    },
  });
}
