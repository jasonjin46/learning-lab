import { useMemo, useState } from 'react';
import { AlertTriangle, ArrowLeftRight, Globe2, Scale, ShieldCheck, ShieldAlert } from 'lucide-react';
import {
  buildUipRateSweep,
  checkSavingInvestmentIdentity,
  emCurrencyMismatchStress,
  uipSpotRate,
} from '../math/fxCapitalFlows';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { LineChartSvg, type ChartSeries, type HorizontalGuide, type VerticalGuide } from '../../../shell/ui/SvgChart';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { evaluateL09Challenge } from '../math/challenges';

type Sim09Tab = 'fx-mismatch' | 'saving-investment';
type FxPresetId = 'fig16-9' | 'asia1997' | 'calm' | 'mxn-uip' | 'custom';
type IdentityPresetId = 'openstax-q2' | 'openstax-q1' | 'us-1990s' | 'us-2009' | 'custom';

interface FxPresetConfig {
  id: Exclude<FxPresetId, 'custom'>;
  label: string;
  fedRate: number;
  emRate: number;
  expectedFx: number;
  shockedFx: number;
  defaultRate: number;
  equityBuffer: number;
}

interface IdentityPresetConfig {
  id: Exclude<IdentityPresetId, 'custom'>;
  label: string;
  privateSaving: number;
  publicSurplus: number;
  privateInvestment: number;
}

const INITIAL_THAI_FX = 40; // OpenStax Fig. 16.9: 40 THB / 1 USD
const USD_DEBT_MILLIONS = 1.0; // OpenStax Fig. 16.9: $1,000,000 USD borrowing

const FX_PRESETS: FxPresetConfig[] = [
  {
    id: 'fig16-9',
    label: 'OpenStax Fig.16.9：零违约仅贬值 (40→50)',
    fedRate: 0.05,
    emRate: 0.08,
    expectedFx: 40,
    shockedFx: 50,
    defaultRate: 0,
    equityBuffer: 0.12,
  },
  {
    id: 'asia1997',
    label: '1997 亚洲风暴极端版 (40→80 + 12% 坏账)',
    fedRate: 0.06,
    emRate: 0.08,
    expectedFx: 40,
    shockedFx: 80,
    defaultRate: 0.12,
    equityBuffer: 0.12,
  },
  {
    id: 'calm',
    label: '低息平稳期 (汇率 40→42 · 2% 坏账)',
    fedRate: 0.02,
    emRate: 0.08,
    expectedFx: 40,
    shockedFx: 42,
    defaultRate: 0.02,
    equityBuffer: 0.12,
  },
  {
    id: 'mxn-uip',
    label: 'UIP 美元加息基准 (Eᵉ=20 · 联储 6%)',
    fedRate: 0.06,
    emRate: 0.08,
    expectedFx: 20,
    shockedFx: 50,
    defaultRate: 0.05,
    equityBuffer: 0.14,
  },
];

const IDENTITY_PRESETS: IdentityPresetConfig[] = [
  {
    id: 'openstax-q2',
    label: 'OpenStax Ch.18 Q2：赤字叠加外资涌入',
    privateSaving: 4000,
    publicSurplus: -1000,
    privateInvestment: 5000,
  },
  {
    id: 'openstax-q1',
    label: 'OpenStax Ch.18 Q1：双盈余资本净流出',
    privateSaving: 600,
    publicSurplus: 200,
    privateInvestment: 700,
  },
  {
    id: 'us-1990s',
    label: '1990s 末美国：预算盈余却照样贸易逆差',
    privateSaving: 2200,
    publicSurplus: 300,
    privateInvestment: 3300,
  },
  {
    id: 'us-2009',
    label: '2009 衰退期：巨额财政赤字但逆差反收窄',
    privateSaving: 3400,
    publicSurplus: -1400,
    privateInvestment: 2300,
  },
];

function fmtSignedPct(v: number, digits = 1): string {
  const pct = v * 100;
  return `${pct >= 0 ? '+' : ''}${pct.toFixed(digits)}%`;
}

function fmtUsdM(v: number): string {
  const sign = v < 0 ? '-' : '';
  return `${sign}$${Math.abs(v).toFixed(2)}M`;
}

function fmtBillions(v: number): string {
  const sign = v < 0 ? '-' : v > 0 ? '+' : '';
  return `${sign}$${Math.abs(v).toLocaleString('en-US')}B`;
}

/**
 * Custom responsive SVG comparing USD Debt owed ($1.00M) vs FX-only recovery,
 * final USD recovery after domestic defaults, and remaining bank equity.
 */
