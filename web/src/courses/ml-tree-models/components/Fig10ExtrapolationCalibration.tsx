import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import {
  evaluateCalibrationAndCost,
  generateCalibrationDataset,
  runExtrapolationComparison,
} from '../math/extrapolationCalibration';

// Sub-engine A: Real 1D Extrapolation Comparison (train [0, 10], eval [-2, 18])
const extrap = runExtrapolationComparison({
  nTrain: 80,
  trainMin: 0,
  trainMax: 10,
  evalMin: -2,
  evalMax: 18,
  evalSteps: 101,
  slope: 1.8,
  intercept: 1.0,
  nonlinearity: 1.2,
  noiseStd: 0.6,
  treeMaxDepth: 4,
  treeMinSamplesLeaf: 4,
  gbdtRounds: 20,
  gbdtLearningRate: 0.15,
  linearTreeMaxDepth: 3,
  linearTreeMinSamplesLeaf: 10,
  linearLambda: 0.05,
  seed: 42,
});

// Sub-engine B: Real Calibration Reliability Diagram (w+ = 1 vs w+ = 8)
const calData = generateCalibrationDataset({
  n: 1200,
  priorLogit: -2.0,
  signalStd: 1.9,
  seed: 42,
});
const calBase = evaluateCalibrationAndCost(calData.y, calData.rawLogOdds, {
  scalePosWeight: 1.0,
  costFp: 1.0,
  costFn: 4.0,
  nBins: 10,
});
const calDistorted = evaluateCalibrationAndCost(calData.y, calData.rawLogOdds, {
  scalePosWeight: 8.0,
  costFp: 1.0,
  costFn: 4.0,
  nBins: 10,
});

function buildPolyline(pts: Array<[number, number]>): string {
  return pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}

