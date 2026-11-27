import { normalizeStatus } from '../utils/formatters.js';

function isoDaysOffset(daysOffset, hour = 10) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

function dateDaysOffset(daysOffset) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function createInitialData() {
  return {
    employees: [
      {
        eid: 1,
        ename: 'Harsh Ahuja',
        email: 'harsh@projectdivide.local',
        isAdmin: true,
        currentSprintId: 2,
        password: 'password123',
      },
      {
        eid: 2,
        ename: 'Simran Gurdasani',
        email: 'simran@projectdivide.local',
        isAdmin: false,
        currentSprintId: 2,
        password: 'password123',
      },
      {
        eid: 3,
        ename: 'Aarav Mehta',
        email: 'aarav@projectdivide.local',
        isAdmin: false,
        currentSprintId: 2,
        password: 'password123',
      },
      {
        eid: 4,
        ename: 'Neha Verma',
        email: 'neha@projectdivide.local',
        isAdmin: false,
        currentSprintId: 2,
        password: 'password123',
      },
    ],
    sprints: [
      {
        sprintId: 1,
        sprintTitle: 'Sprint 1 · Foundation',
        sprintDesc: 'Core database schema, API endpoints, and initial authentication flows.',
        startDate: dateDaysOffset(-21),
        endDate: dateDaysOffset(-8),
        activeYN: false,
      },
      {
        sprintId: 2,
        sprintTitle: 'Sprint 2 · Workspace UI',
        sprintDesc: 'Kanban boards, sprint management workflows, and team analytics.',
        startDate: dateDaysOffset(-5),
        endDate: dateDaysOffset(9),
        activeYN: true,
      },
      {
        sprintId: 3,
        sprintTitle: 'Sprint 3 · Reporting & QA',
        sprintDesc: 'Exportable sprint summaries, integration testing, and performance tuning.',
        startDate: dateDaysOffset(10),
        endDate: dateDaysOffset(24),
        activeYN: false,
      },
    ],
    tasks: [
      {
        taskId: 101,
        taskTitle: 'Set up MySQL schema & JPA entities',
        taskDesc: 'Define Employee, Sprint, and Task relationships with repository interfaces.',
        taskStatus: 'DONE',
        assignedTo: 1,
        assignedFrom: 1,
        sprintId: 1,
        activeYN: true,
        createdAt: isoDaysOffset(-20, 9),
        startedAt: isoDaysOffset(-19, 10),
        completedAt: isoDaysOffset(-17, 16),
      },
      {
        taskId: 102,
        taskTitle: 'Configure SMTP onboarding email delivery',
        taskDesc: 'Send generated login credentials when an admin adds a new team member.',
        taskStatus: 'DONE',
        assignedTo: 2,
        assignedFrom: 1,
        sprintId: 1,
        activeYN: true,
        createdAt: isoDaysOffset(-19, 11),
        startedAt: isoDaysOffset(-18, 9),
        completedAt: isoDaysOffset(-15, 14),
      },
      {
        taskId: 103,
        taskTitle: 'Add audit export for historical sprints',
        taskDesc: 'Carry-over item from Sprint 1 awaiting assignment to an upcoming cycle.',
        taskStatus: 'TODO',
        assignedTo: 3,
        assignedFrom: 1,
        sprintId: 1,
        activeYN: true,
        createdAt: isoDaysOffset(-16, 15),
        startedAt: null,
        completedAt: null,
      },
      {
        taskId: 104,
        taskTitle: 'Build light flat design system tokens',
        taskDesc: 'Standardize surface, border, typography, and semantic status variables.',
        taskStatus: 'DONE',
        assignedTo: 2,
        assignedFrom: 1,
        sprintId: 2,
        activeYN: true,
        createdAt: isoDaysOffset(-5, 9),
        startedAt: isoDaysOffset(-5, 11),
        completedAt: isoDaysOffset(-3, 17),
      },
      {
        taskId: 105,
        taskTitle: 'Implement drag-and-drop My Kanban board',
        taskDesc: 'Allow moving tasks across To Do, In Progress, and Done with instant updates.',
        taskStatus: 'IN PROGRESS',
        assignedTo: 1,
        assignedFrom: 1,
        sprintId: 2,
        activeYN: true,
        createdAt: isoDaysOffset(-4, 10),
        startedAt: isoDaysOffset(-3, 9),
        completedAt: null,
      },
      {
        taskId: 106,
        taskTitle: 'Create team swimlane Kanban overview',
        taskDesc: 'Display expandable per-member Kanban lanes for the active sprint.',
        taskStatus: 'IN PROGRESS',
        assignedTo: 3,
        assignedFrom: 1,
        sprintId: 2,
        activeYN: true,
        createdAt: isoDaysOffset(-4, 14),
        startedAt: isoDaysOffset(-2, 10),
        completedAt: null,
      },
      {
        taskId: 107,
        taskTitle: 'Verify sprint start/stop lifecycle',
        taskDesc: 'Ensure active sprint guardrails and employee sprint assignments work cleanly.',
        taskStatus: 'TODO',
        assignedTo: 4,
        assignedFrom: 1,
        sprintId: 2,
        activeYN: true,
        createdAt: isoDaysOffset(-3, 11),
        startedAt: null,
        completedAt: null,
      },
      {
        taskId: 108,
        taskTitle: 'Design analytics KPI summary & charts',
        taskDesc: 'Render status distribution, team workload, duration, and trend charts.',
        taskStatus: 'DONE',
        assignedTo: 4,
        assignedFrom: 1,
        sprintId: 2,
        activeYN: true,
        createdAt: isoDaysOffset(-4, 9),
        startedAt: isoDaysOffset(-4, 13),
        completedAt: isoDaysOffset(-1, 15),
      },
      {
        taskId: 109,
        taskTitle: 'Review backlog carry-over workflow',
        taskDesc: 'Allow moving incomplete history tasks directly into draft or active sprints.',
        taskStatus: 'TODO',
        assignedTo: 1,
        assignedFrom: 1,
        sprintId: 2,
        activeYN: true,
        createdAt: isoDaysOffset(-2, 16),
        startedAt: null,
        completedAt: null,
      },
      {
        taskId: 110,
        taskTitle: 'Write end-to-end API smoke test checklist',
        taskDesc: 'Cover employee creation, sprint updates, and task status transitions.',
        taskStatus: 'TODO',
        assignedTo: 2,
        assignedFrom: 1,
        sprintId: 3,
        activeYN: true,
        createdAt: isoDaysOffset(-1, 12),
        startedAt: null,
        completedAt: null,
      },
    ],
  };
}

