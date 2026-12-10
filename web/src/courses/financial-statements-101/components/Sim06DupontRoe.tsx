import { useMemo, useState } from 'react';
import { AlertTriangle, Layers, ShieldAlert, TrendingUp } from 'lucide-react';
import {
  DAMODARAN_2020_INDUSTRY_ROE,
  decomposeDupontRoe,
  DUPONT_INDUSTRY_PRESETS,
  evaluateL06Challenge,
  evaluateOperatingDupontWithShock,
  L06_DEFAULT_CHALLENGE_INPUT,
  simulateLeverageReversalCurve,
} from '../math/dupontRoe';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { BarChartSvg, LineChartSvg, type ChartSeries } from '../../../shell/ui/SvgChart';

type ViewTab = 'sandbox' | 'benchmarks';
type PresetKey = 'challenge-default' | 'clear-lake' | 'costco' | 'luxury' | 'lehman' | 'custom';

const INDUSTRY_LABEL_ZH: Record<string, string> = {
  'Hospitals / Health Care Facilities': '医疗机构',
  'Financial Services (Nonbanking)': '非银金融',
  'Retail (Grocery)': '杂货零售',
  'Software (Systems & Applications)': '系统软件',
  'Retail (Online)': '线上零售',
  'Retail (General)': '综合零售',
  'Recreational Products': '娱乐产品',
  Banking: '银行业',
  'Air Transportation': '航空运输',
};

