import { useMemo, useState } from 'react';
import { AlertTriangle, Castle, Scale, TrendingUp } from 'lucide-react';
import {
  evaluateDamodaranTerminalExample,
  evaluateL09Challenge,
  evaluateTwoStageRoicMoat,
  generateRoicGrowthCurve,
  L09_DEFAULT_CHALLENGE_INPUT,
} from '../math/roicMoat';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { LineChartSvg, type ChartSeries } from '../../../shell/ui/SvgChart';

type PresetKey = 'empire-trap' | 'zero-moat' | 'compounder' | 'custom';

export function Sim09RoicMoat() {
  const [presetKey, setPresetKey] = useState<PresetKey>('empire-trap');
  const [roicStage1, setRoicStage1] = useState(L09_DEFAULT_CHALLENGE_INPUT.roicStage1);
  const [growthStage1, setGrowthStage1] = useState(L09_DEFAULT_CHALLENGE_INPUT.growthStage1);
  const [roicTerminal, setRoicTerminal] = useState(L09_DEFAULT_CHALLENGE_INPUT.roicTerminal);
  const [growthTerminal, setGrowthTerminal] = useState(L09_DEFAULT_CHALLENGE_INPUT.growthTerminal);
  const [wacc, setWacc] = useState(L09_DEFAULT_CHALLENGE_INPUT.wacc);
  const [stage1Years, setStage1Years] = useState(L09_DEFAULT_CHALLENGE_INPUT.stage1Years);

  // Damodaran [DCF1, p.209] interactive single-stage verifier
  const [damodaranRoc, setDamodaranRoc] = useState(0.06);

  const inputs = useMemo(
    () => ({
      initialInvestedCapital: L09_DEFAULT_CHALLENGE_INPUT.initialInvestedCapital,
      roicStage1,
      growthStage1,
      stage1Years,
      roicTerminal,
      growthTerminal,
      wacc,
    }),
    [roicStage1, growthStage1, stage1Years, roicTerminal, growthTerminal, wacc],
  );

  const model = useMemo(() => evaluateTwoStageRoicMoat(inputs), [inputs]);
  const challengeEval = useMemo(() => evaluateL09Challenge(inputs), [inputs]);

  const growthRatesGrid = useMemo(() => [0, 0.03, 0.06, 0.09, 0.12, 0.15, 0.18], []);
  const curveData = useMemo(
    () => generateRoicGrowthCurve(wacc, stage1Years, Math.min(wacc - 0.005, growthTerminal), growthRatesGrid),
    [wacc, stage1Years, growthTerminal, growthRatesGrid],
  );

  const curveSeries: ChartSeries[] = useMemo(
    () => [
      {
        id: 'creating',
        label: `护城河创造者 (ROIC = ${((wacc + 0.08) * 100).toFixed(0)}% > WACC)`,
        color: 'var(--accent-positive)',
        values: curveData.map((d) => d.evToIcCreating ?? 1),
        strokeWidth: 2.7,
      },
      {
        id: 'neutral',
        label: `零护城河平庸线 (ROIC ≡ WACC = ${(wacc * 100).toFixed(0)}%)`,
        color: 'var(--accent-primary)',
        values: curveData.map((d) => d.evToIcNeutral ?? 1),
        strokeWidth: 2.2,
        dashed: true,
      },
      {
        id: 'destroying',
        label: `盲目扩张毁灭者 (ROIC = ${(Math.max(0.02, wacc - 0.04) * 100).toFixed(0)}% < WACC)`,
        color: 'var(--accent-danger)',
        values: curveData.map((d) => d.evToIcDestroying ?? 1),
        strokeWidth: 2.7,
      },
    ],
    [curveData, wacc],
  );

  const damodaranCase = useMemo(
    () => evaluateDamodaranTerminalExample(100, 0.1, 0.03, damodaranRoc),
    [damodaranRoc],
  );
  const damodaranBaseline = useMemo(
    () => evaluateDamodaranTerminalExample(100, 0.1, 0.03, 0.1),
    [],
  );

  const applyPreset = (key: Exclude<PresetKey, 'custom'>) => {
    setPresetKey(key);
    if (key === 'empire-trap') {
      setRoicStage1(L09_DEFAULT_CHALLENGE_INPUT.roicStage1);
      setGrowthStage1(L09_DEFAULT_CHALLENGE_INPUT.growthStage1);
      setRoicTerminal(L09_DEFAULT_CHALLENGE_INPUT.roicTerminal);
      setGrowthTerminal(L09_DEFAULT_CHALLENGE_INPUT.growthTerminal);
      setWacc(L09_DEFAULT_CHALLENGE_INPUT.wacc);
      setStage1Years(L09_DEFAULT_CHALLENGE_INPUT.stage1Years);
    } else if (key === 'zero-moat') {
      setRoicStage1(0.1);
      setGrowthStage1(0.15);
      setRoicTerminal(0.1);
      setGrowthTerminal(0.025);
      setWacc(0.1);
      setStage1Years(5);
    } else {
      setRoicStage1(0.16);
      setGrowthStage1(0.12);
      setRoicTerminal(0.14);
      setGrowthTerminal(0.03);
      setWacc(0.095);
      setStage1Years(5);
    }
  };

  const handleResetChallenge = () => {
    applyPreset('empire-trap');
  };

  const evaConservationError =
    model.valid && model.enterpriseValue !== null && model.enterpriseValueFromEva !== null
      ? Math.abs(model.enterpriseValue - model.enterpriseValueFromEva)
      : null;

  return (
    <section className="sim-card" aria-label="两阶段ROIC与WACC护城河价值创造模拟器">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 09 · ROIC VS WACC &amp; ECONOMIC MOAT</span>
          <h3 className="sim-title">资本配置与护城河实验室：增长什么时候会毁灭公司价值？</h3>
        </div>
        <span
          className={`badge ${
            model.regime === 'value-creating'
              ? 'badge-verified'
              : model.regime === 'value-destroying'
                ? 'badge-warn'
                : 'badge-info'
          }`}
        >
          <Castle size={13} />
          <span>
            {model.regime === 'value-creating'
              ? '护城河复利中 (EV/IC₀ > 1)'
              : model.regime === 'value-destroying'
                ? '增长毁灭价值中 (EV/IC₀ < 1)'
                : model.regime === 'value-neutral'
                  ? '零护城河：增长无效 (EV ≡ IC₀)'
                  : '参数边界警告'}
          </span>
        </span>
      </div>

      <div className="sim-body">
        <div
          style={{
            padding: '0.58rem 0.88rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--accent-primary-soft)',
            fontSize: '0.82rem',
            color: 'var(--ink-secondary)',
            lineHeight: 1.58,
          }}
        >
          <strong style={{ color: 'var(--accent-primary)' }}>推荐先这样玩：</strong>
          先看默认「盲目扩张毁灭帝国（默认）」下红线如何一路向下、<code>EV/IC₀ &lt; 1.0x</code>；再点「零护城河对照组 (ROIC ≡ WACC)」拖动 <code>g₁</code> 验证“没有利差的增长完全无效”，最后拉高一阶段与稳态 ROIC 拯救帝国！
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)' }}>典型情景：</span>
          <button
            type="button"
            className={`btn btn-sm ${presetKey === 'empire-trap' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => applyPreset('empire-trap')}
          >
            盲目扩张毁灭帝国（默认）
          </button>
          <button
            type="button"
            className={`btn btn-sm ${presetKey === 'zero-moat' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => applyPreset('zero-moat')}
          >
            零护城河对照组 (ROIC ≡ WACC)
          </button>
          <button
            type="button"
            className={`btn btn-sm ${presetKey === 'compounder' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => applyPreset('compounder')}
          >
            真护城河复利机器 (ROIC &gt; WACC)
          </button>
        </div>

        <div className="sim-controls-grid">
          <SliderControl
            id="sim09-roic1"
            label="一阶段投入资本回报率 ROIC₁"
            value={roicStage1}
            min={0.03}
            max={0.25}
            step={0.01}
            formatValue={(v) => `${(v * 100).toFixed(0)}%`}
            helpText={`对比资本成本 WACC = ${(wacc * 100).toFixed(1)}%（利差 ${((roicStage1 - wacc) * 100).toFixed(1)}%）`}
            onChange={(v) => {
              setRoicStage1(v);
              setPresetKey('custom');
            }}
          />
          <SliderControl
            id="sim09-g1"
            label="一阶段扩张增速 g₁（可高于 WACC）"
            value={growthStage1}
            min={0}
            max={0.2}
            step={0.01}
            formatValue={(v) => `${(v * 100).toFixed(0)}%`}
            helpText="有限 5 年阶段再投资比例 g₁/ROIC₁；ROIC < WACC 时扩张越快亏得越多！"
            onChange={(v) => {
              setGrowthStage1(v);
              setPresetKey('custom');
            }}
          />
          <SliderControl
            id="sim09-roic-term"
            label="稳态 ROIC_terminal"
            value={roicTerminal}
            min={0.04}
            max={0.22}
            step={0.01}
            formatValue={(v) => `${(v * 100).toFixed(0)}%`}
            helpText="护城河长期能否抵御竞争者侵蚀"
            onChange={(v) => {
              setRoicTerminal(v);
              setPresetKey('custom');
            }}
          />
          <SliderControl
            id="sim09-wacc"
            label="加权资本成本 WACC"
            value={wacc}
            min={0.06}
            max={0.14}
            step={0.005}
            formatValue={(v) => `${(v * 100).toFixed(1)}%`}
            onChange={(v) => {
              setWacc(v);
              setPresetKey('custom');
            }}
          />
          <SliderControl
            id="sim09-gterm"
            label="永续增长率 g_terminal"
            value={growthTerminal}
            min={0.01}
            max={0.05}
            step={0.005}
            formatValue={(v) => `${(v * 100).toFixed(1)}%`}
            helpText="稳态必须严格小于 WACC"
            onChange={(v) => {
              setGrowthTerminal(v);
              setPresetKey('custom');
            }}
          />
        </div>

        {!model.valid && (
          <div
            role="alert"
            style={{
              padding: '0.72rem 0.95rem',
              borderRadius: 'var(--radius-md)',
              background: 'var(--accent-danger-soft)',
              border: '1px solid var(--accent-danger-border)',
              color: 'var(--accent-danger)',
              fontSize: '0.84rem',
              display: 'flex',
              gap: '0.5rem',
            }}
          >
            <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{model.reason}</span>
          </div>
        )}

        <div className="sim-metrics-grid">
          <MetricCard
            label="市值 / 投入资本倍数 (EV / IC₀)"
            value={model.valid && model.evToIc !== null ? `${model.evToIc.toFixed(2)}x` : '—'}
            hint={`投入 $1,000M 本金创造 $${model.enterpriseValue?.toFixed(0) ?? '—'}M 企业价值`}
            tone={
              !model.valid
                ? 'danger'
                : (model.evToIc ?? 0) >= 1.35
                  ? 'positive'
                  : (model.evToIc ?? 1) < 1
                    ? 'danger'
                    : 'warning'
            }
          />
          <MetricCard
            label="累计折现经济利润 (Total PV EVA)"
            value={
              model.valid && model.totalPvEva !== null
                ? `${model.totalPvEva >= 0 ? '+' : ''}$${model.totalPvEva.toFixed(0)}M`
                : '—'
            }
            hint="EVA_t = (ROIC − WACC) × 期初投入资本"
            tone={
              !model.valid ? 'danger' : (model.totalPvEva ?? 0) > 0 ? 'positive' : 'danger'
            }
          />
          <MetricCard
            label="一阶段自由现金流 (Y1 FCF)"
            value={model.steps.length > 0 ? `$${model.steps[0].fcf.toFixed(0)}M` : '—'}
            hint={`再投资率 ${model.steps.length > 0 ? (model.steps[0].reinvestmentRate * 100).toFixed(0) : '—'}%`}
            tone={model.steps[0]?.fcf < 0 ? 'warning' : 'neutral'}
          />
          <MetricCard
            label="EVA 守恒误差检验"
            value={evaConservationError !== null ? evaConservationError.toExponential(1) : '—'}
            hint="验证 EV ≡ IC₀ + PV(全部EVA)"
            tone="positive"
          />
        </div>

        {model.valid && (
          <div className="sim-insight">
            <Scale size={15} style={{ verticalAlign: '-2px', marginRight: '0.35rem', color: 'var(--accent-primary)' }} />
            <strong>两套估值算法严丝合缝守恒：</strong>
            按现金流折现算出 <code>EV = PV(Stage1 FCF) + PV(TV) = ${model.enterpriseValue?.toFixed(1)}M</code>；按经济利润算出{' '}
            <code>IC₀ ($1,000) + PV(Stage1 EVA ${model.pvStage1Eva.toFixed(1)}) + PV(Terminal EVA ${model.pvTerminalEva?.toFixed(1)}) = ${model.enterpriseValueFromEva?.toFixed(1)}M</code>！
            {roicStage1 < wacc && (
              <span>
                {' '}
                注意：当前 <code>ROIC₁ ({(roicStage1 * 100).toFixed(0)}%) &lt; WACC ({(wacc * 100).toFixed(1)}%)</code>，每多砸一分钱扩张都在制造负 EVA，直接压低 <code>EV/IC₀ &lt; 1.0x</code>！
              </span>
            )}
          </div>
        )}

        <div className="chart-frame">
          <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)', marginBottom: '0.35rem' }}>
            图 A · 增长率 g₁ 对 EV/IC₀ 的三大分化斜率（证明“无护城河的增长只是白忙活，低于资本成本的增长直接毁灭价值”）
          </div>
          <LineChartSvg
            series={curveSeries}
            horizontalGuides={[{ y: 1, label: '保本线 EV/IC₀ = 1.00x', color: 'var(--chart-axis)', dashed: true }]}
            yFormat={(v) => `${v.toFixed(2)}x`}
            xLabels={(idx) => {
              const g = growthRatesGrid[idx];
              return g !== undefined ? `g₁=${(g * 100).toFixed(0)}%` : '';
            }}
            ariaLabel="不同ROIC制度下企业价值倍数EV/IC0随一阶段增长率g1的变化斜率"
          />
          <div className="chart-legend">
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
              ROIC &gt; WACC（增长创造复利）
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
              ROIC ≡ WACC（无论怎么涨都恒为 1.00x）
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
              ROIC &lt; WACC（越扩张越毁灭市值）
            </span>
          </div>
        </div>

        {/* Damodaran [DCF1, p.209] Classic Verifier */}
        <div className="compare-card">
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <h4 style={{ margin: 0, fontSize: '0.94rem', color: 'var(--accent-warning)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <TrendingUp size={16} />
              <span>Damodaran 经典 $1,000 → $714 算例复现（单期永续验证）</span>
            </h4>
            <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
              固定条件：NOPAT = $100 · WACC = 10% · 永续增长 g = 3%
            </span>
          </div>
          <SliderControl
            id="sim09-damodaran-roc"
            label="调整稳态资本回报率 ROC"
            value={damodaranRoc}
            min={0.05}
            max={0.25}
            step={0.01}
            formatValue={(v) => `${(v * 100).toFixed(0)}%`}
            onChange={setDamodaranRoc}
          />
          <div className="sim-metrics-grid" style={{ marginTop: '0.65rem' }}>
            <MetricCard
              label="零增长基准 (g=0% 或 ROC=10%)"
              value={`$${damodaranBaseline.terminalValue.toFixed(0)}`}
              hint="恰好赚回 10% 资本成本"
            />
            <MetricCard
              label={`当前 ROC=${(damodaranRoc * 100).toFixed(0)}% 下终值`}
              value={`$${damodaranCase.terminalValue.toFixed(2)}`}
              hint={`需再投资 ${(damodaranCase.reinvestmentRate * 100).toFixed(0)}% 利润；FCFF = $${damodaranCase.fcff.toFixed(1)}`}
              tone={
                damodaranCase.terminalValue < 999
                  ? 'danger'
                  : damodaranCase.terminalValue > 1001
                    ? 'positive'
                    : 'neutral'
              }
            />
          </div>
        </div>

        <ChallengeCard
          courseSlug="financial-statements-101"
          lessonId="lesson-09-roic-moat"
          challengeId="ch-09-escape-growth-trap"
          title="闯关任务：拯救“越扩张越亏钱”的资本毁灭帝国"
          goal="摆脱默认“ROIC = 6% < WACC = 10%、却盲目按 12% 疯狂扩产（EV/IC₀ < 0.45x）”的毁灭帝国陷阱：重建定价权与资本效率，使一阶段 ROIC₁ ≥ WACC + 3%、稳态 ROIC ≥ WACC + 2%、总 EVA 现值 > $0，且 EV / IC₀ 跃升至 ≥ 1.35x。"
          isSolved={challengeEval.isSolved}
          hint="试试先停止“6%回报的盲目扩产”，把「一阶段 ROIC₁」提升至 14%–18%、「稳态 ROIC」提升至 13%–16%（保持稳态 g_terminal 在 2.5%–3.5% < WACC），体验真正护城河如何把 EV/IC₀ 从不到 0.5x 拉高到 1.4x 以上！"
          insightSummary="规模不是护城河，资本回报率（ROIC）高出资本成本（WACC）的那一截利差才是！没有正利差的增长纯属替设备商和房东打工；只有当公司把赚来的钱以高于 WACC 的回报率重新投入生意时，复利引擎才会真正启动。"
          checklist={challengeEval.checklist}
          progressLabel={challengeEval.progressLabel}
          onResetChallenge={handleResetChallenge}
        />
      </div>
    </section>
  );
}
