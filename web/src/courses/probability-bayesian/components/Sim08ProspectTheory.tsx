import { useMemo, useState } from 'react';
import { CheckCircle2, Info, Scale, Sparkles } from 'lucide-react';
import {
  analyzeFourfoldPattern,
  CANONICAL_CPT_PARAMS,
  evaluateL08Challenge,
  generateValueCurve,
  generateWeightingCurve,
  RATIONAL_EV_PARAMS,
  type ProspectParams,
} from '../math/prospectTheory';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { LineChartSvg, type ChartSeries, type HorizontalGuide } from '../../../shell/ui/SvgChart';

export function Sim08ProspectTheory() {
  const [params, setParams] = useState<ProspectParams>(CANONICAL_CPT_PARAMS);
  const [phase1FourfoldObserved, setPhase1FourfoldObserved] = useState<boolean>(false);

  const analysis = useMemo(() => analyzeFourfoldPattern(params), [params]);
  const valueCurve = useMemo(() => generateValueCurve(params, 1000, 50), [params]);
  const weightCurve = useMemo(
    () => generateWeightingCurve(params.gammaGain, params.gammaLoss, 40),
    [params.gammaGain, params.gammaLoss]
  );

  const challengeEval = useMemo(
    () =>
      evaluateL08Challenge({
        params,
        phase1FourfoldObserved,
      }),
    [params, phase1FourfoldObserved]
  );

  const valueSeries: ChartSeries[] = useMemo(
    () => [
      {
        id: 'cpt-value',
        label: '心理主观价值 v(x)',
        color: 'var(--accent-primary)',
        values: valueCurve.map((pt) => pt.prospectValue),
        strokeWidth: 3,
      },
      {
        id: 'linear-value',
        label: '客观线性金额 x (参考基准)',
        color: 'var(--ink-muted)',
        values: valueCurve.map((pt) => pt.linearValue),
        strokeWidth: 1.8,
        dashed: true,
      },
    ],
    [valueCurve]
  );

  const weightSeries: ChartSeries[] = useMemo(
    () => [
      {
        id: 'w-gain',
        label: `收益权重 w⁺(p) · γ⁺=${params.gammaGain.toFixed(2)}`,
        color: 'var(--accent-positive)',
        values: weightCurve.map((pt) => pt.wGain * 100),
        strokeWidth: 2.8,
      },
      {
        id: 'w-loss',
        label: `损失权重 w⁻(p) · γ⁻=${params.gammaLoss.toFixed(2)}`,
        color: 'var(--accent-danger)',
        values: weightCurve.map((pt) => pt.wLoss * 100),
        strokeWidth: 2.3,
        dashed: true,
      },
      {
        id: 'w-linear',
        label: '客观线性概率 p',
        color: 'var(--ink-muted)',
        values: weightCurve.map((pt) => pt.linear * 100),
        strokeWidth: 1.6,
        dashed: true,
      },
    ],
    [weightCurve, params.gammaGain, params.gammaLoss]
  );

  const valueGuides: HorizontalGuide[] = [
    { y: 0, label: '心理参考点 v(0)=0', color: 'var(--chart-axis)', dashed: true },
  ];

  const handleLockPhase1 = () => {
    if (analysis.isFourfoldActive) {
      setPhase1FourfoldObserved(true);
    }
  };

  const handleApplyEvRationality = () => {
    setParams(RATIONAL_EV_PARAMS);
  };

  const handleResetChallenge = () => {
    setParams(CANONICAL_CPT_PARAMS);
    setPhase1FourfoldObserved(false);
  };

  return (
    <section className="sim-card" aria-label="前景理论价值函数、概率权重与四重风险态度实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 08 · PROSPECT THEORY &amp; FOURFOLD PATTERN</span>
          <h3 className="sim-title">前景理论双曲线实验室：损失厌恶与四重风险反转</h3>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setParams(CANONICAL_CPT_PARAMS)}
          >
            恢复典型人类参数 (λ=2.25, γ⁺=0.61)
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={handleApplyEvRationality}
          >
            切至理性期望值 (λ=1.0, γ=1.0)
          </button>
        </div>
      </div>

      <div className="sim-body">
        <div
          role="note"
          style={{
            padding: '0.62rem 0.9rem',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--accent-primary-soft)',
            border: '1px solid var(--accent-primary-border)',
            fontSize: '0.82rem',
            color: 'var(--ink-primary)',
            lineHeight: 1.55,
          }}
        >
          <strong>推荐先这样玩：</strong>先看默认人类参数（λ=2.25, γ⁺=0.61）如何同时点亮下方 4 张象限卡片，点击「阶段 1：锁定四重反转观测」；再点击「切至理性期望值 (λ=1.0, γ=1.0)」，看两条心理滤镜变直、回归客观期望！
        </div>

        {/* Source Honesty Banner */}
        <div
          role="note"
          style={{
            padding: '0.68rem 0.9rem',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-strong)',
            fontSize: '0.79rem',
            color: 'var(--ink-secondary)',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.5rem',
            lineHeight: 1.5,
          }}
        >
          <Info size={15} style={{ flexShrink: 0, marginTop: '2px', color: 'var(--accent-primary)' }} />
          <span>
            文献诚实说明：S 型价值曲率定性规律与下表 5 道实验原题源自已完整通读的 Kahneman &amp; Tversky (1979) 论文；用于交互绘图的闭式幂律参数（α=β=0.88, λ=2.25, γ⁺=0.61, γ⁻=0.69）源自尚未入库的 Tversky &amp; Kahneman (1992) 累积前景理论文献（已登记于课程未入库文献清单）。
          </span>
        </div>

        {/* Sliders */}
        <div className="sim-controls-grid">
          <SliderControl
            id="sim08-lambda"
            label="损失厌恶系数 λ（亏钱痛感倍率）"
            value={params.lambda}
            min={1.0}
            max={3.5}
            step={0.05}
            formatValue={(v) => `${v.toFixed(2)}×`}
            helpText="T&K (1992) 典型中位数 λ=2.25；λ=1.0 表示对盈亏完全对称"
            onChange={(v) => setParams((p) => ({ ...p, lambda: v }))}
          />
          <SliderControl
            id="sim08-alpha-beta"
            label="边际敏感度递减指数 α=β"
            value={params.alpha}
            min={0.5}
            max={1.1}
            step={0.02}
            formatValue={(v) => v.toFixed(2)}
            helpText="< 1 呈收益凹、损失凸的 S 型曲线；= 1 退化为线性"
            onChange={(v) => setParams((p) => ({ ...p, alpha: v, beta: v }))}
          />
          <SliderControl
            id="sim08-gamma-gain"
            label="收益概率扭曲 γ⁺"
            value={params.gammaGain}
            min={0.4}
            max={1.05}
            step={0.02}
            formatValue={(v) => v.toFixed(2)}
            helpText="γ⁺=0.61 高估极小概率(买彩票)、低估大概率(确定性效应)"
            onChange={(v) => setParams((p) => ({ ...p, gammaGain: v }))}
          />
          <SliderControl
            id="sim08-gamma-loss"
            label="损失概率扭曲 γ⁻"
            value={params.gammaLoss}
            min={0.4}
            max={1.05}
            step={0.02}
            formatValue={(v) => v.toFixed(2)}
            helpText="γ⁻=0.69 高估小概率灾祸(买保险)、低估大概率亏损"
            onChange={(v) => setParams((p) => ({ ...p, gammaLoss: v }))}
          />
        </div>

        {/* Phase-1 explicit lock bar */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.6rem',
            padding: '0.72rem 0.95rem',
            borderRadius: 'var(--radius-md)',
            background: phase1FourfoldObserved ? 'var(--accent-positive-soft)' : 'var(--accent-primary-soft)',
            border: `1px solid ${phase1FourfoldObserved ? 'var(--accent-positive-border)' : 'var(--accent-primary-border)'}`,
          }}
        >
          <div style={{ fontSize: '0.84rem', color: 'var(--ink-primary)' }}>
            {phase1FourfoldObserved ? (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent-positive)', fontWeight: 600 }}>
                <CheckCircle2 size={16} />
                阶段 1 已记录：四重风险反转已捕获！现在把 λ 调回 1.00、γ⁺/γ⁻ 调到 ≥ 0.95 恢复客观 EV。
              </span>
            ) : analysis.isFourfoldActive ? (
              <span>
                <strong>当前正处于四重反射状态：</strong>请先点击「阶段 1：锁定四重反转观测」按钮记录观测，再调回理性期望值！
              </span>
            ) : (
              <span>
                <strong>提示：</strong>先用典型参数（λ ≈ 2.25, γ &lt; 1）触发四象限反转并点击锁定。
              </span>
            )}
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={!analysis.isFourfoldActive || phase1FourfoldObserved}
            onClick={handleLockPhase1}
          >
            <Sparkles size={14} />
            <span>{phase1FourfoldObserved ? '阶段 1 已锁定' : '阶段 1：锁定四重反转观测'}</span>
          </button>
        </div>

        {/* Dual SVG Curves */}
        <div className="compare-grid">
          <div className="chart-frame">
            <div style={{ fontSize: '0.84rem', fontWeight: 700, marginBottom: '0.35rem', color: 'var(--ink-primary)' }}>
              1. S 型价值函数 v(x)：亏钱比赚钱痛 <span className="mono">{params.lambda.toFixed(2)}×</span>
            </div>
            <LineChartSvg
              series={valueSeries}
              horizontalGuides={valueGuides}
              yFormat={(v) => v.toFixed(0)}
              xLabels={(idx) => `${valueCurve[idx]?.x ?? 0}`}
              width={420}
              height={235}
              ariaLabel="前景理论 S 型价值函数曲线"
            />
            <div className="chart-legend">
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
                主观价值 v(x)
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--ink-muted)' }} />
                客观金额线
              </span>
            </div>
          </div>

          <div className="chart-frame">
            <div style={{ fontSize: '0.84rem', fontWeight: 700, marginBottom: '0.35rem', color: 'var(--ink-primary)' }}>
              2. 倒 S 概率权重 w(p)：小概率放大，大概率打折
            </div>
            <LineChartSvg
              series={weightSeries}
              yMin={0}
              yMax={100}
              yFormat={(v) => `${v.toFixed(0)}%`}
              xLabels={(idx) => `${((weightCurve[idx]?.p ?? 0) * 100).toFixed(0)}%`}
              width={420}
              height={235}
              ariaLabel="前景理论倒 S 形概率权重曲线"
            />
            <div className="chart-legend">
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                w⁺(p) 收益权重
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
                w⁻(p) 损失权重
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--ink-muted)' }} />
                客观 p
              </span>
            </div>
          </div>
        </div>

        {/* 4-Quadrant Status */}
        <div className="sim-metrics-grid">
          <MetricCard
            label="象限① 高概率收益 (P3)"
            value={analysis.gainHighProbRiskAverse ? '风险厌恶 (选稳)' : '风险偏好/中性'}
            hint="80% 人类选确定 +3000 (EV 3000 < 3200)"
            tone={analysis.gainHighProbRiskAverse ? 'warning' : 'positive'}
          />
          <MetricCard
            label="象限② 高概率损失 (P3')"
            value={analysis.lossHighProbRiskSeeking ? '风险寻求 (赌翻本)' : '风险厌恶 (止损)'}
            hint="92% 人类选 80% 亏 -4000 (EV -3200 < -3000)"
            tone={analysis.lossHighProbRiskSeeking ? 'danger' : 'positive'}
          />
          <MetricCard
            label="象限③ 极小概率收益 (P14)"
            value={analysis.gainLowProbRiskSeeking ? '风险寻求 (买彩票)' : '客观理性'}
            hint="72% 选 0.1% 赢 5000 胜过稳拿 5"
            tone={analysis.gainLowProbRiskSeeking ? 'warning' : 'positive'}
          />
          <MetricCard
            label="象限④ 极小概率损失 (P14')"
            value={analysis.lossLowProbRiskAverse ? '风险厌恶 (买保险)' : '客观理性'}
            hint="83% 宁愿稳付 5 保费躲避 0.1% 亏 5000"
            tone={analysis.lossLowProbRiskAverse ? 'warning' : 'positive'}
          />
        </div>

        {/* K&T 1979 Problems Table */}
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>K&amp;T (1979) 原论文实验题</th>
                <th className="num">实证多数选择</th>
                <th className="num">客观 EV 优胜项</th>
                <th className="num">当前模型主观选择</th>
                <th className="num">心里等价金额 CE (风险项 vs 稳健项)</th>
              </tr>
            </thead>
            <tbody>
              {analysis.problems.map((p) => {
                const divergesFromEv = p.chosenByProspect !== p.chosenByEv;
                return (
                  <tr key={p.problemId}>
                    <td>
                      <strong>{p.description}</strong>
                    </td>
                    <td className="num">{p.empiricalMajorityPct}% 人类</td>
                    <td className="num">
                      {p.chosenByEv === 'risky' ? p.riskyOption.label : p.sureOrSaferOption.label}
                    </td>
                    <td
                      className="num"
                      style={{
                        fontWeight: 700,
                        color: divergesFromEv ? 'var(--accent-danger)' : 'var(--accent-positive)',
                      }}
                    >
                      {p.chosenByProspect === 'risky' ? p.riskyOption.label : p.sureOrSaferOption.label}
                      {divergesFromEv ? ' (偏离EV)' : ' (符合EV)'}
                    </td>
                    <td className="num">
                      {p.riskyEval.certaintyEquivalent.toFixed(0)} vs {p.saferEval.certaintyEquivalent.toFixed(0)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="sim-insight">
          <Scale size={15} style={{ verticalAlign: '-2px', marginRight: '0.35rem' }} />
          <strong>阿莱悖论（Allais）实时诊断：</strong>
          {analysis.allaisReversalObserved
            ? '已触发经典阿莱偏好反转！在 Problem 3 中“确定拿 3000”碾压“80% 拿 4000”；把两项概率同除以 4 变成 Problem 4 后，确定性光环消失，大脑立刻倒向“20% 拿 4000”——这在传统线性期望效用理论（EUT）下是绝对自相矛盾的！（注：上表“心里等价金额 CE”指把这笔赌局换成“稳稳拿多少钱”才觉得心里等价。）'
            : '当前参数下 Problem 3 与 Problem 4 保持了尺度缩放一致性，不再出现确定性效应导致的阿莱反转。（“心里等价金额 CE”指把赌局换成稳稳到手的等价金额。）'}
        </div>

        <ChallengeCard
          courseSlug="probability-bayesian"
          lessonId="lesson-08-prospect-theory"
          challengeId="ch-08-trigger-fourfold-reversal"
          title="两阶段闯关：先捕获“四重风险反转”，再消除认知扭曲回归客观期望"
          goal="阶段 1：用典型前景理论参数（λ=2.25, γ⁺=0.61）同时观察到收益区厌恶确定性偏好 + 损失区赌翻本（四象限全激活），并点击「阶段 1：锁定四重反转观测」；阶段 2：将 λ 调回 1.00 (±0.10) 且 γ⁺/γ⁻ ≥ 0.95，让 Problem 3 与 3' 恢复与客观期望值 EV 一致的选择。"
          isSolved={challengeEval.isSolved}
          hint={
            !phase1FourfoldObserved
              ? '第一步先点击上方蓝框里的「阶段 1：锁定四重反转观测」按钮，记录下典型人类参数下的四重人格分裂！'
              : '阶段 1 已记录！现在点击上方「切至理性期望值 (λ=1.0, γ=1.0)」或手动把 λ 拉到 1.00、γ⁺ 与 γ⁻ 拉到 ≥ 0.95，亲眼看着“赌徒回本心态”和“确定性盲从”消失！'
          }
          insightSummary="人类并不是一成不变的“保守派”或“赌徒”——我们的大脑围绕“现状参考点”裂变成了四重人格：面对高概率收益胆小怕事（落袋为安），面对高概率亏损却红眼豪赌（死不割肉），面对极小概率暴富狂买彩票，面对极小概率灾祸乖乖买保险。认清参考点与概率扭曲，你才能在投资与止损中跳出情绪牢笼。"
          checklist={challengeEval.checklist}
          progressLabel={challengeEval.progressLabel}
          onResetChallenge={handleResetChallenge}
        />
      </div>
    </section>
  );
}
