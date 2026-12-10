import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { BarChartSvg, LineChartSvg } from '../../../shell/ui/SvgChart';
import { type OptionType, priceBsmOption } from '../math/blackScholes';
import {
  createL07DefaultChallengeInput,
  evaluateL07Challenge,
  OPTIONS_CHALLENGES,
  type L07ChallengeInput,
} from '../math/challenges';
import { solveImpliedVolatility } from '../math/impliedVol';
import {
  buildImpliedVolSmile,
  computeModelFreeVixApprox,
} from '../math/skewAndVix';

const CHALLENGE_META = OPTIONS_CHALLENGES[6];

const SMILE_STRIKES = [
  65, 70, 75, 80, 85, 90, 95, 100, 105, 110, 115, 120, 125, 130, 135,
];

const PRESETS: Array<{
  id: string;
  label: string;
  apply: () => L07ChallengeInput;
}> = [
  {
    id: 'flat-bsm',
    label: '1987 前平坦 BSM 世界',
    apply: () => createL07DefaultChallengeInput(),
  },
  {
    id: 'spx-1993',
    label: '1993 SPX 真实左尾偏斜',
    apply: () => ({
      ...createL07DefaultChallengeInput(),
      atmVol: 0.13,
      skewSlope: 0.36,
      smileCurvature: 0.25,
      crashTailIntensity: 0.35,
      timeYears: 44 / 365,
    }),
  },
  {
    id: 'panic-vix30',
    label: '左尾恐慌飙升 (VIX ≥ 30)',
    apply: () => ({
      ...createL07DefaultChallengeInput(),
      atmVol: 0.2,
      skewSlope: 0.42,
      smileCurvature: 0.25,
      crashTailIntensity: 1.35,
      timeYears: 30 / 365,
    }),
  },
  {
    id: 'crypto-smile',
    label: '加密双翼微笑 (Smile)',
    apply: () => ({
      ...createL07DefaultChallengeInput(),
      atmVol: 0.26,
      skewSlope: 0.05,
      smileCurvature: 1.4,
      crashTailIntensity: 0.45,
      timeYears: 30 / 365,
    }),
  },
];

const STATUS_LABELS: Record<string, { text: string; badgeClass: string }> = {
  converged: { text: '已精确反解收敛', badgeClass: 'badge-verified' },
  below_intrinsic: { text: '低于无套利下界（存在套利/脏报价）', badgeClass: 'badge-warn' },
  above_upper_bound: { text: '突破无套利上界（越界无解）', badgeClass: 'badge-warn' },
  above_max_vol: { text: '超出 2000% IV 上限', badgeClass: 'badge-warn' },
  expired: { text: '已到期（无法反解）', badgeClass: 'badge-neutral' },
  not_converged: { text: '未收敛', badgeClass: 'badge-warn' },
  invalid_input: { text: '输入无效', badgeClass: 'badge-warn' },
};

