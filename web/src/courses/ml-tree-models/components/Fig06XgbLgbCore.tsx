import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import { computeGossVarianceGain } from '../math/xgbLgbCore';

// Reproduce exact Lesson 6 GOSS benchmark (n=10, a=0.2, b=0.4) via pure math engine
const GOSS_FEATS = [0, 0, 0, 0, 0, 1, 1, 1, 1, 1];
const GOSS_GRADS = [-5, -0.5, -0.5, -0.5, -0.5, 5, 0.5, 0.5, 0.5, 0.5];
const GOSS_RES = computeGossVarianceGain(GOSS_FEATS, GOSS_GRADS, 0.5, {
  topRate: 0.2,
  otherRate: 0.4,
  explicitBIndices: [1, 2, 6, 7],
});
const EXACT_GAIN = GOSS_RES.exactGain; // 1.9600
const GOSS_UNBIASED_GAIN = GOSS_RES.gossGain; // 1.9600
const GOSS_BIASED_GAIN = GOSS_RES.unweightedGossGain; // 1.4400
const GOSS_BIAS_PCT = ((GOSS_BIASED_GAIN - EXACT_GAIN) / EXACT_GAIN) * 100; // -26.5%

// Deterministic sorted |g_i| bars illustrating GOSS heavy-tail profile
const GOSS_BARS = [
  1.0, 0.88, 0.76, 0.31, 0.27, 0.24, 0.21, 0.19, 0.17, 0.15, 0.13, 0.11, 0.1,
  0.09, 0.08, 0.07,
];
// Top 3 (~20%) = Set A; sampled indices from tail = Set B
const SET_B_INDICES = new Set([4, 6, 9, 11, 14]);

