import { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Compass,
  PieChart,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  auditPersonalBalanceSheet,
  evaluateMacroPortfolio,
  MACRO_BASELINE,
  MACRO_QUADRANT_PRESETS,
  simulateMacroQuadrantReturns,
  type AuditDimensionResult,
  type MacroQuadrantId,
  type PortfolioWeights,
} from '../math/macroQuadrants';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { BarChartSvg } from '../../../shell/ui/SvgChart';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { evaluateL10Challenge } from '../math/challenges';

type Sim10Tab = 'quadrants' | 'personal-audit';
type PortfolioPresetId = '60-40' | 'defensive' | 'cash-only' | 'growth-heavy' | 'custom';
type AuditPresetId = 'fragile-tech' | 'balanced-family' | 'cash-poor-shed' | 'concentrated-founder' | 'custom';

interface PortfolioPreset {
  id: Exclude<PortfolioPresetId, 'custom'>;
  label: string;
  weights: Required<PortfolioWeights>;
}

interface AuditPreset {
  id: Exclude<AuditPresetId, 'custom'>;
  label: string;
  monthlyExpense: number;
  liquidCash: number;
  monthlyIncome: number;
  monthlyDebtPayment: number;
  variableRateDebtRatio: number;
  uninsuredDepositRatio: number;
  jobAssetCorrelation: number;
}

const QUADRANT_ORDER: MacroQuadrantId[] = ['Q1', 'Q2', 'Q3', 'Q4'];

const PORTFOLIO_PRESETS: PortfolioPreset[] = [
  {
    id: '60-40',
    label: '传统 60/40 股债',
    weights: { equity: 60, bond10y: 40, tbill: 0, commodities: 0, cash: 0, cryptoIllustrative: 0 },
  },
  {
    id: 'defensive',
    label: '分散防守（含短债与商品）',
    weights: { equity: 30, bond10y: 20, tbill: 30, commodities: 15, cash: 5, cryptoIllustrative: 0 },
  },
  {
    id: 'cash-only',
    label: '全零息活期躺平',
    weights: { equity: 0, bond10y: 0, tbill: 0, commodities: 0, cash: 100, cryptoIllustrative: 0 },
  },
  {
    id: 'growth-heavy',
    label: '进取高弹性（股票+长债）',
    weights: { equity: 75, bond10y: 20, tbill: 0, commodities: 0, cash: 5, cryptoIllustrative: 0 },
  },
];

const AUDIT_PRESETS: AuditPreset[] = [
  {
    id: 'fragile-tech',
    label: '高薪高杠杆科技打工人（高危）',
    monthlyExpense: 18000,
    liquidCash: 30000,
    monthlyIncome: 35000,
    monthlyDebtPayment: 13500,
    variableRateDebtRatio: 0.8,
    uninsuredDepositRatio: 0.35,
    jobAssetCorrelation: 0.85,
  },
  {
    id: 'balanced-family',
    label: '稳健抗震家庭（健康范本）',
    monthlyExpense: 12000,
    liquidCash: 96000,
    monthlyIncome: 28000,
    monthlyDebtPayment: 5600,
    variableRateDebtRatio: 0.25,
    uninsuredDepositRatio: 0,
    jobAssetCorrelation: 0.2,
  },
  {
    id: 'cash-poor-shed',
    label: '月光零缓冲家庭（SHED 脆弱警报）',
    monthlyExpense: 8000,
    liquidCash: 2500,
    monthlyIncome: 11000,
    monthlyDebtPayment: 3200,
    variableRateDebtRatio: 0.6,
    uninsuredDepositRatio: 0,
    jobAssetCorrelation: 0.45,
  },
  {
    id: 'concentrated-founder',
    label: '中小机构大额活期+创业集中（SVB 个人版）',
    monthlyExpense: 25000,
    liquidCash: 200000,
    monthlyIncome: 50000,
    monthlyDebtPayment: 12000,
    variableRateDebtRatio: 0.5,
    uninsuredDepositRatio: 0.65,
    jobAssetCorrelation: 0.9,
  },
];

function fmtSignedPct(v: number, digits = 1): string {
  const pct = v * 100;
  return `${pct >= 0 ? '+' : ''}${pct.toFixed(digits)}%`;
}

function fmtPct(v: number, digits = 1): string {
  return `${(v * 100).toFixed(digits)}%`;
}

function fmtCurrency(v: number): string {
  return `¥${Math.round(v).toLocaleString('en-US')}`;
}

function severityColor(sev: 'low' | 'moderate' | 'high'): string {
  if (sev === 'high') return 'var(--accent-danger)';
  if (sev === 'moderate') return 'var(--accent-warning)';
  return 'var(--accent-positive)';
}

/**
 * Custom responsive SVG rendering the 4-dimension personal resilience scores (0..25 each).
 */
