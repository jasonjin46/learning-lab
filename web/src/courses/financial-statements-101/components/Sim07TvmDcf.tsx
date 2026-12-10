import { useMemo, useState } from 'react';
import { AlertTriangle, Calculator, Flame, Grid } from 'lucide-react';
import {
  applyDcfErpShock,
  buildDcfSensitivityMatrix,
  computeDcfValuation,
  computeEffectiveAnnualRate,
  computeExactFisherRealRate,
  computeWacc,
  evaluateL07Challenge,
  L07_DEFAULT_CHALLENGE_INPUT,
} from '../math/tvmDcf';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { BarChartSvg } from '../../../shell/ui/SvgChart';

type ViewTab = 'dcf' | 'tvm-wacc';
type PresetKey = 'story-stock' | 'disciplined' | 'singularity' | 'custom';

export function Sim07TvmDcf() {
  const [viewTab, setViewTab] = useState<ViewTab>('dcf');
  const [presetKey, setPresetKey] = useState<PresetKey>('story-stock');

  // DCF Sandbox state
  const [wacc, setWacc] = useState(L07_DEFAULT_CHALLENGE_INPUT.wacc);
  const [terminalGrowth, setTerminalGrowth] = useState(L07_DEFAULT_CHALLENGE_INPUT.terminalGrowth);
  const [explicitGrowthRate, setExplicitGrowthRate] = useState(
    L07_DEFAULT_CHALLENGE_INPUT.explicitGrowthRate,
  );
  const [ebitMargin, setEbitMargin] = useState(L07_DEFAULT_CHALLENGE_INPUT.ebitMargin);
  const [roicExplicit, setRoicExplicit] = useState(L07_DEFAULT_CHALLENGE_INPUT.roicExplicit);
  const [roicTerminal, setRoicTerminal] = useState(L07_DEFAULT_CHALLENGE_INPUT.roicTerminal);
  const [erpCrisisOn, setErpCrisisOn] = useState(false);

  // Tab 2: TVM / Fisher / Bottom-Up WACC lab
  const [apr, setApr] = useState(0.18);
  const [compPeriods, setCompPeriods] = useState(12);
  const [nominalRate, setNominalRate] = useState(0.1);
  const [inflationRate, setInflationRate] = useState(0.05);
  const [rfRate, setRfRate] = useState(0.0429);
  const [unleveredBeta, setUnleveredBeta] = useState(0.95);
  const [debtRatio, setDebtRatio] = useState(0.25);
  const [crpLambda, setCrpLambda] = useState(0.5);

  const dcfInputs = useMemo(
    () => ({
      ...L07_DEFAULT_CHALLENGE_INPUT,
      wacc,
      terminalGrowth,
      explicitGrowthRate,
      ebitMargin,
      roicExplicit,
      roicTerminal,
    }),
    [wacc, terminalGrowth, explicitGrowthRate, ebitMargin, roicExplicit, roicTerminal],
  );

  const dcf = useMemo(() => computeDcfValuation(dcfInputs), [dcfInputs]);
  const challengeEval = useMemo(() => evaluateL07Challenge(dcfInputs), [dcfInputs]);

  // 2008 3M-style ERP crisis shock (4.20% -> 6.39%, beta 1.15, equityWeight 0.90)
  const erpShock = useMemo(
    () =>
      applyDcfErpShock(dcfInputs, {
        baseErp: 0.042,
        shockedErp: 0.0639,
        beta: 1.15,
        equityWeight: 0.9,
      }),
    [dcfInputs],
  );

  const waccAxis = useMemo(() => {
    const base = Math.max(0.05, Math.min(0.13, wacc));
    return [base - 0.015, base - 0.005, base, base + 0.01, base + 0.02].map((v) =>
      Math.max(0.03, Number(v.toFixed(4))),
    );
  }, [wacc]);

  const gAxis = useMemo(() => {
    return [0.015, 0.025, 0.035, 0.045, 0.055];
  }, []);

  const sensitivityMatrix = useMemo(
    () => buildDcfSensitivityMatrix(dcfInputs, waccAxis, gAxis),
    [dcfInputs, waccAxis, gAxis],
  );

  const earResult = useMemo(() => computeEffectiveAnnualRate(apr, compPeriods), [apr, compPeriods]);
  const fisherResult = useMemo(
    () => computeExactFisherRealRate(nominalRate, inflationRate),
    [nominalRate, inflationRate],
  );
  const waccResult = useMemo(
    () =>
      computeWacc({
        riskFreeRate: rfRate,
        unleveredBeta,
        matureMarketErp: 0.045,
        countryRiskPremium: 0.03,
        countryExposureLambda: crpLambda,
        kdPretax: rfRate + 0.02,
        taxRate: 0.25,
        marketValueEquity: Math.max(0.1, 1 - debtRatio),
        marketValueDebt: debtRatio,
      }),
    [rfRate, unleveredBeta, debtRatio, crpLambda],
  );

  const applyPreset = (key: Exclude<PresetKey, 'custom'>) => {
    setPresetKey(key);
    setViewTab('dcf');
    if (key === 'story-stock') {
      setWacc(L07_DEFAULT_CHALLENGE_INPUT.wacc);
      setTerminalGrowth(L07_DEFAULT_CHALLENGE_INPUT.terminalGrowth);
      setExplicitGrowthRate(L07_DEFAULT_CHALLENGE_INPUT.explicitGrowthRate);
      setEbitMargin(L07_DEFAULT_CHALLENGE_INPUT.ebitMargin);
      setRoicExplicit(L07_DEFAULT_CHALLENGE_INPUT.roicExplicit);
      setRoicTerminal(L07_DEFAULT_CHALLENGE_INPUT.roicTerminal);
      setErpCrisisOn(false);
    } else if (key === 'disciplined') {
      setWacc(0.1);
      setTerminalGrowth(0.025);
      setExplicitGrowthRate(0.08);
      setEbitMargin(0.18);
      setRoicExplicit(0.2);
      setRoicTerminal(0.16);
    } else {
      setWacc(0.055);
      setTerminalGrowth(0.055);
      setExplicitGrowthRate(0.15);
      setEbitMargin(0.16);
      setRoicExplicit(0.18);
      setRoicTerminal(0.14);
    }
  };

  const handleResetChallenge = () => {
    applyPreset('story-stock');
  };

  const chartBars = useMemo(() => {
    const bars = dcf.projections.map((p) => ({
      label: `Y${p.year}`,
      value: p.pvFcff,
      color: p.pvFcff >= 0 ? 'var(--accent-primary)' : 'var(--accent-danger)',
      subLabel: `${(p.growthRate * 100).toFixed(0)}%`,
    }));
    bars.push({
      label: '终值PV',
      value: dcf.valid && dcf.pvTerminalValue !== null ? dcf.pvTerminalValue : 0,
      color: (dcf.tvShare ?? 0) > 0.7 ? 'var(--accent-warning)' : 'var(--accent-positive)',
      subLabel: dcf.valid && dcf.tvShare !== null ? `${(dcf.tvShare * 100).toFixed(0)}%` : '奇异',
    });
    return bars;
  }, [dcf]);

  const tvPct = (dcf.tvShare ?? 0) * 100;

  return (
    <section className="sim-card" aria-label="10年DCF估值工作台与二维敏感性矩阵">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 07 · TVM, WACC &amp; INTRINSIC DCF</span>
          <h3 className="sim-title">10 年 DCF 内生估值台 &amp; WACC × g 敏感性矩阵</h3>
        </div>
        <div className="pill-group" role="tablist" aria-label="DCF实验室模式切换">
          <button
            type="button"
            role="tab"
            aria-selected={viewTab === 'dcf'}
            className={`pill-btn ${viewTab === 'dcf' ? 'active' : ''}`}
            onClick={() => setViewTab('dcf')}
          >
            <Grid size={14} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} />
            10 年 DCF 与敏感性矩阵
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewTab === 'tvm-wacc'}
            className={`pill-btn ${viewTab === 'tvm-wacc' ? 'active' : ''}`}
            onClick={() => setViewTab('tvm-wacc')}
          >
            <Calculator size={14} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} />
            EAR / 费雪 / WACC 底座
          </button>
        </div>
      </div>

      <div className="sim-body">
        {viewTab === 'dcf' ? (
          <>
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
              先看默认「2021 故事股泡沫（默认）」里橙色终值柱如何占掉 80%+ 价值；点「触碰 WACC ≤ g 奇异点」和「一键模拟 2008 3M 恐慌 (+219bp ERP)」看估值塌缩，再调回理性 WACC 与永续 g 闯关！
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)' }}>场景预设：</span>
              <button
                type="button"
                className={`btn btn-sm ${presetKey === 'story-stock' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => applyPreset('story-stock')}
              >
                2021 故事股泡沫（默认）
              </button>
              <button
                type="button"
                className={`btn btn-sm ${presetKey === 'disciplined' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => applyPreset('disciplined')}
              >
                稳健克制 DCF 范例
              </button>
              <button
                type="button"
                className={`btn btn-sm ${presetKey === 'singularity' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => applyPreset('singularity')}
              >
                触碰 WACC ≤ g 奇异点
              </button>
              <button
                type="button"
                className={`toggle-chip ${erpCrisisOn ? 'danger-on' : ''}`}
                onClick={() => setErpCrisisOn((v) => !v)}
              >
                <Flame size={13} />
                <span>{erpCrisisOn ? '关闭 2008 ERP 危机压测' : '一键模拟 2008 3M 恐慌 (+219bp ERP)'}</span>
              </button>
            </div>

            <div className="sim-controls-grid">
              <SliderControl
                id="sim07-wacc"
                label="折现率 WACC（资本成本）"
                value={wacc}
                min={0.05}
                max={0.14}
                step={0.005}
                formatValue={(v) => `${(v * 100).toFixed(1)}%`}
                helpText="利率上升或风险溢价飙升会同步抬高 WACC"
                onChange={(v) => {
                  setWacc(v);
                  setPresetKey('custom');
                }}
              />
              <SliderControl
                id="sim07-gterm"
                label="永续增长率 g_terminal"
                value={terminalGrowth}
                min={0.01}
                max={0.06}
                step={0.005}
                formatValue={(v) => `${(v * 100).toFixed(1)}%`}
                helpText="经济常识上限 ≤ 无风险利率 4.0%，必须严格低于 WACC"
                onChange={(v) => {
                  setTerminalGrowth(v);
                  setPresetKey('custom');
                }}
              />
              <SliderControl
                id="sim07-g1"
                label="前 10 年首期营收增速"
                value={explicitGrowthRate}
                min={0.03}
                max={0.28}
                step={0.01}
                formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                helpText="逐年线性平滑递减至永续增速（增速越高前期再投资越重）"
                onChange={(v) => {
                  setExplicitGrowthRate(v);
                  setPresetKey('custom');
                }}
              />
              <SliderControl
                id="sim07-roic-term"
                label="稳态资本回报率 ROC_terminal"
                value={roicTerminal}
                min={0.06}
                max={0.25}
                step={0.01}
                formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                helpText={`内生决定终值再投资率 g/ROC = ${((terminalGrowth / roicTerminal) * 100).toFixed(0)}%`}
                onChange={(v) => {
                  setRoicTerminal(v);
                  setPresetKey('custom');
                }}
              />
            </div>

            {!dcf.valid && (
              <div
                role="alert"
                style={{
                  padding: '0.75rem 0.95rem',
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
                  <strong>估值奇异点保护触发：</strong>
                  {dcf.reason} 请调高 WACC 或把 <code>g_terminal</code> 降回经济合理区间。
                </div>
              </div>
            )}

            {dcf.valid && dcf.growthExceedsRiskFreeWarning && (
              <div
                style={{
                  padding: '0.68rem 0.9rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--accent-warning-soft)',
                  border: '1px solid var(--accent-warning-border)',
                  color: 'var(--accent-warning)',
                  fontSize: '0.82rem',
                }}
              >
                <strong>经济上限提示：</strong>
                当前永续增长率 <code>{(terminalGrowth * 100).toFixed(1)}%</code> 超过了无风险利率{' '}
                <code>4.0%</code>——意味着假设单一公司将永久跑赢整个宏观经济，终值极可能被严重高估！
              </div>
            )}

            <div className="sim-metrics-grid">
              <MetricCard
                label="企业内在价值 (EV)"
                value={dcf.valid && dcf.enterpriseValue !== null ? `$${dcf.enterpriseValue.toFixed(0)}M` : '奇异无效'}
                hint={`每股内在价值 ${dcf.valuePerShare !== null ? `$${dcf.valuePerShare.toFixed(2)}` : '—'}`}
                tone={dcf.valid ? 'neutral' : 'danger'}
              />
              <MetricCard
                label="终值占比 PV(TV) / EV"
                value={dcf.valid && dcf.tvShare !== null ? `${tvPct.toFixed(1)}%` : '—'}
                hint={tvPct > 65 ? '超过 65%：估值高度押注 10 年后远期故事' : '终值占比稳健（≤ 65%）'}
                tone={!dcf.valid ? 'danger' : tvPct > 65 ? 'warning' : 'positive'}
              />
              <MetricCard
                label="安全利差 (WACC − g)"
                value={`${(dcf.spread * 100).toFixed(2)}%`}
                hint={dcf.spread >= 0.035 ? '利差充足（≥ 3.5%）' : '利差过窄，对利率高度脆弱'}
                tone={dcf.spread >= 0.035 ? 'positive' : 'danger'}
              />
              <MetricCard
                label="+100 bps 利率抗压留存"
                value={
                  challengeEval.shockedEvRatio !== null
                    ? `${(challengeEval.shockedEvRatio * 100).toFixed(1)}%`
                    : '奇异'
                }
                hint="WACC 上升 1 个百分点后能保住多少 EV"
                tone={(challengeEval.shockedEvRatio ?? 0) >= 0.75 ? 'positive' : 'danger'}
              />
            </div>

            {erpCrisisOn && (
              <div className="sim-insight">
                <strong>2008 年 3M 式隐含 ERP 危机冲击实测（Damodaran 实盘测算）：</strong>
                当市场恐慌导致隐含股票风险溢价从 <code>4.20%</code> 跳升至 <code>6.39%</code>（WACC 从{' '}
                <code>{(erpShock.baseWacc * 100).toFixed(2)}%</code> 跳升至{' '}
                <code>{(erpShock.shockedWacc * 100).toFixed(2)}%</code>），即便公司明年盈利和运营故事<strong>一字未改</strong>，企业价值也会从{' '}
                <code>${erpShock.baseEv?.toFixed(0) ?? '—'}M</code> 瞬间跌至{' '}
                <strong style={{ color: 'var(--accent-danger)' }}>
                  ${erpShock.shockedEv?.toFixed(0) ?? '—'}M（
                  {erpShock.evPctChange !== null ? `${(erpShock.evPctChange * 100).toFixed(1)}%` : '奇异'}）
                </strong>
                ！
              </div>
            )}

            <div className="chart-frame">
              <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)', marginBottom: '0.35rem' }}>
                图 A · 10 年显性期现金流现值 vs 第 10 年永续终值现值（柱顶小字为对应增速 / 终值占比）
              </div>
              <BarChartSvg
                items={chartBars}
                height={225}
                yFormat={(v) => `$${v.toFixed(0)}`}
                ariaLabel="未来10年自由现金流现值与永续终值现值对比"
              />
            </div>

            {/* 2D Sensitivity Matrix */}
            <div>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--ink-primary)', marginBottom: '0.45rem' }}>
                WACC × g_terminal 二维敏感性矩阵（单元格为每股内在估值 $/股；斜对角一格就是翻倍或腰斩）
              </div>
              <div className="data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>WACC \ 永续 g</th>
                      {sensitivityMatrix.growthValues.map((g) => (
                        <th key={g} className="num">
                          {(g * 100).toFixed(1)}%
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {sensitivityMatrix.cells.map((row, rIdx) => {
                      const rowWacc = sensitivityMatrix.waccValues[rIdx];
                      return (
                        <tr key={rowWacc}>
                          <td className="mono">
                            <strong>{(rowWacc * 100).toFixed(2)}%</strong>
                          </td>
                          {row.map((cell) => {
                            const isCurrent =
                              Math.abs(cell.wacc - wacc) < 1e-4 &&
                              Math.abs(cell.terminalGrowth - terminalGrowth) < 1e-4;
                            return (
                              <td
                                key={`${cell.wacc}-${cell.terminalGrowth}`}
                                className="num mono"
                                style={{
                                  background: isCurrent
                                    ? 'var(--accent-primary-soft)'
                                    : !cell.valid
                                      ? 'var(--accent-danger-soft)'
                                      : undefined,
                                  color: !cell.valid
                                    ? 'var(--accent-danger)'
                                    : isCurrent
                                      ? 'var(--accent-primary)'
                                      : undefined,
                                  fontWeight: isCurrent ? 700 : 500,
                                }}
                              >
                                {cell.valid && cell.valuePerShare !== null
                                  ? `$${cell.valuePerShare.toFixed(1)}`
                                  : '奇异'}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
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
              先拖动上方滑块对比 18% 名义利率 vs 19.56% 真实复利、精确费雪实际利率，再到下方 3 号卡片里调节无杠杆 Beta 与国家风险暴露 λ，看 WACC 是怎么一块块拼出来的！
            </div>

            <div className="compare-grid" style={{ margin: 0 }}>
              <div className="compare-card">
                <h4 style={{ fontSize: '0.95rem', marginBottom: '0.5rem', color: 'var(--accent-primary)' }}>
                  1. 有效年利率 (EAR) 与信用卡复利陷阱
                </h4>
                <div className="sim-controls-grid">
                  <SliderControl
                    id="sim07-apr"
                    label="名义年利率 APR"
                    value={apr}
                    min={0.04}
                    max={0.36}
                    step={0.01}
                    formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                    onChange={setApr}
                  />
                  <SliderControl
                    id="sim07-m"
                    label="每年复利次数 m"
                    value={compPeriods}
                    min={1}
                    max={365}
                    step={1}
                    formatValue={(v) => `${v} 次/年`}
                    onChange={setCompPeriods}
                  />
                </div>
                <div className="sim-insight" style={{ marginTop: '0.65rem' }}>
                  真实有效年利率 <strong>EAR = {(earResult * 100).toFixed(2)}%</strong>（信用卡 18% APR 按月复利 = <code>19.56%</code>）。
                </div>
              </div>

              <div className="compare-card">
                <h4 style={{ fontSize: '0.95rem', marginBottom: '0.5rem', color: 'var(--accent-positive)' }}>
                  2. 精确费雪方程（剔除通胀幻觉）
                </h4>
                <div className="sim-controls-grid">
                  <SliderControl
                    id="sim07-nom"
                    label="名义投资回报 i"
                    value={nominalRate}
                    min={0.02}
                    max={0.25}
                    step={0.01}
                    formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                    onChange={setNominalRate}
                  />
                  <SliderControl
                    id="sim07-inf"
                    label="通胀率 π"
                    value={inflationRate}
                    min={0}
                    max={0.15}
                    step={0.01}
                    formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                    onChange={setInflationRate}
                  />
                </div>
                <div className="sim-insight" style={{ marginTop: '0.65rem' }}>
                  精确实际利率 <strong>{(fisherResult.exact * 100).toFixed(2)}%</strong> vs 粗算减法{' '}
                  <code>{(fisherResult.naive * 100).toFixed(2)}%</code>（高通胀下加法会虚高购买力）。
                </div>
              </div>
            </div>

            <div className="compare-card">
              <h4 style={{ fontSize: '0.95rem', marginBottom: '0.5rem', color: 'var(--accent-warning)' }}>
                3. 自下而上 WACC 与国家风险溢价 (CRP) 计算器
              </h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)', margin: '0 0 0.65rem 0', lineHeight: 1.55 }}>
                <strong>参数速查：</strong>
                <strong>Beta</strong> 衡量股价随大盘波动的敏感度（借债越多加杠杆 Beta 越高）；
                <strong>CRP</strong> 是新兴市场相对成熟市场的额外国家风险溢价；
                <strong>λ</strong> 是公司业务对该国风险的暴露系数（跨国公司通常 &lt; 1）。
              </p>
              <div className="sim-controls-grid">
                <SliderControl
                  id="sim07-rf"
                  label="同币种无风险利率 Rf"
                  value={rfRate}
                  min={0.01}
                  max={0.12}
                  step={0.0025}
                  formatValue={(v) => `${(v * 100).toFixed(2)}%`}
                  helpText="需扣除主权违约利差（如巴西本币扣除后约 10.9%）"
                  onChange={setRfRate}
                />
                <SliderControl
                  id="sim07-ubeta"
                  label="行业无杠杆 Beta"
                  value={unleveredBeta}
                  min={0.4}
                  max={1.8}
                  step={0.05}
                  formatValue={(v) => v.toFixed(2)}
                  onChange={setUnleveredBeta}
                />
                <SliderControl
                  id="sim07-dr"
                  label="市场价值负债率 D/(D+E)"
                  value={debtRatio}
                  min={0}
                  max={0.7}
                  step={0.05}
                  formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                  onChange={setDebtRatio}
                />
                <SliderControl
                  id="sim07-lambda"
                  label="新兴市场风险暴露 λ"
                  value={crpLambda}
                  min={0}
                  max={1.5}
                  step={0.1}
                  formatValue={(v) => v.toFixed(1)}
                  onChange={setCrpLambda}
                />
              </div>
              <div className="sim-metrics-grid" style={{ marginTop: '0.75rem' }}>
                <MetricCard label="加杠杆 Beta" value={waccResult.leveredBeta.toFixed(2)} />
                <MetricCard label="股权成本 Ke" value={`${(waccResult.costOfEquity * 100).toFixed(2)}%`} />
                <MetricCard label="税后债务成本 Kd(1-t)" value={`${(waccResult.afterTaxCostOfDebt * 100).toFixed(2)}%`} />
                <MetricCard label="最终 WACC" value={`${(waccResult.wacc * 100).toFixed(2)}%`} tone="positive" />
              </div>
            </div>
          </div>
        )}

        <ChallengeCard
          courseSlug="financial-statements-101"
          lessonId="lesson-07-tvm-and-dcf"
          challengeId="ch-07-tame-terminal-value"
          title="闯关任务：驯服“终值占 85%”的故事股 DCF 泡沫"
          goal="摆脱默认“低 WACC (6.5%) + 过高永续增长 (5.0%)”的脆弱故事股设定：保持安全利差 WACC − g_terminal ≥ 3.5%，把终值占比 PV(TV)/EV 压低至 ≤ 65.0%，并确保 WACC 上升 +100 bps 后企业价值仍留存 ≥ 75.0%。"
          isSolved={challengeEval.isSolved}
          hint="试试把永续增长率 g_terminal 降回现实的经济上限 2.5% 左右（低于 4% 无风险利率），并把 WACC 调高到 9.5%–10.5% 区间；同时适当降低过于激进的前期增速，观察终值占比如何跌回 65% 以下！"
          insightSummary="如果一家公司估值里有 85% 全靠“第 10 年之后永续增长”撑起，那你做的不是基本面估值，而是在赌 10 年后的利率不变。唯有克制的永续假设与充分的折现安全边际，才能让估值在加息浪潮里站得住脚。"
          checklist={challengeEval.checklist}
          progressLabel={challengeEval.progressLabel}
          onResetChallenge={handleResetChallenge}
        />
      </div>
    </section>
  );
}
