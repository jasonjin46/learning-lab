import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Crosshair,
  Gauge,
  RefreshCw,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import {
  evaluateCalibrationAndCost,
  generateCalibrationDataset,
  runExtrapolationComparison,
  type CalibrationEvalResult,
  type ExtrapolationComparisonResult,
} from '../math/extrapolationCalibration';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { evaluateL10ExtrapolationCalibrationChallenge } from '../math/challenges';

type Sim10Tab = 'extrapolation' | 'calibration';
type ExtrapPresetId = 'clean_trend' | 'noisy_explosion' | 'nonlinear_trend' | 'custom';
type CalibPresetId = 'islp_default_naive' | 'scale_pos_trap' | 'overconfident_gbdt' | 'extreme_cost_9to1' | 'custom';

const LINEAR_LAMBDA_STEPS = [0.001, 0.01, 0.05, 0.2, 1, 5, 25, 100] as const;

interface ExtrapPreset {
  id: Exclude<ExtrapPresetId, 'custom'>;
  label: string;
  slope: number;
  nonlinearity: number;
  noiseStd: number;
  lambdaIdx: number;
}

const EXTRAP_PRESETS: ExtrapPreset[] = [
  {
    id: 'clean_trend',
    label: '干净线性趋势（平顶截断 vs linear_tree 救场）',
    slope: 1.8,
    nonlinearity: 0.6,
    noiseStd: 0.3,
    lambdaIdx: 2, // 0.05
  },
  {
    id: 'noisy_explosion',
    label: '高噪边界斜率爆炸（linear_tree 翻车反例！）',
    slope: 1.4,
    nonlinearity: 1.2,
    noiseStd: 3.0,
    lambdaIdx: 0, // 0.001
  },
  {
    id: 'nonlinear_trend',
    label: '强非线性波动 + 趋势（区间内树赢 / 外推树败）',
    slope: 1.2,
    nonlinearity: 3.0,
    noiseStd: 0.5,
    lambdaIdx: 3, // 0.2
  },
];

interface CalibPreset {
  id: Exclude<CalibPresetId, 'custom'>;
  label: string;
  temperature: number;
  scalePosWeight: number;
  threshold: number;
  costFnRatio: number;
}

const CALIB_PRESETS: CalibPreset[] = [
  {
    id: 'islp_default_naive',
    label: '校准良好但误用 t=0.50（ISLP Default 4:1 代价）',
    temperature: 1.0,
    scalePosWeight: 1.0,
    threshold: 0.5,
    costFnRatio: 4,
  },
  {
    id: 'scale_pos_trap',
    label: '开启 scale_pos_weight=10（AUC 纹丝不动 · 校准崩塌！）',
    temperature: 1.0,
    scalePosWeight: 10.0,
    threshold: 0.5,
    costFnRatio: 4,
  },
  {
    id: 'overconfident_gbdt',
    label: '晚停过拟合 Boosting（T=0.35 过度自信）',
    temperature: 0.35,
    scalePosWeight: 1.0,
    threshold: 0.2,
    costFnRatio: 4,
  },
  {
    id: 'extreme_cost_9to1',
    label: '9:1 极端漏报代价（最优阈值 t*=0.10）',
    temperature: 1.0,
    scalePosWeight: 1.0,
    threshold: 0.1,
    costFnRatio: 9,
  },
];

function formatNum(v: number, digits = 2): string {
  if (!Number.isFinite(v)) return '—';
  if (Math.abs(v) >= 1000) return v.toFixed(0);
  if (Math.abs(v) >= 100) return v.toFixed(1);
  return v.toFixed(digits);
}

function formatPct(v: number, digits = 1): string {
  if (!Number.isFinite(v)) return '—';
  return `${(v * 100).toFixed(digits)}%`;
}

function buildExtrapInsight(
  comp: ExtrapolationComparisonResult,
  slope: number,
  noiseStd: number,
  linearLambda: number,
): string {
  const { inDomainMetrics, outDomainMetrics, flatTreeModel, linearTreeModel } = comp;
  const rightLeaf = linearTreeModel.leaves[linearTreeModel.leaves.length - 1];
  const rightSlope = rightLeaf ? rightLeaf.slope : 0;
  const flatRightVal = flatTreeModel.predict(18);
  const flatLeftVal = flatTreeModel.predict(-4);
  const linExploded =
    outDomainMetrics.linearTreeMse > outDomainMetrics.treeMse * 1.15 &&
    outDomainMetrics.linearTreeMse > 25;

  if (linExploded && noiseStd >= 1.5) {
    return `双刃剑翻车现场！在高噪声（σ = ${noiseStd.toFixed(1)}）与极弱正则（linear_lambda = ${linearLambda}）下，linear_tree 最右边界叶（仅 ${rightLeaf?.sampleCount ?? 0} 个样本）被噪声带偏，拟合出了离谱的局部斜率 ${rightSlope.toFixed(2)}（真实趋势斜率仅 ${slope.toFixed(1)}）！结果它在外推区的 MSE（${formatNum(outDomainMetrics.linearTreeMse, 1)}）竟然比死板平顶截断的标准 GBDT（${formatNum(outDomainMetrics.treeMse, 1)}）还要惨！试着把「linear_lambda」往右拖到 5~25，看岭正则如何把发散的斜率拉回来。`;
  }

  if (inDomainMetrics.treeMse < inDomainMetrics.olsMse * 0.7 && outDomainMetrics.olsMse < outDomainMetrics.treeMse) {
    const linNote = linExploded
      ? `更戏剧性的是：哪怕噪声很小（σ = ${noiseStd.toFixed(1)}），强正弦波在右边界的局部下行弯折仍把 linear_tree 最右叶斜率带歪到了 ${rightSlope.toFixed(2)}（外推 MSE 反而飙到 ${formatNum(outDomainMetrics.linearTreeMse, 1)}）！`
      : '';
    return `最经典的“区间内 vs 区间外”反转：在训练区间 [0, 10] 内，因为存在强非线性波动，标准 GBDT（MSE ${formatNum(inDomainMetrics.treeMse, 2)}）大幅击败只会画直线的全局 OLS（MSE ${formatNum(inDomainMetrics.olsMse, 2)}）；但跨出 [0, 10] 外推后局势瞬间逆转——标准树僵硬平顶截断导致外推 MSE 飙升至 ${formatNum(outDomainMetrics.treeMse, 1)}，反被全局 OLS（${formatNum(outDomainMetrics.olsMse, 1)}）远远甩开！${linNote}这正是为什么趋势性业务必须先“去趋势/预测差分”再交给树模型。`;
  }

  if (linExploded) {
    return `边界斜率失真警报！即使噪声不算极端（σ = ${noiseStd.toFixed(1)}），边界叶局部弯曲与弱正则（linear_lambda = ${linearLambda}）仍让 linear_tree 最右叶估出失真斜率 ${rightSlope.toFixed(2)}（真实趋势 ${slope.toFixed(1)}），外推 MSE（${formatNum(outDomainMetrics.linearTreeMse, 1)}）反超平顶标准树（${formatNum(outDomainMetrics.treeMse, 1)}）。把「linear_lambda」调大可将斜率拉回稳健区间。`;
  }

  if (slope >= 0.8 && outDomainMetrics.linearTreeMse < outDomainMetrics.treeMse * 0.45) {
    return `平顶截断一目了然：在训练区间 [0, 10] 内，标准 GBDT（MSE ${formatNum(inDomainMetrics.treeMse, 2)}）紧贴数据，但一旦跨过历史边界，它右侧永远锁死在常数 ${flatRightVal.toFixed(1)}、左侧锁死在 ${flatLeftVal.toFixed(1)}（外推斜率严格 = 0.0000），导致外推 MSE 暴涨至 ${formatNum(outDomainMetrics.treeMse, 1)}！而分段线性树 linear_tree 在最右叶学到了接近真实的局部斜率 ${rightSlope.toFixed(2)}，将外推 MSE 压低至 ${formatNum(outDomainMetrics.linearTreeMse, 1)}。但切记：工程中绝不能把 linear_tree 当免费银弹——它不仅在高噪边界叶上容易斜率爆炸，还会在 LightGBM 中悄悄破坏 monotone_constraints！`;
  }

  return `当前训练区间 [0, 10] 内：标准 GBDT MSE = ${formatNum(inDomainMetrics.treeMse, 2)}，OLS = ${formatNum(inDomainMetrics.olsMse, 2)}，linear_tree = ${formatNum(inDomainMetrics.linearTreeMse, 2)}；越界外推区：标准 GBDT 严格平顶（斜率 0.0000，MSE = ${formatNum(outDomainMetrics.treeMse, 1)}），linear_tree 最右叶斜率为 ${rightSlope.toFixed(2)}（外推 MSE = ${formatNum(outDomainMetrics.linearTreeMse, 1)}）。试着分别切换上方三个预设，体验树模型外推与 linear_tree 的两面性！`;
}

