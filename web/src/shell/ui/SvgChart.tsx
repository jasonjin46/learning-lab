import type { ReactNode } from 'react';

export interface ChartSeries {
  id: string;
  label?: string;
  color: string;
  values: number[];
  strokeWidth?: number;
  opacity?: number;
  dashed?: boolean;
}

export interface HorizontalGuide {
  y: number;
  label: string;
  color?: string;
  dashed?: boolean;
}

export interface VerticalGuide {
  xIndex: number;
  label: string;
  color?: string;
}

interface LineChartSvgProps {
  series: ChartSeries[];
  width?: number;
  height?: number;
  xLabels?: (index: number, total: number) => string;
  yFormat?: (val: number) => string;
  yMin?: number;
  yMax?: number;
  logScale?: boolean;
  horizontalGuides?: HorizontalGuide[];
  verticalGuides?: VerticalGuide[];
  shadedRegion?: { startIndex: number; endIndex: number; color: string; label?: string };
  ariaLabel?: string;
  children?: ReactNode;
}

export function LineChartSvg({
  series,
  width = 720,
  height = 290,
  xLabels,
  yFormat = (v) => v.toFixed(1),
  yMin: forcedMin,
  yMax: forcedMax,
  logScale = false,
  horizontalGuides = [],
  verticalGuides = [],
  shadedRegion,
  ariaLabel = '交互式数据曲线图',
  children,
}: LineChartSvgProps) {
  const pad = { top: 26, right: 20, bottom: 34, left: 60 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const allVals: number[] = [];
  let maxLen = 2;
  for (const s of series) {
    maxLen = Math.max(maxLen, s.values.length);
    for (const v of s.values) {
      if (Number.isFinite(v)) allVals.push(logScale ? Math.max(v, 1e-4) : v);
    }
  }
  for (const g of horizontalGuides) {
    if (Number.isFinite(g.y)) allVals.push(logScale ? Math.max(g.y, 1e-4) : g.y);
  }

  let rawMin = forcedMin !== undefined ? forcedMin : allVals.length ? Math.min(...allVals) : 0;
  let rawMax = forcedMax !== undefined ? forcedMax : allVals.length ? Math.max(...allVals) : 1;

  if (logScale) {
    rawMin = Math.max(rawMin, 1e-3);
    rawMax = Math.max(rawMax, rawMin * 1.2);
  } else if (Math.abs(rawMax - rawMin) < 1e-9) {
    rawMin -= 1;
    rawMax += 1;
  } else if (forcedMin === undefined && forcedMax === undefined) {
    const span = rawMax - rawMin;
    rawMin -= span * 0.06;
    rawMax += span * 0.06;
  }

  const mapY = (v: number): number => {
    if (logScale) {
      const lv = Math.log10(Math.max(v, 1e-4));
      const lMin = Math.log10(rawMin);
      const lMax = Math.log10(rawMax);
      const t = (lv - lMin) / Math.max(lMax - lMin, 1e-9);
      return pad.top + plotH * (1 - Math.max(-0.05, Math.min(1.05, t)));
    }
    const t = (v - rawMin) / Math.max(rawMax - rawMin, 1e-9);
    return pad.top + plotH * (1 - Math.max(-0.05, Math.min(1.05, t)));
  };

  const mapX = (idx: number, len = maxLen): number => {
    if (len <= 1) return pad.left;
    return pad.left + (idx / (len - 1)) * plotW;
  };

  const yTicks: number[] = [];
  const tickCount = 5;
  for (let i = 0; i < tickCount; i++) {
    const frac = i / (tickCount - 1);
    if (logScale) {
      const lMin = Math.log10(rawMin);
      const lMax = Math.log10(rawMax);
      yTicks.push(Math.pow(10, lMin + frac * (lMax - lMin)));
    } else {
      yTicks.push(rawMin + frac * (rawMax - rawMin));
    }
  }

  const xTickIndices = Array.from(
    new Set([0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(f * (maxLen - 1))))
  );

  return (
    <svg
      className="chart-svg"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={ariaLabel}
      style={{ fontFamily: 'var(--font-mono)' }}
    >
      {/* Background grid */}
      {yTicks.map((val, i) => {
        const y = mapY(val);
        return (
          <g key={i}>
            <line
              x1={pad.left}
              y1={y}
              x2={width - pad.right}
              y2={y}
              stroke="var(--chart-grid)"
              strokeWidth={1}
            />
            <text
              x={pad.left - 8}
              y={y + 4}
              textAnchor="end"
              fontSize={10.5}
              fill="var(--chart-label)"
            >
              {yFormat(val)}
            </text>
          </g>
        );
      })}

      {/* Shaded region (e.g. OOS or crash window) */}
      {shadedRegion && (
        <g>
          <rect
            x={mapX(shadedRegion.startIndex)}
            y={pad.top}
            width={Math.max(2, mapX(shadedRegion.endIndex) - mapX(shadedRegion.startIndex))}
            height={plotH}
            fill={shadedRegion.color}
          />
          {shadedRegion.label && (
            <text
              x={Math.min(width - pad.right - 8, mapX(shadedRegion.startIndex) + 6)}
              y={pad.top + plotH - 7}
              fontSize={9.5}
              fontWeight={600}
              fill="var(--ink-secondary)"
              fontFamily="var(--font-sans)"
            >
              {shadedRegion.label}
            </text>
          )}
        </g>
      )}

      {/* Horizontal guides */}
      {horizontalGuides.map((g, idx) => {
        const y = mapY(g.y);
        return (
          <g key={idx}>
            <line
              x1={pad.left}
              y1={y}
              x2={width - pad.right}
              y2={y}
              stroke={g.color ?? 'var(--chart-axis)'}
              strokeWidth={1.3}
              strokeDasharray={g.dashed === false ? undefined : '5 4'}
            />
            <text
              x={width - pad.right - 4}
              y={Math.max(pad.top + 12, y - 5)}
              textAnchor="end"
              fontSize={10}
              fontWeight={600}
              fill={g.color ?? 'var(--chart-label)'}
              fontFamily="var(--font-sans)"
            >
              {g.label}
            </text>
          </g>
        );
      })}

      {/* Vertical guides */}
      {verticalGuides.map((g, idx) => {
        const x = mapX(g.xIndex);
        const nearRight = x > width - pad.right - 95;
        return (
          <g key={idx}>
            <line
              x1={x}
              y1={pad.top}
              x2={x}
              y2={pad.top + plotH}
              stroke={g.color ?? 'var(--accent-warning)'}
              strokeWidth={1.4}
              strokeDasharray="4 3"
            />
            <text
              x={nearRight ? x - 5 : x + 5}
              y={pad.top - 7}
              textAnchor={nearRight ? 'end' : 'start'}
              fontSize={10}
              fontWeight={600}
              fill={g.color ?? 'var(--accent-warning)'}
              fontFamily="var(--font-sans)"
            >
              {g.label}
            </text>
          </g>
        );
      })}

      {/* Series lines */}
      {series.map((s) => {
        if (s.values.length < 2) return null;
        const pts = s.values
          .map((v, i) => `${mapX(i, s.values.length).toFixed(1)},${mapY(v).toFixed(1)}`)
          .join(' ');
        return (
          <polyline
            key={s.id}
            fill="none"
            stroke={s.color}
            strokeWidth={s.strokeWidth ?? 2}
            strokeOpacity={s.opacity ?? 1}
            strokeDasharray={s.dashed ? '6 4' : undefined}
            strokeLinejoin="round"
            strokeLinecap="round"
            points={pts}
          />
        );
      })}

      {/* X axis */}
      <line
        x1={pad.left}
        y1={pad.top + plotH}
        x2={width - pad.right}
        y2={pad.top + plotH}
        stroke="var(--chart-axis)"
        strokeWidth={1}
      />
      {xTickIndices.map((idx, k) => {
        const x = mapX(idx);
        const text = xLabels ? xLabels(idx, maxLen) : String(idx);
        return (
          <text
            key={k}
            x={x}
            y={height - 10}
            textAnchor={k === 0 ? 'start' : k === xTickIndices.length - 1 ? 'end' : 'middle'}
            fontSize={10.5}
            fill="var(--chart-label)"
          >
            {text}
          </text>
        );
      })}

      {children}
    </svg>
  );
}

interface BarChartItem {
  label: string;
  value: number;
  color: string;
  subLabel?: string;
}

interface BarChartSvgProps {
  items: BarChartItem[];
  width?: number;
  height?: number;
  yFormat?: (v: number) => string;
  ariaLabel?: string;
}

export function BarChartSvg({
  items,
  width = 720,
  height = 230,
  yFormat = (v) => v.toFixed(1),
  ariaLabel = '柱状对比图',
}: BarChartSvgProps) {
  const pad = { top: 24, right: 16, bottom: 56, left: 56 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const vals = items.map((d) => d.value);
  const rawMinVal = Math.min(0, ...vals);
  const rawMaxVal = Math.max(0.01, ...vals);
  const rawSpan = Math.max(rawMaxVal - rawMinVal, 1e-6);
  // Reserve headroom below the most negative bar so value labels never collide with x-axis labels
  const minVal = rawMinVal < 0 ? rawMinVal - rawSpan * 0.14 : 0;
  const maxVal = rawMaxVal + rawSpan * 0.08;
  const span = Math.max(maxVal - minVal, 1e-6);

  const mapY = (v: number) => pad.top + plotH * (1 - (v - minVal) / span);
  const zeroY = mapY(0);
  const slotW = plotW / Math.max(items.length, 1);
  const barW = Math.min(54, slotW * 0.62);

  return (
    <svg className="chart-svg" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={ariaLabel}>
      {/* Zero line */}
      <line
        x1={pad.left}
        y1={zeroY}
        x2={width - pad.right}
        y2={zeroY}
        stroke="var(--chart-axis)"
        strokeWidth={1.2}
      />
      {[minVal, (minVal + maxVal) / 2, maxVal].map((t, idx) => (
        <g key={idx}>
          <line
            x1={pad.left}
            y1={mapY(t)}
            x2={width - pad.right}
            y2={mapY(t)}
            stroke="var(--chart-grid)"
            strokeWidth={1}
          />
          <text
            x={pad.left - 8}
            y={mapY(t) + 4}
            textAnchor="end"
            fontSize={10.5}
            fill="var(--chart-label)"
            fontFamily="var(--font-mono)"
          >
            {yFormat(t)}
          </text>
        </g>
      ))}
      {items.map((item, i) => {
        const cx = pad.left + slotW * (i + 0.5);
        const yTop = item.value >= 0 ? mapY(item.value) : zeroY;
        const barH = Math.max(2, Math.abs(mapY(item.value) - zeroY));
        return (
          <g key={i}>
            <rect
              x={cx - barW / 2}
              y={yTop}
              width={barW}
              height={barH}
              rx={4}
              fill={item.color}
              opacity={0.9}
            />
            <text
              x={cx}
              y={
                item.value >= 0
                  ? Math.max(12, yTop - 6)
                  : Math.min(pad.top + plotH + 12, yTop + barH + 13)
              }
              textAnchor="middle"
              fontSize={10.5}
              fontWeight={600}
              fill="var(--chart-label-strong)"
              fontFamily="var(--font-mono)"
            >
              {yFormat(item.value)}
            </text>
            <text
              x={cx}
              y={height - 20}
              textAnchor="middle"
              fontSize={10.5}
              fill="var(--ink-secondary)"
              fontFamily="var(--font-sans)"
            >
              {item.label}
            </text>
            {item.subLabel && (
              <text
                x={cx}
                y={height - 6}
                textAnchor="middle"
                fontSize={9.5}
                fill="var(--chart-label)"
                fontFamily="var(--font-mono)"
              >
                {item.subLabel}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