export function Fig06XgbLgbCore() {
  // Histogram subtraction illustrative 6-bin values (exact Parent = Small + Large)
  const parentBins = [14, 26, 38, 32, 22, 12];
  const smallBins = [5, 8, 12, 9, 6, 4]; // 44 samples (~30%)
  const largeBins = parentBins.map((p, i) => p - smallBins[i]); // 100 samples (~70%)

  return (
    <FigureStack>
      {/* ===== FIGURE 1: Pre-sorted vs Histogram & Histogram Subtraction ===== */}
      <FigureCard
        eyebrow="FIG 01 · PRE-SORTED EXACT VS HISTOGRAM SUBTRACTION"
        title="XGBoost 精确预排序 O(#data) vs LightGBM 直方图分桶 O(#bins) 与作差加速"
        caption="将连续特征离散进至多 255 个有序分桶（uint8_t 仅占 1 字节，相对 float64 省约 8 倍内存）后，分裂扫描与样本量解耦；叠加精确恒等式 H_大儿子 = H_父节点 − H_小儿子，仅扫描样本较少一侧即可零误差减出大儿子直方图。"
        footnote="出处：Chen & Guestrin (2016) §3；Ke et al. (2017) Alg. 1 & Features.rst L18–L60（直方图与 Leaf-wise 源自前人工作）。"
      >
        <svg
          viewBox="0 0 720 330"
          role="img"
          aria-label="XGBoost 预排序扫描与 LightGBM 255桶直方图及直方图作差加速原理图"
        >
          <defs>
            <marker
              id="ml-f06a-arrow"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--ink-muted)" />
            </marker>
          </defs>

          {/* Top Track: Pre-sorted Exact Scan */}
          <rect
            x={16}
            y={14}
            width={688}
            height={110}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
          />
          <rect
            x={28}
            y={24}
            width={220}
            height={22}
            rx={5}
            fill="var(--accent-warning-soft)"
            stroke="var(--accent-warning-border)"
          />
          <text x={138} y={39} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="var(--accent-warning)">
            预排序精确分裂（XGBoost Exact）
          </text>
          <text x={690} y={39} textAnchor="end" fontSize={11.5} fontWeight={700} fill="var(--accent-warning)">
            扫描复杂度：O(#data × #features)
          </text>

          {/* Sorted float64 cells */}
          {['0.12', '0.19', '0.24', '0.31', '0.47', '0.53', '…', '9.84'].map((val, idx) => {
            const x = 30 + idx * 54;
            return (
              <g key={`pre-${idx}`}>
                <rect
                  x={x}
                  y={58}
                  width={46}
                  height={28}
                  rx={4}
                  fill="var(--bg-subtle)"
                  stroke="var(--border-strong)"
                />
                <text x={x + 23} y={76} textAnchor="middle" fontSize={11} fontFamily="var(--font-mono)" fill="var(--ink-primary)">
                  {val}
                </text>
              </g>
            );
          })}
          <line x1={466} y1={72} x2={498} y2={72} stroke="var(--ink-muted)" strokeWidth={1.5} markerEnd="url(#ml-f06a-arrow)" />
          <rect
            x={504}
            y={54}
            width={186}
            height={56}
            rx={7}
            fill="var(--accent-warning-soft)"
            stroke="var(--accent-warning-border)"
          />
          <text x={597} y={74} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="var(--ink-primary)">
            每层遍历全量 N 个切分点
          </text>
          <text x={597} y={92} textAnchor="middle" fontSize={11} fill="var(--ink-secondary)">
            8 字节浮点 + 索引，千万行开销大
          </text>
          <text x={30} y={108} fontSize={11} fill="var(--ink-muted)">
            特征值按列预排序（每样本存 float64 值 + 行索引），分裂需顺序扫描全部样本累加 (G_L, H_L)
          </text>

          {/* Bottom Track: Histogram + Subtraction */}
          <rect
            x={16}
            y={140}
            width={688}
            height={176}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--accent-positive-border)"
            strokeWidth={1.5}
          />
          <rect
            x={28}
            y={150}
            width={254}
            height={22}
            rx={5}
            fill="var(--accent-positive-soft)"
            stroke="var(--accent-positive-border)"
          />
          <text x={155} y={165} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="var(--accent-positive)">
            直方图分桶 + 作差加速（LightGBM）
          </text>
          <text x={690} y={165} textAnchor="end" fontSize={11.5} fontWeight={700} fill="var(--accent-positive)">
            扫描复杂度：O(#bins × #features)（省 ~8× 内存）
          </text>

          {/* 3 Mini Histograms: Parent - Small = Large */}
          {[
            {
              title: '父节点直方图 H_父',
              sub: '已缓存（144 样本）',
              vals: parentBins,
              x: 32,
              fill: 'var(--accent-primary)',
              bg: 'var(--bg-subtle)',
            },
            {
              title: '小儿子直方图 H_小',
              sub: '仅扫描 30%（44 样本）',
              vals: smallBins,
              x: 266,
              fill: 'var(--accent-warning)',
              bg: 'var(--accent-warning-soft)',
            },
            {
              title: '大儿子直方图 H_大',
              sub: '零扫描精确相减（100 样本）',
              vals: largeBins,
              x: 500,
              fill: 'var(--accent-positive)',
              bg: 'var(--accent-positive-soft)',
            },
          ].map((hist) => (
            <g key={hist.title}>
              <rect
                x={hist.x}
                y={184}
                width={186}
                height={102}
                rx={8}
                fill={hist.bg}
                stroke="var(--border-subtle)"
              />
              <text
                x={hist.x + 93}
                y={202}
                textAnchor="middle"
                fontSize={11.5}
                fontWeight={700}
                fill="var(--ink-primary)"
              >
                {hist.title}
              </text>
              {/* 6 bars */}
              {hist.vals.map((v, bi) => {
                const bh = (v / 40) * 44;
                const bx = hist.x + 18 + bi * 26;
                const by = 264 - bh;
                return (
                  <g key={`${hist.title}-${bi}`}>
                    <rect
                      x={bx}
                      y={by}
                      width={18}
                      height={bh}
                      rx={2.5}
                      fill={hist.fill}
                      opacity={0.86}
                    />
                    <text
                      x={bx + 9}
                      y={by - 3}
                      textAnchor="middle"
                      fontSize={9.5}
                      fontFamily="var(--font-mono)"
                      fill="var(--ink-secondary)"
                    >
                      {v}
                    </text>
                  </g>
                );
              })}
              <text
                x={hist.x + 93}
                y={280}
                textAnchor="middle"
                fontSize={10.5}
                fill="var(--ink-muted)"
              >
                {hist.sub}
              </text>
            </g>
          ))}

          {/* Operators - and = */}
          <circle cx={242} cy={235} r={14} fill="var(--bg-subtle)" stroke="var(--border-strong)" />
          <text x={242} y={240} textAnchor="middle" fontSize={16} fontWeight={700} fill="var(--ink-primary)">
            −
          </text>
          <circle cx={476} cy={235} r={14} fill="var(--accent-positive-soft)" stroke="var(--accent-positive-border)" />
          <text x={476} y={240} textAnchor="middle" fontSize={16} fontWeight={700} fill="var(--accent-positive)">
            =
          </text>

          <text x={360} y={306} textAnchor="middle" fontSize={11} fill="var(--ink-secondary)">
            逐桶相减 (Σg, Σh, count) 仅耗时 O(255)，浮点误差 &lt; 1e-12，无损将建直方图开销砍半
          </text>
        </svg>
      </FigureCard>

      {/* ===== FIGURE 2: Level-wise vs Leaf-wise & num_leaves < 2^max_depth ===== */}
      <FigureCard
        eyebrow="FIG 02 · TREE GROWTH STRATEGY & CAPACITY REDLINE"
        title="按层生长（Level-wise）vs 按叶最优生长（Leaf-wise）与 num_leaves 红线"
        caption="同等叶子预算下，Leaf-wise 持续追逐全局最大增益叶子（右侧深达第 5 层），训练降损更快；但在小样本低信噪比下易长出针刺深枝。官方铁律要求 num_leaves 严格小于 2^max_depth（如 max_depth = 7 时压至 70–80 而非 128）。"
        footnote="出处：LightGBM Parameters-Tuning.rst L19–L39；注意设置 max_depth > 0 仅封顶深度，不会把 LightGBM 切回 Level-wise。"
      >
        <svg
          viewBox="0 0 720 348"
          role="img"
          aria-label="Level-wise 按层生长与 Leaf-wise 按叶生长树形结构对照及 num_leaves 过拟合红线"
        >
          {/* Left Panel: Level-wise */}
          <rect
            x={16}
            y={14}
            width={334}
            height={232}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
          />
          <text x={183} y={36} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="var(--ink-primary)">
            Level-wise 按层生长（XGBoost 经典）
          </text>
          <text x={183} y={53} textAnchor="middle" fontSize={11} fill="var(--ink-muted)">
            同层全部节点同步分裂，哪怕部分节点增益微弱
          </text>

          {/* Depth horizontal dashed lines */}
          {[76, 120, 164, 206].map((ly, di) => (
            <g key={`lw-d-${di}`}>
              <line x1={28} y1={ly} x2={338} y2={ly} stroke="var(--chart-grid)" strokeDasharray="3,3" />
              <text x={32} y={ly - 4} fontSize={10} fill="var(--ink-faint)">
                D{di}
              </text>
            </g>
          ))}

          {/* Balanced depth-3 tree edges */}
          {[
            [183, 76, 112, 120],
            [183, 76, 254, 120],
            [112, 120, 76, 164],
            [112, 120, 148, 164],
            [254, 120, 218, 164],
            [254, 120, 290, 164],
            [76, 164, 58, 206],
            [76, 164, 94, 206],
            [148, 164, 130, 206],
            [148, 164, 166, 206],
            [218, 164, 200, 206],
            [218, 164, 236, 206],
            [290, 164, 272, 206],
            [290, 164, 308, 206],
          ].map(([x1, y1, x2, y2], idx) => (
            <line key={`le-${idx}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--ink-muted)" strokeWidth={1.3} />
          ))}

          {/* Internal nodes */}
          {[
            { x: 183, y: 76, g: '+5.4', weak: false },
            { x: 112, y: 120, g: '+3.1', weak: false },
            { x: 254, y: 120, g: '+0.4', weak: true },
            { x: 76, y: 164, g: '+2.2', weak: false },
            { x: 148, y: 164, g: '+0.3', weak: true },
            { x: 218, y: 164, g: '+0.2', weak: true },
            { x: 290, y: 164, g: '+0.1', weak: true },
          ].map((nd, idx) => (
            <g key={`ln-${idx}`}>
              <circle
                cx={nd.x}
                cy={nd.y}
                r={12}
                fill={nd.weak ? 'var(--bg-subtle)' : 'var(--accent-primary-soft)'}
                stroke={nd.weak ? 'var(--border-strong)' : 'var(--accent-primary)'}
                strokeWidth={1.4}
              />
              <text
                x={nd.x}
                y={nd.y + 3.5}
                textAnchor="middle"
                fontSize={9.5}
                fontWeight={600}
                fill={nd.weak ? 'var(--ink-muted)' : 'var(--accent-primary)'}
              >
                {nd.g}
              </text>
            </g>
          ))}
          {/* 8 leaves */}
          {[58, 94, 130, 166, 200, 236, 272, 308].map((lx, idx) => (
            <rect
              key={`ll-${idx}`}
              x={lx - 9}
              y={198}
              width={18}
              height={16}
              rx={4}
              fill="var(--accent-positive-soft)"
              stroke="var(--accent-positive-border)"
            />
          ))}
          <text x={183} y={235} textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--ink-secondary)">
            8 片叶子 · 深度严格对称 D = 3 · 隐含平衡正则
          </text>

          {/* Right Panel: Leaf-wise */}
          <rect
            x={370}
            y={14}
            width={334}
            height={232}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--accent-danger-border)"
          />
          <text x={537} y={36} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="var(--ink-primary)">
            Leaf-wise 按叶最优生长（LightGBM 默认）
          </text>
          <text x={537} y={53} textAnchor="middle" fontSize={11} fill="var(--ink-muted)">
            全局每次只劈增益最大的那 1 片叶子
          </text>

          {/* Depth lines D0..D5 */}
          {[72, 102, 132, 162, 192, 220].map((ly, di) => (
            <g key={`lf-d-${di}`}>
              <line x1={382} y1={ly} x2={692} y2={ly} stroke="var(--chart-grid)" strokeDasharray="3,3" />
              <text x={386} y={ly - 3} fontSize={9.5} fill={di >= 4 ? 'var(--accent-danger)' : 'var(--ink-faint)'}>
                D{di}
              </text>
            </g>
          ))}

          {/* Asymmetric needle branch reaching D5 with only 6 leaves */}
          {[
            [498, 72, 444, 102],
            [498, 72, 548, 102],
            [548, 102, 506, 132],
            [548, 102, 588, 132],
            [588, 132, 548, 162],
            [588, 132, 622, 162],
            [622, 162, 586, 192],
            [622, 162, 650, 192],
            [650, 192, 624, 220],
            [650, 192, 674, 220],
          ].map(([x1, y1, x2, y2], idx) => (
            <line
              key={`rfe-${idx}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={idx >= 6 ? 'var(--accent-danger)' : 'var(--ink-muted)'}
              strokeWidth={idx >= 6 ? 1.8 : 1.35}
            />
          ))}

          {/* Active split chain nodes */}
          {[
            { x: 498, y: 72, g: '+5.4', deep: false },
            { x: 548, y: 102, g: '+4.2', deep: false },
            { x: 588, y: 132, g: '+3.3', deep: false },
            { x: 622, y: 162, g: '+2.6', deep: true },
            { x: 650, y: 192, g: '+1.9', deep: true },
          ].map((nd, idx) => (
            <g key={`rfn-${idx}`}>
              <circle
                cx={nd.x}
                cy={nd.y}
                r={11.5}
                fill={nd.deep ? 'var(--accent-danger-soft)' : 'var(--accent-primary-soft)'}
                stroke={nd.deep ? 'var(--accent-danger)' : 'var(--accent-primary)'}
                strokeWidth={1.5}
              />
              <text
                x={nd.x}
                y={nd.y + 3.5}
                textAnchor="middle"
                fontSize={9.5}
                fontWeight={700}
                fill={nd.deep ? 'var(--accent-danger)' : 'var(--accent-primary)'}
              >
                {nd.g}
              </text>
            </g>
          ))}

          {/* Unsplit leaves */}
          {[
            [444, 102],
            [506, 132],
            [548, 162],
            [586, 192],
            [624, 220],
            [674, 220],
          ].map(([lx, ly], idx) => (
            <rect
              key={`rfl-${idx}`}
              x={lx - 9}
              y={ly - 7}
              width={18}
              height={14}
              rx={4}
              fill={idx >= 4 ? 'var(--accent-danger-soft)' : 'var(--accent-positive-soft)'}
              stroke={idx >= 4 ? 'var(--accent-danger)' : 'var(--accent-positive-border)'}
            />
          ))}

          {/* Callout pill for needle overfit */}
          <rect
            x={398}
            y={170}
            width={154}
            height={44}
            rx={6}
            fill="var(--accent-danger-soft)"
            stroke="var(--accent-danger-border)"
          />
          <text x={475} y={188} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--accent-danger)">
            仅 6 叶已深达 D = 5
          </text>
          <text x={475} y={205} textAnchor="middle" fontSize={10.5} fill="var(--ink-secondary)">
            小样本易长出非对称针枝
          </text>

          {/* Bottom Redline Bar: num_leaves < 2^max_depth */}
          <rect
            x={16}
            y={260}
            width={688}
            height={74}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
          />
          <text x={32} y={282} fontSize={12} fontWeight={700} fill="var(--ink-primary)">
            防过拟合红线（以 max_depth = 7，满二叉树 2⁷ = 128 叶为例）：严守 num_leaves &lt; 2^max_depth
          </text>

          {/* Segmented capacity scale bar */}
          <rect x={32} y={294} width={150} height={24} rx={5} fill="var(--accent-positive-soft)" stroke="var(--accent-positive-border)" />
          <text x={107} y={310} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--accent-positive)">
            低 SNR 小样本：7–15
          </text>

          <rect x={190} y={294} width={250} height={24} rx={5} fill="var(--accent-primary-soft)" stroke="var(--accent-primary-border)" />
          <text x={315} y={310} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--accent-primary)">
            中大样本官方推荐：70–80（严格 &lt; 128）
          </text>

          <rect x={448} y={294} width={240} height={24} rx={5} fill="var(--accent-danger-soft)" stroke="var(--accent-danger-border)" />
          <text x={568} y={310} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--accent-danger)">
            危险过拟合区：逼近 2⁷ = 128（禁用）
          </text>
        </svg>
      </FigureCard>

      {/* ===== FIGURE 3: GOSS & EFB ===== */}
      <FigureCard
        eyebrow="FIG 03 · LIGHTGBM ORIGINAL ALGORITHMS: GOSS & EFB"
        title="LightGBM 两项原创加速引擎：GOSS 梯度单边采样与 EFB 互斥特征捆绑"
        caption={`GOSS 全量保留前 a 比例大梯度样本，并对随机抽出的小梯度集合 B 乘以 (1−a)/b 无偏重加权（n=10 算例复原精确增益 ${GOSS_UNBIASED_GAIN.toFixed(2)} vs 漏乘塌陷至 ${GOSS_BIASED_GAIN.toFixed(2)}）；EFB 用桶偏置无损合并互斥稀疏列，但稠密表格几乎无加速红利。`}
        footnote="出处：Ke et al. (2017) Alg. 2–4, Thm. 3.2 & Table 2；GOSS 算例由 xgbLgbCore.ts 实时核验（精确全量增益 = 1.96）。"
      >
        <svg
          viewBox="0 0 720 332"
          role="img"
          aria-label="GOSS 梯度单边采样重加权与 EFB 互斥稀疏特征偏置捆绑示意图"
        >
          <defs>
            <marker
              id="ml-f06c-arrow"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--ink-muted)" />
            </marker>
          </defs>

          {/* Left Card: GOSS */}
          <rect
            x={16}
            y={14}
            width={334}
            height={304}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
          />
          <text x={183} y={37} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="var(--ink-primary)">
            GOSS：按 |g_i| 降序单边采样 + 无偏重加权
          </text>

          {/* Gradient magnitude bar chart */}
          <line x1={34} y1={164} x2={334} y2={164} stroke="var(--chart-axis)" strokeWidth={1.2} />
          {GOSS_BARS.map((val, idx) => {
            const x = 38 + idx * 18.2;
            const h = val * 96;
            const y = 164 - h;
            const isA = idx < 3;
            const isB = SET_B_INDICES.has(idx);
            const fill = isA
              ? 'var(--accent-danger)'
              : isB
                ? 'var(--accent-primary)'
                : 'var(--bg-muted)';
            return (
              <rect
                key={`gb-${idx}`}
                x={x}
                y={y}
                width={13}
                height={h}
                rx={2.5}
                fill={fill}
              />
            );
          })}

          {/* Set A bracket */}
          <rect x={36} y={50} width={56} height={18} rx={4} fill="var(--accent-danger-soft)" stroke="var(--accent-danger-border)" />
          <text x={64} y={63} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--accent-danger)">
            集合 A (a)
          </text>
          <text x={64} y={180} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="var(--accent-danger)">
            100% 保留
          </text>

          {/* Set B bracket */}
          <rect x={110} y={76} width={218} height={38} rx={6} fill="var(--accent-primary-soft)" stroke="var(--accent-primary-border)" />
          <text x={219} y={93} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--accent-primary)">
            剩余小梯度池（随机抽 b 构成集合 B）
          </text>
          <text x={219} y={108} textAnchor="middle" fontSize={10.5} fill="var(--ink-secondary)">
            蓝色柱样本乘放大系数 (1 − a) / b 补偿权重
          </text>
          <text x={219} y={180} textAnchor="middle" fontSize={10.5} fill="var(--ink-muted)">
            灰色样本丢弃，靠 (1−a)/b 保分布无偏
          </text>

          {/* Exact numerical verification card inside GOSS */}
          <rect x={30} y={196} width={306} height={106} rx={8} fill="var(--bg-subtle)" stroke="var(--border-subtle)" />
          <text x={42} y={216} fontSize={11.5} fontWeight={700} fill="var(--ink-primary)">
            无偏系数核验（n=10, a=0.2, b=0.4, 系数=2.0）
          </text>
          <text x={42} y={238} fontSize={11} fontWeight={600} fill="var(--accent-positive)">
            ✓ 乘 (1−a)/b：方差增益 = {GOSS_UNBIASED_GAIN.toFixed(4)}（全量精确 {EXACT_GAIN.toFixed(4)}）
          </text>
          <text x={42} y={258} fontSize={11} fontWeight={600} fill="var(--accent-danger)">
            ✗ 漏乘系数：方差增益塌陷至 {GOSS_BIASED_GAIN.toFixed(4)}（低估 {GOSS_BIAS_PCT.toFixed(1)}%）
          </text>
          <text x={40} y={279} fontSize={10} fill="var(--ink-muted)">
            边界：每轮仍全量算梯度，Table 2 提速 1.23–2.54x；
          </text>
          <text x={40} y={294} fontSize={10} fill="var(--ink-muted)">
            小样本或无长尾可劣于均匀采样（4.x 改用采样策略）
          </text>

          {/* Right Card: EFB */}
          <rect
            x={370}
            y={14}
            width={334}
            height={304}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
          />
          <text x={537} y={37} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="var(--ink-primary)">
            EFB：互斥稀疏特征偏置无损捆绑
          </text>

          {/* Mini 5-row sparse matrix A & B -> Bundle AB */}
          <text x={415} y={62} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--accent-primary)">
            特征 A [0,10)
          </text>
          <text x={492} y={62} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--accent-purple)">
            特征 B [0,20)
          </text>
          <text x={632} y={62} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--accent-positive)">
            捆绑列 AB [0,30)
          </text>

          {[
            { a: '3', b: '0', m: '3', src: 'A' },
            { a: '0', b: '7', m: '17 (7+10)', src: 'B' },
            { a: '9', b: '0', m: '9', src: 'A' },
            { a: '0', b: '14', m: '24 (14+10)', src: 'B' },
            { a: '0', b: '0', m: '0', src: '0' },
          ].map((row, rIdx) => {
            const y = 72 + rIdx * 24;
            return (
              <g key={`efb-${rIdx}`}>
                <rect
                  x={386}
                  y={y}
                  width={58}
                  height={20}
                  rx={4}
                  fill={row.a !== '0' ? 'var(--accent-primary-soft)' : 'var(--bg-subtle)'}
                  stroke={row.a !== '0' ? 'var(--accent-primary-border)' : 'var(--border-subtle)'}
                />
                <text x={415} y={y + 14} textAnchor="middle" fontSize={11} fontFamily="var(--font-mono)" fill={row.a !== '0' ? 'var(--accent-primary)' : 'var(--ink-faint)'}>
                  {row.a}
                </text>

                <rect
                  x={463}
                  y={y}
                  width={58}
                  height={20}
                  rx={4}
                  fill={row.b !== '0' ? 'var(--accent-purple-soft)' : 'var(--bg-subtle)'}
                  stroke={row.b !== '0' ? 'var(--accent-purple)' : 'var(--border-subtle)'}
                />
                <text x={492} y={y + 14} textAnchor="middle" fontSize={11} fontFamily="var(--font-mono)" fill={row.b !== '0' ? 'var(--accent-purple)' : 'var(--ink-faint)'}>
                  {row.b}
                </text>

                <rect
                  x={574}
                  y={y}
                  width={116}
                  height={20}
                  rx={4}
                  fill={
                    row.src === 'A'
                      ? 'var(--accent-primary-soft)'
                      : row.src === 'B'
                        ? 'var(--accent-purple-soft)'
                        : 'var(--bg-subtle)'
                  }
                  stroke={
                    row.src === '0' ? 'var(--border-subtle)' : 'var(--accent-positive-border)'
                  }
                />
                <text
                  x={632}
                  y={y + 14}
                  textAnchor="middle"
                  fontSize={10.5}
                  fontFamily="var(--font-mono)"
                  fontWeight={row.src === '0' ? 400 : 700}
                  fill={row.src === '0' ? 'var(--ink-faint)' : 'var(--ink-primary)'}
                >
                  {row.m}
                </text>
              </g>
            );
          })}

          {/* Offset arrow between columns */}
          <line x1={527} y1={130} x2={568} y2={130} stroke="var(--ink-muted)" strokeWidth={1.6} markerEnd="url(#ml-f06c-arrow)" />
          <text x={548} y={120} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--accent-positive)">
            B+10
          </text>

          {/* Empirical speedup comparison bars */}
          <rect x={384} y={204} width={306} height={98} rx={8} fill="var(--bg-subtle)" stroke="var(--border-subtle)" />
          <text x={396} y={224} fontSize={11.5} fontWeight={700} fill="var(--ink-primary)">
            Table 2 实测提速边界：高度依赖稀疏度
          </text>

          <text x={396} y={248} fontSize={11} fontWeight={600} fill="var(--accent-positive)">
            稀疏高维（Allstate / KDD）
          </text>
          <rect x={542} y={236} width={136} height={15} rx={3} fill="var(--accent-positive)" />
          <text x={610} y={247} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--badge-solid-fg)">
            5.15x – 8.55x
          </text>

          <text x={396} y={272} fontSize={11} fontWeight={600} fill="var(--accent-warning)">
            稠密表（LETOR 136 维）
          </text>
          <rect x={542} y={260} width={22} height={15} rx={3} fill="var(--accent-warning)" />
          <text x={570} y={271} fontSize={10.5} fontWeight={700} fill="var(--accent-warning)">
            1.07x (0.49→0.46s)
          </text>

          <text x={396} y={293} fontSize={10} fill="var(--ink-muted)">
            强行放宽冲突数 K &gt; 0 合并稠密列会触发不可逆值覆写污染
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