function buildCalibInsight(
  res: CalibrationEvalResult,
  baseRes: CalibrationEvalResult,
  costFnRatio: number,
): string {
  const { temperature, scalePosWeight, auc, ece, brierScore, logLoss, confusion, optimalThreshold, optimalConfusion, meanPredictedProb, empiricalPositiveRate } = res;
  const empMinPt = res.thresholdSweep.reduce(
    (best, pt) => (pt.expectedCost < best.expectedCost ? pt : best),
    res.thresholdSweep[0],
  );
  const aucDiff = Math.abs(auc - baseRes.auc);

  if (scalePosWeight > 1.05) {
    return `高能震撼：当你把 scale_pos_weight 拉到 ${scalePosWeight.toFixed(1)}x 时，ROC AUC 依然死锁在 ${auc.toFixed(4)}（与基线差值 ${aucDiff.toFixed(4)}，绝对纹丝不动！）——因为正类加权只是把所有 log-odds 统一平移 +ln(${scalePosWeight.toFixed(1)}) = +${Math.log(scalePosWeight).toFixed(2)}，根本没改变任何样本排序！但它彻底摧毁了概率校准：真实违约率只有 ${formatPct(empiricalPositiveRate, 1)}，模型平均预测概率却虚高到 ${formatPct(meanPredictedProb, 1)}，ECE 从 ${baseRes.ece.toFixed(3)} 暴涨至 ${ece.toFixed(3)}（可靠性曲线整条沉到 45° 对角线下方），甚至连直接代入理论最优阈值 t* = ${optimalThreshold.toFixed(2)} 都失效了（右图最低代价点已被扭曲偏移至 t ≈ ${empMinPt.threshold.toFixed(2)}）！`;
  }

  if (temperature < 0.75) {
    return `Friedman Table 1 过度自信重现（T = ${temperature.toFixed(2)}）：模拟 Boosting 迭代轮数过多、把 log-odds 不断推向 ±∞ 的状态！注意看 AUC 卡片依然严格停在 ${auc.toFixed(4)}（纹丝不动），但可靠性曲线扭成了剧烈的 S 形——模型报 90% 时实际命中率远不到 90%，Log-Loss 从 ${baseRes.logLoss.toFixed(3)} 恶化到 ${logLoss.toFixed(3)}，ECE 涨到 ${ece.toFixed(3)}！这就是为什么不能只靠 Accuracy 或 AUC 决定早停，必须同时监控验证集 Log-Loss。`;
  }

  if (Math.abs(confusion.threshold - optimalThreshold) > 0.08) {
    return `校准良好（ECE = ${ece.toFixed(3)}，Brier = ${brierScore.toFixed(3)}），但你用错了决策阈值！当前漏报代价是误报的 ${costFnRatio.toFixed(1)} 倍，理论最优阈值应为 t* = 1/(1+${costFnRatio.toFixed(1)}) = ${optimalThreshold.toFixed(2)}。如果你死守当前阈值 t = ${confusion.threshold.toFixed(2)}，漏报率高达 ${formatPct(confusion.fnRate, 1)}（漏掉 ${confusion.fn} 例），期望代价 ${confusion.expectedCost.toFixed(3)}；点击「一键对齐理论最优 t*」立刻把期望代价压低至 ${optimalConfusion.expectedCost.toFixed(3)}（漏报率降至 ${formatPct(optimalConfusion.fnRate, 1)}）！`;
  }

  return `黄金解耦完美示范：上游模型保持原权重校准（T = ${temperature.toFixed(2)}, w₊ = ${scalePosWeight.toFixed(1)}, ECE = ${ece.toFixed(3)}，可靠性曲线紧贴 45° 对角线），下游直接按非对称代价比例 1 : ${costFnRatio.toFixed(1)} 设定贝叶斯最优阈值 t* = ${optimalThreshold.toFixed(2)}——期望代价贴近全局最低谷（${confusion.expectedCost.toFixed(3)}），既不靠 scale_pos_weight 破坏概率含义，又能把高代价漏报控制在最优区间！`;
}

