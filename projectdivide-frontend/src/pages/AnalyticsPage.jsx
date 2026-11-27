import { useMemo, useState } from 'react';
import {
  CHART_PALETTE,
  DonutChart,
  HorizontalBarChart,
  MultiLineChart,
  VerticalBarChart,
} from '../components/Charts.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import {
  formatDateInput,
  formatDuration,
  normalizeStatus,
  parseDateValue,
} from '../utils/formatters.js';

export function AnalyticsPage() {
  const { currentUser } = useAuth();
  const { tasks, sprints, employeeMap } = useWorkspace();

  const [scope, setScope] = useState('all'); // 'all' | 'assignedByMe'
  const [sprintFilter, setSprintFilter] = useState('all');

  const scopedTasks = useMemo(() => {
    return tasks.filter((task) => {
      if (scope === 'assignedByMe' && currentUser) {
        if (Number(task.assignedFrom) !== Number(currentUser.eid)) return false;
      }
      if (sprintFilter !== 'all' && Number(task.sprintId) !== Number(sprintFilter)) {
        return false;
      }
      return true;
    });
  }, [tasks, scope, currentUser, sprintFilter]);

  const statusData = useMemo(() => {
    let todo = 0;
    let inProgress = 0;
    let done = 0;
    for (const t of scopedTasks) {
      const st = normalizeStatus(t.taskStatus);
      if (st === 'IN PROGRESS') inProgress += 1;
      else if (st === 'DONE') done += 1;
      else todo += 1;
    }
    return [
      { name: 'To Do', value: todo, color: '#64748B' },
      { name: 'In Progress', value: inProgress, color: '#2563EB' },
      { name: 'Done', value: done, color: '#10B981' },
    ];
  }, [scopedTasks]);

  const tasksPerEmployeeData = useMemo(() => {
    const counts = new Map();
    for (const t of scopedTasks) {
      const emp = employeeMap.get(Number(t.assignedTo));
      const label = emp ? emp.ename : `User #${t.assignedTo}`;
      counts.set(label, (counts.get(label) || 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [scopedTasks, employeeMap]);

  const durationItems = useMemo(() => {
    return scopedTasks
      .map((t) => {
        if (normalizeStatus(t.taskStatus) !== 'DONE' || !t.completedAt) return null;
        const end = parseDateValue(t.completedAt);
        const start = parseDateValue(t.startedAt) || parseDateValue(t.createdAt);
        if (!end || !start) return null;
        const diffMs = Math.max(0, end.getTime() - start.getTime());
        return {
          name: t.taskTitle,
          ms: diffMs,
          value: Math.max(0.1, diffMs / (1000 * 60 * 60)),
          label: formatDuration(diffMs),
        };
      })
      .filter(Boolean)
      .sort((a, b) => b.ms - a.ms)
      .slice(0, 8);
  }, [scopedTasks]);

  const timeSeries = useMemo(() => {
    const dateSet = new Set();
    const byEmployee = new Map();

    for (const t of scopedTasks) {
      const parsed = parseDateValue(t.createdAt) || parseDateValue(t.startedAt);
      if (!parsed) continue;
      const dateStr = formatDateInput(parsed);
      if (!dateStr) continue;
      dateSet.add(dateStr);

      const emp = employeeMap.get(Number(t.assignedTo));
      const empName = emp ? emp.ename : `User #${t.assignedTo}`;
      if (!byEmployee.has(empName)) byEmployee.set(empName, new Map());
      const empDates = byEmployee.get(empName);
      empDates.set(dateStr, (empDates.get(dateStr) || 0) + 1);
    }

    const dates = Array.from(dateSet).sort();
    const series = Array.from(byEmployee.entries()).map(([name, counts], idx) => ({
      name,
      color: CHART_PALETTE[idx % CHART_PALETTE.length],
      points: dates.map((d) => ({ date: d, value: counts.get(d) || 0 })),
    }));

    return { dates, series };
  }, [scopedTasks, employeeMap]);

  const doneCount = statusData[2].value;
  const completionRate = scopedTasks.length
    ? Math.round((doneCount / scopedTasks.length) * 100)
    : 0;
  const activeMembersCount = tasksPerEmployeeData.length;
  const avgDurationMs = durationItems.length
    ? durationItems.reduce((sum, item) => sum + item.ms, 0) / durationItems.length
    : null;

  return (
    <>
      <div className="page-toolbar">
        <div className="filter-bar">
          <div className="segmented-control" role="tablist" aria-label="Analytics task scope">
            <button
              type="button"
              role="tab"
              aria-selected={scope === 'all'}
              className={`segmented-btn ${scope === 'all' ? 'active' : ''}`}
              onClick={() => setScope('all')}
            >
              All Workspace Tasks
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={scope === 'assignedByMe'}
              className={`segmented-btn ${scope === 'assignedByMe' ? 'active' : ''}`}
              onClick={() => setScope('assignedByMe')}
            >
              Assigned by Me
            </button>
          </div>

          <select
            aria-label="Filter analytics by sprint"
            className="select-control"
            value={sprintFilter}
            onChange={(e) => setSprintFilter(e.target.value)}
          >
            <option value="all">All Sprints</option>
            {sprints.map((sp) => (
              <option key={sp.sprintId} value={String(sp.sprintId)}>
                {sp.sprintTitle}
              </option>
            ))}
          </select>
        </div>
      </div>

      <section className="kpi-grid">
        <article className="kpi-card">
          <div className="kpi-label">
            <span>Tasks in Scope</span>
            <span className="kpi-bar" style={{ backgroundColor: '#2563EB' }} />
          </div>
          <strong className="kpi-value">{scopedTasks.length}</strong>
          <span className="kpi-detail">Included in current analytics</span>
        </article>

        <article className="kpi-card">
          <div className="kpi-label">
            <span>Completion Rate</span>
            <span className="kpi-bar" style={{ backgroundColor: '#10B981' }} />
          </div>
          <strong className="kpi-value">{completionRate}%</strong>
          <span className="kpi-detail">{doneCount} tasks completed</span>
        </article>

        <article className="kpi-card">
          <div className="kpi-label">
            <span>Contributors</span>
            <span className="kpi-bar" style={{ backgroundColor: '#0D9488' }} />
          </div>
          <strong className="kpi-value">{activeMembersCount}</strong>
          <span className="kpi-detail">Team members with assigned tasks</span>
        </article>

        <article className="kpi-card">
          <div className="kpi-label">
            <span>Avg Completion Time</span>
            <span className="kpi-bar" style={{ backgroundColor: '#D97706' }} />
          </div>
          <strong className="kpi-value">
            {avgDurationMs !== null ? formatDuration(avgDurationMs) : '—'}
          </strong>
          <span className="kpi-detail">
            {durationItems.length
              ? `Based on ${durationItems.length} completed tasks`
              : 'No completed durations yet'}
          </span>
        </article>
      </section>

      <section className="charts-grid">
        <article className="chart-card">
          <div className="chart-head">
            <div>
              <h3>Task Status Distribution</h3>
              <p>Share of To Do, In Progress, and Done work items</p>
            </div>
          </div>
          <DonutChart results={statusData} />
        </article>

        <article className="chart-card">
          <div className="chart-head">
            <div>
              <h3>Tasks per Employee</h3>
              <p>Workload balance across team members</p>
            </div>
          </div>
          <VerticalBarChart results={tasksPerEmployeeData} />
        </article>

        <article className="chart-card">
          <div className="chart-head">
            <div>
              <h3>Task Completion Duration</h3>
              <p>Elapsed time from start to completion</p>
            </div>
          </div>
          <HorizontalBarChart results={durationItems} />
        </article>

        <article className="chart-card">
          <div className="chart-head">
            <div>
              <h3>Tasks Created Over Time</h3>
              <p>Daily task assignments per team member</p>
            </div>
          </div>
          <MultiLineChart dates={timeSeries.dates} series={timeSeries.series} />
        </article>
      </section>
    </>
  );
}
