import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  ShieldAlert,
  TrendingDown,
} from 'lucide-react';
import {
  SVB_2022Q4_BASELINE,
  compareYieldShockApproximations,
  simulateSvbStressTest,
  type SvbRescuePortfolioResult,
  type SvbStressTestResult,
  type YieldShockApproximationResult,
} from '../math/bondDurationSvb';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { evaluateL05Challenge } from '../math/challenges';

type ActiveLab = 'bond' | 'svb';

type BondPresetId = 'y2' | 'y10' | 'y30' | 'zero30' | 'custom';
type SvbPresetId = 'illusion' | 'aociOnly' | 'tainted' | 'mar9Run' | 'mar10Collapse' | 'rescueExam' | 'custom';

interface BondPreset {
  id: Exclude<BondPresetId, 'custom'>;
  label: string;
  years: number;
  couponPct: number;
  ytm0Pct: number;
  shockBps: number;
}

const BOND_PRESETS: BondPreset[] = [
  {
    id: 'y2',
    label: '2Y 短债 (+300 bps 对照)',
    years: 2,
    couponPct: 2.0,
    ytm0Pct: 2.0,
    shockBps: 300,
  },
  {
    id: 'y10',
    label: '10Y 中长债 (+300 bps · -23.4%)',
    years: 10,
    couponPct: 2.0,
    ytm0Pct: 2.0,
    shockBps: 300,
  },
  {
    id: 'y30',
    label: '30Y 超长债 (+300 bps 震撼)',
    years: 30,
    couponPct: 2.0,
    ytm0Pct: 2.0,
    shockBps: 300,
  },
  {
    id: 'zero30',
    label: '30Y 零息债 (极限久期)',
    years: 30,
    couponPct: 0.0,
    ytm0Pct: 2.0,
    shockBps: 300,
  },
];

interface SvbPreset {
  id: Exclude<SvbPresetId, 'custom'>;
  label: string;
  rateShockBps: number;
  outflowB: number;
  applyAociRemoval: boolean;
  taintHtm: boolean;
}

const BASELINE_BUFFER_B = Number(
  (SVB_2022Q4_BASELINE.cashAndEquivalentsB + SVB_2022Q4_BASELINE.afsFairValueB).toFixed(2),
);

const SVB_PRESETS: SvbPreset[] = [
  {
    id: 'illusion',
    label: '2022:Q4 账面假象 (12.1% CET1)',
    rateShockBps: 300,
    outflowB: 0,
    applyAociRemoval: false,
    taintHtm: false,
  },
  {
    id: 'aociOnly',
    label: 'Table 15：仅取消 AOCI 豁免 (10.4%)',
    rateShockBps: 300,
    outflowB: 0,
    applyAociRemoval: true,
    taintHtm: false,
  },
  {
    id: 'tainted',
    label: '主动/被迫污染 HTM 全面盯市',
    rateShockBps: 300,
    outflowB: 20,
    applyAociRemoval: true,
    taintHtm: true,
  },
  {
    id: 'mar9Run',
    label: '2023.03.09 单日挤兑 ($42B 穿防线)',
    rateShockBps: 300,
    outflowB: 42,
    applyAociRemoval: false,
    taintHtm: false,
  },
  {
    id: 'mar10Collapse',
    label: '2023.03.10 48小时崩盘 ($140B)',
    rateShockBps: 300,
    outflowB: 140,
    applyAociRemoval: true,
    taintHtm: true,
  },
  {
    id: 'rescueExam',
    label: '闯关考题：+400bp 加息 + $50B 挤兑',
    rateShockBps: 400,
    outflowB: 50,
    applyAociRemoval: true,
    taintHtm: true,
  },
];

function formatPctSigned(v: number, digits = 2): string {
  const pct = v * 100;
  return `${pct >= 0 ? '+' : ''}${pct.toFixed(digits)}%`;
}

function formatDollar(v: number): string {
  return `$${v.toFixed(2)}`;
}

function formatBillionsSigned(v: number, digits = 2): string {
  return `${v >= 0 ? '+' : '-'}$${Math.abs(v).toFixed(digits)}B`;
}