function BankMismatchBarSvg({
  usdDebt,
  fxOnlyRecovered,
  recoveredUsd,
  initialEquity,
  postShockEquity,
}: {
  usdDebt: number;
  fxOnlyRecovered: number;
  recoveredUsd: number;
  initialEquity: number;
  postShockEquity: number;
}) {
  const width = 720;
  const height = 248;
  const pad = { top: 28, right: 20, bottom: 54, left: 62 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const bars = [
    {
      label: '须偿还美元外债',
      sub: '刚性外币负债',
      value: usdDebt,
      color: 'var(--chart-label)',
    },
    {
      label: '仅汇率冲击回收',
      sub: '假设国内 0% 坏账',
      value: fxOnlyRecovered,
      color: fxOnlyRecovered >= usdDebt ? 'var(--accent-positive)' : 'var(--accent-warning)',
    },
    {
      label: '含坏账实收美元',
      sub: '汇兑 + 违约双重后',
      value: recoveredUsd,
      color: recoveredUsd >= usdDebt ? 'var(--accent-positive)' : 'var(--accent-danger)',
    },
    {
      label: '冲击前银行股本',
      sub: `初始缓冲 ${(initialEquity / usdDebt * 100).toFixed(0)}%`,
      value: initialEquity,
      color: 'var(--accent-primary)',
    },
    {
      label: '冲击后剩余股本',
      sub: postShockEquity <= 0 ? '已资不抵债!' : '尚余正净值',
      value: postShockEquity,
      color: postShockEquity <= 0 ? 'var(--accent-danger)' : 'var(--accent-positive)',
    },
  ];

  const rawMin = Math.min(0, ...bars.map((b) => b.value));
  const rawMax = Math.max(usdDebt * 1.12, ...bars.map((b) => b.value));
  const rawSpan = Math.max(rawMax - rawMin, 0.2);
  const minVal = rawMin < 0 ? rawMin - rawSpan * 0.18 : 0;
  const maxVal = rawMax + rawSpan * 0.1;
  const span = maxVal - minVal;

  const mapY = (v: number) => pad.top + plotH * (1 - (v - minVal) / span);
  const zeroY = mapY(0);
  const debtLineY = mapY(usdDebt);
  const slotW = plotW / bars.length;
  const barW = Math.min(62, slotW * 0.56);

  const ticks = [minVal, 0, usdDebt * 0.5, usdDebt].filter(
    (v, idx, arr) => arr.findIndex((x) => Math.abs(x - v) < 0.04) === idx,
  );

  return (
    <svg
      className="chart-svg"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="新兴市场银行美元外债与本币贷款回收清偿力对比图"
    >
      {/* Horizontal reference grid */}
      {ticks.map((t, i) => {
        const y = mapY(t);
        return (
          <g key={i}>
            <line
              x1={pad.left}
              y1={y}
              x2={width - pad.right}
              y2={y}
              stroke={Math.abs(t) < 1e-6 ? 'var(--chart-axis)' : 'var(--chart-grid)'}
              strokeWidth={Math.abs(t) < 1e-6 ? 1.3 : 1}
            />
            <text
              x={pad.left - 8}
              y={y + 4}
              textAnchor="end"
              fontSize={10.5}
              fill="var(--chart-label)"
              fontFamily="var(--font-mono)"
            >
              {fmtUsdM(t)}
            </text>
          </g>
        );
      })}

      {/* $1.00M debt repayment benchmark dashed line */}
      <line
        x1={pad.left}
        y1={debtLineY}
        x2={width - pad.right}
        y2={debtLineY}
        stroke="var(--chart-label)"
        strokeWidth={1.3}
        strokeDasharray="5 4"
      />
      <text
        x={width - pad.right - 4}
        y={debtLineY - 6}
        textAnchor="end"
        fontSize={10}
        fontWeight={600}
        fill="var(--ink-secondary)"
        fontFamily="var(--font-sans)"
      >
        到期必须归还的美元外债线 ($1.00M)
      </text>

      {/* Bars */}
      {bars.map((b, i) => {
        const cx = pad.left + slotW * (i + 0.5);
        const yTop = b.value >= 0 ? mapY(b.value) : zeroY;
        const barH = Math.max(2, Math.abs(mapY(b.value) - zeroY));
        return (
          <g key={b.label}>
            <rect
              x={cx - barW / 2}
              y={yTop}
              width={barW}
              height={barH}
              rx={5}
              fill={b.color}
              opacity={0.9}
            />
            <text
              x={cx}
              y={
                b.value >= 0
                  ? Math.max(13, yTop - 6)
                  : Math.min(pad.top + plotH + 14, yTop + barH + 13)
              }
              textAnchor="middle"
              fontSize={11}
              fontWeight={700}
              fill={b.value < 0 ? 'var(--accent-danger)' : 'var(--chart-label-strong)'}
              fontFamily="var(--font-mono)"
            >
              {fmtUsdM(b.value)}
            </text>
            <text
              x={cx}
              y={height - 22}
              textAnchor="middle"
              fontSize={10.5}
              fontWeight={600}
              fill="var(--ink-secondary)"
              fontFamily="var(--font-sans)"
            >
              {b.label}
            </text>
            <text
              x={cx}
              y={height - 7}
              textAnchor="middle"
              fontSize={9.5}
              fill={b.value < 0 ? 'var(--accent-danger)' : 'var(--chart-label)'}
              fontFamily="var(--font-sans)"
            >
              {b.sub}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Stacked two-bar visual identity proof:
 * Supply of Financial Capital: S + max(0, T-G) + max(0, M-X)
 * Demand for Financial Capital: I + max(0, G-T) + max(0, X-M)
 * Both sides ALWAYS sum to the exact same total!
 */
function SavingInvestmentBalanceSvg({
  privateSaving,
  publicSurplus,
  privateInvestment,
  foreignCapitalInflow,
}: {
  privateSaving: number;
  publicSurplus: number;
  privateInvestment: number;
  foreignCapitalInflow: number;
}) {
  const width = 720;
  const height = 205;
  const padX = 24;
  const barW = width - padX * 2;
  const barH = 44;

  const supplySegments = [
    { label: '国内私人储蓄 S', value: Math.max(0, privateSaving), color: 'var(--accent-primary)', textColor: 'var(--badge-solid-fg)' },
    { label: '政府预算盈余 (T−G)', value: Math.max(0, publicSurplus), color: 'var(--accent-positive)', textColor: 'var(--badge-solid-fg)' },
    { label: '外资净流入 (M−X 逆差)', value: Math.max(0, foreignCapitalInflow), color: 'var(--accent-warning)', textColor: 'var(--badge-solid-fg)' },
  ].filter((s) => s.value > 0);

  const demandSegments = [
    { label: '国内私人实体投资 I', value: Math.max(0, privateInvestment), color: 'var(--accent-purple)', textColor: 'var(--badge-solid-fg)' },
    { label: '政府预算赤字 (G−T)', value: Math.max(0, -publicSurplus), color: 'var(--accent-danger)', textColor: 'var(--badge-solid-fg)' },
    { label: '本国资本净流出 (X−M 顺差)', value: Math.max(0, -foreignCapitalInflow), color: '#0284c7', textColor: '#ffffff' },
  ].filter((s) => s.value > 0);

  const totalFlow = Math.max(
    1,
    supplySegments.reduce((acc, s) => acc + s.value, 0),
    demandSegments.reduce((acc, s) => acc + s.value, 0),
  );

  const renderRow = (
    segments: Array<{ label: string; value: number; color: string; textColor: string }>,
    y: number,
    rowTitle: string,
  ) => {
    let curX = padX;
    return (
      <g>
        <text
          x={padX}
          y={y - 9}
          fontSize={11.5}
          fontWeight={700}
          fill="var(--chart-label-strong)"
          fontFamily="var(--font-sans)"
        >
          {rowTitle}（总计 ${totalFlow.toLocaleString('en-US')}B）
        </text>
        {segments.map((seg, idx) => {
          const segW = (seg.value / totalFlow) * barW;
          const x = curX;
          curX += segW;
          const showInside = segW >= 98;
          return (
            <g key={seg.label}>
              <rect
                x={x}
                y={y}
                width={Math.max(2, segW - (idx < segments.length - 1 ? 2 : 0))}
                height={barH}
                rx={4}
                fill={seg.color}
                opacity={0.9}
              />
              {showInside && (
                <>
                  <text
                    x={x + segW / 2}
                    y={y + 18}
                    textAnchor="middle"
                    fontSize={10}
                    fontWeight={600}
                    fill={seg.textColor}
                    fontFamily="var(--font-sans)"
                  >
                    {seg.label}
                  </text>
                  <text
                    x={x + segW / 2}
                    y={y + 34}
                    textAnchor="middle"
                    fontSize={11}
                    fontWeight={700}
                    fill={seg.textColor}
                    fontFamily="var(--font-mono)"
                  >
                    ${seg.value.toLocaleString('en-US')}B
                  </text>
                </>
              )}
            </g>
          );
        })}
      </g>
    );
  };

  return (
    <svg
      className="chart-svg"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="国民储蓄与投资恒等式资金供给与需求严格平衡条形图"
    >
      {renderRow(supplySegments, 34, '金融资本供给方：国内储蓄 + 盈余 / 外资流入')}
      {/* Strict equality divider */}
      <line
        x1={padX}
        y1={99}
        x2={width - padX}
        y2={99}
        stroke="var(--chart-axis)"
        strokeWidth={1.2}
        strokeDasharray="4 4"
      />
      <rect x={width / 2 - 96} y={88} width={192} height={22} rx={11} fill="var(--bg-subtle)" stroke="var(--chart-axis)" />
      <text
        x={width / 2}
        y={103}
        textAnchor="middle"
        fontSize={10.5}
        fontWeight={700}
        fill="var(--chart-label-strong)"
        fontFamily="var(--font-mono)"
      >
        会计恒等：供给 ≡ 需求 (残差 = 0)
      </text>
      {renderRow(demandSegments, 140, '金融资本需求方：实体投资 + 预算赤字 / 资本出海')}
    </svg>
  );
}

export function Sim09FxCapitalFlows() {
  const [activeTab, setActiveTab] = useState<Sim09Tab>('fx-mismatch');

  // Tab 1: UIP + Thai Bank Currency Mismatch State (defaults to OpenStax Fig. 16.9: 40 -> 50, 0% default)
  const [fxPreset, setFxPreset] = useState<FxPresetId>('fig16-9');
  const [fedRate, setFedRate] = useState(0.05);
  const [emRate, setEmRate] = useState(0.08);
  const [expectedFx, setExpectedFx] = useState(40);
  const [shockedFx, setShockedFx] = useState(50);
  const [defaultRate, setDefaultRate] = useState(0);
  const [equityBuffer, setEquityBuffer] = useState(0.12);
  const [unhedgedUsdShare, setUnhedgedUsdShare] = useState(1.0);

  // Tab 2: National Saving-Investment Identity State (defaults to OpenStax Ch.18 Q2)
  const [identityPreset, setIdentityPreset] = useState<IdentityPresetId>('openstax-q2');
  const [privateSaving, setPrivateSaving] = useState(4000);
  const [publicSurplus, setPublicSurplus] = useState(-1000);
  const [privateInvestment, setPrivateInvestment] = useState(5000);

  const applyFxPreset = (cfg: FxPresetConfig) => {
    setFxPreset(cfg.id);
    setFedRate(cfg.fedRate);
    setEmRate(cfg.emRate);
    setExpectedFx(cfg.expectedFx);
    setShockedFx(cfg.shockedFx);
    setDefaultRate(cfg.defaultRate);
    setEquityBuffer(cfg.equityBuffer);
    setUnhedgedUsdShare(1.0);
  };

  const applyIdentityPreset = (cfg: IdentityPresetConfig) => {
    setIdentityPreset(cfg.id);
    setPrivateSaving(cfg.privateSaving);
    setPublicSurplus(cfg.publicSurplus);
    setPrivateInvestment(cfg.privateInvestment);
  };

  // Real math calculations via fxCapitalFlows.ts
  const uipNow = useMemo(
    () => uipSpotRate(expectedFx, fedRate, emRate),
    [expectedFx, fedRate, emRate],
  );

  const uipSweep = useMemo(
    () =>
      buildUipRateSweep({
        expectedSpotForeignPerDom: expectedFx,
        foreignRate: emRate,
        minDomesticRate: 0.0,
        maxDomesticRate: 0.08,
        step: 0.005,
        baseDomesticRate: 0.02,
      }),
    [expectedFx, emRate],
  );

  const mismatch = useMemo(
    () =>
      emCurrencyMismatchStress(
        USD_DEBT_MILLIONS,
        INITIAL_THAI_FX,
        shockedFx,
        defaultRate,
        equityBuffer,
      ),
    [shockedFx, defaultRate, equityBuffer],
  );

  const identity = useMemo(
    () =>
      checkSavingInvestmentIdentity({
        privateSaving,
        publicSurplus,
        privateInvestment,
      }),
    [privateSaving, publicSurplus, privateInvestment],
  );

  const l09Challenge = useMemo(
    () =>
      evaluateL09Challenge({
        fedRate,
        emRate,
        expectedFx,
        shockedFx,
        defaultRate,
        equityBuffer,
        unhedgedUsdShare,
      }),
    [fedRate, emRate, expectedFx, shockedFx, defaultRate, equityBuffer, unhedgedUsdShare],
  );

  const effectivePostShockEquity =
    unhedgedUsdShare < 1.0 ? l09Challenge.effectivePostShockEquityUsd : mismatch.postShockEquityUsd;
  const effectiveEquityWipedOut = effectivePostShockEquity <= 1e-12;
  const effectiveRecoveredUsd =
    unhedgedUsdShare < 1.0
      ? USD_DEBT_MILLIONS - l09Challenge.effectiveLossUsd
      : mismatch.recoveredUsd;
  const effectiveFxOnlyRecovered =
    unhedgedUsdShare < 1.0
      ? USD_DEBT_MILLIONS + unhedgedUsdShare * mismatch.fxOnlyPnlUsd
      : USD_DEBT_MILLIONS + mismatch.fxOnlyPnlUsd;

  const handleResetChallenge = () => {
    setActiveTab('fx-mismatch');
    applyFxPreset(FX_PRESETS[0]);
  };

  // Build UIP LineChartSvg data
  const uipChart = useMemo(() => {
    const values = uipSweep.map((p) => p.spotRate);
    const closestIndex = Math.max(
      0,
      Math.min(uipSweep.length - 1, Math.round((fedRate - 0.0) / 0.005)),
    );
    const series: ChartSeries[] = [
      {
        id: 'uip-spot',
        label: 'UIP 均衡即期汇率 E_spot',
        color: 'var(--accent-primary)',
        values,
        strokeWidth: 2.8,
      },
    ];
    const guides: HorizontalGuide[] = [
      {
        y: expectedFx,
        label: `预期远期汇率 Eᵉ = ${expectedFx.toFixed(1)}`,
        color: 'var(--chart-label)',
        dashed: true,
      },
    ];
    const verticalGuides: VerticalGuide[] = [
      {
        xIndex: closestIndex,
        label: `当前联储 ${(fedRate * 100).toFixed(2)}% → E = ${uipNow.spotRate.toFixed(2)}`,
        color: 'var(--accent-warning)',
      },
    ];
    return { series, guides, verticalGuides };
  }, [uipSweep, fedRate, expectedFx, uipNow.spotRate]);

  // Dynamic Tab 1 insight
  const fxInsight = useMemo(() => {
    const fxLossM = Math.abs(mismatch.fxOnlyPnlUsd).toFixed(2);
    const creditLossM = Math.abs(mismatch.additionalCreditLossUsd).toFixed(2);
    if (mismatch.equityWipedOut) {
      const fxComponentText =
        mismatch.fxOnlyPnlUsd < 0
          ? `汇兑亏损（-$${fxLossM}M）`
          : mismatch.fxOnlyPnlUsd > 0
            ? `汇兑收益（+$${fxLossM}M）`
            : '汇兑损益（$0.00M）';
      const zeroDefaultTag =
        defaultRate === 0
          ? '最震撼之处在于：此时国内借款企业 100% 诚信按期还本（坏账率为 0%），'
          : `在${fxComponentText}与本土坏账（-$${creditLossM}M）共同作用下，`;
      return `资不抵债警报！${zeroDefaultTag}银行收回的 ${mismatch.recoveredLocal.toFixed(1)}M 本币按 ${shockedFx} 换回美元只剩 ${fmtUsdM(mismatch.recoveredUsd)}，净亏 ${fmtUsdM(mismatch.netPnlUsd)}（${fmtSignedPct(mismatch.pnlPct)}），彻底击穿原本 ${fmtUsdM(mismatch.initialEquityUsd)}（${(equityBuffer * 100).toFixed(0)}%）的股本缓冲！同时在 UIP 曲线上，当美联储利率维持在 ${(fedRate * 100).toFixed(2)}%（美—新兴利差 ${fmtSignedPct(uipNow.rateDifferential, 2)}），即期均衡汇率被推至 ${uipNow.spotRate.toFixed(2)} 外币/美元，持续抽吸国际热钱回流美元资产。`;
    }
    if (mismatch.postShockEquityUsd < mismatch.initialEquityUsd * 0.45) {
      return `资本缓冲严重告急：汇率变至 ${shockedFx}（美元${mismatch.usdAppreciationPct >= 0 ? '升值' : '贬值'} ${Math.abs(mismatch.usdAppreciationPct * 100).toFixed(1)}% / 本币对美元${mismatch.localDepreciationVsUsdPct >= 0 ? '贬值' : '升值'} ${Math.abs(mismatch.localDepreciationVsUsdPct * 100).toFixed(1)}%）叠加 ${(defaultRate * 100).toFixed(0)}% 本土坏账，使银行净亏损 ${fmtUsdM(mismatch.netPnlUsd)}，股本从 ${fmtUsdM(mismatch.initialEquityUsd)} 缩水至仅剩 ${fmtUsdM(mismatch.postShockEquityUsd)}。只要本币再多贬几个百分点，银行立刻触发挤兑与破产临界点！`;
    }
    return `当前仍在安全偿付区：美元债 ${fmtUsdM(USD_DEBT_MILLIONS)} 在汇率 ${shockedFx} 与 ${(defaultRate * 100).toFixed(0)}% 坏账下可收回 ${fmtUsdM(mismatch.recoveredUsd)}，剩余股本 ${fmtUsdM(mismatch.postShockEquityUsd)}。试着点击上方「OpenStax Fig.16.9：零违约仅贬值 (40→50)」或把「泰国银行危机汇率 E₁」从 40 往右拖到 50～80，亲眼见证“0% 国内违约也能让银行破产”的货币错配威力！`;
  }, [mismatch, defaultRate, shockedFx, equityBuffer, fedRate, uipNow]);

  // Dynamic Tab 2 insight
  const identityInsight = useMemo(() => {
    const budgetText =
      publicSurplus < 0
        ? `政府存在 $${Math.abs(publicSurplus).toLocaleString('en-US')}B 预算赤字`
        : publicSurplus > 0
          ? `政府录得 $${publicSurplus.toLocaleString('en-US')}B 预算盈余`
          : '政府预算恰好平衡';

    if (publicSurplus >= 0 && identity.tradeDeficit > 0) {
      return `经典反证「孪生赤字并非必然双胞胎」！看这里：${budgetText}，但因为国内私人实体投资（$${privateInvestment.toLocaleString('en-US')}B）远超国民总储蓄（$${identity.nationalSaving.toLocaleString('en-US')}B），经济体依然需要净引入 $${identity.foreignCapitalInflow.toLocaleString('en-US')}B 外资——在贸易账上精确表现为 $${identity.tradeDeficit.toLocaleString('en-US')}B 贸易逆差（正如同 1990s 末科技投资潮中的美国）。`;
    }
    if (publicSurplus < 0 && identity.tradeDeficit <= 0) {
      return `反直觉发现：虽然${budgetText}，但因为国内私人储蓄（$${privateSaving.toLocaleString('en-US')}B）大幅超过国内投资与政府赤字之和，该国反而录得 $${Math.abs(identity.netExports).toLocaleString('en-US')}B 贸易顺差与等额资本净流出！单靠盯住财政赤字根本无法 1:1 预测贸易逆差。`;
    }
    if (identity.tradeDeficit > 0) {
      return `会计恒等式严格闭合：国民总储蓄 S + (T−G) = $${identity.nationalSaving.toLocaleString('en-US')}B，不足以覆盖 $${privateInvestment.toLocaleString('en-US')}B 的国内实体投资，因此必然对应 $${identity.foreignCapitalInflow.toLocaleString('en-US')}B 的外国金融资本净流入（即贸易逆差 M−X = $${identity.tradeDeficit.toLocaleString('en-US')}B）。但逆差究竟是好是坏，完全取决于涌入的这笔外资是长期建厂的直接投资 (FDI)，还是随时可能撤离的短期热钱！`;
    }
    return `资本净流出格局：国民总储蓄（$${identity.nationalSaving.toLocaleString('en-US')}B）高于国内投资需求（$${privateInvestment.toLocaleString('en-US')}B），多余的 $${identity.netExports.toLocaleString('en-US')}B 储蓄流向海外投资，在贸易账上精确表现为 $${identity.netExports.toLocaleString('en-US')}B 贸易顺差。请试着把「政府财政余额 (T − G)」调到正数同时拉高「国内私人实体投资 I」，亲手复现“预算盈余却照样贸易逆差”的 1990s 末美国情景！`;
  }, [publicSurplus, privateSaving, privateInvestment, identity]);

  return (
    <section className="sim-card" aria-label="汇率、利率平价、货币错配与国民储蓄投资恒等式模拟器">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 09 · FX, UIP &amp; OPEN-ECONOMY ACCOUNTING</span>
          <h3 className="sim-title">
            {activeTab === 'fx-mismatch'
              ? '美元加息传导（UIP）与新兴市场货币错配破产压力台'
              : '国民储蓄—投资恒等式平衡台：S + (T − G) + (M − X) ≡ I'}
          </h3>
        </div>
        <div className="pill-group" role="tablist" aria-label="切换实验模块">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'fx-mismatch'}
            className={`pill-btn ${activeTab === 'fx-mismatch' ? 'active' : ''}`}
            onClick={() => setActiveTab('fx-mismatch')}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <Globe2 size={14} />
              面板 A：美元加息与银行错配
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'saving-investment'}
            className={`pill-btn ${activeTab === 'saving-investment' ? 'active' : ''}`}
            onClick={() => setActiveTab('saving-investment')}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <Scale size={14} />
              面板 B：储蓄—投资恒等式
            </span>
          </button>
        </div>
      </div>

      <div className="sim-body">
        {activeTab === 'fx-mismatch' ? (
          <>
            <div
              style={{
                padding: '0.6rem 0.85rem',
                borderRadius: 'var(--radius-md)',
                background: 'var(--accent-primary-soft)',
                fontSize: '0.82rem',
                color: 'var(--ink-secondary)',
                lineHeight: 1.58,
              }}
            >
              <strong style={{ color: 'var(--accent-primary)' }}>推荐动手路线：</strong>
              先看默认「OpenStax Fig.16.9：零违约仅贬值 (40→50)」——国内坏账为 <strong>0%</strong>，亲眼看泰铢从 40 贬到 50 如何瞬间击穿银行 12% 股本；再点「1997 亚洲风暴极端版 (40→80 + 12% 坏账)」看惨状；最后拖动「美联储美元利率 i_USD」观察 UIP 即期汇率曲线如何推强美元！
            </div>

            {/* Presets */}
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
                <ArrowLeftRight size={14} />
                历史情景预设：
              </span>
              <div className="pill-group" role="group" aria-label="外汇与错配情景预设">
                {FX_PRESETS.map((cfg) => (
                  <button
                    key={cfg.id}
                    type="button"
                    className={`pill-btn ${fxPreset === cfg.id ? 'active' : ''}`}
                    onClick={() => applyFxPreset(cfg)}
                  >
                    {cfg.label}
                  </button>
                ))}
                <button
                  type="button"
                  className={`pill-btn ${fxPreset === 'custom' ? 'active' : ''}`}
                  onClick={() => setFxPreset('custom')}
                >
                  自定义
                </button>
              </div>
            </div>

            {/* Solvency Verdict Banner */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.6rem',
                padding: '0.72rem 1rem',
                borderRadius: 'var(--radius-md)',
                background: effectiveEquityWipedOut
                  ? 'var(--accent-danger-soft)'
                  : effectivePostShockEquity < mismatch.initialEquityUsd * 0.45
                    ? 'var(--accent-warning-soft)'
                    : 'var(--accent-positive-soft)',
                border: `1px solid ${
                  effectiveEquityWipedOut
                    ? 'var(--accent-danger-border)'
                    : effectivePostShockEquity < mismatch.initialEquityUsd * 0.45
                      ? 'var(--accent-warning-border)'
                      : 'var(--accent-positive-border)'
                }`,
              }}
            >
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, fontSize: '0.9rem' }}>
                {effectiveEquityWipedOut ? (
                  <>
                    <ShieldAlert size={18} color="var(--accent-danger)" />
                    <span style={{ color: 'var(--accent-danger)' }}>
                      清偿力裁决：已资不抵债（破产 · 剩余股本 {fmtUsdM(effectivePostShockEquity)}）
                    </span>
                  </>
                ) : effectivePostShockEquity < mismatch.initialEquityUsd * 0.45 ? (
                  <>
                    <AlertTriangle size={18} color="var(--accent-warning)" />
                    <span style={{ color: 'var(--accent-warning)' }}>
                      清偿力裁决：股本腰斩告急（剩余股本 {fmtUsdM(effectivePostShockEquity)}）
                    </span>
                  </>
                ) : (
                  <>
                    <ShieldCheck size={18} color="var(--accent-positive)" />
                    <span style={{ color: 'var(--accent-positive)' }}>
                      清偿力裁决：尚可偿付（安全 · 剩余股本 {fmtUsdM(effectivePostShockEquity)}）
                    </span>
                  </>
                )}
              </div>
              <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
                标价口径：外币 / 1 USD（数值↑ = 美元升值、本币贬值）
              </span>
            </div>

            {/* 6 Sliders */}
            <div className="sim-controls-grid">
              <SliderControl
                id="sim09-fed-rate"
                label="美联储美元利率 i_USD"
                value={fedRate}
                min={0.0}
                max={0.08}
                step={0.0025}
                formatValue={(v) => `${(v * 100).toFixed(2)}%`}
                helpText={`美—新兴利差：${fmtSignedPct(uipNow.rateDifferential, 2)}（决定 UIP 汇率位置）`}
                onChange={(v) => {
                  setFedRate(v);
                  setFxPreset('custom');
                }}
              />
              <SliderControl
                id="sim09-em-rate"
                label="新兴市场本币利率 i_EM"
                value={emRate}
                min={0.01}
                max={0.15}
                step={0.0025}
                formatValue={(v) => `${(v * 100).toFixed(2)}%`}
                helpText="本币高息用于补偿贬值预期与风险溢价"
                onChange={(v) => {
                  setEmRate(v);
                  setFxPreset('custom');
                }}
              />
              <SliderControl
                id="sim09-expected-fx"
                label="UIP 预期未来汇率 Eᵉ（外币/USD）"
                value={expectedFx}
                min={15}
                max={60}
                step={1}
                formatValue={(v) => `${v.toFixed(0)} 外币/USD`}
                helpText={`当前 UIP 理论即期汇率：${uipNow.spotRate.toFixed(2)}`}
                onChange={(v) => {
                  setExpectedFx(v);
                  setFxPreset('custom');
                }}
              />
              <SliderControl
                id="sim09-shocked-fx"
                label="泰国银行危机汇率 E₁（借贷初值 E₀=40）"
                value={shockedFx}
                min={35}
                max={90}
                step={1}
                formatValue={(v) => `${v.toFixed(0)} 泰铢/USD`}
                helpText={`美元${mismatch.usdAppreciationPct >= 0 ? '升值' : '贬值'} ${Math.abs(mismatch.usdAppreciationPct * 100).toFixed(1)}% · 泰铢对美元${mismatch.localDepreciationVsUsdPct >= 0 ? '贬值' : '升值'} ${Math.abs(mismatch.localDepreciationVsUsdPct * 100).toFixed(1)}%`}
                onChange={(v) => {
                  setShockedFx(v);
                  setFxPreset('custom');
                }}
              />
              <SliderControl
                id="sim09-default-rate"
                label="国内贷款坏账违约率 d"
                value={defaultRate}
                min={0}
                max={0.25}
                step={0.01}
                formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                helpText="设为 0% 可验证纯货币错配即可致破产"
                onChange={(v) => {
                  setDefaultRate(v);
                  setFxPreset('custom');
                }}
              />
              <SliderControl
                id="sim09-equity-buffer"
                label="银行初始资本缓冲（股本 / 外债）"
                value={equityBuffer}
                min={0.08}
                max={0.2}
                step={0.01}
                formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                helpText={`初始股本 ${fmtUsdM(mismatch.initialEquityUsd)} 对应 $1.00M 总负债`}
                onChange={(v) => {
                  setEquityBuffer(v);
                  setFxPreset('custom');
                }}
              />
              <SliderControl
                id="sim09-unhedged-share"
                label="未对冲美元外债占比（外债错配敞口）"
                value={unhedgedUsdShare}
                min={0.2}
                max={1.0}
                step={0.05}
                formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                helpText={`100% = 全额裸借美元外债；调低代表改用本币融资或远期锁汇`}
                onChange={(v) => {
                  setUnhedgedUsdShare(v);
                  setFxPreset('custom');
                }}
              />
            </div>

            {/* Chart 1: UIP Spot Rate Curve */}
            <div className="chart-frame">
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.35rem' }}>
                <strong style={{ fontSize: '0.84rem', color: 'var(--ink-primary)' }}>
                  图 1：无抛补利率平价（UIP）曲线 — 美联储利率如何推升即期美元汇率
                </strong>
                <span style={{ fontSize: '0.74rem', color: 'var(--accent-warning)', fontWeight: 600 }}>
                  [学派争议/经验法则] 风险中性均衡基准（实盘受套息交易与风险溢价偏离）
                </span>
              </div>
              <LineChartSvg
                series={uipChart.series}
                horizontalGuides={uipChart.guides}
                verticalGuides={uipChart.verticalGuides}
                height={230}
                yFormat={(v) => v.toFixed(1)}
                xLabels={(idx) => `${(idx * 0.5).toFixed(1)}%`}
                ariaLabel="美联储利率变动对无抛补利率平价即期汇率的影响曲线"
              />
              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
                  UIP 均衡即期汇率 E_spot = Eᵉ·(1+i_USD)/(1+i_EM)（横轴：美联储利率 i_USD）
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-warning)' }} />
                  当前联储 {(fedRate * 100).toFixed(2)}% → E_spot = {uipNow.spotRate.toFixed(2)} 外币/USD
                </span>
              </div>
            </div>

            {/* Chart 2: Thai Bank Balance-Sheet Stress Bar Chart */}
            <div className="chart-frame">
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.35rem' }}>
                <strong style={{ fontSize: '0.84rem', color: 'var(--ink-primary)' }}>
                  图 2：泰国银行外币错配清算算术（OpenStax Fig. 16.9 精确复刻：借 $1.00M 美元 → 贷 4,000 万泰铢）
                </strong>
                <span style={{ fontSize: '0.74rem', color: 'var(--accent-primary)', fontWeight: 600 }}>
                  [会计/数学恒等式与央行硬机制]
                </span>
              </div>
              <BankMismatchBarSvg
                usdDebt={USD_DEBT_MILLIONS}
                fxOnlyRecovered={effectiveFxOnlyRecovered}
                recoveredUsd={effectiveRecoveredUsd}
                initialEquity={mismatch.initialEquityUsd}
                postShockEquity={effectivePostShockEquity}
              />
            </div>

            {/* Live Metrics Grid */}
            <div className="sim-metrics-grid">
              <MetricCard
                label="UIP 理论即期汇率 E_spot"
                value={uipNow.spotRate.toFixed(2)}
                hint={`预期变化 ${uipNow.impliedExpectedChangePct >= 0 ? '+' : ''}${uipNow.impliedExpectedChangePct.toFixed(2)}%`}
                tone="neutral"
              />
              <MetricCard
                label="双向汇率涨跌幅（防基数混淆）"
                value={`${fmtSignedPct(mismatch.usdAppreciationPct)} / ${fmtSignedPct(-mismatch.localDepreciationVsUsdPct)}`}
                hint="前者为美元涨跌幅，后者为本币对美元涨跌幅"
                tone={mismatch.localDepreciationVsUsdPct >= 0.2 ? 'danger' : mismatch.localDepreciationVsUsdPct > 0.05 ? 'warning' : 'positive'}
              />
              <MetricCard
                label="实收美元 vs 外债 ($1.00M)"
                value={fmtUsdM(effectiveRecoveredUsd)}
                hint={
                  unhedgedUsdShare < 1.0
                    ? `未对冲外债 ${(unhedgedUsdShare * 100).toFixed(0)}% · 净损失 -${fmtUsdM(l09Challenge.effectiveLossUsd)}`
                    : `纯汇兑 ${fmtUsdM(mismatch.fxOnlyPnlUsd)} · 坏账 ${fmtUsdM(mismatch.additionalCreditLossUsd)}`
                }
                tone={effectiveRecoveredUsd >= USD_DEBT_MILLIONS ? 'positive' : effectiveRecoveredUsd < 0.85 ? 'danger' : 'warning'}
              />
              <MetricCard
                label="冲击后净股本与清偿状态"
                value={fmtUsdM(effectivePostShockEquity)}
                hint={effectiveEquityWipedOut ? '净值归零以下：资不抵债' : `较初值 ${fmtUsdM(mismatch.initialEquityUsd)} 仍有缓冲`}
                tone={effectiveEquityWipedOut ? 'danger' : effectivePostShockEquity < mismatch.initialEquityUsd * 0.45 ? 'warning' : 'positive'}
              />
            </div>

            <div className="sim-insight">
              <strong>实时直觉解读：</strong>
              {fxInsight}
            </div>
          </>
        ) : (
          <>
            <div
              style={{
                padding: '0.6rem 0.85rem',
                borderRadius: 'var(--radius-md)',
                background: 'var(--accent-primary-soft)',
                fontSize: '0.82rem',
                color: 'var(--ink-secondary)',
                lineHeight: 1.58,
              }}
            >
              <strong style={{ color: 'var(--accent-primary)' }}>推荐动手路线：</strong>
              依次点击 4 个预设——重点对比「1990s 末美国：预算盈余却照样贸易逆差」与「2009 衰退期：巨额财政赤字但逆差反收窄」，亲眼看清为什么预算赤字和贸易赤字只是<strong>表亲而非必然双胞胎</strong>！
            </div>

            {/* Identity Presets */}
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
                <Scale size={14} />
                教科书与历史案例：
              </span>
              <div className="pill-group" role="group" aria-label="储蓄投资恒等式预设">
                {IDENTITY_PRESETS.map((cfg) => (
                  <button
                    key={cfg.id}
                    type="button"
                    className={`pill-btn ${identityPreset === cfg.id ? 'active' : ''}`}
                    onClick={() => applyIdentityPreset(cfg)}
                  >
                    {cfg.label}
                  </button>
                ))}
                <button
                  type="button"
                  className={`pill-btn ${identityPreset === 'custom' ? 'active' : ''}`}
                  onClick={() => setIdentityPreset('custom')}
                >
                  自定义
                </button>
              </div>
            </div>

            {/* 3 Sliders */}
            <div className="sim-controls-grid">
              <SliderControl
                id="sim09-private-saving"
                label="国内私人储蓄 S"
                value={privateSaving}
                min={200}
                max={6000}
                step={50}
                formatValue={(v) => `$${v.toLocaleString('en-US')}B`}
                helpText="家庭与企业税后未消费的储蓄供给"
                onChange={(v) => {
                  setPrivateSaving(v);
                  setIdentityPreset('custom');
                }}
              />
              <SliderControl
                id="sim09-public-surplus"
                label="政府财政余额 (T − G)"
                value={publicSurplus}
                min={-2000}
                max={1500}
                step={50}
                formatValue={(v) =>
                  v < 0
                    ? `-$${Math.abs(v).toLocaleString('en-US')}B (赤字)`
                    : v > 0
                      ? `+$${v.toLocaleString('en-US')}B (盈余)`
                      : '$0B (平衡)'
                }
                helpText="正值为预算盈余（增加储蓄），负值为预算赤字（消耗储蓄）"
                onChange={(v) => {
                  setPublicSurplus(v);
                  setIdentityPreset('custom');
                }}
              />
              <SliderControl
                id="sim09-private-investment"
                label="国内私人实体投资 I"
                value={privateInvestment}
                min={500}
                max={6500}
                step={50}
                formatValue={(v) => `$${v.toLocaleString('en-US')}B`}
                helpText="厂房、设备、科技研发与新建住宅投资需求"
                onChange={(v) => {
                  setPrivateInvestment(v);
                  setIdentityPreset('custom');
                }}
              />
            </div>

            {/* Balance Bar SVG */}
            <div className="chart-frame">
              <SavingInvestmentBalanceSvg
                privateSaving={privateSaving}
                publicSurplus={publicSurplus}
                privateInvestment={privateInvestment}
                foreignCapitalInflow={identity.foreignCapitalInflow}
              />
              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
                  私人储蓄 S
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                  财政盈余 (T−G)
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-warning)' }} />
                  外资净流入 / 贸易逆差 (M−X)
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-purple)' }} />
                  私人实体投资 I
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
                  财政赤字 (G−T)
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: '#0284c7' }} />
                  资本出海 / 贸易顺差 (X−M)
                </span>
              </div>
            </div>

            {/* Live Metrics */}
            <div className="sim-metrics-grid">
              <MetricCard
                label="国民总储蓄 S + (T − G)"
                value={`$${identity.nationalSaving.toLocaleString('en-US')}B`}
                hint={publicSurplus < 0 ? '政府赤字抵消了部分私人储蓄' : '私人与公共部门共同贡献储蓄'}
                tone={identity.nationalSaving > 0 ? 'neutral' : 'danger'}
              />
              <MetricCard
                label="国内私人实体投资 I"
                value={`$${identity.privateInvestment.toLocaleString('en-US')}B`}
                hint="需由国民储蓄或外国资本共同融资"
                tone="neutral"
              />
              <MetricCard
                label="隐含净出口 NX = X − M"
                value={fmtBillions(identity.netExports)}
                hint={
                  identity.tradeBalanceStatus === 'deficit'
                    ? '贸易逆差（进口大于出口）'
                    : identity.tradeBalanceStatus === 'surplus'
                      ? '贸易顺差（出口大于进口）'
                      : '进出口恰好平衡'
                }
                tone={
                  identity.tradeBalanceStatus === 'surplus'
                    ? 'positive'
                    : identity.tradeBalanceStatus === 'deficit'
                      ? 'warning'
                      : 'neutral'
                }
              />
              <MetricCard
                label="外国金融资本净流入 (M − X)"
                value={fmtBillions(identity.foreignCapitalInflow)}
                hint={`恒等式会计残差：${identity.identityResidual.toFixed(2)}（必然精确归零）`}
                tone={identity.foreignCapitalInflow > 0 ? 'warning' : 'positive'}
              />
            </div>

            <div className="sim-insight">
              <strong>实时直觉解读：</strong>
              {identityInsight}
            </div>
          </>
        )}

        {activeTab === 'saving-investment' && (
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setActiveTab('fx-mismatch')}
            >
              切回「面板 A：美元加息与银行错配」完成闯关
            </button>
          </div>
        )}

        <ChallengeCard
          courseSlug="money-rates-macro"
          lessonId="lesson-09-fx-capital-flows"
          challengeId="ch-09-fx-mismatch-survival"
          title="闯关任务：压降未对冲美元外债敞口，扛住汇率急贬冲击"
          goal="在「面板 A：美元加息与银行错配」中保持高息紧缩与贬值考题（美联储利率 ≥ 5.0% 且 E₁ ≥ 50），通过压降「未对冲美元外债占比」（≤ 50%）或搭配资本缓冲，让冲击后剩余股本守住 ≥ +$0.04M。"
          isSolved={l09Challenge.isSolved}
          hint="默认情景下银行借了 100% 未对冲美元外债，40→50 贬值直接亏 -$0.20M 砸穿 $0.12M 股本。把「未对冲美元外债占比」滑块往左拉到 35% 以下（相当于用本币融资或远期锁汇替代大部分外币负债），立刻转危为安！"
          insightSummary="消除货币错配破产风险的根本办法，不是指望每次都准确猜中外汇走势，而是严控资产负债表的跨币种敞口（降低未对冲短期外债比例 + 留足资本缓冲）。当美元债占比降至 35% 时，哪怕泰铢贬值至 50，汇兑亏损也仅 -$0.07M，稳稳守在 12% 资本缓冲之内。"
          checklist={l09Challenge.checklist}
          progressLabel={l09Challenge.progressLabel}
          onResetChallenge={handleResetChallenge}
        />
      </div>
    </section>
  );
}
