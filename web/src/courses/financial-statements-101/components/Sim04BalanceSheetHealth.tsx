import { useMemo, useState } from 'react';
import { AlertTriangle, ShieldAlert, ShieldCheck } from 'lucide-react';
import {
  applyBalanceSheetRestructuring,
  checkDebtCovenant,
  CLEAR_LAKE_BALANCE_SHEET_BENCHMARK,
  DEFAULT_L04_STRESSED_COMPANY,
  evaluateL04LiquidityCrunchChallenge,
  MANDATORY_L04_SHOCK,
  runBalanceSheetStressTest,
} from '../math/balanceSheetHealth';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { BarChartSvg } from '../../../shell/ui/SvgChart';

function fmtRatio(v: number, suffix = 'x'): string {
  if (!Number.isFinite(v)) return '∞ (权益归零)';
  return `${v.toFixed(2)}${suffix}`;
}

export function Sim04BalanceSheetHealth() {
  // Restructuring levers
  const [equityCashInjection, setEquityCashInjection] = useState(0);
  const [refinanceShortToLong, setRefinanceShortToLong] = useState(0);
  const [payDownDebtWithCash, setPayDownDebtWithCash] = useState(0);

  // Stress test shock levers (default = MANDATORY_L04_SHOCK)
  const [ebitShockPct, setEbitShockPct] = useState(MANDATORY_L04_SHOCK.ebitShockPct);
  const [interestRateJumpBps, setInterestRateJumpBps] = useState(MANDATORY_L04_SHOCK.interestRateJumpBps);
  const [goodwillImpairmentPct, setGoodwillImpairmentPct] = useState(MANDATORY_L04_SHOCK.goodwillImpairmentPct);

  // Debt covenant mini-lab (OpenStax p.182-184)
  const [incrementalDebt, setIncrementalDebt] = useState(400000);

  const restructured = useMemo(
    () =>
      applyBalanceSheetRestructuring(DEFAULT_L04_STRESSED_COMPANY, {
        equityCashInjection,
        refinanceShortToLong,
        payDownDebtWithCash,
      }),
    [equityCashInjection, refinanceShortToLong, payDownDebtWithCash],
  );

  const stressResult = useMemo(
    () =>
      runBalanceSheetStressTest(restructured, {
        ebitShockPct,
        interestRateJumpBps,
        goodwillImpairmentPct,
      }),
    [restructured, ebitShockPct, interestRateJumpBps, goodwillImpairmentPct],
  );

  const challengeEval = useMemo(
    () =>
      evaluateL04LiquidityCrunchChallenge(
        {
          equityCashInjection,
          refinanceShortToLong,
          payDownDebtWithCash,
        },
        {
          ebitShockPct,
          interestRateJumpBps,
          goodwillImpairmentPct,
        },
      ),
    [
      equityCashInjection,
      refinanceShortToLong,
      payDownDebtWithCash,
      ebitShockPct,
      interestRateJumpBps,
      goodwillImpairmentPct,
    ],
  );

  const covenantCheck = useMemo(
    () => checkDebtCovenant(600000, 1800000, incrementalDebt, 0.5),
    [incrementalDebt],
  );

  const handleResetChallenge = () => {
    setEquityCashInjection(0);
    setRefinanceShortToLong(0);
    setPayDownDebtWithCash(0);
    setEbitShockPct(MANDATORY_L04_SHOCK.ebitShockPct);
    setInterestRateJumpBps(MANDATORY_L04_SHOCK.interestRateJumpBps);
    setGoodwillImpairmentPct(MANDATORY_L04_SHOCK.goodwillImpairmentPct);
  };

  const base = stressResult.baseline;
  const stressed = stressResult.stressed;
  const availableCash = DEFAULT_L04_STRESSED_COMPANY.cash + equityCashInjection;

  return (
    <section className="sim-card" aria-label="资产负债表流动性、商誉减值与偿债压力测试实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 04 · SOLVENCY &amp; GOODWILL STRESS TEST</span>
          <h3 className="sim-title">资产负债表急救室：商誉减值冲击与流动性红线</h3>
        </div>
        <button type="button" className="btn btn-sm btn-secondary" onClick={handleResetChallenge}>
          恢复危机初始态 + 全额压力测试
        </button>
      </div>

      <div className="sim-body">
        <div
          style={{
            padding: '0.6rem 0.85rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--accent-primary-soft)',
            fontSize: '0.82rem',
            color: 'var(--ink-secondary)',
            lineHeight: 1.55,
          }}
        >
          <strong style={{ color: 'var(--accent-primary)' }}>推荐先这样玩：</strong>
          先看下方柱状图里 <code>30%</code> 商誉减值如何 1:1 削薄股东权益；再保持②组压力冲击滑块不动，依次调节①组「增发新股补充现金」「短债展期置换为长债」「动用现金提前偿还债务」完成急救闯关！
        </div>

        <div
          style={{
            padding: '0.7rem 0.9rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-subtle)',
            fontSize: '0.83rem',
            color: 'var(--ink-secondary)',
          }}
        >
          <strong style={{ color: 'var(--ink-primary)' }}>目标公司病历（商誉占权益超 230% 的重债零售商）：</strong>
          初始总资产 <code>900</code> 中有高达 <code>450</code> 是并购留下的无形商誉（Goodwill），而股东权益只有 <code>190</code>；同时背负 <code>240</code> 一年内到期的短期借款与 <code>390</code> 长期借款！
        </div>

        {/* Section 1: Restructuring Sliders */}
        <div>
          <h4 style={{ fontSize: '0.92rem', marginBottom: '0.6rem', color: 'var(--accent-positive)' }}>
            ① 资产负债表急救工具箱（重塑抗压体质）
          </h4>
          <div className="sim-controls-grid">
            <SliderControl
              id="sim04-equity-raise"
              label="增发新股补充现金"
              value={equityCashInjection}
              min={0}
              max={450}
              step={20}
              formatValue={(v) => `+${v}`}
              helpText="1:1 同时做厚账面现金与股东权益缓冲垫"
              onChange={(v) => {
                setEquityCashInjection(v);
                const nextAvailable = DEFAULT_L04_STRESSED_COMPANY.cash + v;
                setPayDownDebtWithCash((prev) => Math.min(prev, nextAvailable));
              }}
            />
            <SliderControl
              id="sim04-refi"
              label="短债展期置换为长债"
              value={refinanceShortToLong}
              min={0}
              max={DEFAULT_L04_STRESSED_COMPANY.shortTermDebt}
              step={20}
              formatValue={(v) => `${v}`}
              helpText={`总债务不变，但立竿见影抬高速动比率 (当前短债 ${restructured.shortTermDebt})`}
              onChange={setRefinanceShortToLong}
            />
            <SliderControl
              id="sim04-paydown"
              label="动用现金提前偿还债务"
              value={Math.min(payDownDebtWithCash, availableCash)}
              min={0}
              max={availableCash}
              step={20}
              formatValue={(v) => `${v}`}
              helpText={`优先还短债降杠杆与利息支出 (可用现金上限 ${availableCash})`}
              onChange={(v) => setPayDownDebtWithCash(Math.min(v, availableCash))}
            />
          </div>
        </div>

        {/* Section 2: Stress Shock Sliders */}
        <div>
          <h4 style={{ fontSize: '0.92rem', marginBottom: '0.6rem', color: 'var(--accent-danger)' }}>
            ② 宏观与会计风暴压力测试（挑战要求保留全额冲击）
          </h4>
          <div className="sim-controls-grid">
            <SliderControl
              id="sim04-ebit-shock"
              label="营业利润 EBIT 冲击"
              value={ebitShockPct}
              min={-0.5}
              max={0}
              step={0.05}
              formatValue={(v) => `${(v * 100).toFixed(0)}%`}
              helpText="挑战最低要求：-25% 以上衰退冲击"
              onChange={setEbitShockPct}
            />
            <SliderControl
              id="sim04-rate-jump"
              label="债务利率跳升"
              value={interestRateJumpBps}
              min={0}
              max={400}
              step={25}
              formatValue={(v) => `+${v} bp`}
              helpText="挑战最低要求：+150 bp 融资成本飙升"
              onChange={setInterestRateJumpBps}
            />
            <SliderControl
              id="sim04-goodwill-hit"
              label="商誉减值计提比例"
              value={goodwillImpairmentPct}
              min={0}
              max={0.6}
              step={0.05}
              formatValue={(v) => `${(v * 100).toFixed(0)}%`}
              helpText={`商誉减记 -${stressResult.goodwillWriteDown.toFixed(0)} 直接 1:1 扣除股东权益！`}
              onChange={setGoodwillImpairmentPct}
            />
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="sim-metrics-grid">
          <MetricCard
            label="抗压后速动比率 (Quick)"
            value={fmtRatio(stressed.quickRatio)}
            hint={`流动比率 ${fmtRatio(stressed.currentRatio)} · 红线 ≥ 1.0x`}
            tone={stressed.quickRatio >= 1.0 ? 'positive' : 'danger'}
          />
          <MetricCard
            label="抗压后利息保障 (TIE)"
            value={fmtRatio(stressed.interestCoverage)}
            hint={`EBIT ${stressed.ebit.toFixed(1)} / 利息 ${stressed.interestExpense.toFixed(1)} · 目标 ≥ 2.0x`}
            tone={stressed.interestCoverage >= 2.0 ? 'positive' : stressed.interestCoverage < 1.5 ? 'danger' : 'warning'}
          />
          <MetricCard
            label="抗压后总债务 / EBITDA"
            value={fmtRatio(stressed.totalDebtToEbitda)}
            hint={`总债务 ${stressed.totalDebt.toFixed(0)} · 目标 ≤ 4.0x`}
            tone={stressed.totalDebtToEbitda <= 4.0 ? 'positive' : 'danger'}
          />
          <MetricCard
            label="抗压后股东权益 (Equity)"
            value={stressed.equity.toFixed(0)}
            hint={`商誉减值打掉权益 ${(stressResult.equityDrawdownPct * 100).toFixed(1)}%`}
            tone={stressed.isInsolvent ? 'danger' : stressed.equity > 100 ? 'positive' : 'warning'}
          />
          <MetricCard
            label="抗压后净负债 / 权益 (D/E)"
            value={fmtRatio(stressed.debtToEquity)}
            hint={`重组前基线 D/E = ${fmtRatio(base.debtToEquity)}`}
            tone={stressed.isInsolvent || stressed.debtToEquity > 3 ? 'danger' : 'neutral'}
          />
        </div>

        {(stressed.isInsolvent || stressed.isCoverageRedline) && (
          <div
            role="alert"
            style={{
              padding: '0.7rem 0.95rem',
              borderRadius: 'var(--radius-md)',
              background: 'var(--accent-danger-soft)',
              border: '1px solid var(--accent-danger-border)',
              color: 'var(--accent-danger)',
              fontSize: '0.84rem',
              display: 'flex',
              gap: '0.55rem',
              alignItems: 'flex-start',
            }}
          >
            <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <strong>{stressed.isInsolvent ? '资不抵债破产警报！' : '利息保障倍数跌破 1.5x 违约红线！'}</strong>
              商誉减记 <code>-{stressResult.goodwillWriteDown.toFixed(0)}</code> 按 1:1 比例直接穿透抹去股东权益（资产降多少，权益就等额少多少），同时 <code>D/E</code> 呈非线性暴涨！
            </div>
          </div>
        )}

        {/* Baseline vs Stressed Balance Sheet Structure Chart */}
        <div className="chart-frame">
          <BarChartSvg
            height={230}
            items={[
              { label: '压测前总资产', value: base.totalAssets, color: 'var(--accent-primary)' },
              { label: '压测后总资产', value: stressed.totalAssets, color: 'var(--ink-secondary)' },
              { label: '总负债(刚性)', value: stressed.totalLiabilities, color: 'var(--accent-warning)' },
              { label: '压测前权益', value: base.equity, color: 'var(--accent-positive)' },
              {
                label: '压测后权益',
                value: stressed.equity,
                color: stressed.equity > 0 ? 'var(--accent-purple)' : 'var(--accent-danger)',
              },
            ]}
            yFormat={(v) => v.toFixed(0)}
            ariaLabel="商誉减值冲击前后资产、刚性负债与股东权益 1:1 缩水对比图"
          />
        </div>

        {/* Textbook Anchors: Clear Lake 243 days & Debt Covenant */}
        <div className="compare-grid">
          <div className="compare-card">
            <h4 style={{ fontSize: '0.92rem', marginBottom: '0.4rem', color: 'var(--accent-warning)' }}>
              教材警钟：Clear Lake 243 天滞销库存陷阱
            </h4>
            <p style={{ fontSize: '0.82rem', marginBottom: '0.4rem' }}>
              Clear Lake 账面流动比率 <strong>{CLEAR_LAKE_BALANCE_SHEET_BENCHMARK.currentRatio.toFixed(1)}x</strong>、速动比率{' '}
              <strong>{CLEAR_LAKE_BALANCE_SHEET_BENCHMARK.quickRatio.toFixed(1)}x</strong> 看似很稳。
            </p>
            <p style={{ fontSize: '0.82rem', marginBottom: 0 }}>
              但按期末存货 $40k / COGS $60k 折算，存货周转天数是惊人的{' '}
              <strong>{CLEAR_LAKE_BALANCE_SHEET_BENCHMARK.exactEndingInventoryDays.toFixed(1)} 天</strong>——大量“流动资产”其实在仓库吃灰！
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ fontSize: '0.92rem', marginBottom: '0.4rem', color: covenantCheck.isBreached ? 'var(--accent-danger)' : 'var(--accent-positive)' }}>
              OpenStax 银行债务契约违约模拟（红线 D/E ≤ 0.50）
            </h4>
            <SliderControl
              id="sim04-covenant"
              label="新增扩产借款金额"
              value={incrementalDebt}
              min={0}
              max={600000}
              step={50000}
              formatValue={(v) => `$${(v / 1000).toFixed(0)}k`}
              onChange={setIncrementalDebt}
            />
            <div style={{ fontSize: '0.8rem', marginTop: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              {covenantCheck.isBreached ? <ShieldAlert size={15} color="var(--accent-danger)" /> : <ShieldCheck size={15} color="var(--accent-positive)" />}
              <span className="mono">
                新 D/E = {covenantCheck.newDebtToEquity.toFixed(2)}x{' '}
                {covenantCheck.isBreached ? '> 0.50（触发技术性违约，银行可提前收贷！）' : '≤ 0.50（合规安全）'}
              </span>
            </div>
          </div>
        </div>

        <ChallengeCard
          courseSlug="financial-statements-101"
          lessonId="lesson-04-balance-sheet-health"
          challengeId="ch-04-survive-liquidity-crunch"
          title="闯关任务：帮重杠杆商誉公司扛过 -25% 盈利暴跌 + 30% 商誉减值风暴"
          goal="在保持全额压力测试（EBIT -25%、利率 +150bp、商誉减值 30% 不作弊调零）的前提下，调配「增发权益现金」「短债展期长债」「现金还债」三个急救杠杆，使抗压后 Quick Ratio ≥ 1.0x、TIE ≥ 2.0x、总债务/EBITDA ≤ 4.0x 且权益 > 0。"
          isSolved={challengeEval.isSolved}
          hint="只靠“把短债换成长期债”救不了高利息和 4.0x 债务上限；反过来只靠小额还债会让现金见底、速动比率跌破 1.0。试着先增发 300+ 权益现金做厚安全垫，再用其中约 220~240 现金直接偿还高息短债，并把剩余短债展期成长期借款！"
          insightSummary="商誉减值虽然不流出一分钱现金，却按 1:1 比例直接抹掉股东权益，让原本看着还行的杠杆率（Debt/Equity）瞬间失控并触发银行加速收贷条款。真正抗脆弱的资产负债表靠两件事：短债不要堆得太高（防流动性挤兑），权益垫必须厚到能扛住商誉减记。"
          checklist={challengeEval.checklist}
          progressLabel={challengeEval.progressLabel}
          onResetChallenge={handleResetChallenge}
        />
      </div>
    </section>
  );
}