export function Fig10ExtrapolationCalibration() {
  // ===== Figure 1: Extrapolation Curve Coordinates =====
  const eX0 = 64;
  const eX1 = 692;
  const eY0 = 46;
  const eY1 = 256;
  const xMin = -2;
  const xMax = 18;
  const yMin = -6;
  const yMax = 38;

  const mapEX = (x: number) => eX0 + ((x - xMin) / (xMax - xMin)) * (eX1 - eX0);
  const mapEY = (y: number) => {
    const clamped = Math.max(yMin, Math.min(yMax, y));
    return eY1 - ((clamped - yMin) / (yMax - yMin)) * (eY1 - eY0);
  };

  const truePts = buildPolyline(
    extrap.evalCurve.map((pt) => [mapEX(pt.x), mapEY(pt.yTrue)]),
  );
  const flatPts = buildPolyline(
    extrap.evalCurve.map((pt) => [mapEX(pt.x), mapEY(pt.treePred)]),
  );
  const linTreePts = buildPolyline(
    extrap.evalCurve.map((pt) => [mapEX(pt.x), mapEY(pt.linearTreePred)]),
  );

  const rightEnd = extrap.evalCurve[extrap.evalCurve.length - 1];
  const suppLeftX = mapEX(0);
  const suppRightX = mapEX(10);

  // ===== Figure 2: Reliability Diagram Coordinates =====
  const cX0 = 66;
  const cX1 = 408;
  const cY0 = 46;
  const cY1 = 258;
  const mapCX = (p: number) => cX0 + p * (cX1 - cX0);
  const mapCY = (p: number) => cY1 - p * (cY1 - cY0);

  const baseBins = calBase.reliabilityBins.filter((b) => b.count >= 8);
  const distBins = calDistorted.reliabilityBins.filter((b) => b.count >= 8);

  const baseRelPts = buildPolyline(
    baseBins.map((b) => [mapCX(b.meanConfidence), mapCY(b.meanAccuracy)]),
  );
  const distRelPts = buildPolyline(
    distBins.map((b) => [mapCX(b.meanConfidence), mapCY(b.meanAccuracy)]),
  );

  return (
    <FigureStack>
      {/* ===== FIGURE 1: Zero Extrapolation Cliff vs linear_tree ===== */}
      <FigureCard
        eyebrow="FIG 01 · ZERO EXTRAPOLATION CLIFF VS LINEAR TREE"
        title="标准树模型的越界平顶断崖（斜率 ≡ 0）vs linear_tree 分段线性外推"
        caption={`在训练区间 [0, 10] 内，标准 GBDT（区间内 MSE = ${extrap.inDomainMetrics.treeMse.toFixed(2)}）与 linear_tree（${extrap.inDomainMetrics.linearTreeMse.toFixed(2)}）均紧贴真实规律；一旦越界进入 (10, 18]，标准树锁死在最右叶常数（越界 MSE 飙至 ${extrap.outDomainMetrics.treeMse.toFixed(1)}），而 linear_tree 延续局部斜率（越界 MSE = ${extrap.outDomainMetrics.linearTreeMse.toFixed(1)}）。`}
        footnote="由 extrapolationCalibration.ts 实时拟合；开启 linear_tree=true 须留意高噪边界叶发散、破坏 monotone_constraints 及不支持 SHAP 等官方硬限制。"
      >
        <svg
          viewBox="0 0 720 328"
          role="img"
          aria-label="树模型零外推平顶截断与分段线性树外推曲线对比图"
        >
          <defs>
            <clipPath id="ml-f10a-clip">
              <rect x={eX0} y={eY0} width={eX1 - eX0} height={eY1 - eY0} />
            </clipPath>
          </defs>

          {/* Plot frame */}
          <rect
            x={eX0}
            y={eY0}
            width={eX1 - eX0}
            height={eY1 - eY0}
            rx={6}
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
          />

          {/* Shaded support vs extrapolation zones */}
          <rect
            x={suppLeftX}
            y={eY0}
            width={suppRightX - suppLeftX}
            height={eY1 - eY0}
            fill="var(--accent-positive-soft)"
            opacity={0.55}
          />
          <rect
            x={suppRightX}
            y={eY0}
            width={eX1 - suppRightX}
            height={eY1 - eY0}
            fill="var(--accent-danger-soft)"
            opacity={0.45}
          />
          <rect
            x={eX0}
            y={eY0}
            width={suppLeftX - eX0}
            height={eY1 - eY0}
            fill="var(--accent-danger-soft)"
            opacity={0.35}
          />

          {/* Top zone headers */}
          <text
            x={(suppLeftX + suppRightX) / 2}
            y={30}
            textAnchor="middle"
            fontSize={12}
            fontWeight={700}
            fill="var(--accent-positive)"
          >
            训练支撑区间 [0, 10]（内插精准）
          </text>
          <text
            x={(suppRightX + eX1) / 2}
            y={30}
            textAnchor="middle"
            fontSize={12}
            fontWeight={700}
            fill="var(--accent-danger)"
          >
            越界外推区 (10, 18]（标准树水平锁死）
          </text>

          {/* Grid lines */}
          {[0, 10, 20, 30].map((yv) => {
            const y = mapEY(yv);
            return (
              <g key={`ey-${yv}`}>
                <line
                  x1={eX0}
                  y1={y}
                  x2={eX1}
                  y2={y}
                  stroke={yv === 0 ? 'var(--chart-axis)' : 'var(--chart-grid)'}
                  strokeWidth={1}
                />
                <text x={eX0 - 8} y={y + 4} textAnchor="end" fontSize={11} fill="var(--chart-label)">
                  {yv}
                </text>
              </g>
            );
          })}

          {[-2, 0, 5, 10, 14, 18].map((xv) => {
            const x = mapEX(xv);
            const isBound = xv === 0 || xv === 10;
            return (
              <g key={`ex-${xv}`}>
                <line
                  x1={x}
                  y1={eY0}
                  x2={x}
                  y2={eY1}
                  stroke={isBound ? 'var(--accent-positive)' : 'var(--chart-grid)'}
                  strokeWidth={isBound ? 1.4 : 1}
                  strokeDasharray={isBound ? '5,3' : 'none'}
                />
                <text
                  x={x}
                  y={eY1 + 17}
                  textAnchor="middle"
                  fontSize={11}
                  fontWeight={isBound ? 700 : 400}
                  fill={isBound ? 'var(--accent-positive)' : 'var(--chart-label)'}
                >
                  x={xv}
                </text>
              </g>
            );
          })}

          {/* Clipped training scatter + curves */}
          <g clipPath="url(#ml-f10a-clip)">
            {extrap.trainPoints.map((pt, idx) => (
              <circle
                key={`tp-${idx}`}
                cx={mapEX(pt.x)}
                cy={mapEY(pt.y)}
                r={2.3}
                fill="var(--ink-muted)"
                opacity={0.45}
              />
            ))}
            <polyline
              fill="none"
              stroke="var(--ink-secondary)"
              strokeWidth={1.9}
              strokeDasharray="6,4"
              points={truePts}
            />
            <polyline
              fill="none"
              stroke="var(--accent-primary)"
              strokeWidth={2.5}
              points={linTreePts}
            />
            <polyline
              fill="none"
              stroke="var(--accent-danger)"
              strokeWidth={2.8}
              points={flatPts}
            />
          </g>

          {/* Right-edge annotations at x = 18 */}
          <circle cx={mapEX(rightEnd.x)} cy={mapEY(rightEnd.yTrue)} r={3.6} fill="var(--ink-secondary)" />
          <circle cx={mapEX(rightEnd.x)} cy={mapEY(rightEnd.linearTreePred)} r={4} fill="var(--accent-primary)" />
          <circle cx={mapEX(rightEnd.x)} cy={mapEY(rightEnd.treePred)} r={4.2} fill="var(--accent-danger)" />

          {/* Flat cliff annotation box */}
          <rect
            x={mapEX(11.3)}
            y={mapEY(rightEnd.treePred) + 14}
            width={220}
            height={42}
            rx={6}
            fill="var(--bg-surface)"
            stroke="var(--accent-danger-border)"
          />
          <text
            x={mapEX(11.3) + 110}
            y={mapEY(rightEnd.treePred) + 31}
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
            fill="var(--accent-danger)"
          >
            标准 GBDT 水平断崖：∂f̂/∂x ≡ 0
          </text>
          <text
            x={mapEX(11.3) + 110}
            y={mapEY(rightEnd.treePred) + 47}
            textAnchor="middle"
            fontSize={10.5}
            fill="var(--ink-secondary)"
          >
            x = 18 预测锁死 {rightEnd.treePred.toFixed(1)}（真值 {rightEnd.yTrue.toFixed(1)}）
          </text>

          {/* linear_tree callout */}
          <text
            x={mapEX(17.7)}
            y={mapEY(rightEnd.linearTreePred) - 10}
            textAnchor="end"
            fontSize={11}
            fontWeight={700}
            fill="var(--accent-primary)"
          >
            linear_tree 延续斜率 → {rightEnd.linearTreePred.toFixed(1)}
          </text>

          {/* Axis labels */}
          <text x={(eX0 + eX1) / 2} y={291} textAnchor="middle" fontSize={12} fontWeight={600} fill="var(--ink-secondary)">
            输入特征 x（训练样本严格落在 [0, 10]）
          </text>
          <text
            x={18}
            y={(eY0 + eY1) / 2}
            textAnchor="middle"
            fontSize={11}
            fill="var(--ink-muted)"
            transform={`rotate(-90, 18, ${(eY0 + eY1) / 2})`}
          >
            预测目标 y
          </text>

          {/* Bottom legend strip */}
          <g transform="translate(86, 305)">
            <line x1={0} y1={8} x2={22} y2={8} stroke="var(--ink-secondary)" strokeWidth={2} strokeDasharray="5,3" />
            <text x={28} y={12} fontSize={11} fill="var(--ink-primary)">真实规律 y = 1.8x + 1 + 1.2sin(x)</text>
            <line x1={228} y1={8} x2={250} y2={8} stroke="var(--accent-danger)" strokeWidth={2.8} />
            <text x={256} y={12} fontSize={11} fontWeight={600} fill="var(--accent-danger)">标准分段常数 GBDT</text>
            <line x1={382} y1={8} x2={404} y2={8} stroke="var(--accent-primary)" strokeWidth={2.5} />
            <text x={410} y={12} fontSize={11} fontWeight={600} fill="var(--accent-primary)">linear_tree 分段线性树</text>
          </g>
        </svg>
      </FigureCard>

      {/* ===== FIGURE 2: Reliability Diagram & scale_pos_weight AUC Invariance ===== */}
      <FigureCard
        eyebrow="FIG 02 · RELIABILITY DIAGRAM & SCALE_POS_WEIGHT DISTORTION"
        title="概率校准可靠性曲线：scale_pos_weight = 8 保持 AUC 纹丝不动，却将概率整体推离对角线"
        caption={`在正类率 ${(calBase.empiricalPositiveRate * 100).toFixed(1)}% 的测试集上，将正类权重调至 w₊ = 8（log-odds 平移 +ln 8 ≈ +2.08）：ROC AUC 严格停在 ${calBase.auc.toFixed(4)}（零变化），但 ECE 从 ${calBase.ece.toFixed(3)} 恶化至 ${calDistorted.ece.toFixed(3)}，平均预测概率被系统性虚高至 ${(calDistorted.meanPredictedProb * 100).toFixed(1)}%。`}
        footnote="由 extrapolationCalibration.ts 实时评估（n=1,200）；上游应保持未加权校准概率，下游按 t* = c_FP / (c_FP + c_FN) 解耦决策。"
      >
        <svg
          viewBox="0 0 720 332"
          role="img"
          aria-label="概率校准可靠性曲线与指标对照：scale_pos_weight 扭曲校准而保持 ROC AUC 不变"
        >
          {/* Left Panel: Reliability Diagram */}
          <rect
            x={cX0}
            y={cY0}
            width={cX1 - cX0}
            height={cY1 - cY0}
            rx={6}
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
          />
          <text
            x={(cX0 + cX1) / 2}
            y={26}
            textAnchor="middle"
            fontSize={12.5}
            fontWeight={700}
            fill="var(--ink-primary)"
          >
            可靠性曲线（Reliability Diagram）
          </text>

          {/* Grid & ticks */}
          {[0, 0.25, 0.5, 0.75, 1.0].map((v) => {
            const x = mapCX(v);
            const y = mapCY(v);
            return (
              <g key={`cg-${v}`}>
                <line x1={cX0} y1={y} x2={cX1} y2={y} stroke="var(--chart-grid)" strokeWidth={1} />
                <line x1={x} y1={cY0} x2={x} y2={cY1} stroke="var(--chart-grid)" strokeWidth={1} />
                <text x={cX0 - 8} y={y + 4} textAnchor="end" fontSize={10.5} fill="var(--chart-label)">
                  {v.toFixed(2)}
                </text>
                <text x={x} y={cY1 + 16} textAnchor="middle" fontSize={10.5} fill="var(--chart-label)">
                  {v.toFixed(2)}
                </text>
              </g>
            );
          })}

          {/* 45-degree perfect calibration diagonal */}
          <line
            x1={mapCX(0)}
            y1={mapCY(0)}
            x2={mapCX(1)}
            y2={mapCY(1)}
            stroke="var(--ink-muted)"
            strokeWidth={1.6}
            strokeDasharray="6,4"
          />
          <text
            x={mapCX(0.64)}
            y={mapCY(0.72)}
            fontSize={10.5}
            fontWeight={600}
            fill="var(--ink-muted)"
            transform={`rotate(-31, ${mapCX(0.64)}, ${mapCY(0.72)})`}
          >
            完美校准 45° 对角线
          </text>

          {/* Calibrated curve (w+ = 1) */}
          <polyline
            fill="none"
            stroke="var(--accent-positive)"
            strokeWidth={2.7}
            points={baseRelPts}
          />
          {baseBins.map((b) => (
            <circle
              key={`bb-${b.binIndex}`}
              cx={mapCX(b.meanConfidence)}
              cy={mapCY(b.meanAccuracy)}
              r={4}
              fill="var(--accent-positive)"
              stroke="var(--bg-surface)"
              strokeWidth={1.4}
            />
          ))}

          {/* Distorted curve (w+ = 8) */}
          <polyline
            fill="none"
            stroke="var(--accent-danger)"
            strokeWidth={2.7}
            points={distRelPts}
          />
          {distBins.map((b) => (
            <circle
              key={`db-${b.binIndex}`}
              cx={mapCX(b.meanConfidence)}
              cy={mapCY(b.meanAccuracy)}
              r={4}
              fill="var(--accent-danger)"
              stroke="var(--bg-surface)"
              strokeWidth={1.4}
            />
          ))}

          {/* Annotation arrow showing downward push below diagonal */}
          <rect
            x={mapCX(0.45)}
            y={mapCY(0.28)}
            width={176}
            height={42}
            rx={6}
            fill="var(--accent-danger-soft)"
            stroke="var(--accent-danger-border)"
          />
          <text x={mapCX(0.45) + 88} y={mapCY(0.28) + 17} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--accent-danger)">
            scale_pos_weight = 8 严重高估
          </text>
          <text x={mapCX(0.45) + 88} y={mapCY(0.28) + 33} textAnchor="middle" fontSize={10} fill="var(--ink-secondary)">
            预测概率远高于真实发生率
          </text>

          {/* Axis labels */}
          <text x={(cX0 + cX1) / 2} y={295} textAnchor="middle" fontSize={11.5} fontWeight={600} fill="var(--ink-secondary)">
            箱内平均预测概率（Mean Predicted Prob）
          </text>
          <text
            x={18}
            y={(cY0 + cY1) / 2}
            textAnchor="middle"
            fontSize={11}
            fill="var(--ink-muted)"
            transform={`rotate(-90, 18, ${(cY0 + cY1) / 2})`}
          >
            实际正类频率
          </text>

          {/* Right Panel: Live Computed Metrics Comparison */}
          <rect
            x={434}
            y={46}
            width={270}
            height={212}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
          />
          <text x={569} y={69} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="var(--ink-primary)">
            排序指标 vs 校准指标实测对照
          </text>
          <line x1={448} y1={79} x2={690} y2={79} stroke="var(--border-subtle)" />

          <text x={450} y={98} fontSize={11} fontWeight={700} fill="var(--ink-muted)">指标</text>
          <text x={596} y={98} textAnchor="end" fontSize={11} fontWeight={700} fill="var(--accent-positive)">w₊ = 1（原版）</text>
          <text x={688} y={98} textAnchor="end" fontSize={11} fontWeight={700} fill="var(--accent-danger)">w₊ = 8（加权）</text>

          {/* Highlighted AUC row */}
          <rect x={444} y={107} width={250} height={24} rx={5} fill="var(--accent-warning-soft)" />
          <text x={450} y={123} fontSize={11} fontWeight={700} fill="var(--ink-primary)">ROC AUC</text>
          <text x={596} y={123} textAnchor="end" fontSize={11.5} fontWeight={700} fontFamily="var(--font-mono)" fill="var(--accent-positive)">
            {calBase.auc.toFixed(4)}
          </text>
          <text x={688} y={123} textAnchor="end" fontSize={11.5} fontWeight={700} fontFamily="var(--font-mono)" fill="var(--accent-warning)">
            {calDistorted.auc.toFixed(4)}（不变）
          </text>

          {[
            {
              lbl: 'ECE 校准误差',
              v1: calBase.ece.toFixed(4),
              v2: calDistorted.ece.toFixed(4),
              y: 150,
            },
            {
              lbl: 'Brier Score',
              v1: calBase.brierScore.toFixed(4),
              v2: calDistorted.brierScore.toFixed(4),
              y: 174,
            },
            {
              lbl: 'Log-Loss',
              v1: calBase.logLoss.toFixed(4),
              v2: calDistorted.logLoss.toFixed(4),
              y: 198,
            },
            {
              lbl: '平均预测概率',
              v1: `${(calBase.meanPredictedProb * 100).toFixed(1)}%`,
              v2: `${(calDistorted.meanPredictedProb * 100).toFixed(1)}%`,
              y: 222,
            },
          ].map((row) => (
            <g key={row.lbl}>
              <text x={450} y={row.y} fontSize={11} fontWeight={600} fill="var(--ink-secondary)">
                {row.lbl}
              </text>
              <text x={596} y={row.y} textAnchor="end" fontSize={11.5} fontFamily="var(--font-mono)" fill="var(--accent-positive)">
                {row.v1}
              </text>
              <text x={688} y={row.y} textAnchor="end" fontSize={11.5} fontWeight={700} fontFamily="var(--font-mono)" fill="var(--accent-danger)">
                {row.v2}
              </text>
            </g>
          ))}

          <line x1={448} y1={234} x2={690} y2={234} stroke="var(--border-subtle)" />
          <text x={569} y={250} textAnchor="middle" fontSize={10.5} fill="var(--ink-muted)">
            样本真实正类率 = {(calBase.empiricalPositiveRate * 100).toFixed(1)}%
          </text>

          {/* Bottom decision decoupling banner */}
          <rect
            x={434}
            y={266}
            width={270}
            height={54}
            rx={8}
            fill="var(--accent-positive-soft)"
            stroke="var(--accent-positive-border)"
          />
          <text x={569} y={282} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--accent-positive)">
            正确解耦：上游保校准 + 下游设阈值 t*
          </text>
          <text x={569} y={298} textAnchor="middle" fontSize={10.5} fontFamily="var(--font-mono)" fill="var(--ink-secondary)">
            t* = c_FP / (c_FP + c_FN)
          </text>
          <text x={569} y={313} textAnchor="middle" fontSize={10} fontFamily="var(--font-mono)" fill="var(--ink-muted)">
            漏报:误报 4:1 → 0.20  |  9:1 → 0.10
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
