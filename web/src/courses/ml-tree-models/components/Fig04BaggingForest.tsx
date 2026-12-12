import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import { baggingVariance, theoreticalOobRate } from '../math/baggingForest';

const OOB_ASYMPTOTIC = Math.exp(-1); // 0.367879...
const INBAG_ASYMPTOTIC = 1 - OOB_ASYMPTOTIC; // 0.632121...
const OOB_N100 = theoreticalOobRate(100); // 0.366032...

// Exact variance curves for B = 1..200 (normalized by single-tree variance sigma^2 = 1)
const B_VALUES = [
  1, 2, 3, 4, 5, 6, 8, 10, 15, 20, 30, 40, 50, 75, 100, 125, 150, 175, 200,
];

const curveHighRho = B_VALUES.map((B) => ({
  B,
  v: baggingVariance(1.0, 0.75, B),
}));
const curveLowRho = B_VALUES.map((B) => ({
  B,
  v: baggingVariance(1.0, 0.25, B),
}));
const curveIndep = B_VALUES.map((B) => ({
  B,
  v: baggingVariance(1.0, 0.0, B),
}));

function buildPolyline(pts: Array<[number, number]>): string {
  return pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}

export function Fig04BaggingForest() {
  // ===== Figure 2 Plot Coordinates =====
  const pX0 = 66;
  const pX1 = 496;
  const pY0 = 42;
  const pY1 = 256;
  const mapBX = (b: number) => pX0 + ((b - 1) / (200 - 1)) * (pX1 - pX0);
  const mapVY = (v: number) => pY1 - (v / 1.05) * (pY1 - pY0);

  const highRhoPts = buildPolyline(
    curveHighRho.map((pt) => [mapBX(pt.B), mapVY(pt.v)]),
  );
  const lowRhoPts = buildPolyline(
    curveLowRho.map((pt) => [mapBX(pt.B), mapVY(pt.v)]),
  );
  const indepPts = buildPolyline(
    curveIndep.map((pt) => [mapBX(pt.B), mapVY(pt.v)]),
  );

  const vBag10 = baggingVariance(1.0, 0.75, 10);
  const vBag50 = baggingVariance(1.0, 0.75, 50);
  const vBag200 = baggingVariance(1.0, 0.75, 200);
  const vRf10 = baggingVariance(1.0, 0.25, 10);
  const vRf50 = baggingVariance(1.0, 0.25, 50);
  const vRf200 = baggingVariance(1.0, 0.25, 200);

  const treeRows = [
    { label: '自助样本 D*¹', splitFeat: '抽 m = √p → 切 X₂', y: 46 },
    { label: '自助样本 D*²', splitFeat: '抽 m = √p → 切 X₅', y: 124 },
    { label: '自助样本 D*ᴮ', splitFeat: '抽 m = √p → 切 X₃', y: 202 },
  ];

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 01 · BOOTSTRAP OOB & RANDOM SUBSPACE ARCHITECTURE"
        title="Bootstrap 有放回采样（63.2% 入袋 / 36.8% OOB）与随机森林去相关架构"
        caption={`每次有放回抽取 n 个样本，单样本落入袋外的精确概率为 (1−1/n)ⁿ（n=100 为 ${(OOB_N100 * 100).toFixed(2)}%，极限 e⁻¹ ≈ ${(OOB_ASYMPTOTIC * 100).toFixed(1)}%）。随机森林在每个分裂节点仅随机开放 m = √p（或 p/3）个候选特征，屏蔽 (p−m)/p 比例的强主导特征，强迫各树走不同分叉以降低树间相关性。`}
        footnote="出处：ISLP §5.2、§8.2.1–8.2.2；分类场景优先汇总平均概率而非多数硬投票（ISLP Ch.8 Ex.5）。"
      >
        <svg
          viewBox="0 0 720 332"
          role="img"
          aria-label="Bootstrap 有放回采样与随机森林每节点随机抽特征架构图"
        >
          <defs>
            <marker
              id="ml-f04a-arrow"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--ink-muted)" />
            </marker>
            <marker
              id="ml-f04a-arrow-warn"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--accent-warning)" />
            </marker>
          </defs>

          {/* Column Headers */}
          <text x={74} y={24} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--ink-primary)">
            1. 原始训练集 D
          </text>
          <text x={246} y={24} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--ink-primary)">
            2. 有放回 Bootstrap 抽样
          </text>
          <text x={442} y={24} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--ink-primary)">
            3. 深树节点随机抽 m 特征
          </text>
          <text x={632} y={24} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--ink-primary)">
            4. 并行聚合与 OOB 体检
          </text>

          {/* Col 1: Original Dataset D */}
          <rect
            x={16}
            y={76}
            width={116}
            height={146}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
            strokeWidth={1.5}
          />
          <text x={74} y={102} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="var(--ink-primary)">
            n 行 × p 列
          </text>
          {/* Mini matrix cells */}
          {[0, 1, 2, 3].map((row) => (
            <g key={`mat-${row}`}>
              <rect
                x={28}
                y={114 + row * 19}
                width={92}
                height={13}
                rx={3}
                fill={row === 0 ? 'var(--accent-danger-soft)' : 'var(--bg-subtle)'}
                stroke={row === 0 ? 'var(--accent-danger-border)' : 'var(--border-subtle)'}
              />
              <text
                x={74}
                y={124 + row * 19}
                textAnchor="middle"
                fontSize={10.5}
                fill={row === 0 ? 'var(--accent-danger)' : 'var(--ink-secondary)'}
              >
                {row === 0 ? '含强主导特征 X₁' : `样本与特征子集 ${row}`}
              </text>
            </g>
          ))}
          <text x={74} y={210} textAnchor="middle" fontSize={11} fill="var(--ink-muted)">
            重复抽满 n 次 / 树
          </text>

          {/* Parallel Bootstrap Rows + Trees */}
          {treeRows.map((row, idx) => {
            const cy = row.y + 30;
            return (
              <g key={row.label}>
                {/* Arrow from D to Bootstrap */}
                <path
                  d={`M 134 149 C 150 149, 152 ${cy}, 168 ${cy}`}
                  fill="none"
                  stroke="var(--ink-muted)"
                  strokeWidth={1.35}
                  markerEnd="url(#ml-f04a-arrow)"
                />

                {/* Col 2: Bootstrap Split Bar Card */}
                <rect
                  x={172}
                  y={row.y}
                  width={150}
                  height={60}
                  rx={8}
                  fill="var(--bg-surface)"
                  stroke="var(--border-subtle)"
                />
                <text x={182} y={row.y + 18} fontSize={11.5} fontWeight={700} fill="var(--ink-primary)">
                  {row.label}
                </text>
                {/* 63.2% In-bag + 36.8% OOB bar */}
                <rect
                  x={182}
                  y={row.y + 26}
                  width={82}
                  height={22}
                  rx={4}
                  fill="var(--accent-primary-soft)"
                  stroke="var(--accent-primary-border)"
                />
                <text
                  x={223}
                  y={row.y + 41}
                  textAnchor="middle"
                  fontSize={10.5}
                  fontWeight={700}
                  fill="var(--accent-primary)"
                >
                  {(INBAG_ASYMPTOTIC * 100).toFixed(1)}% 入袋
                </text>
                <rect
                  x={266}
                  y={row.y + 26}
                  width={48}
                  height={22}
                  rx={4}
                  fill="var(--accent-warning-soft)"
                  stroke="var(--accent-warning-border)"
                />
                <text
                  x={290}
                  y={row.y + 41}
                  textAnchor="middle"
                  fontSize={10.5}
                  fontWeight={700}
                  fill="var(--accent-warning)"
                >
                  OOB
                </text>

                {/* Arrow to Tree */}
                <line
                  x1={322}
                  y1={cy}
                  x2={356}
                  y2={cy}
                  stroke="var(--ink-muted)"
                  strokeWidth={1.35}
                  markerEnd="url(#ml-f04a-arrow)"
                />

                {/* Col 3: Deep Tree with random feature masking */}
                <rect
                  x={360}
                  y={row.y}
                  width={166}
                  height={60}
                  rx={8}
                  fill="var(--bg-surface)"
                  stroke="var(--accent-positive-border)"
                />
                {/* Tiny tree glyph */}
                <circle cx={382} cy={row.y + 18} r={5} fill="var(--accent-positive)" />
                <line x1={382} y1={row.y + 23} x2={372} y2={row.y + 42} stroke="var(--ink-muted)" strokeWidth={1.3} />
                <line x1={382} y1={row.y + 23} x2={392} y2={row.y + 42} stroke="var(--ink-muted)" strokeWidth={1.3} />
                <circle cx={372} cy={row.y + 44} r={4} fill="var(--accent-primary)" />
                <circle cx={392} cy={row.y + 44} r={4} fill="var(--accent-primary)" />

                <text x={404} y={row.y + 22} fontSize={11.5} fontWeight={700} fill="var(--ink-primary)">
                  未剪枝深树 T{idx === 2 ? 'ᴮ' : idx === 1 ? '²' : '¹'}
                </text>
                <rect
                  x={403}
                  y={row.y + 30}
                  width={116}
                  height={20}
                  rx={4}
                  fill="var(--accent-positive-soft)"
                />
                <text
                  x={461}
                  y={row.y + 44}
                  textAnchor="middle"
                  fontSize={10.5}
                  fontWeight={600}
                  fill="var(--accent-positive)"
                >
                  {row.splitFeat}
                </text>

                {/* Arrow to Aggregation Card */}
                <path
                  d={`M 526 ${cy} C 542 ${cy}, 544 120, 560 120`}
                  fill="none"
                  stroke="var(--ink-muted)"
                  strokeWidth={1.35}
                  markerEnd="url(#ml-f04a-arrow)"
                />
              </g>
            );
          })}

          {/* Col 4 Top: Parallel Ensemble Aggregation */}
          <rect
            x={564}
            y={54}
            width={140}
            height={128}
            rx={10}
            fill="var(--accent-primary-soft)"
            stroke="var(--accent-primary-border)"
            strokeWidth={1.4}
          />
          <text x={634} y={78} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--accent-primary)">
            并行集成输出
          </text>
          <text x={634} y={102} textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--ink-primary)">
            回归：(1/B) Σ f_b(x)
          </text>
          <text x={634} y={124} textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--ink-primary)">
            分类：平均概率 mean(p)
          </text>
          <text x={634} y={148} textAnchor="middle" fontSize={10.5} fill="var(--ink-secondary)">
            保留置信度幅值
          </text>
          <text x={634} y={165} textAnchor="middle" fontSize={10.5} fill="var(--ink-secondary)">
            避免硬投票结论反转
          </text>

          {/* Col 4 Bottom: Free OOB Validation */}
          <rect
            x={564}
            y={198}
            width={140}
            height={88}
            rx={10}
            fill="var(--accent-warning-soft)"
            stroke="var(--accent-warning-border)"
            strokeWidth={1.4}
          />
          <text x={634} y={220} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--accent-warning)">
            免费 OOB 误差体检
          </text>
          <text x={634} y={242} textAnchor="middle" fontSize={11} fill="var(--ink-primary)">
            每样本落在 ~B/3 棵树袋外
          </text>
          <text x={634} y={261} textAnchor="middle" fontSize={10.5} fill="var(--ink-secondary)">
            大 B 时等价留一法 LOOCV
          </text>
          <text x={634} y={277} textAnchor="middle" fontSize={10.5} fill="var(--ink-muted)">
            （时序/分组数据下失效）
          </text>

          {/* Dashed OOB path from bottom bootstrap bar to OOB box */}
          <path
            d="M 290 262 L 290 296 L 542 296 L 542 246 L 560 246"
            fill="none"
            stroke="var(--accent-warning)"
            strokeWidth={1.4}
            strokeDasharray="5,3"
            markerEnd="url(#ml-f04a-arrow-warn)"
          />
          <rect
            x={298}
            y={285}
            width={236}
            height={22}
            rx={4}
            fill="var(--bg-subtle)"
            stroke="var(--border-subtle)"
          />
          <text
            x={416}
            y={300}
            textAnchor="middle"
            fontSize={11}
            fontWeight={600}
            fill="var(--accent-warning)"
          >
            36.8% 未入袋样本直接送入 OOB 无偏验证
          </text>

          {/* Bottom formula badge */}
          <text x={18} y={315} fontSize={11} fill="var(--ink-muted)">
            去相关比例：每次分裂随机屏蔽 (p − m) / p 的特征，打断强主导特征垄断
          </text>
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 02 · CORRELATED ENSEMBLE VARIANCE FLOOR"
        title="集成方差地板精确曲线：纯 Bagging（ρ = 0.75）撞墙 vs 随机森林（ρ = 0.25）击穿地板"
        caption={`依据精确恒等式 Var = ρσ² + ((1−ρ)/B)σ²：增大树数 B 只能消去第二项。高相关纯 Bagging（ρ = 0.75）在 B = 50 时已锁死在 ${vBag50.toFixed(3)}σ² 附近；随机森林将 ρ 压至 0.25 后，方差地板下移 0.50σ²，在 B = 200 时降至 ${vRf200.toFixed(3)}σ²。`}
        footnote="由 baggingForest.ts 的 baggingVariance(1, ρ, B) 精确计算；注意低维强集中信号（如 ISLP Boston p=12）过度缩小 m 会推高单树偏差。"
      >
        <svg
          viewBox="0 0 720 318"
          role="img"
          aria-label="相关集成方差地板曲线对比：ρ=0.75 纯 Bagging 停滞在 0.75σ²，ρ=0.25 随机森林击穿地板降至 0.25σ²"
        >
          {/* Plot surface */}
          <rect
            x={pX0}
            y={pY0}
            width={pX1 - pX0}
            height={pY1 - pY0}
            rx={6}
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
          />
          <text
            x={(pX0 + pX1) / 2}
            y={25}
            textAnchor="middle"
            fontSize={13}
            fontWeight={700}
            fill="var(--ink-primary)"
          >
            Var(平均 B 棵树) / σ² = ρ + (1 − ρ) / B
          </text>

          {/* Y grid */}
          {[0, 0.25, 0.5, 0.75, 1.0].map((yv) => {
            const y = mapVY(yv);
            return (
              <g key={`vy-${yv}`}>
                <line
                  x1={pX0}
                  y1={y}
                  x2={pX1}
                  y2={y}
                  stroke={yv === 0 ? 'var(--chart-axis)' : 'var(--chart-grid)'}
                  strokeWidth={1}
                />
                <text
                  x={pX0 - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize={11}
                  fill="var(--chart-label)"
                >
                  {yv.toFixed(2)}σ²
                </text>
              </g>
            );
          })}

          {/* X grid & ticks */}
          {[1, 50, 100, 150, 200].map((bv) => {
            const x = mapBX(bv);
            return (
              <g key={`bx-${bv}`}>
                <line
                  x1={x}
                  y1={pY0}
                  x2={x}
                  y2={pY1}
                  stroke="var(--chart-grid)"
                  strokeWidth={1}
                />
                <text
                  x={x}
                  y={pY1 + 17}
                  textAnchor="middle"
                  fontSize={11}
                  fill="var(--chart-label)"
                >
                  B={bv}
                </text>
              </g>
            );
          })}

          {/* Shaded gap between the two floors */}
          <rect
            x={pX0}
            y={mapVY(0.75)}
            width={pX1 - pX0}
            height={mapVY(0.25) - mapVY(0.75)}
            fill="var(--accent-positive-soft)"
            opacity={0.45}
          />

          {/* Horizontal floor asymptotes */}
          <line
            x1={pX0}
            y1={mapVY(0.75)}
            x2={pX1}
            y2={mapVY(0.75)}
            stroke="var(--accent-danger)"
            strokeWidth={1.3}
            strokeDasharray="6,4"
          />
          <line
            x1={pX0}
            y1={mapVY(0.25)}
            x2={pX1}
            y2={mapVY(0.25)}
            stroke="var(--accent-positive)"
            strokeWidth={1.3}
            strokeDasharray="6,4"
          />

          {/* Exact Variance Curves */}
          <polyline
            fill="none"
            stroke="var(--ink-muted)"
            strokeWidth={1.8}
            strokeDasharray="5,4"
            points={indepPts}
          />
          <polyline
            fill="none"
            stroke="var(--accent-danger)"
            strokeWidth={2.7}
            points={highRhoPts}
          />
          <polyline
            fill="none"
            stroke="var(--accent-positive)"
            strokeWidth={2.7}
            points={lowRhoPts}
          />

          {/* Curve endpoint dots at B = 200 */}
          <circle cx={mapBX(200)} cy={mapVY(vBag200)} r={4.2} fill="var(--accent-danger)" />
          <circle cx={mapBX(200)} cy={mapVY(vRf200)} r={4.2} fill="var(--accent-positive)" />

          {/* Inline curve labels kept strictly within plot bounds */}
          <text
            x={mapBX(45)}
            y={mapVY(0.75) - 10}
            fontSize={11}
            fontWeight={700}
            fill="var(--accent-danger)"
          >
            纯 Bagging（ρ=0.75）止步 0.75σ² 地板
          </text>
          <text
            x={mapBX(45)}
            y={mapVY(0.25) - 10}
            fontSize={11}
            fontWeight={700}
            fill="var(--accent-positive)"
          >
            随机森林（ρ=0.25）击穿地板 → 0.25σ²
          </text>
          <text
            x={mapBX(75)}
            y={mapVY(0.06)}
            fontSize={11}
            fill="var(--ink-muted)"
          >
            完全独立极限 ρ = 0（σ² / B → 0）
          </text>

          {/* Vertical bracket illustrating floor drop */}
          <line
            x1={mapBX(182)}
            y1={mapVY(0.75) + 4}
            x2={mapBX(182)}
            y2={mapVY(0.25) - 4}
            stroke="var(--accent-positive)"
            strokeWidth={1.8}
          />
          <rect
            x={mapBX(114)}
            y={(mapVY(0.75) + mapVY(0.25)) / 2 - 12}
            width={122}
            height={24}
            rx={5}
            fill="var(--bg-surface)"
            stroke="var(--accent-positive-border)"
          />
          <text
            x={mapBX(114) + 61}
            y={(mapVY(0.75) + mapVY(0.25)) / 2 + 4}
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
            fill="var(--accent-positive)"
          >
            去相关降幅 −0.50σ²
          </text>

          {/* Axis title */}
          <text
            x={(pX0 + pX1) / 2}
            y={296}
            textAnchor="middle"
            fontSize={12}
            fontWeight={600}
            fill="var(--ink-secondary)"
          >
            并行集成树的数量 B
          </text>

          {/* Right side exact numeric ledger panel */}
          <rect
            x={514}
            y={42}
            width={192}
            height={214}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
          />
          <text x={610} y={65} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--ink-primary)">
            精确方差对照表（σ² = 1）
          </text>
          <line x1={526} y1={75} x2={694} y2={75} stroke="var(--border-subtle)" />

          {/* Column subheaders */}
          <text x={528} y={94} fontSize={11} fontWeight={700} fill="var(--ink-muted)">
            树数 B
          </text>
          <text x={632} y={94} textAnchor="end" fontSize={11} fontWeight={700} fill="var(--accent-danger)">
            ρ=0.75
          </text>
          <text x={694} y={94} textAnchor="end" fontSize={11} fontWeight={700} fill="var(--accent-positive)">
            ρ=0.25
          </text>

          {[
            { b: 'B = 10', v1: vBag10.toFixed(3), v2: vRf10.toFixed(3), y: 118 },
            { b: 'B = 50', v1: vBag50.toFixed(3), v2: vRf50.toFixed(3), y: 142 },
            { b: 'B = 200', v1: vBag200.toFixed(3), v2: vRf200.toFixed(3), y: 166 },
            { b: '极限 ∞', v1: '0.750', v2: '0.250', y: 190 },
          ].map((row) => (
            <g key={row.b}>
              <text x={528} y={row.y} fontSize={11} fontWeight={600} fill="var(--ink-secondary)">
                {row.b}
              </text>
              <text x={632} y={row.y} textAnchor="end" fontSize={11} fontFamily="var(--font-mono)" fill="var(--accent-danger)">
                {row.v1}
              </text>
              <text x={694} y={row.y} textAnchor="end" fontSize={11} fontFamily="var(--font-mono)" fill="var(--accent-positive)">
                {row.v2}
              </text>
            </g>
          ))}

          <line x1={526} y1={206} x2={694} y2={206} stroke="var(--border-subtle)" />
          <text x={610} y={225} textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--ink-primary)">
            增 B 平稳收敛、绝不反弹
          </text>
          <text x={610} y={243} textAnchor="middle" fontSize={10.5} fill="var(--ink-muted)">
            但 ρ·σ² 地板无法靠堆树归零
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