export function Sim07IvSmileVix() {
  const [input, setInput] = useState<L07ChallengeInput>(() => createL07DefaultChallengeInput());

  // Interactive Price -> IV solver calculator state
  const [calcType, setCalcType] = useState<OptionType>('put');
  const [calcStrike, setCalcStrike] = useState<number>(90);
  const [calcMarketPrice, setCalcMarketPrice] = useState<number>(1.85);

  const evalRes = useMemo(() => evaluateL07Challenge(input), [input]);

  const smile = useMemo(
    () =>
      buildImpliedVolSmile({
        ...input,
        strikes: SMILE_STRIKES,
      }),
    [input],
  );

  const vix = useMemo(
    () =>
      computeModelFreeVixApprox({
        spot: input.spot,
        rate: input.rate,
        timeYears: input.timeYears,
        strikes: smile.points.map((p) => p.strike),
        callPrices: smile.points.map((p) => p.marketCallPrice),
        putPrices: smile.points.map((p) => p.marketPutPrice),
      }),
    [input.spot, input.rate, input.timeYears, smile],
  );

  const ivSolve = useMemo(
    () =>
      solveImpliedVolatility(calcType, calcMarketPrice, {
        spot: input.spot,
        strike: calcStrike,
        timeYears: input.timeYears,
        rate: input.rate,
      }),
    [calcType, calcMarketPrice, input.spot, calcStrike, input.timeYears, input.rate],
  );

  const atmReferencePrice = useMemo(
    () =>
      priceBsmOption(calcType, {
        spot: input.spot,
        strike: calcStrike,
        timeYears: input.timeYears,
        rate: input.rate,
        vol: input.atmVol,
      }).price,
    [calcType, input.spot, calcStrike, input.timeYears, input.rate, input.atmVol],
  );

  const otmPutPoint = smile.points.find((p) => p.strike === 90);
  const atmIdx = SMILE_STRIKES.indexOf(100);
  const daysRemaining = Math.round(input.timeYears * 365);

  const vixBars = useMemo(
    () =>
      vix.contributions
        .filter((c) => c.strike >= 70 && c.strike <= 130)
        .map((c) => ({
          label: `${c.strike}`,
          subLabel: c.optionUsed === 'put' ? 'Put' : c.optionUsed === 'call' ? 'Call' : 'Avg',
          value: c.weightPct,
          color:
            c.optionUsed === 'put'
              ? 'var(--accent-danger)'
              : c.optionUsed === 'call'
                ? 'var(--accent-primary)'
                : 'var(--accent-warning)',
        })),
    [vix.contributions],
  );

  const statusMeta = STATUS_LABELS[ivSolve.status] ?? STATUS_LABELS.invalid_input;

  return (
    <section className="sim-card" aria-label="隐含波动率反解、偏度微笑与 VIX 实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 07 · IV SOLVER, SKEW &amp; VIX</span>
          <h3 className="sim-title">隐含波动率反解、恐慌偏度（Skew）与 VIX 权重实验室</h3>
        </div>
        <div className="pill-group" role="group" aria-label="市场波动率形态预设">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className="pill-btn"
              onClick={() => setInput(p.apply())}
            >
              {p.label}
            </button>
          ))}
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setInput(createL07DefaultChallengeInput())}
            title="重置回平坦 BSM 世界"
          >
            <RotateCcw size={13} />
            <span>重置</span>
          </button>
        </div>
      </div>

      <div className="sim-body">
        {/* Part 1: Live Newton-Bisection IV Calculator */}
        <div
          className="compare-card"
          style={{
            background: 'var(--bg-subtle)',
            borderColor: 'var(--border-strong)',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.6rem',
              marginBottom: '0.75rem',
            }}
          >
            <div>
              <strong style={{ fontSize: '0.94rem', display: 'block' }}>
                ① 牛顿–二分混合法 IV 反解器（已知市场报价 → 反推隐含波动率）
              </strong>
              <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                BSM 公式逆向求解：给定现价 S=${input.spot}、期限 {daysRemaining} 天、无套利区间 [${ivSolve.lowerBound.toFixed(2)}, ${ivSolve.upperBound.toFixed(2)}]
              </span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
              <div className="pill-group" role="group" aria-label="反解器期权类型">
                <button
                  type="button"
                  className={`pill-btn ${calcType === 'put' ? 'active' : ''}`}
                  onClick={() => setCalcType('put')}
                >
                  Put 看跌
                </button>
                <button
                  type="button"
                  className={`pill-btn ${calcType === 'call' ? 'active' : ''}`}
                  onClick={() => setCalcType('call')}
                >
                  Call 看涨
                </button>
              </div>
              <span className={`badge ${statusMeta.badgeClass}`}>{statusMeta.text}</span>
            </div>
          </div>

          <div className="sim-controls-grid">
            <SliderControl
              id="l07-calc-strike"
              label="反解合约行权价 K"
              value={calcStrike}
              min={70}
              max={130}
              step={5}
              formatValue={(v) => `$${v}`}
              helpText={`同参数平坦 ${(input.atmVol * 100).toFixed(0)}% IV 参考价：$${atmReferencePrice.toFixed(2)}`}
              onChange={(v) => setCalcStrike(v)}
            />
            <SliderControl
              id="l07-calc-price"
              label="市场挂牌期权报价 ($)"
              value={calcMarketPrice}
              min={0.05}
              max={45}
              step={0.05}
              formatValue={(v) => `$${v.toFixed(2)}`}
              helpText="试着把价格拉到下界以下，观察反解器如何拒接脏报价"
              onChange={(v) => setCalcMarketPrice(v)}
            />
          </div>

          <div className="sim-metrics-grid" style={{ marginTop: '0.75rem' }}>
            <MetricCard
              label="反解隐含波动率 (IV)"
              value={ivSolve.iv !== null ? `${(ivSolve.iv * 100).toFixed(2)}%` : '无有效解'}
              hint={
                ivSolve.iv !== null
                  ? `迭代 ${ivSolve.iterations} 次 · 残差 ${ivSolve.residual.toExponential(1)}`
                  : `价格须落在 ($${ivSolve.lowerBound.toFixed(2)}, $${ivSolve.upperBound.toFixed(2)})`
              }
              tone={ivSolve.status === 'converged' ? 'positive' : 'warning'}
            />
            <MetricCard
              label="无套利价格区间"
              value={`$${ivSolve.lowerBound.toFixed(2)} ~ $${ivSolve.upperBound.toFixed(2)}`}
              hint="脱离区间说明存在套利机会或坏报价"
            />
          </div>
        </div>

        {/* Part 2: Smile / Skew & VIX Sliders */}
        <div className="sim-controls-grid">
          <SliderControl
            id="l07-atm-vol"
            label="平值基准波动率 (ATM Vol)"
            value={Math.round(input.atmVol * 100)}
            min={10}
            max={45}
            step={1}
            formatValue={(v) => `${v}%`}
            helpText="挑战规则要求保持 ATM Vol ≤ 30%"
            onChange={(v) => setInput((prev) => ({ ...prev, atmVol: v / 100 }))}
          />
          <SliderControl
            id="l07-skew"
            label="左尾偏斜斜率 (Skew Slope)"
            value={Math.round(input.skewSlope * 100) / 100}
            min={-0.3}
            max={0.8}
            step={0.02}
            formatValue={(v) => `${v >= 0 ? '+' : ''}${v.toFixed(2)}`}
            helpText="正值越高，低行权价 Put IV 相对 Call 越陡"
            onChange={(v) => setInput((prev) => ({ ...prev, skewSlope: v }))}
          />
          <SliderControl
            id="l07-curv"
            label="双翼微笑曲率 (Smile Curvature)"
            value={Math.round(input.smileCurvature * 100) / 100}
            min={0}
            max={2.0}
            step={0.05}
            formatValue={(v) => v.toFixed(2)}
            helpText="同时抬高极度虚值 Put 与 Call（常见于加密/财报）"
            onChange={(v) => setInput((prev) => ({ ...prev, smileCurvature: v }))}
          />
          <SliderControl
            id="l07-tail"
            label="崩盘跳空恐慌强度 (Crash Tail)"
            value={Math.round(input.crashTailIntensity * 100) / 100}
            min={0}
            max={2.0}
            step={0.05}
            formatValue={(v) => v.toFixed(2)}
            helpText="反映左尾暴跌跳跃风险，剧烈推高虚值 Put"
            onChange={(v) => setInput((prev) => ({ ...prev, crashTailIntensity: v }))}
          />
          <SliderControl
            id="l07-days"
            label="期权剩余天数"
            value={daysRemaining}
            min={7}
            max={90}
            step={1}
            formatValue={(v) => `${v} 天`}
            helpText="VIX 标准口径对近次月插值至 30 天"
            onChange={(v) => setInput((prev) => ({ ...prev, timeYears: v / 365 }))}
          />
        </div>

        <div className="sim-metrics-grid">
          <MetricCard
            label="25-Delta Put 偏度"
            value={`${smile.putSkew25d >= 0 ? '+' : ''}${(smile.putSkew25d * 100).toFixed(1)}%`}
            hint={`Δ=-0.25 虚值 Put IV ${(smile.put25dIv * 100).toFixed(1)}% − ATM ${(input.atmVol * 100).toFixed(1)}%`}
            tone={smile.putSkew25d >= 0.1 ? 'positive' : 'neutral'}
          />
          <MetricCard
            label="模型无关 VIX 指数"
            value={vix.vixIndex.toFixed(2)}
            hint={`等价日预期波幅 ±${(vix.vixIndex / Math.sqrt(365)).toFixed(2)}%`}
            tone={vix.vixIndex >= 30 ? 'danger' : vix.vixIndex >= 22 ? 'warning' : 'neutral'}
          />
          <MetricCard
            label="VIX 中虚值 Put 贡献占比"
            value={`${vix.totalPutWeightPct.toFixed(1)}%`}
            hint={`虚值 Call 仅占 ${vix.totalCallWeightPct.toFixed(1)}%（1/K² 权重）`}
            tone={vix.totalPutWeightPct >= 65 ? 'warning' : 'neutral'}
          />
          <MetricCard
            label="K=90 虚值 Put 恐慌溢价"
            value={
              otmPutPoint
                ? `$${otmPutPoint.marketPutPrice.toFixed(2)} (平价 $${otmPutPoint.flatPutPrice.toFixed(2)})`
                : '—'
            }
            hint={
              otmPutPoint
                ? `偏斜多卖出 +$${otmPutPoint.putPriceDiff.toFixed(2)} 保险费`
                : ''
            }
          />
        </div>

        <div className="compare-grid">
          <div className="compare-card">
            <strong style={{ fontSize: '0.9rem', display: 'block', marginBottom: '0.45rem' }}>
              ② 隐含波动率曲线：平坦 BSM 直线 vs 市场真实偏度/微笑
            </strong>
            <div className="chart-frame">
              <LineChartSvg
                height={240}
                series={[
                  {
                    id: 'flat-iv',
                    label: '理想 BSM 平坦波动率',
                    color: 'var(--ink-muted)',
                    values: smile.points.map((p) => p.flatVol * 100),
                    dashed: true,
                    strokeWidth: 1.8,
                  },
                  {
                    id: 'market-iv',
                    label: '市场真实 IV(K)',
                    color: 'var(--accent-primary)',
                    values: smile.points.map((p) => p.marketVol * 100),
                    strokeWidth: 2.6,
                  },
                ]}
                verticalGuides={
                  atmIdx >= 0
                    ? [{ xIndex: atmIdx, label: `ATM K=${input.spot}`, color: 'var(--accent-warning)' }]
                    : []
                }
                xLabels={(idx) => `$${SMILE_STRIKES[idx] ?? ''}`}
                yFormat={(v) => `${v.toFixed(0)}%`}
                ariaLabel="各行权价隐含波动率微笑与偏斜曲线"
              />
              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--ink-muted)' }} />
                  <span>理想 BSM 平坦线 ({(input.atmVol * 100).toFixed(0)}%)</span>
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
                  <span>市场真实 IV 曲线（左尾 Put 显著抬升）</span>
                </span>
              </div>
            </div>
          </div>

          <div className="compare-card">
            <strong style={{ fontSize: '0.9rem', display: 'block', marginBottom: '0.45rem' }}>
              ③ Cboe VIX 方差贡献分布：为何 1/K² 让虚值 Put 主导恐慌？
            </strong>
            <div className="chart-frame">
              <BarChartSvg
                height={240}
                items={vixBars}
                yFormat={(v) => `${v.toFixed(1)}%`}
                ariaLabel="VIX 公式各行权价 1/K^2 方差权重占比柱状图"
              />
              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
                  <span>虚值 Put 贡献 ({vix.totalPutWeightPct.toFixed(1)}%)</span>
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
                  <span>虚值 Call 贡献 ({vix.totalCallWeightPct.toFixed(1)}%)</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="sim-insight">
          <strong>偏度与 VIX 直觉解读：</strong>
          Cboe VIX 不看任何“方向预测”，它把从 <code>$65</code> 到 <code>$135</code> 的虚值 Put 与 Call 按{' '}
          <code>1/K²</code> 反平方权重打包成“恒定方差敞口”。当前参数下，平值波动率仅有{' '}
          <code>{(input.atmVol * 100).toFixed(0)}%</code>，但左尾恐慌把 25d Put 偏度推高了{' '}
          <code>+{(smile.putSkew25d * 100).toFixed(1)}%</code>，虚值 Put 一举贡献了{' '}
          <code>{vix.totalPutWeightPct.toFixed(1)}%</code> 的 VIX 总方差，把恐慌指数拉到了{' '}
          <code>{vix.vixIndex.toFixed(1)}</code>！
        </div>

        <ChallengeCard
          courseSlug="options-intuition"
          lessonId={CHALLENGE_META.lessonId}
          challengeId={CHALLENGE_META.challengeId}
          title={CHALLENGE_META.title}
          goal={CHALLENGE_META.goal}
          isSolved={evalRes.isSolved}
          hint={CHALLENGE_META.hint}
          insightSummary={CHALLENGE_META.insightSummary}
          checklist={evalRes.checklist}
          progressLabel={evalRes.progressLabel}
          onResetChallenge={() => setInput(createL07DefaultChallengeInput())}
        />
      </div>
    </section>
  );
}