function ExtrapolationChartSvg({
  comp,
  showOls,
  showFlat,
  showLinear,
}: {
  comp: ExtrapolationComparisonResult;
  showOls: boolean;
  showFlat: boolean;
  showLinear: boolean;
}) {
  const W = 760;
  const H = 344;
  const padL = 56;
  const padR = 24;
  const padT = 30;
  const padB = 40;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const xMin = -4;
  const xMax = 18;

  // Determine robust Y range anchored around yTrue & OLS & Flat tree so linear_tree blowup stays readable
  const anchorYs = [
    ...comp.evalCurve.map((pt) => pt.yTrue),
    ...comp.evalCurve.map((pt) => pt.olsPred),
    ...comp.evalCurve.map((pt) => pt.treePred),
    ...comp.trainPoints.map((pt) => pt.y),
  ];
  const anchorMin = Math.min(...anchorYs);
  const anchorMax = Math.max(...anchorYs);
  const anchorSpan = Math.max(6, anchorMax - anchorMin);

  // Include linearTree only within reasonable bounds before capping viewport
  const linVals = comp.evalCurve.map((pt) => pt.linearTreePred);
  const rawMinY = Math.min(anchorMin, Math.max(anchorMin - anchorSpan * 0.45, Math.min(...linVals)));
  const rawMaxY = Math.max(anchorMax, Math.min(anchorMax + anchorSpan * 0.45, Math.max(...linVals)));
  const yPad = Math.max(2, (rawMaxY - rawMinY) * 0.1);
  const yMin = rawMinY - yPad;
  const yMax = rawMaxY + yPad;

  const linearClipped =
    Math.min(...linVals) < yMin || Math.max(...linVals) > yMax;

  const toX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
  const toY = (y: number) => padT + (1 - (y - yMin) / (yMax - yMin)) * plotH;

  const buildPath = (getter: (pt: (typeof comp.evalCurve)[number]) => number) =>
    comp.evalCurve
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${toX(pt.x).toFixed(1)} ${toY(getter(pt)).toFixed(1)}`)
      .join(' ');

  const xTicks = [-4, 0, 5, 10, 14, 18];
  const yTicks = Array.from({ length: 6 }, (_, i) => yMin + (i / 5) * (yMax - yMin));
  const supLeftX = toX(comp.trainXMin);
  const supRightX = toX(comp.trainXMax);

  return (
    <svg
      className="chart-svg"
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label="外推平顶截断对比图：x 在 -4 到 18 区间内对比真实曲线、全局 OLS、标准 GBDT 与 linear_tree"
    >
      <defs>
        <clipPath id="sim10-extrap-clip">
          <rect x={padL} y={padT} width={plotW} height={plotH} />
        </clipPath>
      </defs>

      {/* Out-of-domain shaded red/rose bands */}
      <rect
        x={padL}
        y={padT}
        width={Math.max(0, supLeftX - padL)}
        height={plotH}
        fill="var(--accent-danger-soft)"
      />
      <rect
        x={supRightX}
        y={padT}
        width={Math.max(0, padL + plotW - supRightX)}
        height={plotH}
        fill="var(--accent-danger-soft)"
      />
      {/* In-domain subtle warm support band */}
      <rect
        x={supLeftX}
        y={padT}
        width={Math.max(0, supRightX - supLeftX)}
        height={plotH}
        fill="var(--accent-positive-soft)"
        opacity={0.75}
      />

      {/* Zone top labels */}
      <text
        x={(padL + supLeftX) / 2}
        y={padT - 10}
        textAnchor="middle"
        fontSize="10.5"
        fontWeight={700}
        fill="var(--accent-danger)"
      >
        左外推区 (x &lt; x_min)
      </text>
      <text
        x={(supLeftX + supRightX) / 2}
        y={padT - 10}
        textAnchor="middle"
        fontSize="11"
        fontWeight={700}
        fill="var(--accent-positive)"
      >
        训练数据支撑区间 [0, 10]（80 个样本）
      </text>
      <text
        x={(supRightX + padL + plotW) / 2}
        y={padT - 10}
        textAnchor="middle"
        fontSize="10.5"
        fontWeight={700}
        fill="var(--accent-danger)"
      >
        右侧外推盲区 (x &gt; x_max)
      </text>

      {/* Grid lines */}
      {yTicks.map((t, i) => (
        <g key={`y-${i}`}>
          <line
            x1={padL}
            y1={toY(t)}
            x2={padL + plotW}
            y2={toY(t)}
            stroke="var(--chart-grid)"
            strokeWidth={1}
            strokeDasharray="3 3"
          />
          <text
            x={padL - 8}
            y={toY(t) + 4}
            textAnchor="end"
            fontSize="10.5"
            fontFamily="var(--font-mono)"
            fill="var(--chart-label)"
          >
            {t.toFixed(0)}
          </text>
        </g>
      ))}
      {xTicks.map((t) => (
        <g key={`x-${t}`}>
          <line
            x1={toX(t)}
            y1={padT}
            x2={toX(t)}
            y2={padT + plotH}
            stroke="var(--chart-grid)"
            strokeWidth={1}
            strokeDasharray="3 3"
          />
          <text
            x={toX(t)}
            y={H - 16}
            textAnchor="middle"
            fontSize="10.5"
            fontFamily="var(--font-mono)"
            fill="var(--chart-label)"
          >
            x={t}
          </text>
        </g>
      ))}

      {/* Support boundary vertical dashed dividers */}
      <line
        x1={supLeftX}
        y1={padT}
        x2={supLeftX}
        y2={padT + plotH}
        stroke="var(--accent-positive)"
        strokeWidth={1.3}
        strokeDasharray="5 4"
      />
      <line
        x1={supRightX}
        y1={padT}
        x2={supRightX}
        y2={padT + plotH}
        stroke="var(--accent-positive)"
        strokeWidth={1.3}
        strokeDasharray="5 4"
      />

      {/* Clipped data & curves */}
      <g clipPath="url(#sim10-extrap-clip)">
        {/* Training scatter points */}
        {comp.trainPoints.map((pt, idx) => (
          <circle
            key={idx}
            cx={toX(pt.x)}
            cy={toY(pt.y)}
            r={3}
            fill="var(--chart-label)"
            opacity={0.48}
          />
        ))}

        {/* True underlying function */}
        <path
          d={buildPath((pt) => pt.yTrue)}
          fill="none"
          stroke="var(--ink-secondary)"
          strokeWidth={2}
          strokeDasharray="6 4"
        />

        {/* Global OLS */}
        {showOls && (
          <path
            d={buildPath((pt) => pt.olsPred)}
            fill="none"
            stroke="var(--accent-purple)"
            strokeWidth={2.2}
            strokeDasharray="2 3"
          />
        )}

        {/* Piecewise-linear tree */}
        {showLinear && (
          <path
            d={buildPath((pt) => pt.linearTreePred)}
            fill="none"
            stroke="var(--accent-positive)"
            strokeWidth={2.5}
          />
        )}

        {/* Standard Piecewise-Constant GBDT */}
        {showFlat && (
          <path
            d={buildPath((pt) => pt.treePred)}
            fill="none"
            stroke="var(--accent-danger)"
            strokeWidth={2.8}
          />
        )}
      </g>

      {/* Callout badge directly highlighting flat horizontal cliff */}
      {showFlat && (
        <g>
          {(() => {
            const flatY = Math.max(padT + 18, Math.min(padT + plotH - 18, toY(comp.flatTreeModel.predict(18))));
            return (
              <>
                <rect
                  x={supRightX + 12}
                  y={flatY - 24}
                  width={156}
                  height={20}
                  rx={5}
                  fill="var(--accent-danger)"
                />
                <text
                  x={supRightX + 90}
                  y={flatY - 10.5}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight={700}
                  fill="var(--badge-solid-fg)"
                >
                  标准树平顶截断 (斜率 = 0)
                </text>
              </>
            );
          })()}
        </g>
      )}

      {/* Badge if linear_tree exploded past viewport */}
      {showLinear && linearClipped && (
        <g>
          <rect x={padL + plotW - 196} y={padT + 8} width={188} height={22} rx={6} fill="var(--accent-warning)" />
          <text
            x={padL + plotW - 102}
            y={padT + 23}
            textAnchor="middle"
            fontSize="10.2"
            fontWeight={700}
            fill="var(--badge-solid-fg)"
          >
            ⚠ linear_tree 斜率发散冲出画面!
          </text>
        </g>
      )}

      {/* Plot border */}
      <rect
        x={padL}
        y={padT}
        width={plotW}
        height={plotH}
        fill="none"
        stroke="var(--chart-axis)"
        strokeWidth={1.2}
      />
    </svg>
  );
}

function ReliabilityDiagramSvg({ res }: { res: CalibrationEvalResult }) {
  const W = 380;
  const H = 310;
  const padL = 48;
  const padR = 20;
  const padT = 32;
  const padB = 46;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const toX = (p: number) => padL + Math.max(0, Math.min(1, p)) * plotW;
  const toY = (p: number) => padT + (1 - Math.max(0, Math.min(1, p))) * plotH;

  const nonEmpty = res.reliabilityBins.filter((b) => b.count > 0);
  const maxBinCount = Math.max(1, ...res.reliabilityBins.map((b) => b.count));

  const curvePath = nonEmpty
    .map((b, i) => `${i === 0 ? 'M' : 'L'} ${toX(b.meanConfidence).toFixed(1)} ${toY(b.meanAccuracy).toFixed(1)}`)
    .join(' ');

  const ticks = [0, 0.2, 0.4, 0.6, 0.8, 1.0];

  return (
    <svg
      className="chart-svg"
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label="10 分箱概率可靠性图：完美校准 45 度对角线 vs 实际预测校准曲线"
    >
      <text
        x={padL + plotW / 2}
        y={18}
        textAnchor="middle"
        fontSize="12"
        fontWeight={700}
        fill="var(--chart-label-strong)"
      >
        10 分箱可靠性图（Reliability Diagram）
      </text>

      {/* Grid & axes */}
      {ticks.map((t) => (
        <g key={t}>
          <line
            x1={padL}
            y1={toY(t)}
            x2={padL + plotW}
            y2={toY(t)}
            stroke="var(--chart-grid)"
            strokeWidth={1}
            strokeDasharray="3 3"
          />
          <line
            x1={toX(t)}
            y1={padT}
            x2={toX(t)}
            y2={padT + plotH}
            stroke="var(--chart-grid)"
            strokeWidth={1}
            strokeDasharray="3 3"
          />
          <text
            x={padL - 7}
            y={toY(t) + 3.5}
            textAnchor="end"
            fontSize="10"
            fontFamily="var(--font-mono)"
            fill="var(--chart-label)"
          >
            {(t * 100).toFixed(0)}%
          </text>
          <text
            x={toX(t)}
            y={padT + plotH + 15}
            textAnchor="middle"
            fontSize="10"
            fontFamily="var(--font-mono)"
            fill="var(--chart-label)"
          >
            {(t * 100).toFixed(0)}%
          </text>
        </g>
      ))}

      {/* Subtle sample density histogram along bottom */}
      {res.reliabilityBins.map((b) => {
        const barW = plotW / res.reliabilityBins.length - 2;
        const barH = (b.count / maxBinCount) * (plotH * 0.2);
        return (
          <rect
            key={`hist-${b.binIndex}`}
            x={toX(b.binStart) + 1}
            y={padT + plotH - barH}
            width={Math.max(2, barW)}
            height={barH}
            fill="var(--chart-axis)"
            opacity={0.48}
          />
        );
      })}

      {/* Perfect 45-degree diagonal */}
      <line
        x1={toX(0)}
        y1={toY(0)}
        x2={toX(1)}
        y2={toY(1)}
        stroke="var(--accent-positive)"
        strokeWidth={1.8}
        strokeDasharray="6 4"
      />
      <text
        x={toX(0.50)}
        y={toY(0.57)}
        fontSize="9.8"
        fontWeight={700}
        fill="var(--accent-positive)"
        transform={`rotate(-37 ${toX(0.50)} ${toY(0.57)})`}
      >
        完美校准线 (y = x)
      </text>

      {/* Calibration gap vertical connectors */}
      {nonEmpty.map((b) => (
        <line
          key={`gap-${b.binIndex}`}
          x1={toX(b.meanConfidence)}
          y1={toY(b.meanConfidence)}
          x2={toX(b.meanConfidence)}
          y2={toY(b.meanAccuracy)}
          stroke="var(--accent-danger)"
          strokeWidth={2}
          opacity={0.42}
        />
      ))}

      {/* Empirical calibration polyline */}
      {nonEmpty.length > 1 && (
        <path d={curvePath} fill="none" stroke="var(--accent-primary)" strokeWidth={2.5} />
      )}

      {/* Bin dots sized slightly by count */}
      {nonEmpty.map((b) => {
        const r = 3.2 + Math.min(4.2, Math.sqrt(b.count / 35));
        return (
          <circle
            key={`pt-${b.binIndex}`}
            cx={toX(b.meanConfidence)}
            cy={toY(b.meanAccuracy)}
            r={r}
            fill="var(--accent-primary)"
            stroke="var(--chart-surface)"
            strokeWidth={1.4}
          />
        );
      })}

      {/* Axis labels */}
      <text
        x={padL + plotW / 2}
        y={H - 8}
        textAnchor="middle"
        fontSize="10.5"
        fill="var(--ink-secondary)"
        fontWeight={600}
      >
        模型预测概率（箱内平均置信度）
      </text>
      <text
        x={14}
        y={padT + plotH / 2}
        textAnchor="middle"
        fontSize="10.5"
        fill="var(--ink-secondary)"
        fontWeight={600}
        transform={`rotate(-90 14 ${padT + plotH / 2})`}
      >
        实际正类发生频率
      </text>

      {/* ECE badge */}
      <rect x={padL + 8} y={padT + 8} width={118} height={22} rx={5} fill="var(--chart-surface)" stroke="var(--chart-axis)" />
      <text
        x={padL + 67}
        y={padT + 22.5}
        textAnchor="middle"
        fontSize="10.5"
        fontFamily="var(--font-mono)"
        fontWeight={700}
        fill={res.ece > 0.08 ? 'var(--accent-danger)' : res.ece > 0.035 ? 'var(--accent-warning)' : 'var(--accent-positive)'}
      >
        ECE = {res.ece.toFixed(4)}
      </text>

      <rect
        x={padL}
        y={padT}
        width={plotW}
        height={plotH}
        fill="none"
        stroke="var(--chart-axis)"
        strokeWidth={1.2}
      />
    </svg>
  );
}

function ThresholdCostSvg({ res }: { res: CalibrationEvalResult }) {
  const W = 380;
  const H = 310;
  const padL = 50;
  const padR = 20;
  const padT = 32;
  const padB = 46;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const costs = res.thresholdSweep.map((p) => p.expectedCost);
  const maxCost = Math.max(0.2, ...costs) * 1.12;
  const empMin = res.thresholdSweep.reduce(
    (best, pt) => (pt.expectedCost < best.expectedCost ? pt : best),
    res.thresholdSweep[0],
  );

  const toX = (t: number) => padL + Math.max(0, Math.min(1, t)) * plotW;
  const toY = (c: number) => padT + (1 - Math.max(0, Math.min(maxCost, c)) / maxCost) * plotH;

  const costPath = res.thresholdSweep
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${toX(pt.threshold).toFixed(1)} ${toY(pt.expectedCost).toFixed(1)}`)
    .join(' ');

  const xTicks = [0, 0.2, 0.4, 0.6, 0.8, 1.0];
  const yTicks = Array.from({ length: 5 }, (_, i) => (i / 4) * maxCost);

  const curX = toX(res.confusion.threshold);
  const curY = toY(res.confusion.expectedCost);
  const optX = toX(res.optimalThreshold);
  const optY = toY(res.optimalConfusion.expectedCost);
  const empMinX = toX(empMin.threshold);
  const empMinY = toY(empMin.expectedCost);

  const distortedShift = Math.abs(empMin.threshold - res.optimalThreshold) > 0.09;

  return (
    <svg
      className="chart-svg"
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label="阈值与期望错分代价曲线，标注理论最优阈值 t* 与当前人工决策阈值"
    >
      <text
        x={padL + plotW / 2}
        y={18}
        textAnchor="middle"
        fontSize="12"
        fontWeight={700}
        fill="var(--chart-label-strong)"
      >
        决策阈值 vs 期望业务代价曲线
      </text>

      {/* Grid */}
      {yTicks.map((t, i) => (
        <g key={`yc-${i}`}>
          <line
            x1={padL}
            y1={toY(t)}
            x2={padL + plotW}
            y2={toY(t)}
            stroke="var(--chart-grid)"
            strokeWidth={1}
            strokeDasharray="3 3"
          />
          <text
            x={padL - 7}
            y={toY(t) + 3.5}
            textAnchor="end"
            fontSize="10"
            fontFamily="var(--font-mono)"
            fill="var(--chart-label)"
          >
            {t.toFixed(2)}
          </text>
        </g>
      ))}
      {xTicks.map((t) => (
        <g key={`xc-${t}`}>
          <line
            x1={toX(t)}
            y1={padT}
            x2={toX(t)}
            y2={padT + plotH}
            stroke="var(--chart-grid)"
            strokeWidth={1}
            strokeDasharray="3 3"
          />
          <text
            x={toX(t)}
            y={padT + plotH + 15}
            textAnchor="middle"
            fontSize="10"
            fontFamily="var(--font-mono)"
            fill="var(--chart-label)"
          >
            {t.toFixed(1)}
          </text>
        </g>
      ))}

      {/* Naive 0.5 reference */}
      <line
        x1={toX(0.5)}
        y1={padT}
        x2={toX(0.5)}
        y2={padT + plotH}
        stroke="var(--ink-faint)"
        strokeWidth={1}
        strokeDasharray="2 3"
      />

      {/* Expected cost curve */}
      <path d={costPath} fill="none" stroke="var(--accent-warning)" strokeWidth={2.5} />

      {/* Theoretical optimal threshold t* vertical line */}
      <line
        x1={optX}
        y1={padT}
        x2={optX}
        y2={padT + plotH}
        stroke="var(--accent-positive)"
        strokeWidth={1.8}
        strokeDasharray="5 3"
      />
      <circle cx={optX} cy={optY} r={4.5} fill="var(--accent-positive)" stroke="var(--chart-surface)" strokeWidth={1.4} />

      {/* If uncalibrated, highlight empirical minimum shifted away from t* */}
      {distortedShift && (
        <g>
          <circle cx={empMinX} cy={empMinY} r={4.5} fill="var(--accent-purple)" stroke="var(--chart-surface)" strokeWidth={1.4} />
          <text
            x={Math.min(padL + plotW - 44, Math.max(padL + 44, empMinX))}
            y={Math.max(padT + 38, empMinY - 10)}
            textAnchor="middle"
            fontSize="9.5"
            fontWeight={700}
            fill="var(--accent-purple)"
          >
            失真谷底 t≈{empMin.threshold.toFixed(2)}
          </text>
        </g>
      )}

      {/* User current threshold marker */}
      <line
        x1={curX}
        y1={padT}
        x2={curX}
        y2={padT + plotH}
        stroke="var(--accent-danger)"
        strokeWidth={1.8}
      />
      <circle cx={curX} cy={curY} r={5.2} fill="var(--accent-danger)" stroke="var(--chart-surface)" strokeWidth={1.6} />

      {/* Top badges */}
      <rect
        x={padL + 8}
        y={padT + 7}
        width={136}
        height={21}
        rx={5}
        fill="var(--accent-positive-soft)"
        stroke="var(--accent-positive-border)"
      />
      <text
        x={padL + 76}
        y={padT + 21}
        textAnchor="middle"
        fontSize="10"
        fontFamily="var(--font-mono)"
        fontWeight={700}
        fill="var(--accent-positive)"
      >
        理论 t* = {res.optimalThreshold.toFixed(2)}
      </text>

      <rect
        x={padL + plotW - 134}
        y={padT + 7}
        width={126}
        height={21}
        rx={5}
        fill="var(--accent-danger-soft)"
        stroke="var(--accent-danger-border)"
      />
      <text
        x={padL + plotW - 71}
        y={padT + 21}
        textAnchor="middle"
        fontSize="10"
        fontFamily="var(--font-mono)"
        fontWeight={700}
        fill="var(--accent-danger)"
      >
        当前 t = {res.confusion.threshold.toFixed(2)}
      </text>

      {/* Axis labels */}
      <text
        x={padL + plotW / 2}
        y={H - 8}
        textAnchor="middle"
        fontSize="10.5"
        fill="var(--ink-secondary)"
        fontWeight={600}
      >
        分类判定阈值 t（p ≥ t 判为正类）
      </text>
      <text
        x={14}
        y={padT + plotH / 2}
        textAnchor="middle"
        fontSize="10.5"
        fill="var(--ink-secondary)"
        fontWeight={600}
        transform={`rotate(-90 14 ${padT + plotH / 2})`}
      >
        每样本平均错分代价
      </text>

      <rect
        x={padL}
        y={padT}
        width={plotW}
        height={plotH}
        fill="none"
        stroke="var(--chart-axis)"
        strokeWidth={1.2}
      />
    </svg>
  );
}