function AuditDimensionsSvg({ dimensions }: { dimensions: AuditDimensionResult[] }) {
  const width = 720;
  const height = 212;
  const labelW = 198;
  const rightPad = 76;
  const barMaxW = width - labelW - rightPad;
  const rowH = 44;
  const startY = 26;

  return (
    <svg
      className="chart-svg"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="个人资产负债表四维防坑抗风险得分图"
    >
      {dimensions.map((dim, idx) => {
        const y = startY + idx * rowH;
        const fillW = Math.max(4, (dim.score / dim.maxScore) * barMaxW);
        const col = severityColor(dim.severity);
        return (
          <g key={dim.id}>
            <text
              x={12}
              y={y + 13}
              fontSize={11.5}
              fontWeight={700}
              fill="var(--chart-label-strong)"
              fontFamily="var(--font-sans)"
            >
              {dim.label}
            </text>
            <text
              x={12}
              y={y + 28}
              fontSize={9.5}
              fill="var(--chart-label)"
              fontFamily="var(--font-sans)"
            >
              {dim.citation}
            </text>

            {/* Track */}
            <rect
              x={labelW}
              y={y + 4}
              width={barMaxW}
              height={18}
              rx={9}
              fill="var(--bg-muted)"
            />
            {/* Score Bar */}
            <rect
              x={labelW}
              y={y + 4}
              width={fillW}
              height={18}
              rx={9}
              fill={col}
              opacity={0.9}
            />
            <text
              x={labelW + barMaxW + 10}
              y={y + 17}
              fontSize={12}
              fontWeight={700}
              fill={col}
              fontFamily="var(--font-mono)"
            >
              {dim.score} / 25
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Custom responsive SVG showing 3-stage DSR stress escalation:
 * Baseline -> +300 bps Rate Hike -> +300 bps Hike & -20% Income Contraction
 */
function DsrStressLadderSvg({
  currentDsr,
  rateStressedDsr,
  combinedStressedDsr,
}: {
  currentDsr: number;
  rateStressedDsr: number;
  combinedStressedDsr: number;
}) {
  const width = 720;
  const height = 198;
  const pad = { top: 28, right: 64, bottom: 32, left: 168 };
  const plotW = width - pad.left - pad.right;

  const maxAxis = Math.max(0.7, combinedStressedDsr * 1.15);
  const mapX = (v: number) => pad.left + Math.min(1, Math.max(0, v / maxAxis)) * plotW;

  const stages = [
    {
      label: '1. 当前基准偿债率',
      value: currentDsr,
      color: currentDsr > 0.4 ? 'var(--accent-danger)' : currentDsr > 0.3 ? 'var(--accent-warning)' : 'var(--accent-positive)',
    },
    {
      label: '2. 仅加息 +300 bps',
      value: rateStressedDsr,
      color: rateStressedDsr > 0.4 ? 'var(--accent-danger)' : rateStressedDsr > 0.3 ? 'var(--accent-warning)' : 'var(--accent-primary)',
    },
    {
      label: '3. 加息 + 减薪 -20%',
      value: combinedStressedDsr,
      color: combinedStressedDsr > 0.5 ? 'var(--accent-danger)' : combinedStressedDsr > 0.38 ? 'var(--accent-warning)' : 'var(--accent-positive)',
    },
  ];

  const thresholds = [
    { v: 0.3, label: '30% 警戒', color: 'var(--accent-warning)' },
    { v: 0.4, label: '40% 高危红线', color: 'var(--accent-danger)' },
    { v: 0.5, label: '50% 窒息线', color: 'var(--accent-danger)' },
  ];

  const rowH = 42;
  const plotBottom = pad.top + stages.length * rowH;

  return (
    <svg
      className="chart-svg"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="家庭偿债率在加息与收入下滑双重压力测试下的变化阶梯图"
    >
      {/* Vertical threshold guides */}
      {thresholds.map((t) => {
        const x = mapX(t.v);
        return (
          <g key={t.label}>
            <line
              x1={x}
              y1={pad.top - 6}
              x2={x}
              y2={plotBottom}
              stroke={t.color}
              strokeWidth={1.3}
              strokeDasharray="4 3"
            />
            <text
              x={x}
              y={pad.top - 10}
              textAnchor="middle"
              fontSize={9.5}
              fontWeight={700}
              fill={t.color}
              fontFamily="var(--font-sans)"
            >
              {t.label}
            </text>
          </g>
        );
      })}

      {/* Stage bars */}
      {stages.map((st, idx) => {
        const y = pad.top + idx * rowH + 8;
        const barW = Math.max(3, mapX(st.value) - pad.left);
        return (
          <g key={st.label}>
            <text
              x={pad.left - 10}
              y={y + 16}
              textAnchor="end"
              fontSize={11}
              fontWeight={600}
              fill="var(--ink-secondary)"
              fontFamily="var(--font-sans)"
            >
              {st.label}
            </text>
            <rect
              x={pad.left}
              y={y}
              width={plotW}
              height={24}
              rx={6}
              fill="var(--bg-subtle)"
            />
            <rect
              x={pad.left}
              y={y}
              width={barW}
              height={24}
              rx={6}
              fill={st.color}
              opacity={0.9}
            />
            <text
              x={Math.min(width - 8, pad.left + barW + 8)}
              y={y + 16}
              fontSize={11.5}
              fontWeight={700}
              fill={st.color}
              fontFamily="var(--font-mono)"
            >
              {fmtPct(st.value, 1)}
            </text>
          </g>
        );
      })}

      {/* Bottom axis */}
      <line
        x1={pad.left}
        y1={plotBottom}
        x2={width - pad.right}
        y2={plotBottom}
        stroke="var(--chart-axis)"
        strokeWidth={1}
      />
      {[0, maxAxis * 0.25, maxAxis * 0.5, maxAxis * 0.75, maxAxis].map((tick, idx) => {
        const x = mapX(tick);
        return (
          <text
            key={idx}
            x={x}
            y={height - 10}
            textAnchor="middle"
            fontSize={10}
            fill="var(--chart-label)"
            fontFamily="var(--font-mono)"
          >
            {fmtPct(tick, 0)}
          </text>
        );
      })}
    </svg>
  );
}

export function Sim10MacroQuadrants() {
  const [activeTab, setActiveTab] = useState<Sim10Tab>('quadrants');

  // ===== Tab 1 State: Macro Quadrants & Portfolio =====
  const [selectedQuadrant, setSelectedQuadrant] = useState<MacroQuadrantId | 'CUSTOM'>('Q1');
  const [dg, setDg] = useState<number>(MACRO_QUADRANT_PRESETS.Q1.dg);
  const [dpi, setDpi] = useState<number>(MACRO_QUADRANT_PRESETS.Q1.dpi);
  const [dr, setDr] = useState<number>(MACRO_QUADRANT_PRESETS.Q1.dr);
  const [derp, setDerp] = useState<number>(MACRO_QUADRANT_PRESETS.Q1.derp);
  const [showCrypto, setShowCrypto] = useState(false);

  const [portfolioPreset, setPortfolioPreset] = useState<PortfolioPresetId>('60-40');
  const [weights, setWeights] = useState<Required<PortfolioWeights>>(PORTFOLIO_PRESETS[0].weights);

  // ===== Tab 2 State: Personal Balance-Sheet Audit =====
  const [auditPreset, setAuditPreset] = useState<AuditPresetId>('fragile-tech');
  const [monthlyExpense, setMonthlyExpense] = useState(AUDIT_PRESETS[0].monthlyExpense);
  const [liquidCash, setLiquidCash] = useState(AUDIT_PRESETS[0].liquidCash);
  const [monthlyIncome, setMonthlyIncome] = useState(AUDIT_PRESETS[0].monthlyIncome);
  const [monthlyDebtPayment, setMonthlyDebtPayment] = useState(AUDIT_PRESETS[0].monthlyDebtPayment);
  const [variableRateDebtRatio, setVariableRateDebtRatio] = useState(AUDIT_PRESETS[0].variableRateDebtRatio);
  const [uninsuredDepositRatio, setUninsuredDepositRatio] = useState(AUDIT_PRESETS[0].uninsuredDepositRatio);
  const [jobAssetCorrelation, setJobAssetCorrelation] = useState(AUDIT_PRESETS[0].jobAssetCorrelation);

  const applyQuadrant = (q: MacroQuadrantId) => {
    const p = MACRO_QUADRANT_PRESETS[q];
    setSelectedQuadrant(q);
    setDg(p.dg);
    setDpi(p.dpi);
    setDr(p.dr);
    setDerp(p.derp);
  };

  const applyPortfolioPreset = (cfg: PortfolioPreset) => {
    setPortfolioPreset(cfg.id);
    setWeights({ ...cfg.weights });
  };

  const updateWeight = (key: keyof Required<PortfolioWeights>, val: number) => {
    setPortfolioPreset('custom');
    setWeights((prev) => ({ ...prev, [key]: val }));
  };

  const applyAuditPreset = (cfg: AuditPreset) => {
    setAuditPreset(cfg.id);
    setMonthlyExpense(cfg.monthlyExpense);
    setLiquidCash(cfg.liquidCash);
    setMonthlyIncome(cfg.monthlyIncome);
    setMonthlyDebtPayment(cfg.monthlyDebtPayment);
    setVariableRateDebtRatio(cfg.variableRateDebtRatio);
    setUninsuredDepositRatio(cfg.uninsuredDepositRatio);
    setJobAssetCorrelation(cfg.jobAssetCorrelation);
  };

  // Real math engine execution for Tab 1
  const sim = useMemo(() => {
    if (selectedQuadrant !== 'CUSTOM') {
      return simulateMacroQuadrantReturns(selectedQuadrant);
    }
    return simulateMacroQuadrantReturns({ dg, dpi, dr, derp });
  }, [selectedQuadrant, dg, dpi, dr, derp]);

  const effectiveWeights: Required<PortfolioWeights> = useMemo(() => {
    const raw: Required<PortfolioWeights> = {
      cash: weights.cash,
      tbill: weights.tbill,
      bond10y: weights.bond10y,
      equity: weights.equity,
      commodities: weights.commodities,
      cryptoIllustrative: showCrypto ? weights.cryptoIllustrative : 0,
    };
    const sum =
      raw.cash + raw.tbill + raw.bond10y + raw.equity + raw.commodities + raw.cryptoIllustrative;
    if (sum <= 0) {
      return { cash: 100, tbill: 0, bond10y: 0, equity: 0, commodities: 0, cryptoIllustrative: 0 };
    }
    return raw;
  }, [weights, showCrypto]);

  const rawWeightSum =
    weights.cash +
    weights.tbill +
    weights.bond10y +
    weights.equity +
    weights.commodities +
    (showCrypto ? weights.cryptoIllustrative : 0);

  const portfolio = useMemo(
    () => evaluateMacroPortfolio(sim, effectiveWeights),
    [sim, effectiveWeights],
  );

  const l10Challenge = useMemo(
    () =>
      evaluateL10Challenge({
        shock: selectedQuadrant !== 'CUSTOM' ? selectedQuadrant : { dg, dpi, dr, derp },
        weights: effectiveWeights,
      }),
    [selectedQuadrant, dg, dpi, dr, derp, effectiveWeights],
  );

  const handleResetChallenge = () => {
    setActiveTab('quadrants');
    applyQuadrant('Q1');
    applyPortfolioPreset(PORTFOLIO_PRESETS[0]);
    setShowCrypto(false);
  };

  // Build BarChartSvg items for Tab 1
  const barItems = useMemo(() => {
    const nw = portfolio.normalizedWeights;
    const base = [
      {
        label: '零息现金',
        subLabel: `权 ${(nw.cash * 100).toFixed(0)}%`,
        value: sim.returns.cash * 100,
        color: sim.returns.cash >= 0 ? 'var(--accent-positive)' : 'var(--ink-muted)',
      },
      {
        label: '短期国库券',
        subLabel: `权 ${(nw.tbill * 100).toFixed(0)}%`,
        value: sim.returns.tbill * 100,
        color: sim.returns.tbill >= 0 ? 'var(--accent-positive)' : 'var(--accent-warning)',
      },
      {
        label: '10Y主权债',
        subLabel: `权 ${(nw.bond10y * 100).toFixed(0)}%`,
        value: sim.returns.bond10y * 100,
        color: sim.returns.bond10y >= 0 ? 'var(--accent-primary)' : 'var(--accent-danger)',
      },
      {
        label: '宽基股票',
        subLabel: `权 ${(nw.equity * 100).toFixed(0)}%`,
        value: sim.returns.equity * 100,
        color: sim.returns.equity >= 0 ? 'var(--accent-positive)' : 'var(--accent-danger)',
      },
      {
        label: '大宗商品*',
        subLabel: `权 ${(nw.commodities * 100).toFixed(0)}%`,
        value: sim.returns.commodities * 100,
        color: sim.returns.commodities >= 0 ? 'var(--accent-warning)' : 'var(--accent-danger)',
      },
    ];
    if (showCrypto) {
      base.push({
        label: '加密示意*',
        subLabel: `权 ${(nw.cryptoIllustrative * 100).toFixed(0)}%`,
        value: sim.returns.cryptoIllustrative * 100,
        color: sim.returns.cryptoIllustrative >= 0 ? 'var(--accent-purple)' : 'var(--accent-danger)',
      });
    }
    base.push({
      label: '你的组合',
      subLabel: '加权实收',
      value: portfolio.weightedRealReturn * 100,
      color:
        portfolio.weightedRealReturn >= 0.02
          ? 'var(--accent-positive)'
          : portfolio.weightedRealReturn <= -0.05
            ? 'var(--accent-danger)'
            : 'var(--accent-warning)',
    });
    return base;
  }, [sim, portfolio, showCrypto]);

  // Real math engine execution for Tab 2
  const audit = useMemo(
    () =>
      auditPersonalBalanceSheet({
        monthlyExpense,
        liquidCash,
        monthlyIncome,
        monthlyDebtPayment,
        variableRateDebtRatio,
        uninsuredDepositRatio,
        jobAssetCorrelation,
      }),
    [
      monthlyExpense,
      liquidCash,
      monthlyIncome,
      monthlyDebtPayment,
      variableRateDebtRatio,
      uninsuredDepositRatio,
      jobAssetCorrelation,
    ],
  );

  const activePresetMeta = MACRO_QUADRANT_PRESETS[sim.inferredQuadrant];

  const quadrantInsight = useMemo(() => {
    const portRet = fmtSignedPct(portfolio.weightedRealReturn, 1);
    const bondRet = fmtSignedPct(sim.returns.bond10y, 1);
    const eqRet = fmtSignedPct(sim.returns.equity, 1);
    const tbillRet = fmtSignedPct(sim.returns.tbill, 1);

    if (sim.stockBondDoubleKill) {
      return `典型「股债双杀」验证！在 ${activePresetMeta.name} 下，通胀跃升至 ${fmtPct(sim.macroState.pi1, 1)}、长端名义利率冲至 ${fmtPct(sim.macroState.y1, 2)}，10Y 国债因久期数学大跌 ${bondRet}，股票受盈利下滑 + 折现率与 ERP 双飙砸跌 ${eqRet}。你的组合录得 ${portRet} 实际回报——此时能逆势护盘的反而是极短久期的短期国库券（${tbillRet}）与启发式通胀实物资产（${fmtSignedPct(sim.returns.commodities, 1)}）。切记：传统 60/40 组合在 Q3 滞胀里根本没有自动减震器！`;
    }
    if (sim.inferredQuadrant === 'Q2') {
      return `过热再通胀的「股债分化拔河」：通胀推高名义长端收益率至 ${fmtPct(sim.macroState.y1, 2)}，导致 10Y 长债遭受久期重击（${bondRet}），股票在盈利增长与高折现率拉扯下仅录得 ${eqRet}，而你的组合实际回报为 ${portRet}。零息现金因高通胀被静默削薄 ${fmtSignedPct(sim.returns.cash, 1)}，能跟上加息重定价的短期国库券（${tbillRet}）显著优于活期躺平。`;
    }
    if (sim.inferredQuadrant === 'Q4') {
      return `需求型衰退的「经典股债负相关」：经济降温令央行降息、长端利率跌至 ${fmtPct(sim.macroState.y1, 2)}，10Y 主权债靠久期红利大涨 ${bondRet}，有效对冲了宽基股票的跌幅（${eqRet}）。你的组合录得 ${portRet} 实际回报——但请注意边界：这种保护仅在“需求萎缩 + 无高通胀”时成立，一旦切到 Q3 滞胀就会立刻反转！`;
    }
    return `顺风「金发姑娘」环境：增长超预期叠加通胀回落，长端收益率温和降至 ${fmtPct(sim.macroState.y1, 2)}，股票享受分子盈利与分母折现率双击（${eqRet}），10Y 国债也录得 ${bondRet}，你的组合实际回报达 ${portRet}。试着立刻点击「Q3 滞胀冲击」，看同一套组合如何在 1 秒内跌入股债双杀！`;
  }, [sim, portfolio, activePresetMeta]);

  return (
    <section className="sim-card" aria-label="宏观四象限资产压力测试台与个人资产负债表防坑体检台">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 10 · CAPSTONE MACRO LAB &amp; PERSONAL AUDIT</span>
          <h3 className="sim-title">
            {activeTab === 'quadrants'
              ? '宏观四象限资产压力测试台（精确折现/债券公式驱动）'
              : '普通人资产负债表防坑体检台（SHED + SVB + DSR 压力测试）'}
          </h3>
        </div>
        <div className="pill-group" role="tablist" aria-label="切换实验模块">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'quadrants'}
            className={`pill-btn ${activeTab === 'quadrants' ? 'active' : ''}`}
            onClick={() => setActiveTab('quadrants')}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <Compass size={14} />
              面板 A：宏观四象限压测
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'personal-audit'}
            className={`pill-btn ${activeTab === 'personal-audit' ? 'active' : ''}`}
            onClick={() => setActiveTab('personal-audit')}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <Activity size={14} />
              面板 B：个人资产负债表体检
            </span>
          </button>
        </div>
      </div>

      <div className="sim-body">
        {activeTab === 'quadrants' ? (
          <>
            {/* Epistemic Honesty Banner */}
            <div
              style={{
                padding: '0.62rem 0.9rem',
                borderRadius: 'var(--radius-md)',
                background: 'var(--accent-warning-soft)',
                border: '1px solid var(--accent-warning-border)',
                fontSize: '0.81rem',
                color: 'var(--ink-secondary)',
                lineHeight: 1.58,
              }}
            >
              <strong style={{ color: 'var(--accent-warning)' }}>认识论诚实声明 [学派争议/经验法则]：</strong>
              “增长 × 通胀四象限”仅为辅助理解现金流与折现率敏感度的启发式地图，<strong>不是</strong>物理铁律，也不冒充未入库版权著作的结论。本台底层对现金、短债、10Y→9Y 国债与宽基股票均调用前序课程的<strong>精确费雪/债券久期/Gordon 折现公式</strong>；带 <code>*</code> 的大宗商品与可选加密资产为启发式线性敏感度示意。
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
              先在默认「Q1 复苏 / 金发姑娘」+「传统 60/40 股债」下看股债双赢（<code>+25.6%</code>）；再一键点「<strong>Q3 滞胀冲击</strong>」，亲眼看同一套组合瞬间跌进 <code>-28.7%</code> 股债双杀；最后切到「分散防守（含短债与商品）」与顶部「面板 B：个人资产负债表体检」！
            </div>

            {/* 2x2 Quadrant Selector Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 175px), 1fr))',
                gap: '0.65rem',
              }}
              role="group"
              aria-label="选择四大宏观象限预设"
            >
              {QUADRANT_ORDER.map((qid) => {
                const preset = MACRO_QUADRANT_PRESETS[qid];
                const isSelected = selectedQuadrant === qid;
                const isInferred = selectedQuadrant === 'CUSTOM' && sim.inferredQuadrant === qid;
                const isDangerQ = qid === 'Q3';
                return (
                  <button
                    key={qid}
                    type="button"
                    onClick={() => applyQuadrant(qid)}
                    style={{
                      textAlign: 'left',
                      padding: '0.75rem 0.9rem',
                      borderRadius: 'var(--radius-md)',
                      border: isSelected
                        ? `2px solid ${isDangerQ ? 'var(--accent-danger)' : 'var(--accent-primary)'}`
                        : isInferred
                          ? '1.5px dashed var(--accent-warning)'
                          : '1px solid var(--border-strong)',
                      background: isSelected
                        ? isDangerQ
                          ? 'var(--accent-danger-soft)'
                          : 'var(--accent-primary-soft)'
                        : 'var(--bg-page)',
                      transition: 'all 0.14s ease',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '0.3rem',
                        marginBottom: '0.2rem',
                      }}
                    >
                      <strong
                        style={{
                          fontSize: '0.88rem',
                          color: isSelected
                            ? isDangerQ
                              ? 'var(--accent-danger)'
                              : 'var(--accent-primary)'
                            : 'var(--ink-primary)',
                        }}
                      >
                        {preset.name}
                      </strong>
                      {isInferred && (
                        <span
                          style={{
                            fontSize: '0.68rem',
                            fontWeight: 700,
                            color: 'var(--accent-warning)',
                          }}
                        >
                          当前落点
                        </span>
                      )}
                    </div>
                    <div className="mono" style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
                      {preset.subtitle}
                    </div>
                    <div style={{ fontSize: '0.73rem', color: 'var(--ink-secondary)', marginTop: '0.25rem', lineHeight: 1.4 }}>
                      {preset.adAsDriver}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Stock-Bond Correlation / Double-Kill Alert */}
            {sim.stockBondDoubleKill ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.6rem',
                  padding: '0.78rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--accent-danger-soft)',
                  border: '1px solid var(--accent-danger-border)',
                  fontSize: '0.85rem',
                  color: 'var(--ink-primary)',
                }}
              >
                <ShieldAlert size={19} color="var(--accent-danger)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <strong style={{ color: 'var(--accent-danger)' }}>
                    股债双杀红色警报（Stock-Bond Double Kill）：
                  </strong>
                  当前 10Y 主权债实收 <strong>{fmtSignedPct(sim.returns.bond10y)}</strong> 且宽基股票实收{' '}
                  <strong>{fmtSignedPct(sim.returns.equity)}</strong>！在通胀飙升迫使加息的供给冲击下，股债相关性由负翻正，传统“股票跌长债必涨”的对冲彻底失效。
                </div>
              </div>
            ) : sim.stockBondCorrelationWarning ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.6rem',
                  padding: '0.72rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--accent-warning-soft)',
                  border: '1px solid var(--accent-warning-border)',
                  fontSize: '0.84rem',
                  color: 'var(--ink-primary)',
                }}
              >
                <AlertTriangle size={18} color="var(--accent-warning)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <strong style={{ color: 'var(--accent-warning)' }}>
                    股债正相关风险提示（通胀冲击区）：
                  </strong>
                  通胀超预期推高名义长端收益率至 <strong>{fmtPct(sim.macroState.y1, 2)}</strong>，长债已率先承压（
                  <strong>{fmtSignedPct(sim.returns.bond10y)}</strong>），若进一步叠加增长下滑或风险溢价走阔，极易滑入全面股债双杀。
                </div>
              </div>
            ) : null}

            {/* Macro Shock Sliders */}
            <div className="sim-controls-grid">
              <SliderControl
                id="sim10-dg"
                label="增长意外 Δg（相对基准）"
                value={dg}
                min={-0.04}
                max={0.04}
                step={0.0025}
                formatValue={(v) => `${v >= 0 ? '+' : ''}${(v * 100).toFixed(2)} 个百分点`}
                helpText="正值代表经济超预期扩张，负值代表衰退冲击"
                onChange={(v) => {
                  setDg(v);
                  setSelectedQuadrant('CUSTOM');
                }}
              />
              <SliderControl
                id="sim10-dpi"
                label="通胀意外 Δπ（基准 π₀=2.0%）"
                value={dpi}
                min={-0.03}
                max={0.06}
                step={0.0025}
                formatValue={(v) => `${v >= 0 ? '+' : ''}${(v * 100).toFixed(2)} 个百分点`}
                helpText={`冲击后通胀 π₁ = ${fmtPct(sim.macroState.pi1, 2)}`}
                onChange={(v) => {
                  setDpi(v);
                  setSelectedQuadrant('CUSTOM');
                }}
              />
              <SliderControl
                id="sim10-dr"
                label="真实利率冲击 Δr_real（基准 1.5%）"
                value={dr}
                min={-0.02}
                max={0.025}
                step={0.001}
                formatValue={(v) => `${v >= 0 ? '+' : ''}${Math.round(v * 10000)} bps`}
                helpText={`冲击后真实利率 r₁ = ${fmtPct(sim.macroState.r1, 2)} · 10Y 名义 y₁ = ${fmtPct(sim.macroState.y1, 2)}`}
                onChange={(v) => {
                  setDr(v);
                  setSelectedQuadrant('CUSTOM');
                }}
              />
              <SliderControl
                id="sim10-derp"
                label="股权风险溢价 ΔERP（基准 4.5%）"
                value={derp}
                min={-0.015}
                max={0.03}
                step={0.001}
                formatValue={(v) => `${v >= 0 ? '+' : ''}${Math.round(v * 10000)} bps`}
                helpText="恐慌避险时风险溢价 ERP 走阔，会压低股票现金流折现估值"
                onChange={(v) => {
                  setDerp(v);
                  setSelectedQuadrant('CUSTOM');
                }}
              />
            </div>

            {/* Real Return Bar Chart */}
            <div className="chart-frame">
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.5rem',
                  marginBottom: '0.45rem',
                }}
              >
                <strong style={{ fontSize: '0.84rem', color: 'var(--ink-primary)' }}>
                  1 年期扣除通胀后「真实总回报（%）」对比（含你的自定义组合）
                </strong>
                <button
                  type="button"
                  className={`toggle-chip ${showCrypto ? 'on' : ''}`}
                  onClick={() => setShowCrypto((v) => !v)}
                >
                  <Sparkles size={13} />
                  <span>{showCrypto ? '隐藏高波动加密示意' : '显示高波动加密示意 [经验法则]'}</span>
                </button>
              </div>

              <BarChartSvg
                items={barItems}
                height={252}
                yFormat={(v) => `${v >= 0 ? '+' : ''}${v.toFixed(1)}%`}
                ariaLabel="各资产类别与用户自定义投资组合在当前宏观冲击下的 1 年真实总回报柱状图"
              />

              <div className="chart-legend">
                <span className="legend-item">
                  基准状态：π₀={(MACRO_BASELINE.pi0 * 100).toFixed(1)}% · r₀={(MACRO_BASELINE.r0 * 100).toFixed(1)}% · y₀=
                  {(MACRO_BASELINE.y0 * 100).toFixed(2)}%
                </span>
                <span className="legend-item">
                  *大宗商品与加密示意非合约现金流公式；英国央行与 OpenStax 均将加密货币归类为高波动投机性资产
                </span>
              </div>
            </div>

            {/* Custom Portfolio Weights Box */}
            <div
              style={{
                background: 'var(--bg-page)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                padding: '1rem 1.1rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.85rem',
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
                <span
                  style={{
                    fontSize: '0.84rem',
                    fontWeight: 700,
                    color: 'var(--ink-primary)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                  }}
                >
                  <PieChart size={15} />
                  自定义组合权重配置（系统自动按总和归一化为 100%）
                </span>
                <div className="pill-group" role="group" aria-label="快捷组合权重模板">
                  {PORTFOLIO_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className={`pill-btn ${portfolioPreset === p.id ? 'active' : ''}`}
                      onClick={() => applyPortfolioPreset(p)}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {rawWeightSum === 0 && (
                <div style={{ fontSize: '0.78rem', color: 'var(--accent-warning)' }}>
                  提示：所有权重均为 0，系统已暂按 100% 现金测算，请拖高任意资产权重。
                </div>
              )}

              <div className="sim-controls-grid">
                <SliderControl
                  id="sim10-w-equity"
                  label="宽基股票权重"
                  value={weights.equity}
                  min={0}
                  max={100}
                  step={5}
                  formatValue={(v) => `${v} (占 ${(portfolio.normalizedWeights.equity * 100).toFixed(0)}%)`}
                  onChange={(v) => updateWeight('equity', v)}
                />
                <SliderControl
                  id="sim10-w-bond"
                  label="10Y 长久期主权债权重"
                  value={weights.bond10y}
                  min={0}
                  max={100}
                  step={5}
                  formatValue={(v) => `${v} (占 ${(portfolio.normalizedWeights.bond10y * 100).toFixed(0)}%)`}
                  onChange={(v) => updateWeight('bond10y', v)}
                />
                <SliderControl
                  id="sim10-w-tbill"
                  label="短期国库券 / 货基权重"
                  value={weights.tbill}
                  min={0}
                  max={100}
                  step={5}
                  formatValue={(v) => `${v} (占 ${(portfolio.normalizedWeights.tbill * 100).toFixed(0)}%)`}
                  onChange={(v) => updateWeight('tbill', v)}
                />
                <SliderControl
                  id="sim10-w-comm"
                  label="大宗商品 / 抗通胀权重*"
                  value={weights.commodities}
                  min={0}
                  max={100}
                  step={5}
                  formatValue={(v) => `${v} (占 ${(portfolio.normalizedWeights.commodities * 100).toFixed(0)}%)`}
                  onChange={(v) => updateWeight('commodities', v)}
                />
                <SliderControl
                  id="sim10-w-cash"
                  label="零息活期现金权重"
                  value={weights.cash}
                  min={0}
                  max={100}
                  step={5}
                  formatValue={(v) => `${v} (占 ${(portfolio.normalizedWeights.cash * 100).toFixed(0)}%)`}
                  onChange={(v) => updateWeight('cash', v)}
                />
                {showCrypto && (
                  <SliderControl
                    id="sim10-w-crypto"
                    label="高波动加密资产示意权重*"
                    value={weights.cryptoIllustrative}
                    min={0}
                    max={50}
                    step={5}
                    formatValue={(v) =>
                      `${v} (占 ${(portfolio.normalizedWeights.cryptoIllustrative * 100).toFixed(0)}%)`
                    }
                    onChange={(v) => updateWeight('cryptoIllustrative', v)}
                  />
                )}
              </div>
            </div>

            {/* Live Metrics */}
            <div className="sim-metrics-grid">
              <MetricCard
                label="你的组合 1 年真实回报"
                value={fmtSignedPct(portfolio.weightedRealReturn, 2)}
                hint={`当前象限：${activePresetMeta.name}`}
                tone={
                  portfolio.weightedRealReturn >= 0.02
                    ? 'positive'
                    : portfolio.weightedRealReturn <= -0.05
                      ? 'danger'
                      : 'warning'
                }
              />
              <MetricCard
                label="冲击后 10Y 名义收益率 y₁"
                value={fmtPct(sim.macroState.y1, 2)}
                hint={`初值 3.53% · 通胀 ${fmtPct(sim.macroState.pi1, 1)} · 实息 ${fmtPct(sim.macroState.r1, 2)}`}
                tone={sim.macroState.y1 > 0.055 ? 'danger' : sim.macroState.y1 < 0.02 ? 'positive' : 'neutral'}
              />
              <MetricCard
                label="10Y→9Y 主权债实际回报"
                value={fmtSignedPct(sim.returns.bond10y, 2)}
                hint={`年末债价 ${sim.macroState.bondPriceAtYear1.toFixed(1)} · 修正久期 ${sim.macroState.bondModifiedDurationAtYear1.toFixed(1)} 年`}
                tone={sim.returns.bond10y >= 0 ? 'positive' : sim.returns.bond10y <= -0.1 ? 'danger' : 'warning'}
              />
              <MetricCard
                label="宽基股票实际回报（折现估值）"
                value={fmtSignedPct(sim.returns.equity, 2)}
                hint={
                  sim.macroState.gordonCapApplied
                    ? '已触发分母奇点保护 (r+ERP-g ≥ 1%)'
                    : `预期盈利增速 g₁=${fmtPct(sim.macroState.g1, 2)} · 风险溢价 ERP₁=${fmtPct(sim.macroState.erp1, 2)}`
                }
                tone={sim.returns.equity >= 0 ? 'positive' : sim.returns.equity <= -0.1 ? 'danger' : 'warning'}
              />
            </div>

            <div className="sim-insight">
              <strong>实时直觉解读：</strong>
              {quadrantInsight}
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
              <strong style={{ color: 'var(--accent-primary)' }}>动手给自己做一次宏观抗震体检：</strong>
              先看默认「高薪高杠杆科技打工人（高危）」在 <strong>+300 bps 加息 &amp; -20% 收入缩水</strong> 下的红灯警报，再输入你自己的真实或假设财务数字，或切换「稳健抗震家庭（健康范本）」（85 分零警报）并继续压低杠杆，观察每条护城河如何把评分一路推向 90–100 分！
            </div>

            {/* Audit Presets */}
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)' }}>
                典型家庭画像：
              </span>
              <div className="pill-group" role="group" aria-label="个人资产负债表典型画像预设">
                {AUDIT_PRESETS.map((cfg) => (
                  <button
                    key={cfg.id}
                    type="button"
                    className={`pill-btn ${auditPreset === cfg.id ? 'active' : ''}`}
                    onClick={() => applyAuditPreset(cfg)}
                  >
                    {cfg.label}
                  </button>
                ))}
                <button
                  type="button"
                  className={`pill-btn ${auditPreset === 'custom' ? 'active' : ''}`}
                  onClick={() => setAuditPreset('custom')}
                >
                  自定义
                </button>
              </div>
            </div>

            {/* Overall Resilience Score Banner */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.65rem',
                padding: '0.8rem 1.05rem',
                borderRadius: 'var(--radius-md)',
                background:
                  audit.overallSeverity === 'high'
                    ? 'var(--accent-danger-soft)'
                    : audit.overallSeverity === 'moderate'
                      ? 'var(--accent-warning-soft)'
                      : 'var(--accent-positive-soft)',
                border: `1px solid ${
                  audit.overallSeverity === 'high'
                    ? 'var(--accent-danger-border)'
                    : audit.overallSeverity === 'moderate'
                      ? 'var(--accent-warning-border)'
                      : 'var(--accent-positive-border)'
                }`,
              }}
            >
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, fontSize: '0.94rem' }}>
                {audit.overallSeverity === 'high' ? (
                  <>
                    <ShieldAlert size={19} color="var(--accent-danger)" />
                    <span style={{ color: 'var(--accent-danger)' }}>
                      体检结论：高危脆弱（综合评分 {audit.score} / 100 · {audit.warnings.length} 项待修复警报）
                    </span>
                  </>
                ) : audit.overallSeverity === 'moderate' ? (
                  <>
                    <AlertTriangle size={19} color="var(--accent-warning)" />
                    <span style={{ color: 'var(--accent-warning)' }}>
                      体检结论：存在隐患（综合评分 {audit.score} / 100 · 建议加固薄弱环节）
                    </span>
                  </>
                ) : (
                  <>
                    <ShieldCheck size={19} color="var(--accent-positive)" />
                    <span style={{ color: 'var(--accent-positive)' }}>
                      体检结论：稳健抗震（综合评分 {audit.score} / 100 · 四道护城河全部达标）
                    </span>
                  </>
                )}
              </div>
              <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
                压测标准：利率 +300 bps 叠加 收入 -20%
              </span>
            </div>

            {/* 7 Sliders */}
            <div className="sim-controls-grid">
              <SliderControl
                id="sim10-expense"
                label="月均刚性生活开支"
                value={monthlyExpense}
                min={3000}
                max={50000}
                step={500}
                formatValue={fmtCurrency}
                helpText="房租/食物/水电/医保等不可骤减开支"
                onChange={(v) => {
                  setMonthlyExpense(v);
                  setAuditPreset('custom');
                }}
              />
              <SliderControl
                id="sim10-cash"
                label="高流动性应急现金"
                value={liquidCash}
                min={0}
                max={300000}
                step={2000}
                formatValue={fmtCurrency}
                helpText={`当前可覆盖 ${audit.metrics.emergencyMonths.toFixed(1)} 个月生活费（安全目标 3–6 个月）`}
                onChange={(v) => {
                  setLiquidCash(v);
                  setAuditPreset('custom');
                }}
              />
              <SliderControl
                id="sim10-income"
                label="家庭月均可支配收入"
                value={monthlyIncome}
                min={5000}
                max={100000}
                step={1000}
                formatValue={fmtCurrency}
                helpText={`-20% 收入压测下将降至 ${fmtCurrency(audit.metrics.stressedMonthlyIncome)}`}
                onChange={(v) => {
                  setMonthlyIncome(v);
                  setAuditPreset('custom');
                }}
              />
              <SliderControl
                id="sim10-debt"
                label="当前每月还贷本息总额"
                value={monthlyDebtPayment}
                min={0}
                max={50000}
                step={500}
                formatValue={fmtCurrency}
                helpText={`基准 DSR = ${fmtPct(audit.metrics.currentDsr)} · +300 bps 后月供 ${fmtCurrency(audit.metrics.stressedMonthlyDebtPayment)}`}
                onChange={(v) => {
                  setMonthlyDebtPayment(v);
                  setAuditPreset('custom');
                }}
              />
              <SliderControl
                id="sim10-var-debt"
                label="浮动利率债务占比（LPR/浮息贷）"
                value={variableRateDebtRatio}
                min={0}
                max={1}
                step={0.05}
                formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                helpText="占比越高，加息周期的月供反弹越剧烈"
                onChange={(v) => {
                  setVariableRateDebtRatio(v);
                  setAuditPreset('custom');
                }}
              />
              <SliderControl
                id="sim10-uninsured"
                label="超存款保险上限/单一中小机构占比"
                value={uninsuredDepositRatio}
                min={0}
                max={1}
                step={0.05}
                formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                helpText="2023 SVB 94% 未投保存款 48 小时挤兑警示"
                onChange={(v) => {
                  setUninsuredDepositRatio(v);
                  setAuditPreset('custom');
                }}
              />
              <SliderControl
                id="sim10-job-corr"
                label="职业收入与投资组合行业同源度"
                value={jobAssetCorrelation}
                min={0}
                max={1}
                step={0.05}
                formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                helpText="如在科技/地产领薪又重仓本公司或本行业股票"
                onChange={(v) => {
                  setJobAssetCorrelation(v);
                  setAuditPreset('custom');
                }}
              />
            </div>

            {/* Chart 1: 4-Dimension Resilience Scoreboard SVG */}
            <div className="chart-frame">
              <strong style={{ fontSize: '0.84rem', color: 'var(--ink-primary)', display: 'block', marginBottom: '0.25rem' }}>
                图 1：个人资产负债表四维韧性评分（每维满分 25 分，总分 100 分）
              </strong>
              <AuditDimensionsSvg dimensions={audit.dimensions} />
            </div>

            {/* Chart 2: DSR Stress Ladder SVG */}
            <div className="chart-frame">
              <strong style={{ fontSize: '0.84rem', color: 'var(--ink-primary)', display: 'block', marginBottom: '0.25rem' }}>
                图 2：家庭偿债率（DSR）三级抗压阶梯 — 利率 +300 bps 与 收入 -20% 双击实测
              </strong>
              <DsrStressLadderSvg
                currentDsr={audit.metrics.currentDsr}
                rateStressedDsr={audit.metrics.rateStressedDsr}
                combinedStressedDsr={audit.metrics.combinedStressedDsr}
              />
            </div>

            {/* Key Metrics */}
            <div className="sim-metrics-grid">
              <MetricCard
                label="综合抗震评分"
                value={`${audit.score} / 100`}
                hint={audit.hasHighRiskAlert ? '存在高危红灯项，优先加固' : '无高危红灯'}
                tone={
                  audit.overallSeverity === 'high'
                    ? 'danger'
                    : audit.overallSeverity === 'moderate'
                      ? 'warning'
                      : 'positive'
                }
              />
              <MetricCard
                label="应急现金覆盖月数"
                value={`${audit.metrics.emergencyMonths.toFixed(1)} 个月`}
                hint="<3 个月高危 · ≥6 个月稳健"
                tone={
                  audit.metrics.emergencyMonths < 3
                    ? 'danger'
                    : audit.metrics.emergencyMonths < 6
                      ? 'warning'
                      : 'positive'
                }
              />
              <MetricCard
                label="加息 +300 bps 后 DSR"
                value={fmtPct(audit.metrics.rateStressedDsr, 1)}
                hint={`基准 ${fmtPct(audit.metrics.currentDsr, 1)} → 升幅 +${((audit.metrics.rateStressedDsr - audit.metrics.currentDsr) * 100).toFixed(1)} 个百分点`}
                tone={
                  audit.metrics.rateStressedDsr > 0.4
                    ? 'danger'
                    : audit.metrics.rateStressedDsr > 0.3
                      ? 'warning'
                      : 'positive'
                }
              />
              <MetricCard
                label="加息 + 减薪 -20% 极限 DSR"
                value={fmtPct(audit.metrics.combinedStressedDsr, 1)}
                hint={`月供 ${fmtCurrency(audit.metrics.stressedMonthlyDebtPayment)} / 月入 ${fmtCurrency(audit.metrics.stressedMonthlyIncome)}`}
                tone={
                  audit.metrics.combinedStressedDsr > 0.5
                    ? 'danger'
                    : audit.metrics.combinedStressedDsr > 0.38
                      ? 'warning'
                      : 'positive'
                }
              />
            </div>

            {/* Fed SHED $400 Benchmark Strip */}
            <div
              style={{
                background: 'var(--bg-page)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                padding: '0.85rem 1rem',
              }}
            >
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--ink-primary)', marginBottom: '0.45rem' }}>
                美联储官方参照系（2019 家庭经济与决策调研 SHED）：面对突发 $400 应急开支
              </div>
              <div
                style={{
                  display: 'flex',
                  height: '24px',
                  borderRadius: '6px',
                  overflow: 'hidden',
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  color: 'var(--badge-solid-fg)',
                }}
                aria-label="美联储 2019 SHED 调研：63% 付现、25% 借债或变卖、12% 无力支付"
              >
                <div style={{ width: '63%', background: 'var(--accent-positive)', display: 'grid', placeItems: 'center' }}>
                  63%
                </div>
                <div style={{ width: '25%', background: 'var(--accent-warning)', display: 'grid', placeItems: 'center' }}>
                  25%
                </div>
                <div style={{ width: '12%', background: 'var(--accent-danger)', display: 'grid', placeItems: 'center' }}>
                  12%
                </div>
              </div>
              <div className="chart-legend" style={{ marginTop: '0.45rem' }}>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-positive)', height: 8 }} />
                  63% 现金/等价物直接支付
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-warning)', height: 8 }} />
                  25% 借债或变卖资产
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-danger)', height: 8 }} />
                  12% 完全无力支付
                </span>
              </div>
            </div>

            {/* Personalized Red-Flag Prescriptions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <strong style={{ fontSize: '0.88rem', color: 'var(--ink-primary)' }}>
                个性化防坑诊断处方（{audit.warnings.length} 条）
              </strong>
              {audit.warnings.length === 0 ? (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.55rem',
                    padding: '0.85rem 1rem',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--accent-positive-soft)',
                    border: '1px solid var(--accent-positive-border)',
                    color: 'var(--accent-positive)',
                    fontSize: '0.86rem',
                    fontWeight: 600,
                  }}
                >
                  <CheckCircle2 size={18} />
                  <span>
                    恭喜！你的个人资产负债表已通过全部四维防坑压力测试：应急现金充足、加息减薪下偿债游刃有余、资金分散受保且与职业风险低相关。
                  </span>
                </div>
              ) : (
                audit.warnings.map((w) => {
                  const isHigh = w.severity === 'high';
                  return (
                    <div
                      key={w.dimension}
                      style={{
                        padding: '0.85rem 1rem',
                        borderRadius: 'var(--radius-md)',
                        background: isHigh ? 'var(--accent-danger-soft)' : 'var(--accent-warning-soft)',
                        border: `1px solid ${isHigh ? 'var(--accent-danger-border)' : 'var(--accent-warning-border)'}`,
                        fontSize: '0.84rem',
                        lineHeight: 1.6,
                      }}
                    >
                      <div
                        style={{
                          fontWeight: 700,
                          color: isHigh ? 'var(--accent-danger)' : 'var(--accent-warning)',
                          marginBottom: '0.25rem',
                        }}
                      >
                        {w.title}
                      </div>
                      <div style={{ color: 'var(--ink-secondary)', marginBottom: '0.3rem' }}>{w.detail}</div>
                      <div style={{ color: 'var(--ink-primary)' }}>
                        <strong>建议动作：</strong>
                        {w.action}{' '}
                        <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
                          {w.citation}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}

        {activeTab === 'personal-audit' && (
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setActiveTab('quadrants')}
            >
              切回「面板 A：宏观四象限压测」完成闯关
            </button>
          </div>
        )}

        <ChallengeCard
          courseSlug="money-rates-macro"
          lessonId="lesson-10-macro-quadrants-playbook"
          challengeId="ch-10-all-weather-stagflation-defense"
          title="闯关任务：在 Q3 滞胀“股债双杀”风暴中守住正实际回报"
          goal="在「面板 A：宏观四象限压测」中切入「Q3 滞胀冲击」（增长↓·通胀↑），通过调整资产权重配置 ≥ 40% 短期国库券流动性底仓、保持分散克制（商品 ≤ 40%、加密 ≤ 10%），在滞胀下实现 ≥ +1.0% 真实正回报。"
          isSolved={l10Challenge.isSolved}
          hint="在 Q3 滞胀冲击下，传统 60/40 股债组合会暴跌 -28.7%。先点击「Q3 滞胀冲击」按钮，然后把长久期国债和股票权重清零或大幅压低，将「短期国库券 / 货基」权重拉至 60%–65%、搭配 30%–35%「大宗商品 / 抗通胀」即可抗住双杀！"
          insightSummary="当通胀飙升迫使央行加息时，长久期国债与高估值股票会同时被折现率砸跌，传统 60/40 股债对冲彻底失灵；唯有大幅缩短久期（用高频重定价的短期国库券守住流动性）并搭配适度实物通胀对冲，才能在不赌方向的前提下把组合从 -28.7% 的深坑拉回正回报区间。"
          checklist={l10Challenge.checklist}
          progressLabel={l10Challenge.progressLabel}
          onResetChallenge={handleResetChallenge}
        />
      </div>
    </section>
  );
}