export function Sim06DupontRoe() {
  const [viewTab, setViewTab] = useState<ViewTab>('sandbox');
  const [presetKey, setPresetKey] = useState<PresetKey>('challenge-default');
  const [ebitMargin, setEbitMargin] = useState(L06_DEFAULT_CHALLENGE_INPUT.ebitMargin);
  const [assetTurnover, setAssetTurnover] = useState(L06_DEFAULT_CHALLENGE_INPUT.assetTurnover);
  const [debtToEquity, setDebtToEquity] = useState(L06_DEFAULT_CHALLENGE_INPUT.debtToEquity);
  const [kdPretax, setKdPretax] = useState(L06_DEFAULT_CHALLENGE_INPUT.kdPretax);
  const [taxRate, setTaxRate] = useState(L06_DEFAULT_CHALLENGE_INPUT.taxRate);
  const [ebitShockPct, setEbitShockPct] = useState(-0.3);

  const applyPreset = (key: Exclude<PresetKey, 'custom'>) => {
    setPresetKey(key);
    setViewTab('sandbox');
    if (key === 'challenge-default') {
      setEbitMargin(L06_DEFAULT_CHALLENGE_INPUT.ebitMargin);
      setAssetTurnover(L06_DEFAULT_CHALLENGE_INPUT.assetTurnover);
      setDebtToEquity(L06_DEFAULT_CHALLENGE_INPUT.debtToEquity);
      setKdPretax(L06_DEFAULT_CHALLENGE_INPUT.kdPretax);
      setTaxRate(L06_DEFAULT_CHALLENGE_INPUT.taxRate);
      setEbitShockPct(-0.3);
      return;
    }
    const mapId: Record<'clear-lake' | 'costco' | 'luxury' | 'lehman', string> = {
      'clear-lake': 'clear-lake',
      costco: 'costco-turnover',
      luxury: 'luxury-moat',
      lehman: 'lehman-leverage',
    };
    const p = DUPONT_INDUSTRY_PRESETS.find((item) => item.id === mapId[key]);
    if (!p) return;
    const d = decomposeDupontRoe(p.inputs);
    setEbitMargin(d.ebitMargin ?? 0.15);
    setAssetTurnover(d.assetTurnover ?? 1.0);
    // Keep EM = 1 + D/E aligned with preset's asset/equity structure
    setDebtToEquity(Math.max(0, (d.equityMultiplier ?? 1.5) - 1));
    setKdPretax(Math.min(0.12, Math.max(0.02, d.kdPretax ?? 0.05)));
    setTaxRate(p.inputs.taxRate);
    setEbitShockPct(-0.3);
  };

  const stressResult = useMemo(
    () =>
      evaluateOperatingDupontWithShock(
        {
          sales: 1000,
          ebitMargin,
          assetTurnover,
          debtToEquity,
          kdPretax,
          taxRate,
        },
        ebitShockPct,
      ),
    [ebitMargin, assetTurnover, debtToEquity, kdPretax, taxRate, ebitShockPct],
  );

  const challengeEval = useMemo(
    () =>
      evaluateL06Challenge({
        ebitMargin,
        assetTurnover,
        debtToEquity,
        kdPretax,
        taxRate,
      }),
    [ebitMargin, assetTurnover, debtToEquity, kdPretax, taxRate],
  );

  const base = stressResult.baseline;
  const shocked = stressResult.stressed;
  const deGrid = useMemo(() => [0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 4.0, 5.0], []);

  const baseCurve = useMemo(
    () =>
      simulateLeverageReversalCurve({
        totalAssets: base.totalAssets,
        roaPretax: base.roaPretax ?? 0,
        kdPretax,
        taxRate,
        debtToEquityValues: deGrid,
      }),
    [base.totalAssets, base.roaPretax, kdPretax, taxRate, deGrid],
  );

  const shockedCurve = useMemo(
    () =>
      simulateLeverageReversalCurve({
        totalAssets: shocked.totalAssets,
        roaPretax: shocked.roaPretax ?? 0,
        kdPretax,
        taxRate,
        debtToEquityValues: deGrid,
      }),
    [shocked.totalAssets, shocked.roaPretax, kdPretax, taxRate, deGrid],
  );

  const curveSeries: ChartSeries[] = useMemo(
    () => [
      {
        id: 'roe-base',
        label: '正常年景 ROE 随杠杆变化',
        color: 'var(--accent-primary)',
        values: baseCurve.map((pt) => pt.roe * 100),
        strokeWidth: 2.6,
      },
      {
        id: 'roe-shocked',
        label: `EBIT 冲击 (${(ebitShockPct * 100).toFixed(0)}%) 后 ROE`,
        color: 'var(--accent-danger)',
        values: shockedCurve.map((pt) => pt.roe * 100),
        strokeWidth: 2.6,
        dashed: true,
      },
    ],
    [baseCurve, shockedCurve, ebitShockPct],
  );

  const presetDecompositions = useMemo(
    () =>
      DUPONT_INDUSTRY_PRESETS.map((preset) => ({
        preset,
        res: decomposeDupontRoe(preset.inputs),
      })),
    [],
  );

  const industryBars = useMemo(
    () =>
      DAMODARAN_2020_INDUSTRY_ROE.slice(0, 7).map((item) => ({
        label: INDUSTRY_LABEL_ZH[item.industry] ?? item.industry,
        value: item.roePct,
        color:
          item.roePct >= 25
            ? 'var(--accent-positive)'
            : item.roePct < 0
              ? 'var(--accent-danger)'
              : 'var(--accent-primary)',
        subLabel: `${item.roePct.toFixed(1)}%`,
      })),
    [],
  );

  const handleResetChallenge = () => {
    applyPreset('challenge-default');
  };

  const baseRoePct = (base.roe3Factor ?? 0) * 100;
  const shockedRoePct = (shocked.roe3Factor ?? 0) * 100;
  const roaPretaxPct = (base.roaPretax ?? 0) * 100;
  const shockedRoaPretaxPct = (shocked.roaPretax ?? 0) * 100;
  const kdPretaxPct = kdPretax * 100;

  return (
    <section className="sim-card" aria-label="杜邦三因子拆解与财务杠杆反噬实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 06 · DUPONT ROE &amp; LEVERAGE REVERSAL</span>
          <h3 className="sim-title">杜邦拆解与“杠杆反噬”压力实验室</h3>
        </div>
        <div className="pill-group" role="tablist" aria-label="杜邦实验室视图切换">
          <button
            type="button"
            role="tab"
            aria-selected={viewTab === 'sandbox'}
            className={`pill-btn ${viewTab === 'sandbox' ? 'active' : ''}`}
            onClick={() => setViewTab('sandbox')}
          >
            <Layers size={14} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} />
            杠杆反噬与闯关沙盒
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewTab === 'benchmarks'}
            className={`pill-btn ${viewTab === 'benchmarks' ? 'active' : ''}`}
            onClick={() => setViewTab('benchmarks')}
          >
            <TrendingUp size={14} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} />
            4 种商业基因 &amp; 行业基准
          </button>
        </div>
      </div>

      <div className="sim-body">
        {viewTab === 'sandbox' ? (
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
              先看默认高杠杆模型在 <code>-30% EBIT</code> 冲击下如何红线反噬；再点上方「Clear Lake (26.4%)」「Costco 高周转」「雷曼 31x 危局」对比基因差异，最后压低 D/E ≤ 1.2x 并拉高利润率/周转率通关！
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)' }}>预设商业模式：</span>
              <button
                type="button"
                className={`btn btn-sm ${presetKey === 'challenge-default' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => applyPreset('challenge-default')}
              >
                杠杆注水困境（默认）
              </button>
              <button
                type="button"
                className={`btn btn-sm ${presetKey === 'clear-lake' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => applyPreset('clear-lake')}
              >
                Clear Lake (26.4%)
              </button>
              <button
                type="button"
                className={`btn btn-sm ${presetKey === 'costco' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => applyPreset('costco')}
              >
                Costco 高周转
              </button>
              <button
                type="button"
                className={`btn btn-sm ${presetKey === 'luxury' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => applyPreset('luxury')}
              >
                奢侈品护城河
              </button>
              <button
                type="button"
                className={`btn btn-sm ${presetKey === 'lehman' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => applyPreset('lehman')}
              >
                雷曼 31x 危局
              </button>
            </div>

            <div className="sim-controls-grid">
              <SliderControl
                id="sim06-ebit-margin"
                label="营业利润率（EBIT Margin）"
                value={ebitMargin}
                min={0.03}
                max={0.35}
                step={0.01}
                formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                helpText="定价权与成本控制，决定每一元收入赚多少经营利润"
                onChange={(v) => {
                  setEbitMargin(v);
                  setPresetKey('custom');
                }}
              />
              <SliderControl
                id="sim06-turnover"
                label="总资产周转率（Sales / Assets）"
                value={assetTurnover}
                min={Math.min(0.2, Number(assetTurnover.toFixed(2)))}
                max={3.5}
                step={0.01}
                formatValue={(v) => `${v.toFixed(2)}x`}
                helpText="每 1 元资产一年能做多少元生意（零售之王的核心武器）"
                onChange={(v) => {
                  setAssetTurnover(v);
                  setPresetKey('custom');
                }}
              />
              <SliderControl
                id="sim06-de"
                label="债务权益比 D/E（决定权益乘数 = 1 + D/E）"
                value={debtToEquity}
                min={0}
                max={Math.max(5, Math.ceil(debtToEquity))}
                step={0.1}
                formatValue={(v) => `${v.toFixed(1)}x (EM ${(1 + v).toFixed(1)}x)`}
                helpText="财务杠杆双刃剑：平时放大 ROE，逆风时加倍反噬"
                onChange={(v) => {
                  setDebtToEquity(v);
                  setPresetKey('custom');
                }}
              />
              <SliderControl
                id="sim06-kd"
                label="税前借款利率 Kd"
                value={kdPretax}
                min={0.02}
                max={0.12}
                step={0.005}
                formatValue={(v) => `${(v * 100).toFixed(1)}%`}
                helpText={`对比税前 ROA = ${roaPretaxPct.toFixed(1)}%（高于 Kd 时加杠杆才划算）`}
                onChange={(v) => {
                  setKdPretax(v);
                  setPresetKey('custom');
                }}
              />
              <SliderControl
                id="sim06-shock"
                label="衰退情景：EBIT 突发冲击"
                value={ebitShockPct}
                min={-0.6}
                max={0}
                step={0.05}
                formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                helpText="闯关抗压考核固定按 -30% EBIT 冲击检验"
                onChange={setEbitShockPct}
              />
            </div>

            {/* 3-Factor & 5-Factor Formula Strip */}
            <div className="compare-grid" style={{ margin: 0 }}>
              <div className="compare-card">
                <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '0.35rem' }}>
                  三因子杜邦拆解（基准态精确恒等式）
                </div>
                <div className="mono" style={{ fontSize: '0.88rem', color: 'var(--ink-primary)', lineHeight: 1.7 }}>
                  净利率 <strong>{((base.netMargin ?? 0) * 100).toFixed(1)}%</strong> × 周转{' '}
                  <strong>{(base.assetTurnover ?? 0).toFixed(2)}x</strong> × 乘数{' '}
                  <strong>{(base.equityMultiplier ?? 0).toFixed(2)}x</strong> ={' '}
                  <strong style={{ color: 'var(--accent-primary)' }}>{baseRoePct.toFixed(1)}%</strong>
                </div>
              </div>
              <div className="compare-card">
                <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--accent-positive)', marginBottom: '0.35rem' }}>
                  五因子进阶拆解（EBT = 税前利润，剥开利息与税负画皮）
                </div>
                <div className="mono" style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', lineHeight: 1.7 }}>
                  税负 {(base.taxBurden ?? 0).toFixed(2)} × 利息 {(base.interestBurden ?? 0).toFixed(2)} × 营业率{' '}
                  {((base.ebitMargin ?? 0) * 100).toFixed(1)}% × 周转 {(base.assetTurnover ?? 0).toFixed(2)}x × 乘数{' '}
                  {(base.equityMultiplier ?? 0).toFixed(2)}x = <strong>{baseRoePct.toFixed(1)}%</strong>
                </div>
              </div>
            </div>

            {/* Core Metrics */}
            <div className="sim-metrics-grid">
              <MetricCard
                label="正常年景 ROE"
                value={`${baseRoePct.toFixed(1)}%`}
                hint={`税前 ROA ${roaPretaxPct.toFixed(1)}% vs 借债利率 ${kdPretaxPct.toFixed(1)}%`}
                tone={baseRoePct >= 18 ? 'positive' : 'neutral'}
              />
              <MetricCard
                label={`冲击后 ROE (${(ebitShockPct * 100).toFixed(0)}% EBIT)`}
                value={`${shockedRoePct.toFixed(1)}%`}
                hint={`冲击后税前 ROA ${shockedRoaPretaxPct.toFixed(1)}%`}
                tone={shockedRoePct >= 10 ? 'positive' : shockedRoePct < 0 ? 'danger' : 'warning'}
              />
              <MetricCard
                label="权益乘数 (Assets / Equity)"
                value={`${(base.equityMultiplier ?? 0).toFixed(2)}x`}
                hint={
                  (base.equityMultiplier ?? 0) > 2.2
                    ? '杠杆偏重（> 2.20x 警戒线）'
                    : '杠杆克制（≤ 2.20x）'
                }
                tone={(base.equityMultiplier ?? 0) > 2.2 ? 'warning' : 'positive'}
              />
              <MetricCard
                label="杠杆方向判别（正常 vs 冲击）"
                value={
                  base.leverageAccretive === null || shocked.leverageAccretive === null
                    ? '无有息负债'
                    : base.leverageAccretive
                      ? shocked.leverageAccretive
                        ? '双向增厚'
                        : '逆风反噬!'
                      : '持续毁损'
                }
                hint={
                  base.leverageAccretive === null || shocked.leverageAccretive === null
                    ? '零杠杆无利息反噬风险'
                    : shocked.leverageAccretive
                      ? '冲击后 ROA_pretax 仍高于 Kd'
                      : '冲击后 ROA_pretax 跌破 Kd，债主吃掉股东肉'
                }
                tone={
                  base.leverageAccretive === null || shocked.leverageAccretive === null
                    ? 'neutral'
                    : shocked.leverageAccretive
                      ? 'positive'
                      : 'danger'
                }
              />
            </div>

            {base.leverageAccretive === true && shocked.leverageAccretive === false && (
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
                  gap: '0.55rem',
                  alignItems: 'flex-start',
                }}
              >
                <ShieldAlert size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <strong>“杠杆反噬临界点”已触发：</strong>
                  平时税前资产回报率（<code>{roaPretaxPct.toFixed(1)}%</code>）高于借款利率（<code>{kdPretaxPct.toFixed(1)}%</code>），加杠杆让 ROE 节节攀升；一旦 EBIT 遭遇{' '}
                  <code>{(ebitShockPct * 100).toFixed(0)}%</code> 衰退，资产回报跌到{' '}
                  <code>{shockedRoaPretaxPct.toFixed(1)}% &lt; {kdPretaxPct.toFixed(1)}%</code>，杠杆斜率瞬间由正转负！
                </div>
              </div>
            )}

            <div className="chart-frame">
              <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)', marginBottom: '0.35rem' }}>
                图 A · 杠杆斜率反转曲线（同一商业模式在不同 D/E 下的 ROE 演化：蓝线顺风 vs 红线逆风）
              </div>
              <LineChartSvg
                series={curveSeries}
                horizontalGuides={[
                  { y: 18, label: '优质 ROE 线 (18%)', color: 'var(--accent-positive)', dashed: true },
                  { y: 0, label: '零收益盈亏线 (0%)', color: 'var(--chart-axis)', dashed: true },
                ]}
                yFormat={(v) => `${v.toFixed(0)}%`}
                xLabels={(idx) => {
                  const de = deGrid[idx];
                  return de !== undefined ? `D/E ${de.toFixed(1)}x` : '';
                }}
                ariaLabel="正常期与EBIT衰退期ROE随债务权益比变化的斜率反转曲线"
              />
              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
                  正常年景（ROA_pretax = {roaPretaxPct.toFixed(1)}%）
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
                  EBIT 冲击后（ROA_pretax = {shockedRoaPretaxPct.toFixed(1)}%）
                </span>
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
              对比下表 4 家企业截然不同的净利率、周转率与权益乘数基因，再看图 B 中各行业悬殊的真实 ROE（70% 到负值），避免脱离行业盲比 ROE！
            </div>

            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>标本模式</th>
                    <th className="num">净利率</th>
                    <th className="num">资产周转</th>
                    <th className="num">权益乘数</th>
                    <th className="num">ROE</th>
                    <th>基因拆解</th>
                  </tr>
                </thead>
                <tbody>
                  {presetDecompositions.map(({ preset, res }) => (
                    <tr key={preset.id}>
                      <td>
                        <strong>{preset.name}</strong>
                      </td>
                      <td className="num">{((res.netMargin ?? 0) * 100).toFixed(1)}%</td>
                      <td className="num">{(res.assetTurnover ?? 0).toFixed(2)}x</td>
                      <td className="num">
                        <strong style={{ color: (res.equityMultiplier ?? 0) > 10 ? 'var(--accent-danger)' : 'inherit' }}>
                          {(res.equityMultiplier ?? 0).toFixed(2)}x
                        </strong>
                      </td>
                      <td className="num">
                        <strong style={{ color: 'var(--accent-primary)' }}>
                          {((res.roe3Factor ?? 0) * 100).toFixed(1)}%
                        </strong>
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>{preset.subtitle}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="chart-frame">
              <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)', marginBottom: '0.35rem' }}>
                图 B · Damodaran (2020) 全美分行业 ROE 实证分布（全市场均值仅 8.25%，脱离行业比 ROE 毫无意义）
              </div>
              <BarChartSvg
                items={industryBars}
                height={225}
                yFormat={(v) => `${v.toFixed(0)}%`}
                ariaLabel="Damodaran 2020全美各行业ROE实证对比"
              />
            </div>

            <div className="sim-insight">
              <AlertTriangle size={15} style={{ verticalAlign: '-2px', marginRight: '0.35rem', color: 'var(--accent-warning)' }} />
              <strong>基准参照警示：</strong>
              OpenStax 中 Clear Lake 的 ROE 高达 <code>26.4%</code>；如果拿宽泛的“娱乐产品均值 <code>12.56%</code>”对比会误以为它是绝世好生意，但放在精准的“线上零售均值 <code>27.05%</code>”里它只是中等水平！
            </div>
          </div>
        )}

        <ChallengeCard
          courseSlug="financial-statements-101"
          lessonId="lesson-06-dupont-roe"
          challengeId="ch-06-healthy-roe-target"
          title="闯关任务：甩掉高杠杆毒瘾，靠真本事做出 ≥ 18% 的抗压 ROE"
          goal="摆脱默认“靠 3.5x 权益乘数硬撑”的脆弱模式：把权益乘数压到 ≤ 2.20x（D/E ≤ 1.20），通过提升营业利润率或资产周转率让基准 ROE ≥ 18.0%，并且经受 -30% EBIT 冲击后 ROE 仍稳守 ≥ 10.0%。"
          isSolved={challengeEval.isSolved}
          hint="先降低 D/E 到 0.6~1.0（把权益乘数压到 1.6x~2.0x），接着试试提高「营业利润率」到 15%+ 或提高「总资产周转率」到 1.3x+，观察正常年景和红色衰退曲线如何双双稳站在 10% 上方！"
          insightSummary="同样是 20%+ 的 ROE，靠“高净利率 / 高周转”赚出来的 ROE 在经济寒冬依然坚挺；靠 3 倍以上借债撑出来的虚胖 ROE，一旦资产回报跌破借款利率，杠杆就会立刻反过来绞杀股东净资产。"
          checklist={challengeEval.checklist}
          progressLabel={challengeEval.progressLabel}
          onResetChallenge={handleResetChallenge}
        />
      </div>
    </section>
  );
}