let state = createInitialData();

export function resetDemoStore() {
  state = createInitialData();
}

export function getDemoSnapshot() {
  return {
    employees: state.employees.map((e) => ({ ...e })),
    sprints: state.sprints.map((s) => ({ ...s })),
    tasks: state.tasks.map((t) => ({ ...t })),
  };
}

export function demoCreateEmployee({ ename, email, isAdmin }) {
  const nextId = state.employees.reduce((max, e) => Math.max(max, e.eid), 0) + 1;
  state.employees.push({
    eid: nextId,
    ename,
    email,
    isAdmin: Boolean(isAdmin),
    currentSprintId: 0,
    password: 'password123',
  });
}

export function demoEditEmployee({ eid, ename, email, isAdmin, currentSprintId }) {
  state.employees = state.employees.map((e) =>
    e.eid === Number(eid)
      ? {
          ...e,
          ename,
          email,
          isAdmin: Boolean(isAdmin),
          currentSprintId: Number(currentSprintId ?? e.currentSprintId),
        }
      : e
  );
}

export function demoCreateSprint({ sprintTitle, sprintDesc, startDate, endDate }) {
  const nextId = state.sprints.reduce((max, s) => Math.max(max, s.sprintId), 0) + 1;
  state.sprints.push({
    sprintId: nextId,
    sprintTitle,
    sprintDesc: sprintDesc || '',
    startDate,
    endDate,
    activeYN: false,
  });
}

export function demoUpdateSprint(id, { sprintTitle, sprintDesc, startDate, endDate }) {
  state.sprints = state.sprints.map((s) =>
    s.sprintId === Number(id)
      ? { ...s, sprintTitle, sprintDesc: sprintDesc || '', startDate, endDate }
      : s
  );
}

export function demoStartSprint(id) {
  const sid = Number(id);
  state.sprints = state.sprints.map((s) =>
    s.sprintId === sid ? { ...s, activeYN: true } : s
  );
  const assignedIds = new Set();
  state.tasks = state.tasks.map((t) => {
    if (t.sprintId === sid) {
      assignedIds.add(t.assignedTo);
      return {
        ...t,
        taskStatus: 'TODO',
        startedAt: t.startedAt || new Date().toISOString(),
      };
    }
    return t;
  });
  state.employees = state.employees.map((e) =>
    assignedIds.has(e.eid) ? { ...e, currentSprintId: sid } : e
  );
}

export function demoStopSprint(id) {
  const sid = Number(id);
  state.sprints = state.sprints.map((s) =>
    s.sprintId === sid ? { ...s, activeYN: false } : s
  );
}

export function demoDeleteSprint(id) {
  const sid = Number(id);
  state.sprints = state.sprints.filter((s) => s.sprintId !== sid);
  state.tasks = state.tasks.filter((t) => t.sprintId !== sid);
}

export function demoCreateTask({ taskTitle, taskDesc, assignedTo, assignedFrom, sprintId, taskStatus }) {
  const nextId = state.tasks.reduce((max, t) => Math.max(max, t.taskId), 100) + 1;
  const canonical = normalizeStatus(taskStatus);
  const now = new Date().toISOString();
  state.tasks.push({
    taskId: nextId,
    taskTitle,
    taskDesc: taskDesc || '',
    assignedTo: Number(assignedTo),
    assignedFrom: Number(assignedFrom || assignedTo),
    sprintId: Number(sprintId),
    taskStatus: canonical,
    activeYN: true,
    createdAt: now,
    startedAt: canonical === 'TODO' ? now : null,
    completedAt: canonical === 'DONE' ? now : null,
  });
}

export function demoUpdateTask(task) {
  const canonical = normalizeStatus(task.taskStatus);
  const now = new Date().toISOString();
  state.tasks = state.tasks.map((t) =>
    t.taskId === Number(task.taskId)
      ? {
          ...t,
          ...task,
          taskId: Number(task.taskId),
          assignedTo: Number(task.assignedTo),
          assignedFrom: Number(task.assignedFrom || t.assignedFrom),
          sprintId: Number(task.sprintId),
          taskStatus: canonical,
          completedAt: canonical === 'DONE' ? t.completedAt || now : null,
        }
      : t
  );
}

export function demoUpdateTaskStatus(taskId, taskStatus) {
  const canonical = normalizeStatus(taskStatus);
  const now = new Date().toISOString();
  state.tasks = state.tasks.map((t) => {
    if (t.taskId !== Number(taskId)) return t;
    return {
      ...t,
      taskStatus: canonical,
      startedAt: canonical === 'TODO' ? now : t.startedAt || now,
      completedAt: canonical === 'DONE' ? now : null,
    };
  });
}

export function demoDeleteTask(id) {
  state.tasks = state.tasks.filter((t) => t.taskId !== Number(id));
}
