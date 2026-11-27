import { useState } from 'react';

export const CHART_PALETTE = [
  '#2563EB',
  '#0D9488',
  '#D97706',
  '#4F46E5',
  '#059669',
  '#DC2626',
];

function EmptyChart({ message }) {
  return (
    <div
      style={{
        height: '220px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: '1px dashed var(--border)',
        borderRadius: 'var(--radius-md)',
        color: 'var(--text-muted)',
        fontSize: '13px',
      }}
    >
      {message}
    </div>
  );
}

export function DonutChart({ results = [] }) {
  const [hovered, setHovered] = useState(null);
  const total = results.reduce((sum, item) => sum + item.value, 0);

  if (total === 0) {
    return <EmptyChart message="No task status data available for this selection." />;
  }

  const size = 180;
  const center = size / 2;
  const radius = 66;
  const strokeWidth = 26;
  const circumference = 2 * Math.PI * radius;

  let cumulativePercent = 0;
  const segments = results
    .filter((item) => item.value > 0)
    .map((item, idx) => {
      const percent = item.value / total;
      const dashLength = percent * circumference;
      const offset = -cumulativePercent * circumference;
      cumulativePercent += percent;
      return {
        ...item,
        color: item.color || CHART_PALETTE[idx % CHART_PALETTE.length],
        dashArray: `${dashLength} ${circumference - dashLength}`,
        dashOffset: offset,
        percent: Math.round(percent * 100),
      };
    });

  const activeItem = hovered !== null ? segments.find((s) => s.name === hovered) : null;

  return (
    <div className="donut-wrap">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Task status distribution">
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="#F1F5F9"
          strokeWidth={strokeWidth}
        />
        <g transform={`rotate(-90 ${center} ${center})`}>
          {segments.map((seg) => (
            <circle
              key={seg.name}
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth={hovered === seg.name ? strokeWidth + 4 : strokeWidth}
              strokeDasharray={seg.dashArray}
              strokeDashoffset={seg.dashOffset}
              style={{ transition: 'stroke-width 0.15s ease', cursor: 'pointer' }}
              onMouseEnter={() => setHovered(seg.name)}
              onMouseLeave={() => setHovered(null)}
            />
          ))}
        </g>
        <text
          x={center}
          y={center - 4}
          textAnchor="middle"
          fontSize="24"
          fontWeight="700"
          fill="#0F172A"
        >
          {activeItem ? activeItem.value : total}
        </text>
        <text
          x={center}
          y={center + 16}
          textAnchor="middle"
          fontSize="11.5"
          fontWeight="600"
          fill="#64748B"
        >
          {activeItem ? activeItem.name : 'Total Tasks'}
        </text>
      </svg>

      <div className="chart-legend">
        {results.map((item, idx) => {
          const color = item.color || CHART_PALETTE[idx % CHART_PALETTE.length];
          const pct = total ? Math.round((item.value / total) * 100) : 0;
          return (
            <div
              key={item.name}
              className="legend-item"
              style={{
                cursor: 'pointer',
                fontWeight: hovered === item.name ? 700 : 500,
                color: hovered === item.name ? 'var(--text-primary)' : 'var(--text-secondary)',
              }}
              onMouseEnter={() => setHovered(item.name)}
              onMouseLeave={() => setHovered(null)}
            >
              <span className="legend-swatch" style={{ backgroundColor: color }} />
              <span>
                {item.name}: <strong>{item.value}</strong> ({pct}%)
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function VerticalBarChart({ results = [], valueSuffix = '' }) {
  const [hovered, setHovered] = useState(null);

  if (!results.length) {
    return <EmptyChart message="No employee workload data available." />;
  }

  const width = 460;
  const height = 240;
  const pad = { top: 24, right: 16, bottom: 44, left: 36 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxVal = Math.max(1, ...results.map((r) => r.value));
  const yTicks = Array.from(new Set([0, Math.ceil(maxVal / 2), maxVal]));
  const barSlot = plotW / results.length;
  const barWidth = Math.min(44, Math.max(18, barSlot * 0.56));

  const formatBarLabel = (name) => {
    const clean = String(name || '').trim();
    if (clean.length <= 13) return clean;
    const parts = clean.split(/\s+/);
    if (parts.length >= 2) {
      const compact = `${parts[0]} ${parts[parts.length - 1][0]}.`;
      if (compact.length <= 13) return compact;
    }
    return `${clean.slice(0, 12)}…`;
  };

  return (
    <div className="chart-svg-wrap">
      <svg className="chart-svg" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Tasks per employee">
        {yTicks.map((tick) => {
          const y = pad.top + plotH - (tick / maxVal) * plotH;
          return (
            <g key={tick}>
              <line x1={pad.left} y1={y} x2={width - pad.right} y2={y} stroke="#E2E8F0" strokeWidth="1" />
              <text x={pad.left - 8} y={y + 4} textAnchor="end" fontSize="11" fill="#64748B">
                {tick}
              </text>
            </g>
          );
        })}

        {results.map((item, idx) => {
          const barH = (item.value / maxVal) * plotH;
          const x = pad.left + idx * barSlot + (barSlot - barWidth) / 2;
          const y = pad.top + plotH - barH;
          const isHover = hovered === idx;
          const shortName = formatBarLabel(item.name);
          return (
            <g
              key={item.name}
              style={{ cursor: 'pointer' }}
              onMouseEnter={() => setHovered(idx)}
              onMouseLeave={() => setHovered(null)}
            >
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={Math.max(2, barH)}
                rx="4"
                fill={isHover ? '#1D4ED8' : '#2563EB'}
              />
              <text
                x={x + barWidth / 2}
                y={y - 6}
                textAnchor="middle"
                fontSize="11.5"
                fontWeight="700"
                fill={isHover ? '#0F172A' : '#475569'}
              >
                {item.value}
                {valueSuffix}
              </text>
              <text
                x={x + barWidth / 2}
                y={pad.top + plotH + 18}
                textAnchor="middle"
                fontSize="11"
                fill="#475569"
              >
                {shortName}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function HorizontalBarChart({ results = [] }) {
  const [hovered, setHovered] = useState(null);

  if (!results.length) {
    return <EmptyChart message="Complete tasks with start and end timestamps to see completion durations." />;
  }

  const rowHeight = 36;
  const pad = { top: 10, right: 64, bottom: 16, left: 132 };
  const width = 460;
  const height = Math.max(150, pad.top + pad.bottom + results.length * rowHeight);
  const plotW = width - pad.left - pad.right;
  const maxVal = Math.max(0.1, ...results.map((r) => r.value));

  return (
    <div className="chart-svg-wrap">
      <svg className="chart-svg" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Task completion duration">
        {results.map((item, idx) => {
          const y = pad.top + idx * rowHeight;
          const barW = Math.max(4, (item.value / maxVal) * plotW);
          const isHover = hovered === idx;
          const label = item.name.length > 18 ? `${item.name.slice(0, 17)}…` : item.name;
          return (
            <g
              key={`${item.name}-${idx}`}
              onMouseEnter={() => setHovered(idx)}
              onMouseLeave={() => setHovered(null)}
            >
              <text
                x={pad.left - 10}
                y={y + 18}
                textAnchor="end"
                fontSize="11.5"
                fontWeight={isHover ? '700' : '500'}
                fill="#334155"
              >
                {label}
              </text>
              <rect
                x={pad.left}
                y={y + 6}
                width={plotW}
                height={18}
                rx="4"
                fill="#F1F5F9"
              />
              <rect
                x={pad.left}
                y={y + 6}
                width={barW}
                height={18}
                rx="4"
                fill={isHover ? '#0F766E' : '#0D9488'}
              />
              <text
                x={pad.left + barW + 8}
                y={y + 19}
                fontSize="11.5"
                fontWeight="600"
                fill="#0F172A"
              >
                {item.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function MultiLineChart({ dates = [], series = [] }) {
  const [activeIndex, setActiveIndex] = useState(null);

  if (!dates.length || !series.length) {
    return <EmptyChart message="No dated task activity available for this view." />;
  }

  const width = 480;
  const height = 240;
  const pad = { top: 20, right: 18, bottom: 42, left: 36 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const allValues = series.flatMap((s) => s.points.map((p) => p.value));
  const maxVal = Math.max(1, ...allValues);
  const yTicks = Array.from(new Set([0, Math.ceil(maxVal / 2), maxVal]));

  const getX = (idx) => {
    if (dates.length === 1) return pad.left + plotW / 2;
    return pad.left + (idx / (dates.length - 1)) * plotW;
  };
  const getY = (val) => pad.top + plotH - (val / maxVal) * plotH;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div className="chart-svg-wrap">
        <svg className="chart-svg" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Tasks over time by employee">
          {yTicks.map((tick) => {
            const y = getY(tick);
            return (
              <g key={tick}>
                <line x1={pad.left} y1={y} x2={width - pad.right} y2={y} stroke="#E2E8F0" strokeWidth="1" />
                <text x={pad.left - 8} y={y + 4} textAnchor="end" fontSize="11" fill="#64748B">
                  {tick}
                </text>
              </g>
            );
          })}

          {dates.map((dateStr, idx) => {
            const step = Math.max(1, Math.ceil(dates.length / 6));
            if (idx % step !== 0 && idx !== dates.length - 1) return null;
            return (
              <text
                key={dateStr}
                x={getX(idx)}
                y={pad.top + plotH + 18}
                textAnchor="middle"
                fontSize="10.5"
                fill="#64748B"
              >
                {dateStr.slice(5)}
              </text>
            );
          })}

          {activeIndex !== null && (
            <line
              x1={getX(activeIndex)}
              y1={pad.top}
              x2={getX(activeIndex)}
              y2={pad.top + plotH}
              stroke="#CBD5E1"
              strokeDasharray="3 3"
            />
          )}

          {series.map((s, sIdx) => {
            const color = s.color || CHART_PALETTE[sIdx % CHART_PALETTE.length];
            const pathD = s.points
              .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${getX(idx)} ${getY(pt.value)}`)
              .join(' ');
            return (
              <g key={s.name}>
                <path d={pathD} fill="none" stroke={color} strokeWidth="2.2" strokeLinejoin="round" />
                {s.points.map((pt, idx) => (
                  <circle
                    key={`${s.name}-${pt.date}`}
                    cx={getX(idx)}
                    cy={getY(pt.value)}
                    r={activeIndex === idx ? 5 : 3.5}
                    fill="#FFFFFF"
                    stroke={color}
                    strokeWidth="2"
                    style={{ cursor: 'pointer' }}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onMouseLeave={() => setActiveIndex(null)}
                  />
                ))}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="chart-legend horizontal">
        {series.map((s, sIdx) => {
          const color = s.color || CHART_PALETTE[sIdx % CHART_PALETTE.length];
          const valAtPoint =
            activeIndex !== null ? ` (${s.points[activeIndex]?.value ?? 0} on ${dates[activeIndex]})` : '';
          return (
            <div key={s.name} className="legend-item">
              <span className="legend-swatch" style={{ backgroundColor: color }} />
              <span>
                {s.name}
                {valAtPoint}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
