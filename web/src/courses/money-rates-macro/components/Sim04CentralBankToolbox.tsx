import { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Landmark,
  RotateCcw,
  Scale,
  SlidersHorizontal,
} from 'lucide-react';
import {
  FED_BOX_35_BASELINE_2020_06_24,
  SEPT_2019_RESERVE_STRESS_THRESHOLD_B,
  ampleReservesCorridor,
  applyFedBalanceSheetShock,
  simulateLaggedTransmission,
  taylorRuleBenchmark,
  type AmpleReservesCorridorResult,
  type FedBalanceSheetScenarioResult,
  type LaggedTransmissionResult,
  type TaylorRuleResult,
} from '../math/centralBankToolbox';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { LineChartSvg, type ChartSeries, type HorizontalGuide } from '../../../shell/ui/SvgChart';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { evaluateL04Challenge } from '../math/challenges';

type ActiveTab = 'corridor' | 'transmission';

type CorridorPresetId = 'ample2024' | 'sept2019' | 'elb2020' | 'scarcePre2008' | 'custom';
type BalancePresetId = 'box35' | 'tgaSurge' | 'deepQt' | 'emergencyQe' | 'custom';
type MacroPresetId = 'volcker' | 'softLanding' | 'recessionElb' | 'longLag' | 'custom';

interface CorridorPreset {
  id: Exclude<CorridorPresetId, 'custom'>;
  label: string;
  iorbPct: number;
  onRrpPct: number;
  discountPct: number;
  supplyRatio: number;
}

const CORRIDOR_PRESETS: CorridorPreset[] = [
  {
    id: 'ample2024',
    label: '充裕准备金常态 (高息地板)',
    iorbPct: 5.4,
    onRrpPct: 5.3,
    discountPct: 5.5,
    supplyRatio: 1.7,
  },
  {
    id: 'sept2019',
    label: '2019.09 缩表逼近稀缺拐点',
    iorbPct: 2.1,
    onRrpPct: 2.0,
    discountPct: 2.75,
    supplyRatio: 0.72,
  },
  {
    id: 'elb2020',
    label: '2020 零利率下限 (ELB)',
    iorbPct: 0.1,
    onRrpPct: 0.0,
    discountPct: 0.25,
    supplyRatio: 2.0,
  },
  {
    id: 'scarcePre2008',
    label: '2008 前稀缺准备金旧体制',
    iorbPct: 4.5,
    onRrpPct: 4.25,
    discountPct: 5.25,
    supplyRatio: 0.35,
  },
];

interface BalancePreset {
  id: Exclude<BalancePresetId, 'custom'>;
  label: string;
  qeDeltaB: number;
  tgaDeltaB: number;
  currencyDeltaB: number;
}

const BALANCE_PRESETS: BalancePreset[] = [
  {
    id: 'box35',
    label: 'Box 3.5 官方基准 ($7,082B)',
    qeDeltaB: 0,
    tgaDeltaB: 0,
    currencyDeltaB: 0,
  },
  {
    id: 'tgaSurge',
    label: '财政部发债吸金 TGA +$500B',
    qeDeltaB: 0,
    tgaDeltaB: 500,
    currencyDeltaB: 0,
  },
  {
    id: 'deepQt',
    label: '深度 QT -$1,500B（穿破 $1.5T 线）',
    qeDeltaB: -1500,
    tgaDeltaB: 0,
    currencyDeltaB: 0,
  },
  {
    id: 'emergencyQe',
    label: '紧急 QE 购债 +$1,000B',
    qeDeltaB: 1000,
    tgaDeltaB: 0,
    currencyDeltaB: 0,
  },
];

interface MacroPreset {
  id: Exclude<MacroPresetId, 'custom'>;
  label: string;
  rateShockBps: number;
  lagQuarters: number;
  initialInflation: number;
  initialGap: number;
  rStar: number;
  wPi: number;
}

const MACRO_PRESETS: MacroPreset[] = [
  {
    id: 'volcker',
    label: '沃尔克式铁腕紧缩 (+450 bps)',
    rateShockBps: 450,
    lagQuarters: 4,
    initialInflation: 7.5,
    initialGap: 1.0,
    rStar: 2.0,
    wPi: 0.5,
  },
  {
    id: 'softLanding',
    label: '预防性软着陆风格化剧本 (+125 bps)',
    rateShockBps: 125,
    lagQuarters: 4,
    initialInflation: 3.2,
    initialGap: 0.8,
    rStar: 2.0,
    wPi: 0.5,
  },
  {
    id: 'recessionElb',
    label: '深度衰退撞击 ELB (-250 bps)',
    rateShockBps: -250,
    lagQuarters: 4,
    initialInflation: 1.0,
    initialGap: -4.0,
    rStar: 1.0,
    wPi: 0.5,
  },
  {
    id: 'longLag',
    label: '长时滞滞后过冲 (+400 bps · 7季)',
    rateShockBps: 400,
    lagQuarters: 7,
    initialInflation: 5.5,
    initialGap: 1.2,
    rStar: 1.5,
    wPi: 0.5,
  },
];

function formatRatePct(dec: number, digits = 2): string {
  return `${(dec * 100).toFixed(digits)}%`;
}

function formatBillions(v: number): string {
  const sign = v < 0 ? '-' : '';
  return `${sign}$${Math.abs(v).toLocaleString('en-US', { maximumFractionDigits: 0 })}B`;
}

function formatSignedBillions(v: number): string {
  if (Math.abs(v) < 0.5) return '$0B';
  return `${v > 0 ? '+' : '-'}$${Math.abs(v).toLocaleString('en-US', { maximumFractionDigits: 0 })}B`;
}

function regimeLabel(regime: AmpleReservesCorridorResult['regime']): string {
  if (regime === 'ample') return '充裕准备金地板区';
  if (regime === 'transitional') return '过渡敏感拐点区';
  return '稀缺准备金陡坡区';
}