export function Sim10ExtrapolationCalibration() {
  const [activeTab, setActiveTab] = useState<Sim10Tab>('extrapolation');

  // Tab 1: Extrapolation state
  const [extrapPreset, setExtrapPreset] = useState<ExtrapPresetId>('clean_trend');
  const [slope, setSlope] = useState(1.8);
  const [nonlinearity, setNonlinearity] = useState(0.6);
  const [noiseStd, setNoiseStd] = useState(0.3);
  const [lambdaIdx, setLambdaIdx] = useState(2); // 0.05
  const [showOls, setShowOls] = useState(true);
  const [showFlat, setShowFlat] = useState(true);
  const [showLinear, setShowLinear] = useState(true);
  const [extrapSeed, setExtrapSeed] = useState(43);

  // Tab 2: Calibration & Asymmetric Cost state
  const [calibPreset, setCalibPreset] = useState<CalibPresetId>('islp_default_naive');
  const [temperature, setTemperature] = useState(1.0);
  const [scalePosWeight, setScalePosWeight] = useState(1.0);
  const [threshold, setThreshold] = useState(0.5);
  const [costFnRatio, setCostFnRatio] = useState(4.0);
  const [calibSeed, setCalibSeed] = useState(42);

  const linearLambda = LINEAR_LAMBDA_STEPS[lambdaIdx];

  const applyExtrapPreset = (cfg: ExtrapPreset) => {
    setExtrapPreset(cfg.id);
    setSlope(cfg.slope);
    setNonlinearity(cfg.nonlinearity);
    setNoiseStd(cfg.noiseStd);
    setLambdaIdx(cfg.lambdaIdx);
  };

  const applyCalibPreset = (cfg: CalibPreset) => {
    setCalibPreset(cfg.id);
    setTemperature(cfg.temperature);
    setScalePosWeight(cfg.scalePosWeight);
    setThreshold(cfg.threshold);
    setCostFnRatio(cfg.costFnRatio);
  };

  const extrapComp = useMemo(
    () =>
      runExtrapolationComparison({
        nTrain: 80,
        trainMin: 0,
        trainMax: 10,
        evalMin: -4,
        evalMax: 18,
        evalSteps: 111,
        slope,
        intercept: 1.0,
        nonlinearity,
        noiseStd,
        treeMaxDepth: 4,
        treeMinSamplesLeaf: 4,
        gbdtRounds: 20,
        gbdtLearningRate: 0.15,
        linearTreeMaxDepth: 3,
        linearTreeMinSamplesLeaf: 10,
        linearLambda,
        seed: extrapSeed,
      }),
    [slope, nonlinearity, noiseStd, linearLambda, extrapSeed],
  );

  const calibDataset = useMemo(
    () =>
      generateCalibrationDataset({
        n: 1500,
        priorLogit: -2.2,
        signalStd: 1.85,
        seed: calibSeed,
      }),
    [calibSeed],
  );

  const baseCalibRes = useMemo(
    () =>
      evaluateCalibrationAndCost(calibDataset.y, calibDataset.rawLogOdds, {
        temperature: 1.0,
        scalePosWeight: 1.0,
        threshold: 0.5,
        costFp: 1,
        costFn: costFnRatio,
        nBins: 10,
      }),
    [calibDataset, costFnRatio],
  );

  const calibRes = useMemo(
    () =>
      evaluateCalibrationAndCost(calibDataset.y, calibDataset.rawLogOdds, {
        temperature,
        scalePosWeight,
        threshold,
        costFp: 1,
        costFn: costFnRatio,
        nBins: 10,
        sweepPoints: 65,
      }),
    [calibDataset, temperature, scalePosWeight, threshold, costFnRatio],
  );

  const flatRightSlope = useMemo(() => {
    const p1 = extrapComp.flatTreeModel.predict(11);
    const p2 = extrapComp.flatTreeModel.predict(18);
    return (p2 - p1) / 7;
  }, [extrapComp]);

  const linearRightSlope = useMemo(() => {
    const leaves = extrapComp.linearTreeModel.leaves;
    return leaves.length > 0 ? leaves[leaves.length - 1].slope : 0;
  }, [extrapComp]);

  return (
    <section className="sim-card" aria-label="树模型外推盲区与概率校准成本实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 10 · EXTRAPOLATION &amp; CALIBRATION</span>
          <h3 className="sim-title">
            {activeTab === 'extrapolation'
              ? '外推“平顶截断”与 linear_tree 双刃剑实验室'
              : '概率校准、scale_pos_weight 扭曲与非对称决策死区沙盒'}
          </h3>
        </div>
        <div className="pill-group" role="tablist" aria-label="切换第 10 课实验模块">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'extrapolation'}
            className={`pill-btn ${activeTab === 'extrapolation' ? 'active' : ''}`}
            onClick={() => setActiveTab('extrapolation')}
          >
            <TrendingUp size={14} style={{ marginRight: 5, verticalAlign: '-2px' }} />
            1. 外推平顶截断与 linear_tree
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'calibration'}
            className={`pill-btn ${activeTab === 'calibration' ? 'active' : ''}`}
            onClick={() => setActiveTab('calibration')}
          >
            <Gauge size={14} style={{ marginRight: 5, verticalAlign: '-2px' }} />
            2. 校准失真与非对称代价阈值
          </button>
        </div>
      </div>

      <div className="sim-body">
        {activeTab === 'extrapolation' ? (
          <>
            <div
              style={{
                padding: '0.58rem 0.85rem',
                borderRadius: 'var(--radius-md)',
                background: 'var(--accent-primary-soft)',
                fontSize: '0.82rem',
                color: 'var(--ink-secondary)',
                lineHeight: 1.58,
              }}
            >
              <strong style={{ color: 'var(--accent-primary)' }}>动手试一试：</strong>
              所有模型都只在中间浅绿色的 <code>x ∈ [0, 10]</code> 上训练，却必须预测延伸到{' '}
              <code>[-4, 18]</code> 的红色外推区。先看默认剧本里红色<strong>标准 GBDT</strong>怎么撞上水平天花板；再点第二个预设「高噪边界斜率爆炸」，亲眼见识{' '}
              <code>linear_tree</code> 如何在弱正则下翻车比平顶还离谱！
            </div>

            {/* Presets + visibility toggles */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.55rem',
              }}
            >
              <div className="pill-group" role="group" aria-label="外推实验预设">
                {EXTRAP_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`pill-btn ${extrapPreset === p.id ? 'active' : ''}`}
                    onClick={() => applyExtrapPreset(p)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setExtrapSeed((s) => s + 1)}
              >
                <RefreshCw size={14} />
                <span>重采样训练点 (#{extrapSeed})</span>
              </button>
            </div>

            {/* Curve visibility toggles */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)' }}>
                图层显示：
              </span>
              <button
                type="button"
                className={`toggle-chip ${showFlat ? 'danger-on' : ''}`}
                onClick={() => setShowFlat((v) => !v)}
              >
                标准分段常数 GBDT
              </button>
              <button
                type="button"
                className={`toggle-chip ${showLinear ? 'positive-on' : ''}`}
                onClick={() => setShowLinear((v) => !v)}
              >
                分段线性树 (linear_tree)
              </button>
              <button
                type="button"
                className={`toggle-chip ${showOls ? 'on' : ''}`}
                onClick={() => setShowOls((v) => !v)}
              >
                全局线性回归 (OLS)
              </button>
            </div>

            {/* Sliders */}
            <div className="sim-controls-grid">
              <SliderControl
                id="sim10-slope"
                label="真实增长斜率 slope"
                value={slope}
                min={0}
                max={3.0}
                step={0.1}
                formatValue={(v) => v.toFixed(1)}
                helpText="y = slope·x + 1 + c·sin(x) + ε 中的长期斜率"
                onChange={(v) => {
                  setSlope(v);
                  setExtrapPreset('custom');
                }}
              />
              <SliderControl
                id="sim10-nonlin"
                label="非线性波动振幅 c·sin(x)"
                value={nonlinearity}
                min={0}
                max={3.5}
                step={0.1}
                formatValue={(v) => v.toFixed(1)}
                helpText="振幅越大，训练区间内树模型相对纯 OLS 优势越明显"
                onChange={(v) => {
                  setNonlinearity(v);
                  setExtrapPreset('custom');
                }}
              />
              <SliderControl
                id="sim10-noise"
                label="训练噪声标准差 σ"
                value={noiseStd}
                min={0}
                max={3.5}
                step={0.1}
                formatValue={(v) => v.toFixed(1)}
                helpText="调大噪声观察边界叶局部斜率如何失控发散"
                onChange={(v) => {
                  setNoiseStd(v);
                  setExtrapPreset('custom');
                }}
              />
              <SliderControl
                id="sim10-linlambda"
                label="叶内岭惩罚 linear_lambda"
                value={lambdaIdx}
                min={0}
                max={LINEAR_LAMBDA_STEPS.length - 1}
                step={1}
                formatValue={(idx) => `${LINEAR_LAMBDA_STEPS[idx]}`}
                helpText="越小外推越激进（易被噪声带飞），越大越收缩回水平常叶"
                onChange={(idx) => {
                  setLambdaIdx(idx);
                  setExtrapPreset('custom');
                }}
              />
            </div>

            {/* Extrapolation SVG */}
            <div className="chart-frame">
              <ExtrapolationChartSvg
                comp={extrapComp}
                showOls={showOls}
                showFlat={showFlat}
                showLinear={showLinear}
              />
              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--ink-secondary)' }} />
                  真实规律 y_true（虚线）
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
                  标准 GBDT（越界后严格平顶）
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                  分段线性树 linear_tree（叶内局部岭回归）
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-purple)' }} />
                  全局线性 OLS（点虚线）
                </span>
              </div>
            </div>

            {/* Metrics */}
            <div className="sim-metrics-grid">
              <MetricCard
                label="区间内 [0,10] MSE · 标准树 / OLS"
                value={`${formatNum(extrapComp.inDomainMetrics.treeMse)} / ${formatNum(extrapComp.inDomainMetrics.olsMse)}`}
                hint={`linear_tree 区间内 MSE: ${formatNum(extrapComp.inDomainMetrics.linearTreeMse)}`}
                tone={
                  extrapComp.inDomainMetrics.treeMse <= extrapComp.inDomainMetrics.olsMse
                    ? 'positive'
                    : 'neutral'
                }
              />
              <MetricCard
                label="外推区 MSE · 标准 GBDT"
                value={formatNum(extrapComp.outDomainMetrics.treeMse, 1)}
                hint={`右外推斜率严格 = ${Math.abs(flatRightSlope).toFixed(4)}`}
                tone={extrapComp.outDomainMetrics.treeMse > 15 ? 'danger' : 'warning'}
              />
              <MetricCard
                label="外推区 MSE · linear_tree"
                value={formatNum(extrapComp.outDomainMetrics.linearTreeMse, 1)}
                hint={`最右叶估计斜率 ${linearRightSlope.toFixed(2)}（真值 ${slope.toFixed(1)}）`}
                tone={
                  extrapComp.outDomainMetrics.linearTreeMse > extrapComp.outDomainMetrics.treeMse
                    ? 'danger'
                    : extrapComp.outDomainMetrics.linearTreeMse < 8
                      ? 'positive'
                      : 'warning'
                }
              />
              <MetricCard
                label="外推区 MSE · 全局 OLS"
                value={formatNum(extrapComp.outDomainMetrics.olsMse, 1)}
                hint={`全局估计斜率 ${extrapComp.olsModel.slope.toFixed(2)}`}
                tone={extrapComp.outDomainMetrics.olsMse < 10 ? 'positive' : 'neutral'}
              />
            </div>

            <div className="sim-insight">
              <strong>外推诊断解读：</strong>
              {buildExtrapInsight(extrapComp, slope, noiseStd, linearLambda)}
            </div>

            {/* Hard limits strip for LightGBM linear_tree=true */}
            <div
              style={{
                padding: '0.68rem 0.9rem',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--accent-danger-soft)',
                border: '1px solid var(--accent-danger-border)',
                fontSize: '0.79rem',
                color: 'var(--ink-secondary)',
                lineHeight: 1.58,
              }}
            >
              <strong style={{ color: 'var(--accent-danger)', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                <ShieldAlert size={14} />
                LightGBM 官方 <code>linear_tree=true</code> 五大硬约束 [Doc07-LGBM-Params, L789–811]：
              </strong>{' '}
              ① <strong>破坏单调约束</strong>（<code>monotone_constraints</code> 仅影响选分裂点，叶内线性模型不遵守！）；
              ② <strong>不支持 <code>regression_l1</code></strong>、<strong>不支持 CUDA / 分布式训练</strong>、<strong>不支持 <code>predict_contrib</code> (SHAP)</strong>；
              ③ 类别特征不进入叶内线性模型，首棵树仍为常数叶；
              ④ 禁止用 <code>0</code> 填缺失值（须用 <code>NaN</code>）且官方建议提前特征缩放；
              ⑤ 显著暴增内存占用。
            </div>
          </>
        ) : (
          <>
            <div
              style={{
                padding: '0.58rem 0.85rem',
                borderRadius: 'var(--radius-md)',
                background: 'var(--accent-primary-soft)',
                fontSize: '0.82rem',
                color: 'var(--ink-secondary)',
                lineHeight: 1.58,
              }}
            >
              <strong style={{ color: 'var(--accent-primary)' }}>必看名场面：</strong>
              这是一个含 1,500 名客户、真实违约率约 {formatPct(calibRes.empiricalPositiveRate, 1)}{' '}
              的校准二分类数据集。先盯紧下方第一张 <strong>ROC AUC 卡片</strong>，然后狠狠把{' '}
              <code>scale_pos_weight</code> 从 <code>1.0</code> 拖到 <code>10.0</code>——亲眼见证{' '}
              <strong>AUC 精确到小数点后 4 位一动不动</strong>，而左侧可靠性曲线却彻底沉底、期望校准误差 ECE 飙升爆炸！
            </div>

            {/* Presets + quick actions */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.55rem',
              }}
            >
              <div className="pill-group" role="group" aria-label="校准与成本预设">
                {CALIB_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`pill-btn ${calibPreset === p.id ? 'active' : ''}`}
                    onClick={() => applyCalibPreset(p)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                <button
                  type="button"
                  className="toggle-chip positive-on"
                  onClick={() => {
                    setThreshold(Number(calibRes.optimalThreshold.toFixed(2)));
                    setCalibPreset('custom');
                  }}
                >
                  <Crosshair size={14} />
                  <span>一键对齐理论最优 t* ({calibRes.optimalThreshold.toFixed(2)})</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setCalibSeed((s) => s + 1)}
                >
                  <RefreshCw size={14} />
                  <span>换一批客户 (#{calibSeed})</span>
                </button>
              </div>
            </div>

            {/* 4 interactive sliders */}
            <div className="sim-controls-grid">
              <SliderControl
                id="sim10-temp"
                label="过度自信程度 T（温度缩放，<1 越自负）"
                value={temperature}
                min={0.25}
                max={2.0}
                step={0.05}
                formatValue={(v) => `T = ${v.toFixed(2)}`}
                helpText="T < 1 过度自信（模拟晚停 GBDT）；T = 1 原版校准；T > 1 过度保守"
                onChange={(v) => {
                  setTemperature(v);
                  setCalibPreset('custom');
                }}
              />
              <SliderControl
                id="sim10-spw"
                label="正类加权 scale_pos_weight (w₊)"
                value={scalePosWeight}
                min={1}
                max={15}
                step={0.5}
                formatValue={(v) => `${v.toFixed(1)}x`}
                helpText={`施加 log-odds 平移 +ln(w₊) = +${Math.log(scalePosWeight).toFixed(2)}`}
                onChange={(v) => {
                  setScalePosWeight(v);
                  setCalibPreset('custom');
                }}
              />
              <SliderControl
                id="sim10-thresh"
                label="人工决策阈值 t"
                value={threshold}
                min={0.05}
                max={0.9}
                step={0.01}
                formatValue={(v) => v.toFixed(2)}
                helpText={`当前预测概率 ≥ ${threshold.toFixed(2)} 判定为违约/正类`}
                onChange={(v) => {
                  setThreshold(v);
                  setCalibPreset('custom');
                }}
              />
              <SliderControl
                id="sim10-costratio"
                label="漏报代价倍比 c_FN / c_FP"
                value={costFnRatio}
                min={1}
                max={10}
                step={0.5}
                formatValue={(v) => `${v.toFixed(1)} : 1`}
                helpText={`理论贝叶斯最优阈值 t* = 1/(1+${costFnRatio.toFixed(1)}) = ${calibRes.optimalThreshold.toFixed(2)}`}
                onChange={(v) => {
                  setCostFnRatio(v);
                  setCalibPreset('custom');
                }}
              />
            </div>

            {/* Side-by-Side Dual SVG Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))',
                gap: '0.85rem',
              }}
            >
              <div className="chart-frame">
                <ReliabilityDiagramSvg res={calibRes} />
              </div>
              <div className="chart-frame">
                <ThresholdCostSvg res={calibRes} />
              </div>
            </div>

            {/* Metrics */}
            <div className="sim-metrics-grid">
              <MetricCard
                label="ROC AUC（只看排序！）"
                value={calibRes.auc.toFixed(4)}
                hint={`原始基线 ${baseCalibRes.auc.toFixed(4)} · 差值 ${Math.abs(calibRes.auc - baseCalibRes.auc).toFixed(4)}`}
                tone="neutral"
              />
              <MetricCard
                label="ECE 期望校准误差"
                value={calibRes.ece.toFixed(4)}
                hint={`基线 ${baseCalibRes.ece.toFixed(4)}（越接近 0 越准）`}
                tone={calibRes.ece < 0.03 ? 'positive' : calibRes.ece > 0.09 ? 'danger' : 'warning'}
              />
              <MetricCard
                label="Log-Loss / Brier 分数"
                value={`${calibRes.logLoss.toFixed(3)} / ${calibRes.brierScore.toFixed(3)}`}
                hint={`基线 ${baseCalibRes.logLoss.toFixed(3)} / ${baseCalibRes.brierScore.toFixed(3)}`}
                tone={
                  calibRes.logLoss <= baseCalibRes.logLoss + 0.02
                    ? 'positive'
                    : calibRes.logLoss > baseCalibRes.logLoss + 0.15
                      ? 'danger'
                      : 'warning'
                }
              />
              <MetricCard
                label="平均预测概率 vs 真实正类率"
                value={`${formatPct(calibRes.meanPredictedProb, 1)} vs ${formatPct(calibRes.empiricalPositiveRate, 1)}`}
                hint="严重偏离 = 概率失真，不可直接算期望损失"
                tone={
                  Math.abs(calibRes.meanPredictedProb - calibRes.empiricalPositiveRate) < 0.03
                    ? 'positive'
                    : 'danger'
                }
              />
              <MetricCard
                label="当前漏报率 / 误报率 (FNR / FPR)"
                value={`${formatPct(calibRes.confusion.fnRate, 1)} / ${formatPct(calibRes.confusion.fpRate, 1)}`}
                hint={`抓到违约 ${calibRes.confusion.tp} · 漏网 ${calibRes.confusion.fn} · 误杀好人 ${calibRes.confusion.fp} · 放行 ${calibRes.confusion.tn}`}
                tone={calibRes.confusion.fnRate > 0.55 ? 'danger' : 'neutral'}
              />
              <MetricCard
                label="当前平均代价 vs 最优 t* 代价"
                value={`${calibRes.confusion.expectedCost.toFixed(3)} / ${calibRes.optimalConfusion.expectedCost.toFixed(3)}`}
                hint={`误报罚 1、漏报罚 ${costFnRatio.toFixed(1)}（越低越省钱）`}
                tone={
                  calibRes.confusion.expectedCost <= calibRes.optimalConfusion.expectedCost + 0.015
                    ? 'positive'
                    : 'warning'
                }
              />
            </div>

            <div className="sim-insight">
              <strong>校准与成本实时解读：</strong>
              {buildCalibInsight(calibRes, baseCalibRes, costFnRatio)}
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.45rem',
                padding: '0.62rem 0.85rem',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--accent-warning-soft)',
                border: '1px solid var(--accent-warning-border)',
                fontSize: '0.79rem',
                color: 'var(--ink-secondary)',
                lineHeight: 1.55,
              }}
            >
              <AlertTriangle size={15} style={{ color: 'var(--accent-warning)', flexShrink: 0, marginTop: 2 }} />
              <span>
                <strong style={{ color: 'var(--accent-warning)' }}>黄金解耦法则：</strong>
                上游用原始分布训练并监控验证集 <code>Log-Loss</code>（不要开 <code>is_unbalance</code> 或{' '}
                <code>scale_pos_weight</code> 污染概率，两者在 LightGBM 中也互斥）；下游直接拿校准好的后验概率套用{' '}
                <code>t* = c_FP / (c_FP + c_FN)</code> 做业务决策！
              </span>
            </div>
          </>
        )}

        {/* Guided Discovery Challenge (visible across both tabs) */}
        {(() => {
          const challengeEval = evaluateL10ExtrapolationCalibrationChallenge({
            extrapComp,
            linearLambda,
            calibRes,
          });
          return (
            <ChallengeCard
              courseSlug="ml-tree-models"
              lessonId="lesson-10-extrapolation-and-calibration"
              challengeId="ch-10-extrapolation-calibration"
              title="稳住 linear_tree 外推，并把非对称代价阈值调到 Bayes 最优 t*"
              goal={
                activeTab === 'extrapolation'
                  ? '左侧标准树在 x>10 外推平顶截断。保持稳健叶线性回归（λ ≥ 0.05）后，切到「② 概率校准与决策阈值」标签页，把默认 t=0.50 对齐理论最优阈值 t* = 1/(1+4) = 0.20（同时守住零权重污染）。'
                  : '请在不开启 scale_pos_weight 污染概率的前提下，保持良好概率校准（Brier ≤ 0.115, ECE < 0.030），并把人工判定阈值 t 调到最优 Bayes 谷底 t* 附近！'
              }
              isSolved={challengeEval.isSolved}
              checklist={challengeEval.checklist}
              progressLabel={challengeEval.progressLabel}
              hint="① 在外推页保持叶线性正则 λ ≥ 0.05（默认即满足）；② 切到「② 概率校准与决策阈值」页，保证 scale_pos_weight = 1.0 且温度 T = 1.0，把「人工判定阈值 t」向左拖到 0.20 附近。"
              insightSummary="全章两大终极铁律：① 树模型只切空间不做斜率外推，碰到趋势外推必须改用线性混合或 linear_tree；② 上游先保概率校准，下游再用贝叶斯成本比 t* = c_FP/(c_FP+c_FN) 调阈值——绝不拿 scale_pos_weight 乱搅原始概率！"
              onResetChallenge={() => {
                setActiveTab('extrapolation');
                setExtrapSeed(43);
                applyExtrapPreset(EXTRAP_PRESETS[0]);
                setCalibSeed(42);
                setCalibPreset('islp_default_naive');
                setTemperature(1.0);
                setScalePosWeight(1.0);
                setThreshold(0.5);
                setCostFnRatio(4.0);
              }}
            />
          );
        })()}
      </div>
    </section>
  );
}
