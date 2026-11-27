export const TASK_STATUSES = ['TODO', 'IN PROGRESS', 'DONE'];

export function normalizeStatus(status) {
  const raw = String(status || 'TODO')
    .trim()
    .toUpperCase()
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ');

  if (raw === 'IN PROGRESS' || raw === 'INPROGRESS') {
    return 'IN PROGRESS';
  }
  if (raw === 'DONE' || raw === 'COMPLETED') {
    return 'DONE';
  }
  return 'TODO';
}

export function statusLabel(status) {
  const canonical = normalizeStatus(status);
  if (canonical === 'IN PROGRESS') return 'In Progress';
  if (canonical === 'DONE') return 'Done';
  return 'To Do';
}

export function statusKey(status) {
  const canonical = normalizeStatus(status);
  if (canonical === 'IN PROGRESS') return 'in-progress';
  if (canonical === 'DONE') return 'done';
  return 'todo';
}

export function stripHtml(value) {
  if (!value) return '';
  const str = String(value);
  if (typeof DOMParser !== 'undefined') {
    try {
      const doc = new DOMParser().parseFromString(str, 'text/html');
      return (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
    } catch {
      // Fallback below
    }
  }
  return str
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getInitials(name) {
  const cleaned = String(name || '').trim();
  if (!cleaned) return 'U';
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function parseDateValue(value) {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  const str = String(value).trim();
  // LocalDate ISO string (YYYY-MM-DD) parsed as local midnight to avoid UTC off-by-one shifts
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    const [y, m, d] = str.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  const parsed = new Date(str);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatDate(value) {
  const d = parseDateValue(value);
  if (!d) return '—';
  return new Intl.DateTimeFormat('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

export function formatDateInput(value) {
  const d = parseDateValue(value);
  if (!d) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatDateRange(startDate, endDate) {
  if (!startDate && !endDate) return 'Dates not set';
  return `${formatDate(startDate)} – ${formatDate(endDate)}`;
}

export function getDurationDays(startDate, endDate) {
  const start = parseDateValue(startDate);
  const end = parseDateValue(endDate);
  if (!start || !end) return 0;
  const diffMs = Math.abs(end.getTime() - start.getTime());
  return Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

export function formatTaskKey(taskId, sprintTitle) {
  const num = Number(taskId || 0);
  const padded = String(num).padStart(3, '0');
  if (sprintTitle) {
    const prefix = sprintTitle
      .trim()
      .split(/\s+/)[0]
      .replace(/[^A-Za-z0-9]/g, '')
      .slice(0, 4)
      .toUpperCase();
    if (prefix) return `${prefix}-${num}`;
  }
  return `TASK-${padded}`;
}

export function formatDuration(ms) {
  if (!Number.isFinite(ms) || ms < 0) return '—';
  const totalMinutes = Math.round(ms / (1000 * 60));
  if (totalMinutes < 60) return `${totalMinutes}m`;
  const hours = ms / (1000 * 60 * 60);
  if (hours < 24) return `${hours.toFixed(1)}h`;
  const days = hours / 24;
  return `${days.toFixed(1)}d`;
}

export function categorizeSprints(sprints = [], tasks = []) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const enrichedSprints = sprints.map((sprint) => {
    const sprintTasks = tasks.filter((t) => Number(t.sprintId) === Number(sprint.sprintId));
    return {
      ...sprint,
      activeYN: Boolean(sprint.activeYN),
      taskList: sprintTasks,
    };
  });

  const activeSprints = [];
  const historySprints = [];
  const draftSprints = [];

  for (const sprint of enrichedSprints) {
    if (sprint.activeYN) {
      activeSprints.push(sprint);
      continue;
    }

    const endDate = parseDateValue(sprint.endDate);
    if (endDate) {
      endDate.setHours(0, 0, 0, 0);
      if (endDate < today) {
        historySprints.push(sprint);
        continue;
      }
    }

    draftSprints.push(sprint);
  }

  const sprintIds = new Set(enrichedSprints.map((s) => Number(s.sprintId)));
  const backlogTasks = [];

  for (const sprint of historySprints) {
    for (const task of sprint.taskList) {
      if (normalizeStatus(task.taskStatus) !== 'DONE') {
        backlogTasks.push({
          ...task,
          sprintTitle: sprint.sprintTitle,
        });
      }
    }
  }

  for (const task of tasks) {
    if (!sprintIds.has(Number(task.sprintId)) && normalizeStatus(task.taskStatus) !== 'DONE') {
      backlogTasks.push({
        ...task,
        sprintTitle: '',
      });
    }
  }

  return {
    allSprints: enrichedSprints,
    activeSprints,
    currentSprint: activeSprints[0] || null,
    historySprints,
    draftSprints,
    backlogTasks,
  };
}