function BondConvexitySvg({ result }: { result: YieldShockApproximationResult }) {
  const width = 720;
  const height = 298;
  const pad = { top: 26, right: 24, bottom: 40, left: 64 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const pts = result.curvePoints;
  const ytmMin = pts[0]?.ytm ?? 0.001;
  const ytmMax = pts[pts.length - 1]?.ytm ?? 0.08;

  const allPrices = pts.flatMap((p) => [p.exactPrice, p.tangentPrice]);
  allPrices.push(result.basePrice, result.exactPrice, Math.max(0, result.firstOrderPrice));
  const rawMaxP = Math.max(1100, ...allPrices);
  const pMax = Math.min(2600, rawMaxP * 1.08);
  const pMin = 0;

  const mapX = (y: number) =>
    pad.left + ((y - ytmMin) / Math.max(ytmMax - ytmMin, 1e-6)) * plotW;
  const mapY = (p: number) => {
    const clamped = Math.max(pMin, Math.min(pMax, p));
    return pad.top + plotH * (1 - (clamped - pMin) / Math.max(pMax - pMin, 1e-6));
  };

  const exactPath = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${mapX(p.ytm).toFixed(1)} ${mapY(p.exactPrice).toFixed(1)}`)
    .join(' ');
  const tangentPath = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${mapX(p.ytm).toFixed(1)} ${mapY(p.tangentPrice).toFixed(1)}`)
    .join(' ');
  const secondOrderPath = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${mapX(p.ytm).toFixed(1)} ${mapY(p.secondOrderPrice).toFixed(1)}`)
    .join(' ');

  // Shaded convexity cushion polygon between exact curve and linear tangent
  const areaPoints = [
    ...pts.map((p) => `${mapX(p.ytm).toFixed(1)},${mapY(p.exactPrice).toFixed(1)}`),
    ...[...pts].reverse().map((p) => `${mapX(p.ytm).toFixed(1)},${mapY(p.tangentPrice).toFixed(1)}`),
  ].join(' ');

  const x0 = mapX(result.ytm0);
  const y0Px = mapY(result.basePrice);
  const x1 = mapX(result.ytm1);
  const y1ExactPx = mapY(result.exactPrice);
  const y1LinPx = mapY(Math.max(0, result.firstOrderPrice));

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => pMin + f * (pMax - pMin));
  const xTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => ytmMin + f * (ytmMax - ytmMin));

  const showCushionBracket = Math.abs(result.deltaY) >= 0.005 && Math.abs(y1LinPx - y1ExactPx) >= 8;

  return (
    <svg
      className="chart-svg"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="债券价格与到期收益率弯曲曲线、一阶修正久期切线与正凸性保护垫对比图"
    >
      {/* Gridlines */}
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
              fontSize={10.2}
              fill="var(--chart-label)"
              fontFamily="var(--font-mono)"
            >
              ${val.toFixed(0)}
            </text>
          </g>
        );
      })}

      {/* Par $1000 line */}
      <line
        x1={pad.left}
        y1={mapY(1000)}
        x2={width - pad.right}
        y2={mapY(1000)}
        stroke="var(--chart-axis)"
        strokeWidth={1.2}
        strokeDasharray="4 4"
      />
      <text
        x={pad.left + 6}
        y={mapY(1000) - 5}
        fontSize={9.5}
        fill="var(--chart-label)"
        fontFamily="var(--font-sans)"
      >
        票面价值 $1,000
      </text>

      {/* Positive Convexity Shaded Area */}
      <polygon points={areaPoints} fill="var(--accent-positive-soft)" opacity={0.85} />

      {/* Linear Tangent Line */}
      <path
        d={tangentPath}
        fill="none"
        stroke="var(--accent-danger)"
        strokeWidth={2}
        strokeDasharray="6 4"
      />

      {/* Second-order Duration + Convexity Curve */}
      <path
        d={secondOrderPath}
        fill="none"
        stroke="var(--accent-warning)"
        strokeWidth={1.7}
        strokeDasharray="2 3"
        opacity={0.9}
      />

      {/* Exact Curved Bond Price */}
      <path
        d={exactPath}
        fill="none"
        stroke="var(--accent-primary)"
        strokeWidth={3}
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {/* Initial point y0 */}
      <line
        x1={x0}
        y1={pad.top}
        x2={x0}
        y2={pad.top + plotH}
        stroke="var(--chart-axis)"
        strokeWidth={1.1}
        strokeDasharray="3 3"
      />
      <circle cx={x0} cy={y0Px} r={5.5} fill="var(--chart-surface)" stroke="var(--chart-label-strong)" strokeWidth={2.3} />
      <text
        x={x0 > width - 130 ? x0 - 8 : x0 + 8}
        y={Math.max(pad.top + 13, y0Px - 9)}
        textAnchor={x0 > width - 130 ? 'end' : 'start'}
        fontSize={10}
        fontWeight={600}
        fill="var(--chart-label-strong)"
        fontFamily="var(--font-mono)"
      >
        起点 {(result.ytm0 * 100).toFixed(1)}% · ${result.basePrice.toFixed(0)}
      </text>

      {/* Shocked point y1 + Convexity Cushion Bracket */}
      <line
        x1={x1}
        y1={pad.top}
        x2={x1}
        y2={pad.top + plotH}
        stroke="var(--accent-primary)"
        strokeWidth={1.3}
        strokeDasharray="4 3"
        opacity={0.75}
      />
      {showCushionBracket && (
        <g>
          <line
            x1={x1}
            y1={y1ExactPx}
            x2={x1}
            y2={y1LinPx}
            stroke="var(--accent-positive)"
            strokeWidth={4.5}
            opacity={0.85}
          />
          <text
            x={x1 > width - 175 ? x1 - 10 : x1 + 10}
            y={(y1ExactPx + y1LinPx) / 2 + 4}
            textAnchor={x1 > width - 175 ? 'end' : 'start'}
            fontSize={10.5}
            fontWeight={700}
            fill="var(--accent-positive)"
            fontFamily="var(--font-sans)"
          >
            凸性保护垫 +{(result.convexityCushion * 100).toFixed(2)} 个百分点
          </text>
        </g>
      )}

      {/* Dots at y1 */}
      <circle cx={x1} cy={y1LinPx} r={4.8} fill="var(--accent-danger)" stroke="var(--chart-surface)" strokeWidth={1.8} />
      <circle cx={x1} cy={y1ExactPx} r={6} fill="var(--accent-primary)" stroke="var(--chart-surface)" strokeWidth={2.2} />
      <text
        x={x1 > width - 165 ? x1 - 10 : x1 + 10}
        y={Math.max(pad.top + 14, y1ExactPx - 10)}
        textAnchor={x1 > width - 165 ? 'end' : 'start'}
        fontSize={10.5}
        fontWeight={700}
        fill="var(--accent-primary)"
        fontFamily="var(--font-mono)"
      >
        精确 ${result.exactPrice.toFixed(0)} ({formatPctSigned(result.exactPctChange, 1)})
      </text>

      {/* X axis */}
      <line
        x1={pad.left}
        y1={pad.top + plotH}
        x2={width - pad.right}
        y2={pad.top + plotH}
        stroke="var(--chart-axis)"
        strokeWidth={1.2}
      />
      {xTicks.map((t, i) => (
        <text
          key={i}
          x={mapX(t)}
          y={height - 18}
          textAnchor="middle"
          fontSize={10.2}
          fill="var(--chart-label)"
          fontFamily="var(--font-mono)"
        >
          {(t * 100).toFixed(1)}%
        </text>
      ))}
      <text
        x={pad.left + plotW / 2}
        y={height - 3}
        textAnchor="middle"
        fontSize={10}
        fill="var(--chart-label)"
        fontFamily="var(--font-sans)"
      >
        市场到期收益率 YTM（向右为加息，债券价格沿向上弯曲的弧线非线性下跌）
      </text>
    </svg>
  );
}

function SvbForensicSvg({
  svb,
  rescue,
  isCustomPortfolio,
}: {
  svb: SvbStressTestResult;
  rescue: SvbRescuePortfolioResult;
  isCustomPortfolio: boolean;
}) {
  const width = 720;
  const height = 310;

  // Left panel: Capital Solvency Waterfall/Contrast (x: 48..425)
  const left = { x: 54, w: 372, top: 34, bottom: 58 };
  const plotH = height - left.top - left.bottom;

  const displayMtmEquity = isCustomPortfolio
    ? rescue.postShockCet1Billions
    : svb.economicMtmEquityBillions;
  const displayMtmRatio = isCustomPortfolio
    ? rescue.postShockCet1Ratio
    : svb.economicMtmCet1Ratio;
  const displayEffectiveCet1 = isCustomPortfolio
    ? rescue.postShockCet1Billions
    : svb.effectiveCet1Billions;
  const displayEffectiveRatio = isCustomPortfolio
    ? rescue.postShockCet1Ratio
    : svb.effectiveCet1Ratio;
  const displayBufferB = isCustomPortfolio
    ? rescue.liquidBufferBillions
    : svb.immediateLiquidBufferBillions;

  const capBars = [
    {
      label: '账面 CET1',
      sub: `${(svb.reportedCet1Ratio * 100).toFixed(1)}%`,
      value: svb.reportedCet1Billions,
      color: 'var(--accent-positive)',
    },
    {
      label: '扣 AOCI 后',
      sub: `${(svb.aociAdjustedCet1Ratio * 100).toFixed(1)}%`,
      value: svb.aociAdjustedCet1Billions,
      color: 'var(--accent-primary)',
    },
    {
      label: isCustomPortfolio ? '调仓后 CET1' : '当前有效 CET1',
      sub: `${(displayEffectiveRatio * 100).toFixed(1)}%`,
      value: displayEffectiveCet1,
      color:
        displayEffectiveCet1 <= 0
          ? 'var(--accent-danger)'
          : displayEffectiveRatio < SVB_2022Q4_BASELINE.cet1MinimumWithCcb
            ? 'var(--accent-warning)'
            : 'var(--accent-positive)',
    },
    {
      label: isCustomPortfolio ? '调仓经济净值' : '市价真实净值',
      sub: `${(displayMtmRatio * 100).toFixed(1)}%`,
      value: displayMtmEquity,
      color:
        displayMtmEquity <= 0
          ? 'var(--accent-danger)'
          : displayMtmRatio < SVB_2022Q4_BASELINE.cet1MinimumWithCcb
            ? 'var(--accent-warning)'
            : 'var(--accent-positive)',
    },
  ];

  const minCap = Math.min(-6, ...capBars.map((b) => b.value)) - 2.5;
  const maxCap = Math.max(16, ...capBars.map((b) => b.value)) + 2.5;
  const mapCapY = (v: number) =>
    left.top + plotH * (1 - (v - minCap) / Math.max(maxCap - minCap, 1e-6));
  const zeroY = mapCapY(0);
  const ccbMinB = SVB_2022Q4_BASELINE.rwaB * SVB_2022Q4_BASELINE.cet1MinimumWithCcb; // ~$7.92B (7.0%)
  const ccbY = mapCapY(ccbMinB);
  const slotW = left.w / capBars.length;
  const barW = 48;

  // Right panel: 48h Liquidity Buffer vs Deposit Run (x: 468..696)
  const right = { x: 468, w: 230, top: 34, bottom: 58 };
  const maxLiq = Math.max(60, svb.depositOutflowBillions * 1.12, displayBufferB * 1.12, 48);
  const mapLiqY = (v: number) =>
    right.top + plotH * (1 - Math.min(maxLiq, Math.max(0, v)) / maxLiq);

  const cashPartB = isCustomPortfolio
    ? Math.max(SVB_2022Q4_BASELINE.cashAndEquivalentsB, displayBufferB - SVB_2022Q4_BASELINE.afsFairValueB)
    : SVB_2022Q4_BASELINE.cashAndEquivalentsB;
  const clampedCashB = Math.min(displayBufferB, cashPartB);
  const cashH = mapLiqY(0) - mapLiqY(clampedCashB);
  const afsH = mapLiqY(clampedCashB) - mapLiqY(displayBufferB);
  const runTopY = mapLiqY(svb.depositOutflowBillions);
  const runBaseY = mapLiqY(0);
  const bufferLineY = mapLiqY(displayBufferB);
  const runFailed = svb.depositOutflowBillions > displayBufferB;
  const shortfallB = Math.max(0, svb.depositOutflowBillions - displayBufferB);

  return (
    <svg
      className="chart-svg"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="硅谷银行账面资本幻觉与真实盯市净值对比及 48 小时数字挤兑流动性防线图"
    >
      {/* Panel headers */}
      <text
        x={left.x + left.w / 2}
        y={17}
        textAnchor="middle"
        fontSize={11.5}
        fontWeight={700}
        fill="var(--chart-label-strong)"
        fontFamily="var(--font-sans)"
      >
        ① 偿付力真相：账面 CET1 幻觉 vs 真实经济净值 ($B)
      </text>
      <text
        x={right.x + right.w / 2}
        y={17}
        textAnchor="middle"
        fontSize={11.5}
        fontWeight={700}
        fill="var(--chart-label-strong)"
        fontFamily="var(--font-sans)"
      >
        ② 48 小时流动性防线 ($B)
      </text>

      {/* Center vertical divider */}
      <line
        x1={444}
        y1={14}
        x2={444}
        y2={height - 14}
        stroke="var(--chart-grid)"
        strokeWidth={1.2}
        strokeDasharray="4 4"
      />

      {/* Left panel grid & reference lines */}
      {[-15, -10, -5, 0, 5, 10, 15].map((t) => {
        if (t < minCap || t > maxCap) return null;
        const y = mapCapY(t);
        return (
          <g key={t}>
            <line
              x1={left.x}
              y1={y}
              x2={left.x + left.w}
              y2={y}
              stroke={t === 0 ? 'var(--accent-danger)' : 'var(--chart-grid)'}
              strokeWidth={t === 0 ? 1.8 : 1}
            />
            <text
              x={left.x - 6}
              y={y + 3.5}
              textAnchor="end"
              fontSize={9.5}
              fill={t === 0 ? 'var(--accent-danger)' : 'var(--chart-label)'}
              fontWeight={t === 0 ? 700 : 400}
              fontFamily="var(--font-mono)"
            >
              {t === 0 ? '$0' : `${t > 0 ? '+' : '-'}$${Math.abs(t)}B`}
            </text>
          </g>
        );
      })}

      {/* 7.0% CCB minimum line */}
      <line
        x1={left.x}
        y1={ccbY}
        x2={left.x + left.w}
        y2={ccbY}
        stroke="var(--accent-warning)"
        strokeWidth={1.3}
        strokeDasharray="5 3"
      />
      <text
        x={left.x + left.w - 2}
        y={ccbY - 4}
        textAnchor="end"
        fontSize={9.2}
        fontWeight={600}
        fill="var(--accent-warning)"
        fontFamily="var(--font-sans)"
      >
        监管资本安全红线 7.0% ($7.9B)
      </text>

      <text
        x={left.x + left.w - 2}
        y={zeroY + 11}
        textAnchor="end"
        fontSize={9.2}
        fontWeight={700}
        fill="var(--accent-danger)"
        fontFamily="var(--font-sans)"
      >
        资不抵债红线 ($0B)
      </text>

      {/* Left panel bars */}
      {capBars.map((bar, i) => {
        const cx = left.x + slotW * (i + 0.5);
        const yTop = bar.value >= 0 ? mapCapY(bar.value) : zeroY;
        const h = Math.max(3, Math.abs(mapCapY(bar.value) - zeroY));
        return (
          <g key={bar.label}>
            <rect
              x={cx - barW / 2}
              y={yTop}
              width={barW}
              height={h}
              rx={4}
              fill={bar.color}
              opacity={0.92}
            />
            <text
              x={cx}
              y={bar.value >= 0 ? Math.max(left.top + 10, yTop - 5) : Math.min(height - left.bottom + 12, yTop + h + 12)}
              textAnchor="middle"
              fontSize={9.8}
              fontWeight={700}
              fill={bar.value < 0 ? 'var(--accent-danger)' : 'var(--chart-label-strong)'}
              fontFamily="var(--font-mono)"
            >
              {formatBillionsSigned(bar.value, 1)}
            </text>
            <text
              x={cx}
              y={height - 26}
              textAnchor="middle"
              fontSize={9.8}
              fontWeight={600}
              fill="var(--ink-secondary)"
              fontFamily="var(--font-sans)"
            >
              {bar.label}
            </text>
            <text
              x={cx}
              y={height - 12}
              textAnchor="middle"
              fontSize={9.2}
              fill="var(--chart-label)"
              fontFamily="var(--font-mono)"
            >
              {bar.sub}
            </text>
          </g>
        );
      })}

      {/* Right panel: Liquidity Buffer vs Deposit Run */}
      <line
        x1={right.x}
        y1={runBaseY}
        x2={right.x + right.w}
        y2={runBaseY}
        stroke="var(--chart-axis)"
        strokeWidth={1.3}
      />

      {/* Buffer threshold horizontal dashed line */}
      <line
        x1={right.x}
        y1={bufferLineY}
        x2={right.x + right.w}
        y2={bufferLineY}
        stroke="var(--accent-positive)"
        strokeWidth={1.4}
        strokeDasharray="5 3"
      />
      <text
        x={right.x + right.w}
        y={Math.max(right.top + 10, bufferLineY - 5)}
        textAnchor="end"
        fontSize={9.2}
        fontWeight={700}
        fill="var(--accent-positive)"
        fontFamily="var(--font-sans)"
      >
        现金+短债防线 ${displayBufferB.toFixed(1)}B
      </text>

      {/* Stacked bar 1: Cash + AFS */}
      <rect
        x={right.x + 28}
        y={mapLiqY(clampedCashB)}
        width={58}
        height={Math.max(2, cashH)}
        fill="var(--accent-positive)"
        rx={2}
      />
      {afsH > 1 && (
        <rect
          x={right.x + 28}
          y={bufferLineY}
          width={58}
          height={Math.max(2, afsH)}
          fill="var(--accent-primary)"
          rx={2}
        />
      )}
      {afsH > 18 && (
        <text
          x={right.x + 57}
          y={bufferLineY + afsH / 2 + 3.5}
          textAnchor="middle"
          fontSize={9}
          fontWeight={600}
          fill="var(--badge-solid-fg)"
          fontFamily="var(--font-sans)"
        >
          AFS ${(displayBufferB - clampedCashB).toFixed(1)}B
        </text>
      )}
      {cashH > 16 && (
        <text
          x={right.x + 57}
          y={mapLiqY(clampedCashB) + cashH / 2 + 3.5}
          textAnchor="middle"
          fontSize={8.8}
          fontWeight={600}
          fill="var(--badge-solid-fg)"
          fontFamily="var(--font-sans)"
        >
          现金/短债 ${clampedCashB.toFixed(1)}B
        </text>
      )}
      <text
        x={right.x + 57}
        y={height - 26}
        textAnchor="middle"
        fontSize={9.8}
        fontWeight={600}
        fill="var(--ink-secondary)"
        fontFamily="var(--font-sans)"
      >
        可变现缓冲
      </text>
      <text
        x={right.x + 57}
        y={height - 12}
        textAnchor="middle"
        fontSize={9.2}
        fill="var(--accent-positive)"
        fontFamily="var(--font-mono)"
      >
        ${displayBufferB.toFixed(2)}B
      </text>

      {/* Bar 2: Deposit Run Outflow */}
      <rect
        x={right.x + 132}
        y={runTopY}
        width={58}
        height={Math.max(2, runBaseY - runTopY)}
        rx={4}
        fill={runFailed ? 'var(--accent-danger)' : svb.depositOutflowBillions > displayBufferB * 0.6 ? 'var(--accent-warning)' : 'var(--chart-label)'}
        opacity={0.92}
      />
      <text
        x={right.x + 161}
        y={Math.max(right.top + 12, runTopY - 6)}
        textAnchor="middle"
        fontSize={10}
        fontWeight={700}
        fill={runFailed ? 'var(--accent-danger)' : 'var(--chart-label-strong)'}
        fontFamily="var(--font-mono)"
      >
        ${svb.depositOutflowBillions.toFixed(0)}B
      </text>
      <text
        x={right.x + 161}
        y={height - 26}
        textAnchor="middle"
        fontSize={9.8}
        fontWeight={600}
        fill="var(--ink-secondary)"
        fontFamily="var(--font-sans)"
      >
        48h 存款外流
      </text>
      <text
        x={right.x + 161}
        y={height - 12}
        textAnchor="middle"
        fontSize={9.2}
        fill={runFailed ? 'var(--accent-danger)' : 'var(--chart-label)'}
        fontFamily="var(--font-mono)"
      >
        {runFailed ? `击穿 -$${shortfallB.toFixed(1)}B` : '未穿防线'}
      </text>
    </svg>
  );
}

function buildBondInsight(res: YieldShockApproximationResult, clampedAtFloor: boolean): string {
  const bps = Math.round(res.deltaY * 10000);
  const floorNote = clampedAtFloor ? '（注：收益率已自动止步于 0.10% 近零下限）' : '';
  if (Math.abs(bps) < 5) {
    return `当前收益率冲击为 0 bps，债券维持初始价 ${formatDollar(res.basePrice)}（修正久期 ${res.baseMetrics.modifiedDuration.toFixed(2)} 年，凸性 ${res.baseMetrics.convexity.toFixed(1)}）。向右拖动「市场利率冲击 Δy」滑块到 +300 bps，立刻体验长久期“无违约”债券的暴跌威力！`;
  }
  if (bps > 0) {
    return `加息 +${bps} bps（从 ${(res.ytm0 * 100).toFixed(1)}% 升至 ${(res.ytm1 * 100).toFixed(1)}%）${floorNote}：即便信用违约率为 0，这张 ${res.years} 年期债券的精确市值仍重挫 ${formatPctSigned(res.exactPctChange)}（跌至 ${formatDollar(res.exactPrice)}）。一阶直线久期粗估会吓人地算出 ${formatPctSigned(res.firstOrderPct)}，而普通国债的“正凸性”向上弯曲，实打实为你提供了 +${(res.convexityCushion * 100).toFixed(2)} 个百分点的跌少保护垫！但请务必记住：银行重仓的机构 MBS 恰恰相反，加息时房主不提前还贷，会触发“负凸性展期风险”，让久期越跌越长！`;
  }
  return `降息 ${bps} bps（从 ${(res.ytm0 * 100).toFixed(1)}% 降至 ${(res.ytm1 * 100).toFixed(1)}%）${floorNote}：债券价格飙升至 ${formatDollar(res.exactPrice)}（${formatPctSigned(res.exactPctChange)}），不仅超过一阶线性久期预测的 ${formatPctSigned(res.firstOrderPct)}，还额外多赚了 +${(res.convexityCushion * 100).toFixed(2)} 个百分点的正凸性红利——这就是不含权长债“跌少涨多”的几何魅力。`;
}

function buildSvbInsight(svb: SvbStressTestResult): string {
  if (svb.autoTaintedByRun) {
    return `全面爆雷（48 小时数字挤兑复现）：存款外流 $${svb.depositOutflowBillions.toFixed(0)}B（约占 2022:Q4 总存款 ${(svb.depositOutflowPctOfDeposits * 100).toFixed(1)}%）彻底打穿了约 $${svb.immediateLiquidBufferBillions.toFixed(2)}B 的现金 + AFS 立即可变现防线（差额 $${svb.liquidityShortfallBillions.toFixed(2)}B）！全部 AFS 变现实现 -$1.88B 亏损且被迫动用 HTM 债券触发会计“污染（Tainting）”，$${SVB_2022Q4_BASELINE.impliedHtmBookB}B（6.2 年久期）HTM 组合的 ${formatBillionsSigned(svb.htmMtmLossBillions)} 市值亏损全额暴露，有效 CET1 跌至 ${formatBillionsSigned(svb.effectiveCet1Billions)}（${(svb.effectiveCet1Ratio * 100).toFixed(1)}%），银行当场资不抵债！`;
  }
  if (svb.solvencyStatus === 'insolvent') {
    return `遮羞布被揭开：一旦 HTM 触发污染全面盯市，+${svb.rateShockBps} bps 利率冲击造成的 ${formatBillionsSigned(svb.htmMtmLossBillions)} HTM 浮亏（相当于账面 CET1 的 ${(svb.htmLossPctOfCet1 * 100).toFixed(1)}%）直接将有效资本砸穿至 ${formatBillionsSigned(svb.effectiveCet1Billions)}（${(svb.effectiveCet1Ratio * 100).toFixed(1)}%）。难怪 SVB 3 月 8 日刚一抛售 AFS 筹资，94% 未投保存款人瞬间看穿了背后的 HTM 偿付黑洞。`;
  }
  if (svb.solvencyStatus === 'accounting-illusion-insolvent') {
    if (svb.applyAociRemoval) {
      return `美联储官方 Table 15 反事实精确复现！取消 Category IV 的 AOCI 选择性豁免后，SVBFG 2022:Q4 有效 CET1 从 $13.70B（12.1%）扣减 -$1.88B 降至 $11.82B（10.44%，官方表报 10.4%）——表面上仍高于 7.0% 监管红线；但取消 AOCI 豁免只动 AFS、完全碰不到占证券 78% 的 HTM 债券！在 +${svb.rateShockBps} bps 加息冲击下，6.2 年久期 HTM 仍藏着 ${formatBillionsSigned(svb.htmMtmLossBillions)} 隐性浮亏，真实经济净值早已坠入 ${formatBillionsSigned(svb.economicMtmEquityBillions)}（实质资不抵债）！`;
    }
    return `最危险的“账面全优幻觉”！此刻你的账面报告 CET1 依然高达 12.1%（即便取消 AOCI 豁免扣掉 -$1.88B AFS 浮亏，仍停在 10.4%，高于监管 7.0% 红线与同业 10% 均值）！但只要穿透会计外壳看真实经济净值：+${svb.rateShockBps} bps 加息已在 6.2 年久期 HTM 上制造了 ${formatBillionsSigned(svb.htmMtmLossBillions)} 隐性浮亏（吞噬 ${(svb.htmLossPctOfCet1 * 100).toFixed(1)}% 账面资本），真实经济净值早已坠入 ${formatBillionsSigned(svb.economicMtmEquityBillions)}（实质资不抵债）！把「48 小时数字挤兑外流 ($B)」往右拖过 $40B，见证遮羞布瞬间撕碎。`;
  }
  if (svb.applyAociRemoval && svb.rateShockBps === 0) {
    return `美联储官方 Table 15 静态校准视图（Δy = 0 bps）：仅取消第四档银行（Category IV）的 AOCI 选择性豁免，会把 SVBFG 2022:Q4 的 CET1 从 $13.70B（12.1%）扣减 -$1.88B 至 $11.82B（10.44%，官方四舍五入报 10.4%）。请把上方「利率加息冲击 Δy」拉到 +300 bps，亲眼查看藏在 HTM 里的 -$16.90B 真实浮亏黑洞！`;
  }
  return `当前温和压力下 SVB 账面与真实经济净值尚为正值（按市价重估净值 ${formatBillionsSigned(svb.economicMtmEquityBillions)}），但高达 94%（$${svb.uninsuredDepositsBillions.toFixed(1)}B）的未投保存款与 6.2 年长久期债券错配仍是随时可能引爆的火药桶。试着将「利率加息冲击 Δy」拉至 +300 bps！`;
}

function solvencyBadge(status: SvbStressTestResult['solvencyStatus']): {
  text: string;
  tone: 'positive' | 'warning' | 'danger';
} {
  if (status === 'insolvent') return { text: '资不抵债倒闭', tone: 'danger' };
  if (status === 'accounting-illusion-insolvent') {
    return { text: '账面幻觉·实质资不抵债', tone: 'danger' };
  }
  if (status === 'undercapitalized') return { text: '资本击穿 7% 红线', tone: 'warning' };
  return { text: '资本尚可覆盖', tone: 'positive' };
}

export function Sim05BondDurationSvb() {
  const [activeLab, setActiveLab] = useState<ActiveLab>('bond');

  // Lab 1: Bond Pricing, Duration & Convexity state (defaults to iconic 30Y 2% +300 bps)
  const [bondPreset, setBondPreset] = useState<BondPresetId>('y30');
  const [years, setYears] = useState(30);
  const [couponPct, setCouponPct] = useState(2.0);
  const [ytm0Pct, setYtm0Pct] = useState(2.0);
  const [yieldShockBps, setYieldShockBps] = useState(300);

  // Lab 2: SVB 2023 Forensic Sandbox state (defaults to the shocking 2022:Q4 accounting illusion!)
  const [svbPreset, setSvbPreset] = useState<SvbPresetId>('illusion');
  const [svbRateShockBps, setSvbRateShockBps] = useState(300);
  const [depositOutflowB, setDepositOutflowB] = useState(0);
  const [applyAociRemoval, setApplyAociRemoval] = useState(false);
  const [taintHtm, setTaintHtm] = useState(false);
  const [portfolioDuration, setPortfolioDuration] = useState<number>(SVB_2022Q4_BASELINE.htmDurationYears);
  const [liquidBufferB, setLiquidBufferB] = useState<number>(BASELINE_BUFFER_B);

  const applyBondPreset = (p: BondPreset) => {
    setBondPreset(p.id);
    setYears(p.years);
    setCouponPct(p.couponPct);
    setYtm0Pct(p.ytm0Pct);
    setYieldShockBps(p.shockBps);
  };

  const applySvbPreset = (p: SvbPreset) => {
    setSvbPreset(p.id);
    setSvbRateShockBps(p.rateShockBps);
    setDepositOutflowB(p.outflowB);
    setApplyAociRemoval(p.applyAociRemoval);
    setTaintHtm(p.taintHtm);
    setPortfolioDuration(SVB_2022Q4_BASELINE.htmDurationYears);
    setLiquidBufferB(BASELINE_BUFFER_B);
  };

  // Clamp shocked yield softly at 0.10% floor so extreme negative shock from low initial YTM stays cleanly plottable
  const ytm0Dec = ytm0Pct / 100;
  const rawDeltaY = yieldShockBps / 10000;
  const effectiveDeltaY = Math.max(0.001 - ytm0Dec, rawDeltaY);
  const clampedAtFloor = effectiveDeltaY > rawDeltaY + 1e-9;

  const bondResult = useMemo(
    () => compareYieldShockApproximations(1000, couponPct / 100, ytm0Dec, effectiveDeltaY, years, 2),
    [couponPct, ytm0Dec, effectiveDeltaY, years],
  );

  const svbResult = useMemo(
    () => simulateSvbStressTest(svbRateShockBps, depositOutflowB, applyAociRemoval, taintHtm),
    [svbRateShockBps, depositOutflowB, applyAociRemoval, taintHtm],
  );

  const l05Challenge = useMemo(
    () =>
      evaluateL05Challenge({
        rateShockBps: svbRateShockBps,
        depositOutflowBillions: depositOutflowB,
        portfolioDurationYears: portfolioDuration,
        liquidBufferBillions: liquidBufferB,
      }),
    [svbRateShockBps, depositOutflowB, portfolioDuration, liquidBufferB],
  );

  const isCustomPortfolio =
    Math.abs(portfolioDuration - SVB_2022Q4_BASELINE.htmDurationYears) > 0.05 ||
    Math.abs(liquidBufferB - BASELINE_BUFFER_B) > 0.1;

  const handleResetChallenge = () => {
    setActiveLab('svb');
    applySvbPreset(SVB_PRESETS.find((p) => p.id === 'rescueExam') ?? SVB_PRESETS[0]);
  };

  const solvencyInfo = solvencyBadge(svbResult.solvencyStatus);

  return (
    <section className="sim-card" aria-label="债券久期凸性与硅谷银行爆雷复盘双实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 05 · DURATION &amp; SVB 2023 FORENSIC SANDBOX</span>
          <h3 className="sim-title">
            {activeLab === 'bond'
              ? '债价-收益率跷跷板 & 正凸性缓冲器'
              : '2023 硅谷银行（SVB）爆雷复盘沙盒（官方 2022:Q4 数据）'}
          </h3>
        </div>
        <div className="pill-group" role="tablist" aria-label="实验模式切换">
          <button
            type="button"
            role="tab"
            aria-selected={activeLab === 'bond'}
            className={`pill-btn ${activeLab === 'bond' ? 'active' : ''}`}
            onClick={() => setActiveLab('bond')}
          >
            <TrendingDown size={14} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 5 }} />
            久期与凸性曲线
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeLab === 'svb'}
            className={`pill-btn ${activeLab === 'svb' ? 'active' : ''}`}
            onClick={() => setActiveLab('svb')}
          >
            <Building2 size={14} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 5 }} />
            硅谷银行爆雷沙盒
          </button>
        </div>
      </div>

      <div className="sim-body">
        {activeLab === 'bond' ? (
          <>
            <div
              style={{
                padding: '0.58rem 0.88rem',
                borderRadius: 'var(--radius-md)',
                background: 'var(--accent-primary-soft)',
                fontSize: '0.82rem',
                color: 'var(--ink-secondary)',
                lineHeight: 1.55,
              }}
            >
              <strong style={{ color: 'var(--accent-primary)' }}>推荐实验路径：</strong>
              先看默认「<strong>30Y 超长债 (+300 bps 震撼)</strong>」的惊人暴跌（<code>-46.36%</code>）以及实线与红色虚切线之间高达 <code>+21.07 个百分点</code> 的绿色正凸性保护垫；再依次切换「2Y 短债 (+300 bps 对照)」「10Y 中长债 (+300 bps · -23.4%)」，最后点右上角「<strong>硅谷银行爆雷沙盒</strong>」看这套数学如何瞬间击穿一家 $2,118 亿大行！
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)' }}>
                经典债券对照：
              </span>
              <div className="pill-group" role="group" aria-label="债券久期预设">
                {BOND_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`pill-btn ${bondPreset === p.id ? 'active' : ''}`}
                    onClick={() => applyBondPreset(p)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="sim-controls-grid">
              <SliderControl
                id="sim05-years"
                label="债券剩余期限 T（半年付息）"
                value={years}
                min={2}
                max={30}
                step={1}
                formatValue={(v) => `${v} 年`}
                helpText="期限越长，现金流回收越晚，久期越大"
                onChange={(v) => {
                  setBondPreset('custom');
                  setYears(v);
                }}
              />
              <SliderControl
                id="sim05-coupon"
                label="年票面利率 c"
                value={couponPct}
                min={0}
                max={8}
                step={0.5}
                formatValue={(v) => `${v.toFixed(1)}%`}
                helpText="票息越低，本金占比越高，价格对利率越敏感"
                onChange={(v) => {
                  setBondPreset('custom');
                  setCouponPct(v);
                }}
              />
              <SliderControl
                id="sim05-ytm0"
                label="初始到期收益率 y₀"
                value={ytm0Pct}
                min={1}
                max={8}
                step={0.5}
                formatValue={(v) => `${v.toFixed(1)}%`}
                helpText={`当前起步价：${formatDollar(bondResult.basePrice)}（买入拿到期的年化市场收益率 YTM）`}
                onChange={(v) => {
                  setBondPreset('custom');
                  setYtm0Pct(v);
                }}
              />
              <SliderControl
                id="sim05-shock"
                label="市场利率冲击 Δy（100 bps = 1%）"
                value={yieldShockBps}
                min={-300}
                max={400}
                step={25}
                formatValue={(v) => `${v >= 0 ? '+' : ''}${v} bps`}
                helpText={
                  clampedAtFloor
                    ? `冲击后收益率止步于 0.10% 近零下限`
                    : `冲击后收益率：${(bondResult.ytm1 * 100).toFixed(2)}%`
                }
                onChange={(v) => {
                  setBondPreset('custom');
                  setYieldShockBps(v);
                }}
              />
            </div>

            <div className="chart-frame">
              <BondConvexitySvg result={bondResult} />
              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
                  精确离散债价曲线（总在切线上方）
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
                  一阶修正久期直线切线（−D_mod · Δy）
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-warning)' }} />
                  二阶久期 + 凸性抛物线近似
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                  正凸性保护垫（不含权国债专属红利）
                </span>
              </div>
            </div>

            <div className="sim-metrics-grid">
              <MetricCard
                label="精确重估价 / 涨跌幅"
                value={`${formatDollar(bondResult.exactPrice)} (${formatPctSigned(bondResult.exactPctChange)})`}
                hint={`起步价 ${formatDollar(bondResult.basePrice)}`}
                tone={
                  bondResult.exactPctChange > 0.01
                    ? 'positive'
                    : bondResult.exactPctChange < -0.15
                      ? 'danger'
                      : bondResult.exactPctChange < -0.02
                        ? 'warning'
                        : 'neutral'
                }
              />
              <MetricCard
                label="一阶线性久期预测"
                value={formatPctSigned(bondResult.firstOrderPct)}
                hint={`切线估算价 ${formatDollar(Math.max(0, bondResult.firstOrderPrice))}`}
              />
              <MetricCard
                label="二阶久期+凸性近似"
                value={formatPctSigned(bondResult.secondOrderPct)}
                hint={`与精确值误差 ${formatPctSigned(bondResult.secondOrderError)}`}
              />
              <MetricCard
                label="正凸性保护垫"
                value={`+${(bondResult.convexityCushion * 100).toFixed(2)} 个百分点`}
                hint="普通国债跌少涨多；MBS 反向呈负凸性！"
                tone="positive"
              />
              <MetricCard
                label="麦考利久期 / 修正久期"
                value={`${bondResult.baseMetrics.macaulayDuration.toFixed(2)} / ${bondResult.baseMetrics.modifiedDuration.toFixed(2)}`}
                hint="单位：年（修正久期决定一阶斜率）"
              />
              <MetricCard
                label="凸性系数 (Convexity)"
                value={bondResult.baseMetrics.convexity.toFixed(1)}
                hint="期限越长、票息越低，曲率越大"
              />
            </div>

            <div className="sim-insight">
              <strong>实时直觉解读：</strong>
              {buildBondInsight(bondResult, clampedAtFloor)}
            </div>
          </>
        ) : (
          <>
            <div
              style={{
                padding: '0.58rem 0.88rem',
                borderRadius: 'var(--radius-md)',
                background: 'var(--accent-danger-soft)',
                border: '1px solid var(--accent-danger-border)',
                fontSize: '0.82rem',
                color: 'var(--ink-secondary)',
                lineHeight: 1.55,
              }}
            >
              <strong style={{ color: 'var(--accent-danger)' }}>
                <ShieldAlert size={14} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 4 }} />
                美联储官方 SVB 尸检基线（2022:Q4）：
              </strong>
              总资产 <code>$211.8B</code> · 证券占 <code>55%</code> · 其中 <strong>HTM 占 78%（$90.86B @ 6.2 年久期）</strong> · 未投保存款 <code>94%</code>（同业 41%）· 70% 缩减版 LCR <code>101.8%–103.1%</code> 假达标 vs 100% 全额 LCR 最低 <code>73.2%</code> 爆红 <code>[Doc05, p.35-37, 98-103]</code>。
            </div>

            <div
              style={{
                padding: '0.55rem 0.88rem',
                borderRadius: 'var(--radius-md)',
                background: 'var(--accent-primary-soft)',
                fontSize: '0.82rem',
                color: 'var(--ink-secondary)',
                lineHeight: 1.55,
              }}
            >
              <strong style={{ color: 'var(--accent-primary)' }}>推荐先这样玩：</strong>
              先看默认「2022:Q4 账面假象 (12.1% CET1)」里左图绿柱 <code>12.1%</code> 与最右暗红柱 <code>-$5.1B</code> 的惊人反差；再点「Table 15：仅取消 AOCI 豁免 (10.4%)」看它为何碰不到 HTM；最后把「48 小时数字挤兑外流 ($B)」往右拖过 <code>$40B</code>，亲眼看防线击穿、有效资本瞬间塌陷！
            </div>

            {/* SVB Scenario Presets */}
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)' }}>
                复盘关键节点：
              </span>
              <div className="pill-group" role="group" aria-label="硅谷银行复盘情景预设">
                {SVB_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`pill-btn ${svbPreset === p.id ? 'active' : ''}`}
                    onClick={() => applySvbPreset(p)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Sliders + Accounting Veil Toggles */}
            <div className="sim-controls-grid">
              <SliderControl
                id="sim05-svb-rate"
                label="利率加息冲击 Δy (bps)"
                value={svbRateShockBps}
                min={0}
                max={400}
                step={25}
                formatValue={(v) => `+${v} bps`}
                helpText="作用在 $90.86B（加权久期 6.2 年）HTM 债券组合上"
                onChange={(v) => {
                  setSvbPreset('custom');
                  setSvbRateShockBps(v);
                }}
              />
              <SliderControl
                id="sim05-svb-outflow"
                label="48 小时数字挤兑外流 ($B)"
                value={depositOutflowB}
                min={0}
                max={140}
                step={2}
                formatValue={(v) => `$${v}B (${((v / SVB_2022Q4_BASELINE.totalDepositsB) * 100).toFixed(0)}% 存款)`}
                helpText="现金（~$13.8B 校准）+ Table 14 AFS 公允值（$26.07B）≈ $39.87B 防线；3月9日单日流出 >$40B，3月10日再冲 >$100B"
                onChange={(v) => {
                  setSvbPreset('custom');
                  setDepositOutflowB(v);
                }}
              />
              <SliderControl
                id="sim05-svb-duration"
                label="证券组合目标久期（救援调仓旋钮）"
                value={portfolioDuration}
                min={0.5}
                max={6.5}
                step={0.1}
                formatValue={(v) => `${v.toFixed(1)} 年`}
                helpText={`SVB 原配高达 6.2 年；压短久期可将 +400bp 盯市损失从 -$22.5B 显著压缩`}
                onChange={(v) => {
                  setSvbPreset('custom');
                  setPortfolioDuration(v);
                }}
              />
              <SliderControl
                id="sim05-svb-buffer"
                label="现金 + 超短债流动缓冲 ($B)"
                value={liquidBufferB}
                min={30}
                max={100}
                step={1}
                formatValue={(v) => `$${v.toFixed(1)}B`}
                helpText={`SVB 原缓冲仅 $39.87B；将长债调仓为现金/短债可同步缩小长债头寸并抬高抗挤兑防线`}
                onChange={(v) => {
                  setSvbPreset('custom');
                  setLiquidBufferB(v);
                }}
              />
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
              <button
                type="button"
                className={`toggle-chip ${applyAociRemoval || svbResult.autoTaintedByRun ? 'on' : ''}`}
                onClick={() => {
                  if (svbResult.autoTaintedByRun) return;
                  setSvbPreset('custom');
                  setApplyAociRemoval((v) => !v);
                }}
              >
                <span>
                  {svbResult.autoTaintedByRun
                    ? '✓ 挤兑已耗尽 AFS（-$1.88B 浮亏强制实现）'
                    : `${applyAociRemoval ? '✓ ' : ''}取消 AOCI 豁免（扣减 AFS 浮亏 -$1.88B）`}
                </span>
              </button>
              <button
                type="button"
                className={`toggle-chip ${svbResult.isHtmTainted ? 'danger-on' : ''}`}
                onClick={() => {
                  if (svbResult.autoTaintedByRun) return;
                  setSvbPreset('custom');
                  setTaintHtm((v) => !v);
                }}
                title={
                  svbResult.autoTaintedByRun
                    ? '挤兑已刺穿 $39.87B 流动性防线，HTM 已被迫污染！'
                    : '模拟出售 HTM 触发全面按市价重估'
                }
              >
                <AlertTriangle size={14} />
                <span>
                  {svbResult.autoTaintedByRun
                    ? '挤兑刺穿防线 → HTM 已被迫污染全面盯市！'
                    : taintHtm
                      ? '✓ HTM 已触发污染（全额按市价重估）'
                      : '触发 HTM 会计污染（撕开附注遮羞布）'}
                </span>
              </button>
            </div>

            {/* Dual-Panel Forensic SVG */}
            <div className="chart-frame">
              <SvbForensicSvg
                svb={svbResult}
                rescue={l05Challenge.rescue}
                isCustomPortfolio={isCustomPortfolio}
              />
              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                  账面报告 CET1（12.1% 假安全）
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
                  Table 15 扣 AOCI 后（10.4%，仍未碰 HTM）
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
                  按市价重估真实净值（含 AFS+HTM 全浮亏）
                </span>
              </div>
            </div>

            {/* Live SVB Metrics */}
            <div className="sim-metrics-grid">
              <MetricCard
                label="账面报告 CET1 vs 有效 CET1"
                value={`12.1% → ${(svbResult.effectiveCet1Ratio * 100).toFixed(1)}%`}
                hint={`有效资本 ${formatBillionsSigned(svbResult.effectiveCet1Billions)}（红线 7.0%）`}
                tone={
                  svbResult.effectiveCet1Billions <= 0
                    ? 'danger'
                    : svbResult.effectiveCet1Ratio < SVB_2022Q4_BASELINE.cet1MinimumWithCcb
                      ? 'warning'
                      : 'positive'
                }
              />
              <MetricCard
                label="真实经济净值（按市价重估）"
                value={formatBillionsSigned(svbResult.economicMtmEquityBillions)}
                hint={`穿透后真实 CET1 比率 ${(svbResult.economicMtmCet1Ratio * 100).toFixed(1)}%`}
                tone={svbResult.economicMtmEquityBillions <= 0 ? 'danger' : 'positive'}
              />
              <MetricCard
                label="HTM 久期隐性浮亏 (6.2Y)"
                value={formatBillionsSigned(svbResult.htmMtmLossBillions)}
                hint={`吞噬账面 CET1 的 ${(svbResult.htmLossPctOfCet1 * 100).toFixed(1)}%`}
                tone={svbResult.htmLossPctOfCet1 >= 0.8 ? 'danger' : svbResult.htmLossPctOfCet1 >= 0.3 ? 'warning' : 'neutral'}
              />
              <MetricCard
                label="立即可变现防线 (现金+AFS)"
                value={`$${svbResult.immediateLiquidBufferBillions.toFixed(2)}B`}
                hint={
                  svbResult.liquidityShortfallBillions > 0
                    ? `缺口 -$${svbResult.liquidityShortfallBillions.toFixed(2)}B（被迫卖 HTM）`
                    : svbResult.liquidityCoverageRatio !== null
                      ? `当前外流覆盖倍数 ${svbResult.liquidityCoverageRatio.toFixed(2)}x`
                      : '尚未发生挤兑外流'
                }
                tone={
                  svbResult.liquidityStatus === 'run-failure'
                    ? 'danger'
                    : svbResult.liquidityStatus === 'strained'
                      ? 'warning'
                      : 'positive'
                }
              />
              <MetricCard
                label="HTM 污染锁状态"
                value={
                  svbResult.autoTaintedByRun
                    ? '挤兑强制污染'
                    : svbResult.isHtmTainted
                      ? '手动触发盯市'
                      : '未污染（隐匿中）'
                }
                hint="规则：卖出一小份即拖累整个 HTM 重估"
                tone={svbResult.isHtmTainted ? 'danger' : 'warning'}
              />
              <MetricCard
                label="清偿力综合诊断"
                value={solvencyInfo.text}
                hint="未投保存款 94% · 未结监管整改 31 项"
                tone={solvencyInfo.tone}
              />
            </div>

            <div className="sim-insight">
              <strong>尸检沙盒解读：</strong>
              {isCustomPortfolio
                ? `【救援调仓模式】已将证券组合久期调整为 ${portfolioDuration.toFixed(1)} 年、现金/短债流动缓冲调至 $${liquidBufferB.toFixed(1)}B（剩余久期债券头寸 $${l05Challenge.rescue.bondBookBillions.toFixed(1)}B）。在 +${svbRateShockBps} bps 利率冲击下，真实经济 CET1 为 $${l05Challenge.rescue.postShockCet1Billions.toFixed(2)}B（${(l05Challenge.rescue.postShockCet1Ratio * 100).toFixed(1)}%），面对 $${depositOutflowB}B 挤兑${l05Challenge.rescue.liquiditySurvived ? `防线稳固（盈余 +$${l05Challenge.rescue.postRunLiquidSurplusBillions.toFixed(1)}B）` : `仍被击穿 -$${Math.abs(l05Challenge.rescue.postRunLiquidSurplusBillions).toFixed(1)}B`}！`
                : buildSvbInsight(svbResult)}
            </div>
          </>
        )}

        {activeLab === 'bond' && (
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn btn-accent btn-sm"
              onClick={() => {
                setActiveLab('svb');
                applySvbPreset(SVB_PRESETS.find((p) => p.id === 'rescueExam') ?? SVB_PRESETS[0]);
              }}
            >
              前往「硅谷银行爆雷沙盒」执行 +400bp 救援闯关
            </button>
          </div>
        )}

        <ChallengeCard
          courseSlug="money-rates-macro"
          lessonId="lesson-05-bond-duration-svb"
          challengeId="ch-05-svb-rescue"
          title="闯关任务：调低久期与增厚现金，帮硅谷银行躲过 +400bp 加息与挤兑"
          goal="切换至「硅谷银行爆雷沙盒」，在利率冲击 ≥ +400 bps 且 48 小时存款外流 ≥ $42B 的双重风暴下，调低证券组合久期并提高现金/短债缓冲，使银行流动性存活（缓冲 ≥ 外流）且盯市重估后真实 CET1 ≥ 7.0%。"
          isSolved={l05Challenge.isSolved}
          hint="先点击「闯关考题：+400bp 加息 + $50B 挤兑」预设（或将加息拉到 +400bp、外流拉到 $42B+），然后把「证券组合目标久期」压低到 ~1.0–1.5 年，同时把「现金+超短债流动缓冲」拉升至 ≥ $55B 以上即可同时守住流动性与 7% 资本红线！"
          insightSummary="硅谷银行绝非无解的宿命：6.2 年久期遇到 +400 bps 加息会造成超过 $22B 的真实经济亏损，一口气吃光全部 $13.7B 账面资本；但只要在加息前把部分长债替换为高流动性短债/现金（将组合久期压短至 1.2 年附近、将流动缓冲扩至 $60B），哪怕同时遭遇 +400 bps 加息与 $50B 数字挤兑，银行照样稳健存活！"
          checklist={l05Challenge.checklist}
          progressLabel={l05Challenge.progressLabel}
          onResetChallenge={handleResetChallenge}
        />
      </div>
    </section>
  );
}