function CorridorDemandSvg({ corridor }: { corridor: AmpleReservesCorridorResult }) {
  const width = 720;
  const height = 278;
  const pad = { top: 26, right: 24, bottom: 38, left: 60 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const pts = corridor.demandCurvePoints;
  const xMin = pts[0]?.reserveSupplyRatio ?? 0.05;
  const xMax = pts[pts.length - 1]?.reserveSupplyRatio ?? 2.4;

  const spread = Math.max(0.004, corridor.discountRate - corridor.onRrp);
  const yMin = Math.max(0, corridor.onRrp - spread * 0.35);
  const yMax = corridor.discountRate + spread * 0.35;

  const mapX = (x: number) => pad.left + ((x - xMin) / Math.max(xMax - xMin, 1e-6)) * plotW;
  const mapY = (y: number) =>
    pad.top + plotH * (1 - (y - yMin) / Math.max(yMax - yMin, 1e-6));

  const curvePath = pts
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${mapX(p.reserveSupplyRatio).toFixed(1)} ${mapY(p.effr).toFixed(1)}`)
    .join(' ');

  const opX = mapX(corridor.reserveSupplyRatio);
  const opY = mapY(corridor.effr);

  const scarceEndX = mapX(0.85);
  const transEndX = mapX(1.1);
  const yDisc = mapY(corridor.discountRate);
  const yIorb = mapY(corridor.iorb);
  const yRrp = mapY(corridor.onRrp);

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => yMin + f * (yMax - yMin));
  const xTicks = [0.25, 0.85, 1.1, 1.6, 2.2].filter((t) => t >= xMin && t <= xMax);

  // Avoid label collision when IORB and ON RRP are close
  const iorbLabelDy = Math.abs(yRrp - yIorb) < 16 ? -6 : -5;
  const rrpLabelDy = Math.abs(yRrp - yIorb) < 16 ? 13 : 12;

  return (
    <svg
      className="chart-svg"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="美联储充裕准备金需求曲线与利率走廊示意图"
    >
      {/* Regime background bands */}
      <rect
        x={pad.left}
        y={pad.top}
        width={Math.max(0, scarceEndX - pad.left)}
        height={plotH}
        fill="var(--accent-danger-soft)"
        opacity={0.7}
      />
      <rect
        x={scarceEndX}
        y={pad.top}
        width={Math.max(0, transEndX - scarceEndX)}
        height={plotH}
        fill="var(--accent-warning-soft)"
        opacity={0.7}
      />
      <rect
        x={transEndX}
        y={pad.top}
        width={Math.max(0, width - pad.right - transEndX)}
        height={plotH}
        fill="var(--accent-positive-soft)"
        opacity={0.7}
      />

      {/* Regime zone titles */}
      <text
        x={(pad.left + scarceEndX) / 2}
        y={pad.top + 14}
        textAnchor="middle"
        fontSize={10}
        fontWeight={600}
        fill="var(--accent-danger)"
        fontFamily="var(--font-sans)"
      >
        稀缺陡坡区 (&lt;0.85x)
      </text>
      <text
        x={(scarceEndX + transEndX) / 2}
        y={pad.top + 14}
        textAnchor="middle"
        fontSize={9.5}
        fontWeight={600}
        fill="var(--accent-warning)"
        fontFamily="var(--font-sans)"
      >
        拐点
      </text>
      <text
        x={(transEndX + width - pad.right) / 2}
        y={pad.top + 14}
        textAnchor="middle"
        fontSize={10}
        fontWeight={600}
        fill="var(--accent-positive)"
        fontFamily="var(--font-sans)"
      >
        充裕准备金平坦地板区 (≥1.10x · 现代常态)
      </text>

      {/* Horizontal Y ticks */}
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
              fontFamily="var(--font-mono)"
            >
              {(val * 100).toFixed(2)}%
            </text>
          </g>
        );
      })}

      {/* Corridor horizontal reference bounds */}
      <line
        x1={pad.left}
        y1={yDisc}
        x2={width - pad.right}
        y2={yDisc}
        stroke="var(--accent-danger)"
        strokeWidth={1.5}
        strokeDasharray="6 4"
      />
      <text
        x={width - pad.right - 4}
        y={Math.max(pad.top + 24, yDisc - 5)}
        textAnchor="end"
        fontSize={10}
        fontWeight={600}
        fill="var(--accent-danger)"
        fontFamily="var(--font-sans)"
      >
        贴现窗天花板 {formatRatePct(corridor.discountRate)}
      </text>

      <line
        x1={pad.left}
        y1={yIorb}
        x2={width - pad.right}
        y2={yIorb}
        stroke="var(--accent-primary)"
        strokeWidth={1.4}
        strokeDasharray="5 4"
      />
      <text
        x={width - pad.right - 4}
        y={yIorb + iorbLabelDy}
        textAnchor="end"
        fontSize={10}
        fontWeight={600}
        fill="var(--accent-primary)"
        fontFamily="var(--font-sans)"
      >
        IORB 银行主底 {formatRatePct(corridor.iorb)}
      </text>

      <line
        x1={pad.left}
        y1={yRrp}
        x2={width - pad.right}
        y2={yRrp}
        stroke="var(--accent-positive)"
        strokeWidth={1.5}
        strokeDasharray="4 3"
      />
      <text
        x={width - pad.right - 4}
        y={Math.min(pad.top + plotH - 4, yRrp + rrpLabelDy)}
        textAnchor="end"
        fontSize={10}
        fontWeight={600}
        fill="var(--accent-positive)"
        fontFamily="var(--font-sans)"
      >
        ON RRP 非银硬底 {formatRatePct(corridor.onRrp)}
      </text>

      {/* Downward-sloping reserve demand curve */}
      <path
        d={curvePath}
        fill="none"
        stroke="var(--chart-label-strong)"
        strokeWidth={2.8}
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {/* Vertical reserve supply line */}
      <line
        x1={opX}
        y1={pad.top + 18}
        x2={opX}
        y2={pad.top + plotH}
        stroke="var(--accent-warning)"
        strokeWidth={2.1}
        strokeDasharray="5 3"
      />
      <text
        x={opX > width - 160 ? opX - 8 : opX + 8}
        y={pad.top + plotH - 8}
        textAnchor={opX > width - 160 ? 'end' : 'start'}
        fontSize={10}
        fontWeight={700}
        fill="var(--accent-warning)"
        fontFamily="var(--font-sans)"
      >
        准备金供给 {corridor.reserveSupplyRatio.toFixed(2)}x
      </text>

      {/* Operating point dot + callout pill */}
      <circle cx={opX} cy={opY} r={6.5} fill="var(--accent-primary)" stroke="var(--chart-surface)" strokeWidth={2.5} />
      <g
        transform={`translate(${Math.min(width - pad.right - 126, Math.max(pad.left + 8, opX - 58))}, ${
          opY < pad.top + 52 ? opY + 12 : opY - 34
        })`}
      >
        <rect
          x={0}
          y={0}
          width={118}
          height={24}
          rx={6}
          fill="var(--bg-subtle)"
          fillOpacity={0.96}
          stroke="var(--border-strong)"
          strokeWidth={1}
        />
        <text
          x={59}
          y={15.5}
          textAnchor="middle"
          fontSize={10.5}
          fontWeight={700}
          fill="var(--ink-primary)"
          fontFamily="var(--font-mono)"
        >
          EFFR {formatRatePct(corridor.effr)}
        </text>
      </g>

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
          y={height - 16}
          textAnchor="middle"
          fontSize={10.2}
          fill="var(--chart-label)"
          fontFamily="var(--font-mono)"
        >
          {t.toFixed(2)}x
        </text>
      ))}
      <text
        x={pad.left + plotW / 2}
        y={height - 2}
        textAnchor="middle"
        fontSize={10}
        fill="var(--chart-label)"
        fontFamily="var(--font-sans)"
      >
        银行体系准备金供给充裕度（1.00x = 充裕拐点）
      </text>
    </svg>
  );
}

function BalanceSheetIdentitySvg({ scenario }: { scenario: FedBalanceSheetScenarioResult }) {
  const { after } = scenario;
  const width = 720;
  const height = 228;
  const pad = { left: 108, right: 24, top: 20 };
  const barW = width - pad.left - pad.right;

  const scaleMax = Math.max(8500, after.totalAssets * 1.05, after.totalNonReserveLiab * 1.05);
  const toW = (v: number) => Math.max(0, (Math.max(0, v) / scaleMax) * barW);

  const assetSegments = [
    { label: '美国国债', value: after.assets.treasuries, color: 'var(--accent-primary)', textColor: 'var(--badge-solid-fg)' },
    { label: '机构债与 MBS', value: after.assets.mbs, color: '#2563eb', textColor: '#ffffff' },
    { label: '其他资产', value: after.assets.other, color: '#93c5fd', textColor: '#0f172a' },
  ];

  const reservesPos = Math.max(0, after.reserves);
  const liabSegments = [
    {
      label: '银行准备金',
      value: reservesPos,
      color: after.ampleReserveStressWarning ? 'var(--accent-danger)' : 'var(--accent-positive)',
      textColor: 'var(--badge-solid-fg)',
    },
    { label: '流通现金', value: after.nonReserveLiab.currency, color: 'var(--ink-muted)', textColor: 'var(--badge-solid-fg)' },
    { label: '财政部 TGA', value: after.nonReserveLiab.tga, color: 'var(--accent-warning)', textColor: 'var(--badge-solid-fg)' },
    { label: '资本及其他', value: after.nonReserveLiab.other, color: '#a8a29e', textColor: '#0f172a' },
  ];

  const stressX = pad.left + toW(SEPT_2019_RESERVE_STRESS_THRESHOLD_B);
  const reserveBarW = toW(reservesPos);

  let assetCursor = pad.left;
  let liabCursor = pad.left;

  return (
    <svg
      className="chart-svg"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="美联储 Box 3.5 资产负债表恒等式与准备金警戒线可视化"
    >
      {/* Row 1: Assets */}
      <text
        x={pad.left - 10}
        y={pad.top + 17}
        textAnchor="end"
        fontSize={11.5}
        fontWeight={700}
        fill="var(--chart-label-strong)"
        fontFamily="var(--font-sans)"
      >
        联储总资产
      </text>
      <text
        x={pad.left - 10}
        y={pad.top + 32}
        textAnchor="end"
        fontSize={10.5}
        fill="var(--accent-primary)"
        fontFamily="var(--font-mono)"
      >
        {formatBillions(after.totalAssets)}
      </text>
      <rect
        x={pad.left}
        y={pad.top}
        width={barW}
        height={38}
        rx={6}
        fill="var(--bg-muted)"
        opacity={0.55}
      />
      {assetSegments.map((seg) => {
        const w = toW(seg.value);
        const x = assetCursor;
        assetCursor += w;
        return (
          <g key={seg.label}>
            <rect x={x} y={pad.top} width={w} height={38} fill={seg.color} stroke="var(--chart-surface)" strokeWidth={1.2} />
            {w >= 72 && (
              <text
                x={x + w / 2}
                y={pad.top + 23}
                textAnchor="middle"
                fontSize={10}
                fontWeight={600}
                fill={seg.textColor}
                fontFamily="var(--font-sans)"
              >
                {seg.label} {formatBillions(seg.value)}
              </text>
            )}
          </g>
        );
      })}

      {/* Equals divider */}
      <text
        x={pad.left - 10}
        y={pad.top + 59}
        textAnchor="end"
        fontSize={10.5}
        fontWeight={700}
        fill="var(--chart-label)"
        fontFamily="var(--font-mono)"
      >
        ≡ 恒等于
      </text>
      <line
        x1={pad.left}
        y1={pad.top + 55}
        x2={width - pad.right}
        y2={pad.top + 55}
        stroke="var(--chart-grid)"
        strokeDasharray="4 4"
      />

      {/* Row 2: Liabilities + Reserves */}
      <text
        x={pad.left - 10}
        y={pad.top + 89}
        textAnchor="end"
        fontSize={11.5}
        fontWeight={700}
        fill="var(--chart-label-strong)"
        fontFamily="var(--font-sans)"
      >
        负债与准备金
      </text>
      <text
        x={pad.left - 10}
        y={pad.top + 104}
        textAnchor="end"
        fontSize={10.5}
        fill={after.ampleReserveStressWarning ? 'var(--accent-danger)' : 'var(--accent-positive)'}
        fontFamily="var(--font-mono)"
      >
        准备金 {formatBillions(after.reserves)}
      </text>
      <rect
        x={pad.left}
        y={pad.top + 72}
        width={barW}
        height={38}
        rx={6}
        fill="var(--bg-muted)"
        opacity={0.55}
      />
      {liabSegments.map((seg) => {
        const w = toW(seg.value);
        const x = liabCursor;
        liabCursor += w;
        return (
          <g key={seg.label}>
            <rect x={x} y={pad.top + 72} width={w} height={38} fill={seg.color} stroke="var(--chart-surface)" strokeWidth={1.2} />
            {w >= 72 && (
              <text
                x={x + w / 2}
                y={pad.top + 95}
                textAnchor="middle"
                fontSize={10}
                fontWeight={600}
                fill={seg.textColor}
                fontFamily="var(--font-sans)"
              >
                {seg.label} {formatBillions(seg.value)}
              </text>
            )}
          </g>
        );
      })}

      {/* Row 3: Reserves Stress Meter vs $1,500B Sept 2019 Floor */}
      <text
        x={pad.left - 10}
        y={pad.top + 157}
        textAnchor="end"
        fontSize={11}
        fontWeight={700}
        fill="var(--ink-secondary)"
        fontFamily="var(--font-sans)"
      >
        准备金安全垫
      </text>
      <text
        x={pad.left - 10}
        y={pad.top + 172}
        textAnchor="end"
        fontSize={9.8}
        fill="var(--chart-label)"
        fontFamily="var(--font-mono)"
      >
        对比 $1,500B 底线
      </text>
      <rect
        x={pad.left}
        y={pad.top + 143}
        width={barW}
        height={24}
        rx={5}
        fill="var(--bg-subtle)"
        stroke="var(--chart-grid)"
      />
      <rect
        x={pad.left}
        y={pad.top + 143}
        width={reserveBarW}
        height={24}
        rx={5}
        fill={after.ampleReserveStressWarning ? 'var(--accent-danger)' : 'var(--accent-positive)'}
        opacity={0.9}
      />
      <line
        x1={stressX}
        y1={pad.top + 132}
        x2={stressX}
        y2={pad.top + 178}
        stroke="var(--accent-danger)"
        strokeWidth={2}
        strokeDasharray="4 3"
      />
      <text
        x={stressX + 6}
        y={pad.top + 137}
        fontSize={10}
        fontWeight={700}
        fill="var(--accent-danger)"
        fontFamily="var(--font-sans)"
      >
        2019.09 回购压力底线 ($1,500B / ~7% GDP)
      </text>
      <text
        x={Math.min(width - pad.right - 6, Math.max(pad.left + 8, pad.left + reserveBarW + 8))}
        y={pad.top + 159}
        fontSize={10.5}
        fontWeight={700}
        fill={after.ampleReserveStressWarning ? 'var(--accent-danger)' : 'var(--accent-positive)'}
        fontFamily="var(--font-mono)"
      >
        {formatBillions(after.reserves)} ({(after.reservesShareOfAssets * 100).toFixed(1)}% 资产)
      </text>

      {/* Bottom scale ticks */}
      {[0, 1500, 3000, 5000, 7000].map((v) => {
        const x = pad.left + toW(v);
        if (x > width - pad.right + 2) return null;
        return (
          <text
            key={v}
            x={x}
            y={height - 6}
            textAnchor="middle"
            fontSize={9.5}
            fill="var(--chart-label)"
            fontFamily="var(--font-mono)"
          >
            ${v.toLocaleString('en-US')}B
          </text>
        );
      })}
    </svg>
  );
}

function buildCorridorInsight(
  corridor: AmpleReservesCorridorResult,
  balance: FedBalanceSheetScenarioResult,
): string {
  const { regime, effr, iorb, onRrp, discountRate, slopeAtOperatingPoint } = corridor;
  const { after, reservesDelta } = balance;

  const transitionalSpreadText =
    corridor.spreadToIorbBps >= 0
      ? `高出 IORB +${corridor.spreadToIorbBps.toFixed(0)} bps`
      : `距 IORB ${corridor.spreadToIorbBps.toFixed(0)} bps、已高出 ON RRP +${Math.max(0, corridor.spreadToOnRrpBps).toFixed(0)} bps`;

  const corridorNote =
    regime === 'ample'
      ? `当前银行准备金处于充裕平坦区（供给 ${corridor.reserveSupplyRatio.toFixed(2)}x），EFFR 被稳稳钉在 ${formatRatePct(effr)}（紧贴 IORB ${formatRatePct(iorb)} 与 ON RRP ${formatRatePct(onRrp)} 构成的双底板上，曲线局部斜率仅 ${(slopeAtOperatingPoint * 100).toFixed(2)} 个百分点/倍）。此时美联储只需直接上调或下调管理利率就能“一键调息”，完全不必像 2008 年前那样每天买卖国债挤准备金！`
      : regime === 'transitional'
        ? `警觉：准备金供给已逼近充裕与稀缺的过渡拐点（${corridor.reserveSupplyRatio.toFixed(2)}x），EFFR 抬升至 ${formatRatePct(effr)}（${transitionalSpreadText}）。一旦继续缩表或遭遇季末缴税吸金，利率将突然跳离地板！`
        : `已跌入稀缺准备金陡坡区（${corridor.reserveSupplyRatio.toFixed(2)}x）！准备金稀缺导致银行间拆借利率飙升至 ${formatRatePct(effr)}，逼近贴现窗天花板 ${formatRatePct(discountRate)}（局部斜率骤增至 ${(slopeAtOperatingPoint * 100).toFixed(2)} 个百分点/倍）。这正是 2008 年前旧体制与 2019 年 9 月回购风波的缩影。`;

  const bsNote =
    after.reserves <= 0
      ? ` 下方资产负债表已触发极端算术负值（${formatBillions(after.reserves)}，变动 ${formatSignedBillions(reservesDelta)}）：现实中全银行体系总准备金不可能跌破 $0——在触零前银行会被迫冲向贴现窗或常备回购便利借钱，从而被动扩表补回资产端！`
      : after.ampleReserveStressWarning
        ? ` 下方资产负债表中，银行准备金已滑落至 ${formatBillions(after.reserves)}（较 Box 3.5 变动 ${formatSignedBillions(reservesDelta)}），触发 2019 年 9 月 $1,500B 充裕底线警报！`
        : Math.abs(reservesDelta) > 1
          ? ` 下方资产负债表精确验证：本次冲击令银行准备金变动 ${formatSignedBillions(reservesDelta)} 至 ${formatBillions(after.reserves)}（恒等式残差精确为 $0），说明哪怕美联储不动资产，财政部 TGA 吸金也会按 1:1 抽走银行准备金。`
          : ` 下方展示的是美联储 2020 年 6 月 24 日官方 Box 3.5 账目（总资产 $7,082B → 银行准备金 $2,938B），试着点一下「财政部发债吸金 TGA +$500B」或「深度 QT -$1,500B（穿破 $1.5T 线）」，亲眼看准备金如何被等额抽干。`;

  return corridorNote + bsNote;
}

function buildTransmissionInsight(
  tx: LaggedTransmissionResult,
  taylor: TaylorRuleResult,
): string {
  const q1Inf = tx.points[1]?.inflation ?? tx.initialInflation;
  const lagWarning =
    tx.rateShockBps > 0 && q1Inf > tx.initialInflation
      ? `注意看第 1 季度反直觉一幕：虽然央行立刻暴力加息 +${tx.rateShockBps} bps，但由于传导存在时滞，第 1 季通胀不仅没跌、反而惯性冲高至 ${q1Inf.toFixed(2)}%，产出缺口要拖到第 ${tx.peakOutputImpactQuarter} 季（约 ${(tx.peakOutputImpactQuarter / 4).toFixed(1)} 年后）才见底（${tx.peakOutputImpactGap.toFixed(2)}%）！`
      : tx.rateShockBps < 0
        ? `当前施加 ${tx.rateShockBps} bps 宽松冲击，产出缺口在第 ${tx.peakOutputImpactQuarter} 季（约 ${(tx.peakOutputImpactQuarter / 4).toFixed(1)} 年后）达到峰值 ${tx.peakOutputImpactGap >= 0 ? '+' : ''}${tx.peakOutputImpactGap.toFixed(2)}%，第 16 季末通胀演进至 ${tx.finalInflation.toFixed(2)}%。`
        : `当前利率冲击为 0 bps，经济仅沿原有初始产出缺口与通胀惯性自然演化。`;

  const overshootNote = tx.overshootRisk
    ? ` 过冲预警已亮红灯：政策力度叠加 ${tx.lagQuarters} 季度滞后，把经济推入了过度收缩或过热区——这正是“只看后视镜开车”的经典代价。`
    : ` 当前节奏尚处于可控软着陆区间，第 16 季末通胀平滑回落/收敛至 ${tx.finalInflation.toFixed(2)}%。`;

  const taylorNote = !taylor.satisfiesTaylorPrinciple
    ? ` 【泰勒原则警报】你把通胀权重调到了 ${((taylor.inflationResponseSlope - 1)).toFixed(1)} ≤ 0（名义利率对通胀斜率仅 ${taylor.inflationResponseSlope.toFixed(1)} ≤ 1），通胀越涨、实际利率反而越低，等于火上浇油！`
    : taylor.isElbBinding
      ? ` 【ELB 约束触发】按外部 Taylor 教学标尺测算的理想名义利率已跌至 ${taylor.rawRate.toFixed(2)}%（负数），但现实名义利率被锁死在 0.00% 有效下限（实际利率被迫高悬在 ${taylor.realPolicyRate.toFixed(2)}%），常规降息耗尽、必须转入前瞻指引与 QE。`
      : ` 按外部 Taylor 教学标尺参考，当前通胀与缺口对应的名义政策利率为 ${taylor.clampedRate.toFixed(2)}%（隐含实际利率 ${taylor.realPolicyRate.toFixed(2)}%，满足斜率 ${taylor.inflationResponseSlope.toFixed(1)} > 1 的泰勒原则）。`;

  return lagWarning + overshootNote + taylorNote;
}

export function Sim04CentralBankToolbox() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('corridor');

  // Tab 1A: Ample-Reserves Corridor state (stored in percentage points for sliders, converted to decimals for engine)
  const [corridorPreset, setCorridorPreset] = useState<CorridorPresetId>('ample2024');
  const [iorbPct, setIorbPct] = useState(5.4);
  const [onRrpPct, setOnRrpPct] = useState(5.3);
  const [discountPct, setDiscountPct] = useState(5.5);
  const [supplyRatio, setSupplyRatio] = useState(1.7);

  // Tab 1B: Fed Box 3.5 Balance Sheet Shock state ($B)
  const [balancePreset, setBalancePreset] = useState<BalancePresetId>('box35');
  const [qeDeltaB, setQeDeltaB] = useState(0);
  const [tgaDeltaB, setTgaDeltaB] = useState(0);
  const [currencyDeltaB, setCurrencyDeltaB] = useState(0);

  // Tab 2: Lagged Transmission & Taylor Benchmark state
  const [macroPreset, setMacroPreset] = useState<MacroPresetId>('volcker');
  const [rateShockBps, setRateShockBps] = useState(450);
  const [lagQuarters, setLagQuarters] = useState(4);
  const [initialInflation, setInitialInflation] = useState(7.5);
  const [initialGap, setInitialGap] = useState(1.0);
  const [rStar, setRStar] = useState(2.0);
  const [wPi, setWPi] = useState(0.5);

  // Corridor invariant-preserving slider handlers (strictly enforces ON RRP <= IORB <= Discount Rate)
  const handleIorbChange = (next: number) => {
    setCorridorPreset('custom');
    setIorbPct(next);
    if (onRrpPct > next) setOnRrpPct(next);
    if (discountPct < next) setDiscountPct(next);
  };

  const handleOnRrpChange = (next: number) => {
    setCorridorPreset('custom');
    setOnRrpPct(next);
    if (iorbPct < next) setIorbPct(next);
    if (discountPct < next) setDiscountPct(next);
  };

  const handleDiscountChange = (next: number) => {
    setCorridorPreset('custom');
    setDiscountPct(next);
    if (iorbPct > next) setIorbPct(next);
    if (onRrpPct > next) setOnRrpPct(next);
  };

  const applyCorridorPreset = (p: CorridorPreset) => {
    setCorridorPreset(p.id);
    setIorbPct(p.iorbPct);
    setOnRrpPct(p.onRrpPct);
    setDiscountPct(p.discountPct);
    setSupplyRatio(p.supplyRatio);
  };

  const applyBalancePreset = (p: BalancePreset) => {
    setBalancePreset(p.id);
    setQeDeltaB(p.qeDeltaB);
    setTgaDeltaB(p.tgaDeltaB);
    setCurrencyDeltaB(p.currencyDeltaB);
  };

  const applyMacroPreset = (p: MacroPreset) => {
    setMacroPreset(p.id);
    setRateShockBps(p.rateShockBps);
    setLagQuarters(p.lagQuarters);
    setInitialInflation(p.initialInflation);
    setInitialGap(p.initialGap);
    setRStar(p.rStar);
    setWPi(p.wPi);
  };

  // Pure math engine evaluations
  const corridor = useMemo(
    () => ampleReservesCorridor(iorbPct / 100, onRrpPct / 100, discountPct / 100, supplyRatio),
    [iorbPct, onRrpPct, discountPct, supplyRatio],
  );

  const balanceScenario = useMemo(
    () =>
      applyFedBalanceSheetShock(
        {
          qeTreasuriesDelta: qeDeltaB,
          tgaDelta: tgaDeltaB,
          currencyDelta: currencyDeltaB,
        },
        FED_BOX_35_BASELINE_2020_06_24.assets,
        FED_BOX_35_BASELINE_2020_06_24.nonReserveLiab,
      ),
    [qeDeltaB, tgaDeltaB, currencyDeltaB],
  );

  const transmission = useMemo(
    () => simulateLaggedTransmission(initialInflation, initialGap, rateShockBps, lagQuarters, 16),
    [initialInflation, initialGap, rateShockBps, lagQuarters],
  );

  const taylor = useMemo(
    () => taylorRuleBenchmark(rStar, initialInflation, 2.0, initialGap, wPi, 0.5, 0),
    [rStar, initialInflation, initialGap, wPi],
  );

  const l04Challenge = useMemo(
    () =>
      evaluateL04Challenge({
        iorbPct,
        onRrpPct,
        discountPct,
        supplyRatio,
        qeDeltaB,
        tgaDeltaB,
        currencyDeltaB,
      }),
    [iorbPct, onRrpPct, discountPct, supplyRatio, qeDeltaB, tgaDeltaB, currencyDeltaB],
  );

  const handleResetChallenge = () => {
    setActiveTab('corridor');
    applyCorridorPreset(CORRIDOR_PRESETS[0]);
    applyBalancePreset(BALANCE_PRESETS[0]);
  };

  // Sync balance-sheet reserves ratio into corridor supply slider
  const syncReservesToCorridor = () => {
    // Map $1,500B stress floor -> ~0.85x scarce knee, $2,938B baseline -> ~1.66x ample floor
    const mapped = Math.min(2.2, Math.max(0.2, (balanceScenario.after.reserves / 1765)));
    const rounded = Math.round(mapped * 20) / 20;
    setCorridorPreset('custom');
    setSupplyRatio(rounded);
  };

  // Transmission SVG chart data
  const transmissionChart = useMemo(() => {
    const inflationSeries = transmission.points.map((p) => p.inflation);
    const gapSeries = transmission.points.map((p) => p.outputGap);
    const series: ChartSeries[] = [
      {
        id: 'inflation',
        label: '通胀率 π_t (%)',
        color: 'var(--accent-danger)',
        values: inflationSeries,
        strokeWidth: 2.8,
      },
      {
        id: 'output-gap',
        label: '产出缺口 y_t − y* (%)',
        color: 'var(--accent-primary)',
        values: gapSeries,
        strokeWidth: 2.6,
      },
    ];
    const guides: HorizontalGuide[] = [
      { y: 2.0, label: '美联储 2% 通胀目标', color: 'var(--accent-positive)', dashed: true },
      { y: 0.0, label: '潜在产出零缺口 (0%)', color: 'var(--chart-label)', dashed: true },
    ];
    return { series, guides };
  }, [transmission]);

  return (
    <section className="sim-card" aria-label="美联储货币政策工具箱与滞后传导模拟器">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 04 · CENTRAL BANK CONSOLE</span>
          <h3 className="sim-title">
            {activeTab === 'corridor'
              ? '充裕准备金利率走廊 & 美联储资产负债表（Box 3.5）'
              : '滞后传导与通胀-就业权衡控制台（+ Taylor 教学参考标尺）'}
          </h3>
        </div>
        <div className="pill-group" role="tablist" aria-label="央行模拟器模式切换">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'corridor'}
            className={`pill-btn ${activeTab === 'corridor' ? 'active' : ''}`}
            onClick={() => setActiveTab('corridor')}
          >
            <Landmark size={14} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 5 }} />
            利率走廊 &amp; 联储账本
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'transmission'}
            className={`pill-btn ${activeTab === 'transmission' ? 'active' : ''}`}
            onClick={() => setActiveTab('transmission')}
          >
            <Activity size={14} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 5 }} />
            滞后传导 &amp; Taylor 标尺
          </button>
        </div>
      </div>

      <div className="sim-body">
        {activeTab === 'corridor' ? (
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
              <strong style={{ color: 'var(--accent-primary)' }}>动手试一试：</strong>
              先在充裕区（供给 <code>1.70x</code>）里拖动 <strong>IORB / ON RRP</strong>，感受“不买卖国债也能直接抬升 EFFR”；再把<strong>准备金供给充裕度</strong>往左拉到 <code>0.60x</code> 以下，亲眼看 EFFR 沿着陡坡飙向贴现窗天花板！最后到下半区点击「财政部发债吸金 TGA +$500B」或「深度 QT -$1,500B（穿破 $1.5T 线）」，看准备金如何被等额抽干。
            </div>

            {/* Part 1A: Corridor Presets */}
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
              <span
                style={{
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  color: 'var(--ink-muted)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                }}
              >
                <SlidersHorizontal size={14} />
                走廊体制剧本：
              </span>
              <div className="pill-group" role="group" aria-label="准备金体制预设">
                {CORRIDOR_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`pill-btn ${corridorPreset === p.id ? 'active' : ''}`}
                    onClick={() => applyCorridorPreset(p)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Part 1A: Sliders */}
            <div className="sim-controls-grid">
              <SliderControl
                id="sim04-iorb"
                label="准备金余额利率 IORB（银行主底板）"
                value={iorbPct}
                min={0}
                max={7}
                step={0.05}
                formatValue={(v) => `${v.toFixed(2)}%`}
                helpText="美联储给商业银行准备金发的利息（2021.07 合并）"
                onChange={handleIorbChange}
              />
              <SliderControl
                id="sim04-onrrp"
                label="隔夜逆回购 ON RRP（非银硬底板）"
                value={onRrpPct}
                min={0}
                max={6.9}
                step={0.05}
                formatValue={(v) => `${v.toFixed(2)}%`}
                helpText="兜住拿不到 IORB 的 FHLB / 货币基金（恒 ≤ IORB）"
                onChange={handleOnRrpChange}
              />
              <SliderControl
                id="sim04-discount"
                label="贴现窗一级信贷利率（走廊天花板）"
                value={discountPct}
                min={0.25}
                max={8}
                step={0.05}
                formatValue={(v) => `${v.toFixed(2)}%`}
                helpText="硬规则：恒高于目标利率（避开旧课本笔误）"
                onChange={handleDiscountChange}
              />
              <SliderControl
                id="sim04-supply"
                label="准备金供给充裕度（相对拐点倍数）"
                value={supplyRatio}
                min={0.2}
                max={2.2}
                step={0.05}
                formatValue={(v) => `${v.toFixed(2)}x`}
                helpText="<0.85x 稀缺陡坡 · 0.85–1.10x 拐点 · ≥1.10x 充裕地板"
                onChange={(v) => {
                  setCorridorPreset('custom');
                  setSupplyRatio(v);
                }}
              />
            </div>

            {/* Corridor Demand Curve SVG */}
            <div className="chart-frame">
              <CorridorDemandSvg corridor={corridor} />
              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--chart-label-strong)' }} />
                  银行准备金需求曲线（左陡右平）
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
                  贴现窗天花板（上限）
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
                  IORB 主底板（银行）
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                  ON RRP 辅底板（非银）
                </span>
              </div>
            </div>

            <div className="sim-metrics-grid">
              <MetricCard
                label="有效联邦基金利率 EFFR"
                value={formatRatePct(corridor.effr)}
                hint={regimeLabel(corridor.regime)}
                tone={
                  corridor.regime === 'ample'
                    ? 'positive'
                    : corridor.regime === 'transitional'
                      ? 'warning'
                      : 'danger'
                }
              />
              <MetricCard
                label="相对 IORB / ON RRP 利差"
                value={`${corridor.spreadToIorbBps >= 0 ? '+' : ''}${corridor.spreadToIorbBps.toFixed(0)} / +${Math.max(0, corridor.spreadToOnRrpBps).toFixed(0)} bps`}
                hint="严守 ON RRP ≤ EFFR ≤ 贴现窗"
                tone={corridor.isCorridorValid ? 'neutral' : 'danger'}
              />
              <MetricCard
                label="距贴现窗天花板空间"
                value={`${corridor.spreadToDiscountBps.toFixed(0)} bps`}
                hint="越接近 0 说明准备金越紧绷"
                tone={Math.abs(corridor.spreadToDiscountBps) < 10 ? 'warning' : 'neutral'}
              />
              <MetricCard
                label="准备金变动对利率的敏感度"
                value={`${(Math.abs(corridor.slopeAtOperatingPoint) * 100).toFixed(2)} 个百分点`}
                hint={corridor.regime === 'ample' ? '近乎平坦：量变不扰动利率' : '陡峭区：少量抽水即引爆利率'}
                tone={corridor.regime === 'scarce' ? 'danger' : 'positive'}
              />
            </div>

            {/* Divider into Part 1B: Fed Box 3.5 Balance Sheet */}
            <div
              style={{
                borderTop: '1px dashed var(--border-strong)',
                paddingTop: '1.1rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.9rem',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.5rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Scale size={16} color="var(--accent-primary)" />
                  <strong style={{ fontSize: '0.95rem' }}>
                    美联储资产负债表恒等式沙盒（2020-06-24 官方 Box 3.5 基线：$7,082B）
                  </strong>
                </div>
                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="toggle-chip on"
                    onClick={syncReservesToCorridor}
                  >
                    将当前准备金同步至上方走廊图
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => applyBalancePreset(BALANCE_PRESETS[0])}
                  >
                    <RotateCcw size={13} />
                    <span>重置 Box 3.5</span>
                  </button>
                </div>
              </div>

              <div className="pill-group" role="group" aria-label="联储资产负债表冲击预设">
                {BALANCE_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`pill-btn ${balancePreset === p.id ? 'active' : ''}`}
                    onClick={() => applyBalancePreset(p)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="sim-controls-grid">
                <SliderControl
                  id="sim04-qe-delta"
                  label="QE 购债 / QT 缩表变动（资产端）"
                  value={qeDeltaB}
                  min={-2000}
                  max={1500}
                  step={50}
                  formatValue={formatSignedBillions}
                  helpText="正值 = 扩表买债注入准备金；负值 = 缩表抽回准备金"
                  onChange={(v) => {
                    setBalancePreset('custom');
                    setQeDeltaB(v);
                  }}
                />
                <SliderControl
                  id="sim04-tga-delta"
                  label="财政部 TGA 账户余额变动（负债端）"
                  value={tgaDeltaB}
                  min={-1000}
                  max={1200}
                  step={50}
                  formatValue={formatSignedBillions}
                  helpText="财政发债吸金未花出（TGA 升）→ 准备金 1:1 减少"
                  onChange={(v) => {
                    setBalancePreset('custom');
                    setTgaDeltaB(v);
                  }}
                />
                <SliderControl
                  id="sim04-curr-delta"
                  label="流通中现金增长（公众取现）"
                  value={currencyDeltaB}
                  min={-300}
                  max={500}
                  step={50}
                  formatValue={formatSignedBillions}
                  helpText="公众每多拿走 $1 纸币，银行准备金就少 $1"
                  onChange={(v) => {
                    setBalancePreset('custom');
                    setCurrencyDeltaB(v);
                  }}
                />
              </div>

              <div className="chart-frame">
                <BalanceSheetIdentitySvg scenario={balanceScenario} />
              </div>

              <div className="sim-metrics-grid">
                <MetricCard
                  label="美联储总资产"
                  value={formatBillions(balanceScenario.after.totalAssets)}
                  hint={`相对基线 ${formatSignedBillions(balanceScenario.assetsDelta)}`}
                />
                <MetricCard
                  label="银行体系准备金（精确余项）"
                  value={formatBillions(balanceScenario.after.reserves)}
                  hint={`变动 ${formatSignedBillions(balanceScenario.reservesDelta)} · 恒等残差 $${balanceScenario.after.identityResidual}`}
                  tone={balanceScenario.after.ampleReserveStressWarning ? 'danger' : 'positive'}
                />
                <MetricCard
                  label="非准备金负债（现金+TGA+其他）"
                  value={formatBillions(balanceScenario.after.totalNonReserveLiab)}
                  hint={`TGA 现值 ${formatBillions(balanceScenario.after.nonReserveLiab.tga)}`}
                  tone={balanceScenario.nonReserveLiabDelta > 0 ? 'warning' : 'neutral'}
                />
                <MetricCard
                  label="2019.09 充裕底线状态 ($1,500B)"
                  value={balanceScenario.after.ampleReserveStressWarning ? '警报：跌破充裕线' : '充裕安全'}
                  hint={
                    balanceScenario.after.ampleReserveStressWarning
                      ? '回购利率面临陡坡跳升风险'
                      : `高于底线 +${formatBillions(balanceScenario.after.reserves - SEPT_2019_RESERVE_STRESS_THRESHOLD_B)}`
                  }
                  tone={balanceScenario.after.ampleReserveStressWarning ? 'danger' : 'positive'}
                />
              </div>
            </div>

            <div className="sim-insight">
              <strong>实时直觉解读：</strong>
              {buildCorridorInsight(corridor, balanceScenario)}
            </div>
          </>
        ) : (
          <>
            <div
              style={{
                padding: '0.58rem 0.88rem',
                borderRadius: 'var(--radius-md)',
                background: 'var(--accent-warning-soft)',
                border: '1px solid var(--accent-warning-border)',
                fontSize: '0.82rem',
                color: 'var(--ink-secondary)',
                lineHeight: 1.55,
              }}
            >
              <strong style={{ color: 'var(--accent-warning)' }}>
                <AlertTriangle size={14} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 4 }} />
                来源诚实与模型边界提示：
              </strong>
              16 季度滞后曲线演示的是 <code>[Doc03, p.387]</code> 与 <code>[Doc04, p.30-31]</code> 的「1–3 年传导时滞」教学风格化模型；右侧 <strong>Taylor 规则参考标尺</strong>属于 <code>[学派争议/经验法则]</code> 外部通用宏观基准（<strong>并未印在本课 6 份底层 PDF 中</strong>），仅作理解双重使命与“泰勒原则”的直觉参考。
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
              先对比「沃尔克式铁腕紧缩 (+450 bps)」与「预防性软着陆风格化剧本 (+125 bps)」的衰退深度差距；再把下方<strong>通胀缺口权重 w_π</strong> 往左拖到 <code>≤ 0</code>，触发泰勒原则红灯，体验“加息跑输通胀 = 变相放水”！
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)' }}>
                历史与压力剧本：
              </span>
              <div className="pill-group" role="group" aria-label="货币传导剧本预设">
                {MACRO_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`pill-btn ${macroPreset === p.id ? 'active' : ''}`}
                    onClick={() => applyMacroPreset(p)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="sim-controls-grid">
              <SliderControl
                id="sim04-rate-shock"
                label="政策利率一次性冲击 Δi（100 bps = 1%）"
                value={rateShockBps}
                min={-300}
                max={500}
                step={25}
                formatValue={(v) => `${v >= 0 ? '+' : ''}${v} bps`}
                helpText="正值 = 加息紧缩刹车；负值 = 降息宽松刺激"
                onChange={(v) => {
                  setMacroPreset('custom');
                  setRateShockBps(v);
                }}
              />
              <SliderControl
                id="sim04-lag-q"
                label="货币传导峰值时滞（季度）"
                value={lagQuarters}
                min={2}
                max={8}
                step={1}
                formatValue={(v) => `${v} 季度 (${(v / 4).toFixed(2)} 年)`}
                helpText="现实中全面起效常需 1–3 年（4–12 季度）"
                onChange={(v) => {
                  setMacroPreset('custom');
                  setLagQuarters(v);
                }}
              />
              <SliderControl
                id="sim04-init-inf"
                label="初始通胀率 π₀"
                value={initialInflation}
                min={0}
                max={10}
                step={0.2}
                formatValue={(v) => `${v.toFixed(1)}%`}
                helpText="对比美联储 2.0% PCE 长期通胀锚"
                onChange={(v) => {
                  setMacroPreset('custom');
                  setInitialInflation(v);
                }}
              />
              <SliderControl
                id="sim04-init-gap"
                label="初始产出缺口 (y₀ − y*)"
                value={initialGap}
                min={-5}
                max={3}
                step={0.2}
                formatValue={(v) => `${v >= 0 ? '+' : ''}${v.toFixed(1)}%`}
                helpText="正值 = 经济过热；负值 = 衰退缺口"
                onChange={(v) => {
                  setMacroPreset('custom');
                  setInitialGap(v);
                }}
              />
              <SliderControl
                id="sim04-rstar"
                label="中性实际利率 r*（Taylor 标尺）"
                value={rStar}
                min={0.5}
                max={3.0}
                step={0.25}
                formatValue={(v) => `${v.toFixed(2)}%`}
                helpText="不可直接观测的结构参数（近几十年趋于下行）"
                onChange={(v) => {
                  setMacroPreset('custom');
                  setRStar(v);
                }}
              />
              <SliderControl
                id="sim04-wpi"
                label="通胀缺口权重 w_π（泰勒原则测试）"
                value={wPi}
                min={-0.3}
                max={1.0}
                step={0.1}
                formatValue={(v) => `${v.toFixed(1)} (斜率 ${(1 + v).toFixed(1)})`}
                helpText="拖到 ≤ 0 看看违背泰勒原则的后果"
                onChange={(v) => {
                  setMacroPreset('custom');
                  setWPi(v);
                }}
              />
            </div>

            <div className="chart-frame">
              <LineChartSvg
                series={transmissionChart.series}
                horizontalGuides={transmissionChart.guides}
                verticalGuides={[
                  {
                    xIndex: transmission.peakOutputImpactQuarter,
                    label: `产出冲击峰值 (Q${transmission.peakOutputImpactQuarter})`,
                    color: 'var(--accent-warning)',
                  },
                ]}
                shadedRegion={{
                  startIndex: 4,
                  endIndex: 12,
                  color: 'rgba(180, 83, 9, 0.06)',
                  label: '1–3 年核心传导滞后窗',
                }}
                yFormat={(v) => `${v >= 0 ? '+' : ''}${v.toFixed(1)}%`}
                xLabels={(idx) => `Q${idx}`}
                ariaLabel="16 季度货币政策滞后传导通胀与产出缺口轨迹图"
              />
              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
                  通胀率路径 π_t（初始 {initialInflation.toFixed(1)}% → Q16 {transmission.finalInflation.toFixed(2)}%）
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
                  产出缺口 y_t − y*（峰值 {transmission.peakOutputImpactGap >= 0 ? '+' : ''}{transmission.peakOutputImpactGap.toFixed(2)}% @ Q{transmission.peakOutputImpactQuarter}）
                </span>
              </div>
            </div>

            <div className="sim-metrics-grid">
              <MetricCard
                label="第 16 季末通胀率 π₁₆"
                value={`${transmission.finalInflation.toFixed(2)}%`}
                hint={`累计变动 ${transmission.inflationChangeAtHorizon >= 0 ? '+' : ''}${transmission.inflationChangeAtHorizon.toFixed(2)} 个百分点`}
                tone={
                  transmission.finalInflation >= 1.2 && transmission.finalInflation <= 2.8
                    ? 'positive'
                    : 'warning'
                }
              />
              <MetricCard
                label="产出缺口峰值冲击"
                value={`${transmission.peakOutputImpactGap >= 0 ? '+' : ''}${transmission.peakOutputImpactGap.toFixed(2)}%`}
                hint={`第 ${transmission.peakOutputImpactQuarter} 季度（${(transmission.peakOutputImpactQuarter / 4).toFixed(2)} 年后）才见顶/底`}
                tone={Math.abs(transmission.peakOutputImpactGap) > 2.5 ? 'danger' : 'neutral'}
              />
              <MetricCard
                label="过冲 / 硬着陆风险"
                value={transmission.overshootRisk ? '高危过冲' : '可控收敛'}
                hint={transmission.overshootRisk ? '滞后放大导致过度收缩或过热' : '未触及深度衰退或失控线'}
                tone={transmission.overshootRisk ? 'danger' : 'positive'}
              />
              <MetricCard
                label="Taylor 参考名义利率 [外部标尺]"
                value={`${taylor.clampedRate.toFixed(2)}%`}
                hint={
                  taylor.isElbBinding
                    ? `理论负值 ${taylor.rawRate.toFixed(2)}% 被 0% ELB 截断`
                    : `隐含实际利率 ${taylor.realPolicyRate.toFixed(2)}%`
                }
                tone={taylor.isElbBinding ? 'warning' : 'neutral'}
              />
              <MetricCard
                label="有效利率下限 (ELB = 0%)"
                value={taylor.isElbBinding ? '已触碰下限！' : '常规空间充足'}
                hint={taylor.isElbBinding ? '须启用前瞻指引与 QE 非常规工具' : '仍可用常规利率走廊调控'}
                tone={taylor.isElbBinding ? 'danger' : 'positive'}
              />
              <MetricCard
                label="泰勒原则（加息须跑赢通胀）"
                value={taylor.satisfiesTaylorPrinciple ? `满足 (${taylor.inflationResponseSlope.toFixed(1)})` : `违背 (${taylor.inflationResponseSlope.toFixed(1)})`}
                hint={
                  taylor.satisfiesTaylorPrinciple
                    ? '加息幅度超通胀，实际利率上升'
                    : '加息跑输通胀，实际利率反降！'
                }
                tone={taylor.satisfiesTaylorPrinciple ? 'positive' : 'danger'}
              />
            </div>

            <div className="sim-insight">
              <strong>实时直觉解读：</strong>
              {buildTransmissionInsight(transmission, taylor)}
            </div>
          </>
        )}

        {activeTab === 'transmission' && (
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setActiveTab('corridor')}
            >
              切回「利率走廊 &amp; 联储账本」完成闯关任务
            </button>
          </div>
        )}

        <ChallengeCard
          courseSlug="money-rates-macro"
          lessonId="lesson-04-central-bank-toolbox"
          challengeId="ch-04-corridor-control"
          title="闯关任务：将高息走廊平稳引导至中性充裕走廊"
          goal="在「利率走廊 & 联储账本」面板中，通过调节 IORB、ON RRP 与贴现窗，把市场利率 EFFR 稳稳压入 [2.75%, 3.25%] 中性区间，保持走廊总宽度 ≤ 50 bps、准备金维持充裕地板区（≥ 1.10x）且 Box 3.5 准备金 > $1,500B。"
          isSolved={l04Challenge.isSolved}
          hint="当前走廊处于 5.4% 高息区间。先把 ON RRP 下调至 ~2.95%、IORB 调至 ~3.05%、贴现窗调至 ~3.25%（走廊宽度 30 bps），并确保准备金供给 ≥ 1.10x 且未因深度 QT/TGA 吸金跌破 $1,500B。"
          insightSummary="在现代充裕准备金框架下，美联储不需要通过稀缺准备金曲线去“挤”利率，只需同步平移 ON RRP（非银硬底）与 IORB（银行主底）并守住贴现窗天花板和 $1.5T+ 准备金安全水位，就能像调恒温器一样精准控住隔夜市场利率 EFFR。"
          checklist={l04Challenge.checklist}
          progressLabel={l04Challenge.progressLabel}
          onResetChallenge={handleResetChallenge}
        />
      </div>
    </section>
  );
}
