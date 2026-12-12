import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig06XgbLgbCore } from '../components/Fig06XgbLgbCore';

export const lesson06: LessonDefinition = {
  id: 'lesson-06-xgboost-lightgbm-core',
  number: 6,
  shortTitle: 'XGBoost 与 LightGBM 核心',
  title: '第 6 课：XGBoost 与 LightGBM 核心架构——二阶牛顿步、直方图、GOSS、EFB 与 Leaf-wise',
  tagline:
    '从二阶海森曲率与显式正则，到直方图作差、Leaf-wise、GOSS 与 EFB 的加速边界——厘清两代梯度提升框架的核心机制与历史归属。',
  estimatedMinutes: 20,
  coreTakeaway:
    'XGBoost 将二阶曲率 h_i 与显式结构正则 (λ, γ) 贯通进每次分裂打分（w* = −G/(H+λ)）；LightGBM 真正的两项原创算法是 GOSS（须乘 (1−a)/b 保持无偏）与 EFB（稀疏高维提速 5–8 倍，稠密表格仅 1.07x）。Leaf-wise 在同等叶数下训练降损更快，但在小样本低信噪比下易长出非对称深枝。',
  visualMode: 'diagram',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 从一阶坡度到二阶正则牛顿步：XGBoost 的核心跃升</h2>
        <p>
          Friedman (2001) 经典 GBDT 建树分裂时仅利用一阶梯度，未纳入二阶曲率，也未在目标函数中显式惩罚树结构复杂度。2016 年 Chen &amp; Guestrin 提出的 <strong>XGBoost</strong> 对任意二阶可微凸损失在当前预测点做<strong>二阶泰勒展开</strong>——同时利用一阶导数 <code>g_i</code>（下降方向与陡度）与二阶海森曲率 <code>h_i</code>（局部弯曲度），并直接引入两项结构正则：
        </p>
        <ul>
          <li>
            <strong>叶权重 L2 正则 <code>λ</code>（<code>reg_lambda</code>）：</strong>压缩样本稀少叶子的极端输出，抑制单点噪声影响。
          </li>
          <li>
            <strong>叶数复杂度惩罚 <code>γ</code>（<code>gamma</code>）：</strong>每新增一片叶子收取固定成本 <code>γ</code>，分裂净收益低于门槛则直接停止分裂。
          </li>
        </ul>

        <CalloutBox kind="intuition" title="XGBoost 闭式最优叶权与分裂增益公式">
          <p>
            记落入同一叶子的样本一阶导之和为 <code>G</code>、二阶导之和为 <code>H</code>，最优叶权与分裂增益可直接以闭式代数求得：
          </p>
          <p className="mono" style={{ fontWeight: 600, margin: '0.45rem 0 0.55rem' }}>
            最优叶权 w* = −G / (H + λ)
            <br />
            分裂增益 Gain = 0.5 × [ G_L²/(H_L+λ) + G_R²/(H_R+λ) − (G_L+G_R)²/(H_L+H_R+λ) ] − γ
          </p>
          <p>
            以 4 样本算例检验 <code>λ</code> 与 <code>γ</code> 的作用：设 <code>g = [-2, -1, +1, +2]</code>、<code>h = [1, 1, 1, 1]</code>，左右平分得 <code>G_L = -3, H_L = 2</code> 与 <code>G_R = +3, H_R = 2</code>。无正则（<code>λ=0, γ=0</code>）时叶权为 <code>±1.50</code>、增益 <code>4.50</code>；设 <code>λ=1</code> 后叶权缩至 <code>±1.00</code>、增益降至 <code>3.00</code>；再设 <code>γ=0.5</code>，净增益为 <code>2.50</code>。按 <code>h_i</code> 配方后，该目标等价于以牛顿伪目标 <strong><code>−g_i / h_i</code></strong> 为响应的加权岭回归——原论文 p.4 此处漏写负号，须留意勘误。
          </p>
        </CalloutBox>

        <p>
          在系统工程层面，XGBoost 同时配套了三项关键优化：
        </p>
        <ul>
          <li>
            <strong>加权分位数草图（Weighted Quantile Sketch）：</strong>以二阶曲率 <code>h_i</code> 为权重选取候选切分点，将分辨率集中于预测不确定性最高的样本区间。
          </li>
          <li>
            <strong>稀疏感知分裂（Sparsity-Aware）：</strong>跳过缺失值与零值，在非零集合上评估分裂并自动习得缺失值的默认左右分支——在 Allstate 稀疏集上提速超 <strong>50 倍</strong>。
          </li>
          <li>
            <strong>列块预排序与缓存感知：</strong>提前按列排序并切分为契合 CPU 缓存的列块（每块 <code>B = 2^16 = 65,536</code>），免去每轮重复排序。
          </li>
        </ul>
      </section>

      <section className="lesson-section">
        <h2>2. LightGBM 四大引擎与历史归属澄清</h2>
        <p>
          当样本量跃升至千万行、上千维时，预排序算法每轮仍需扫描全量数据与特征（复杂度 <code>O(#data × #features)</code>）。2017 年微软提出的 <strong>LightGBM（Ke et al., NeurIPS 2017）</strong>在五大基准上实现最高 <strong>15–21 倍</strong>加速。在拆解其引擎前，先厘清一项常见历史误读：
        </p>

        <CalloutBox kind="boundary" title="一手文献澄清：直方图与 Leaf-wise 并非 LightGBM 首创">
          <ul>
            <li>
              <strong>直方图分桶</strong>早有先例（CLOUDS 1998、McRank 2007、pGBRT 2011、XGBoost <code>hist</code>），原论文明确将其归功于前人工作。
            </li>
            <li>
              <strong>Leaf-wise（Best-first）最大增益优先分裂</strong>同样源自前人研究——微软官方 <code>Features.rst</code> 直接给出了 Haijian Shi (2007) 引文。
            </li>
            <li>
              Ke et al. (2017) 真正的<strong>两项原创核心算法</strong>是 <strong>GOSS（基于梯度的单边采样）</strong>与 <strong>EFB（互斥特征捆绑）</strong>，并将其与直方图作差、Leaf-wise 及原生类别最优二分深度融合。
            </li>
          </ul>
        </CalloutBox>

        <h3>引擎一：直方图分桶（Histogram）与直方图作差（Histogram Subtraction）</h3>
        <p>
          训练前将连续特征离散进至多 <code>max_bin = 255</code> 个有序分桶，每个桶号恰好占 <strong>1 字节无符号整数（<code>uint8_t</code>）</strong>，相对 8 字节浮点节省约 <strong>8 倍</strong>内存。每次分裂扫描复杂度从样本量降至桶数 <code>O(#bins × #features)</code>，离散化还顺带过滤了微小浮点抖动。
        </p>
        <p>
          进一步利用可加性恒等式 <code>H_大儿子 = H_父节点 − H_小儿子</code>：节点分裂时仅扫描样本较少的一侧构建直方图，样本较多的一侧经 255 次逐桶相减精确得出，零误差将扫描算力再砍一半。
        </p>

        <h3>引擎二：Leaf-wise（最优叶优先）vs Level-wise（按层生长）</h3>
        <p>
          传统 <strong>Level-wise</strong> 逐层同步分裂同层所有叶子，哪怕某些叶子增益微弱也会消耗预算。<strong>Leaf-wise</strong> 则在当前全部叶子中直接挑选分裂增益最大的一片一分为二。同等叶数下，Leaf-wise 通常获得更低的训练损失，但代价是容易在局部高误差区长出极深不对称针枝，小样本或低信噪比下极易过拟合。
        </p>

        <h3>引擎三：GOSS 单边采样与无偏重加权系数 <code>(1 − a) / b</code></h3>
        <p>
          一阶梯度绝对值 <code>|g_i|</code> 大的样本欠拟合、信息量高；<code>|g_i|</code> 趋近 0 的样本已基本拟合充分。GOSS 按 <code>|g_i|</code> 降序全量保留前 <code>a</code> 大梯度样本（<strong>集合 A</strong>），并从剩余小梯度池中随机抽取占全量 <code>b</code> 的样本（<code>|B| = b·n</code>，<code>a + b ≤ 1</code>）。
        </p>
        <p>
          关键在于计算方差增益时，<strong>必须将集合 B 的梯度和乘以无偏放大系数 <code>(1 − a) / b</code></strong>，以补偿被丢弃小梯度样本的分布权重。以 <code>n = 10</code>、<code>a = 0.2</code>（2 个 <code>±5</code>）、<code>b = 0.4</code>（4 个 <code>±0.5</code>）为例，乘以放大系数 <code>2.0</code> 可精确复原全量增益 <strong><code>1.9600</code></strong>；漏乘则塌陷至 <strong><code>1.4400</code></strong>（系统性低估 <code>−26.5%</code>）。
        </p>

        <CalloutBox kind="case" title="实证案例：2017 年 Ke et al. Table 2 实测 GOSS 提速与 Theorem 3.2 边界">
          <p>
            <strong>次线性提速（约 2 倍）：</strong>即使仅用 20% 样本建树，论文 Table 2 实测 GOSS 仅提速 <strong><code>1.23x–2.54x</code></strong>（作者明确称为 nearly 2x），因为每轮 Boosting 仍须在 100% 全量样本上重新计算预测与梯度。
          </p>
          <p>
            <strong>Theorem 3.2 失效边界：</strong>GOSS 误差按 <code>O(1/√n)</code> 收敛依赖大样本平衡分裂（<code>n_l, n_r ≥ O(√n)</code>）及梯度呈显著长尾。在小样本表格、极偏斜深叶或梯度分布均匀无长尾时，GOSS 理论误差界反而不如普通均匀随机采样。
          </p>
          <p>
            <strong>LightGBM 4.x 参数迁移：</strong>旧版 <code>boosting=goss</code> 已被废弃，现行版本须通过 <code>data_sample_strategy=goss</code> 启用——可配 <code>top_rate</code> 与 <code>other_rate</code>，且与普通 <code>bagging</code> 互斥。
          </p>
        </CalloutBox>

        <h3>引擎四：EFB 互斥特征捆绑与 Fisher 原生类别二分</h3>
        <p>
          面对 One-Hot 编码等高维稀疏矩阵，大量特征列几乎<strong>互斥</strong>（同行不同时非零）。EFB 将最少捆绑归约为图着色贪心问题，并为同包特征分配互不重叠的桶号偏置——例如特征 A 占 <code>[0, 10)</code>、特征 B 占 <code>[0, 20)</code>，将 B 的非零值统一加 <code>+10</code> 合并进 <code>[0, 30)</code>，实现 100% 无损压缩。
        </p>
        <p>
          但 EFB 高度依赖稀疏度：论文 Table 2 显示其在稀疏集（Allstate / KDD10 / KDD12）提速 <strong><code>5.15x–8.55x</code></strong>，而在<strong>稠密集 LETOR（136 列全非零）</strong>上耗时仅从 <code>0.49s</code> 降至 <code>0.46s</code>（仅 <strong><code>1.07x</code></strong>），强行放宽冲突数 <code>K</code> 只会引发不可逆值覆写。针对 <code>k</code> 类别的高基数离散列，直接枚举存在 <code>2^(k−1)−1</code> 种划分；LightGBM 基于 <strong>Fisher (1958) 定理</strong>按 <code>sum_gradient / (sum_hessian + cat_l2)</code> 排序后单刀切分，将复杂度压至 <code>O(k log k)</code>，官方实测相比 One-Hot 最高提速 <strong>8 倍</strong>。
        </p>
      </section>

      <section className="lesson-section">
        <h2>3. 核心架构图解：直方图作差、树生长策略与 GOSS / EFB</h2>
        <p>
          以下三张图依次对照预排序与直方图作差的扫描复杂度、按层与按叶生长的结构红线，以及 GOSS 重加权与 EFB 稀疏捆绑的适用边界。
        </p>
        <Fig06XgbLgbCore />
      </section>

      <section className="lesson-section">
        <h2>4. XGBoost vs LightGBM 参数对照与三项实证反例</h2>
        <p>
          跨框架对照实验时，最常见的失误是忽略同一数学概念在两套引擎中的命名差异与截然相反的默认值：
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>控制维度</th>
                <th>XGBoost 参数名（默认）</th>
                <th>LightGBM 主参数名（默认）</th>
                <th>工程避坑要点</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>树结构容量</td>
                <td><code>max_depth</code>（6，Level-wise 主控）</td>
                <td><code>num_leaves</code>（<strong>31</strong>）+ <code>max_depth</code>（<strong>-1 不限</strong>）</td>
                <td>不可机械设为 <code>num_leaves = 2^max_depth</code></td>
              </tr>
              <tr>
                <td>叶权 L2 正则 <code>λ</code></td>
                <td><code>reg_lambda</code>（<strong>默认 1.0</strong>）</td>
                <td><code>lambda_l2</code>（<strong>默认 0.0，关闭</strong>）</td>
                <td>迁移至 LightGBM 小样本时须主动调大</td>
              </tr>
              <tr>
                <td>叶权 L1 正则</td>
                <td><code>reg_alpha</code>（0.0）</td>
                <td><code>lambda_l1</code>（0.0）</td>
                <td>软阈值截断，可将微弱叶权压至精确 0</td>
              </tr>
              <tr>
                <td>最小分裂增益 <code>γ</code></td>
                <td><code>gamma</code> / <code>min_split_loss</code>（0.0）</td>
                <td><code>min_gain_to_split</code>（0.0）</td>
                <td>收益低于门槛即预剪枝停劈</td>
              </tr>
              <tr>
                <td>叶内二阶导下限</td>
                <td><code>min_child_weight</code>（1.0）</td>
                <td><code>min_sum_hessian_in_leaf</code>（<strong>1e-3</strong>）</td>
                <td>二分类对应 Σp(1−p)；另配 <code>min_data_in_leaf=20</code></td>
              </tr>
              <tr>
                <td>按树列采样</td>
                <td><code>colsample_bytree</code>（1.0）</td>
                <td><code>feature_fraction</code>（1.0）</td>
                <td>高维提速抗过拟合，低维稠密可能掉点</td>
              </tr>
              <tr>
                <td>按节点列采样</td>
                <td><code>colsample_bynode</code>（1.0）</td>
                <td><code>feature_fraction_bynode</code>（1.0）</td>
                <td>LightGBM 下不加速训练；与按树采样相乘叠加</td>
              </tr>
              <tr>
                <td>无放回行采样</td>
                <td><code>subsample</code>（1.0）</td>
                <td><code>bagging_fraction</code>（1.0）+ <code>bagging_freq</code>（<strong>0</strong>）</td>
                <td><code>bagging_freq=0</code> 会令行采样静默空转</td>
              </tr>
              <tr>
                <td>步长学习率</td>
                <td><code>eta</code> / <code>learning_rate</code>（0.3）</td>
                <td><code>learning_rate</code>（0.1）</td>
                <td>小步慢学 + 独立验证集早停（第 7 课详述）</td>
              </tr>
            </tbody>
          </table>
        </div>

        <CalloutBox kind="pitfall" title="三项常被忽视的实证反例">
          <ul>
            <li>
              <strong>列采样并非普遍增益（Higgs-1M 反例）：</strong>XGBoost Table 3–4 表明，高维 Yahoo! LTRC（700 维）设 <code>colsample=0.5</code> 提速 40% 且指标微升；但在低维稠密 <strong>Higgs-1M（28 维）</strong>上，<code>colsample=0.5</code> 反而使测试 AUC 从 <strong><code>0.8304</code> 跌至 <code>0.8245</code></strong>。
            </li>
            <li>
              <strong>过粗分桶的精度代价（Higgs-10M 反例）：</strong>XGBoost Fig. 3 证实，全局分位数分桶过粗（<code>global eps=0.3</code>）会令测试 AUC 暴跌逾 <strong><code>0.02</code></strong>（<code>~0.800</code> vs 精确切分 <code>~0.823</code>），且无加权分位会把大量分桶浪费在低曲率（<code>h_i ≈ 0</code>）样本上。
            </li>
            <li>
              <strong>纯 L1 损失无法套用二阶牛顿比值：</strong>公式 <code>−G/(H+λ)</code> 依赖局部严格凸（<code>H + λ &gt; 0</code>）。纯 L1（MAE）几乎处处二阶导 <code>h_i ≡ 0</code>，框架必须改用常曲率代理并配叶内中位数更新叶权。
            </li>
          </ul>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: 'XGBoost 二阶正则化目标、最优叶权与分裂增益闭式解（含配方法勘误修正）',
      kind: '数学定理/算法定义',
      formula:
        'Obj^(t) ≈ Σ_j [ G_j·w_j + 0.5·(H_j + λ)·w_j² ] + γ·T\nw_j* = −G_j / (H_j + λ)    (要求局部严格凸：H_j + λ > 0)\nGain = 0.5 · [ G_L²/(H_L+λ) + G_R²/(H_R+λ) − (G_L+G_R)²/(H_L+H_R+λ) ] − γ',
      summary:
        '通过对一般凸可微损失做二阶泰勒展开，并将叶数惩罚 γT 与叶权 L2 惩罚 ½λΣw_j² 纳入目标函数，可直接求得每个叶子的闭式牛顿最优权重与树结构打分。按 h_i 配方后等价于以 −g_i/h_i 为牛顿伪目标、h_i 为权重的加权岭回归（修正原论文 p.4 漏写的负号）。',
      assumptions: '目标损失函数二阶可微且满足局部凸性 H_j + λ > 0；二阶泰勒展开在当前预测点局部足够精确。',
      boundaries:
        '对于 L1（MAE）损失，二阶导数几乎处处为 0，标准二阶牛顿比值无法直接使用（须改用常数曲率代理配合叶内中位数更新）；自定义非凸损失若出现 H_j + λ ≤ 0 则闭式解发散失效。',
      citations: ['[Doc03-XGBoost, p.2–4, Eq. 1–7]', '[Doc02-Friedman2001, p.8–9]'],
    },
    {
      title: '直方图分桶、作差加速恒等式与 Leaf-wise 历史归属澄清',
      kind: '数学定理/算法定义',
      formula:
        'H_large[b] = H_parent[b] − H_small[b]    ∀ b ∈ {0, ..., max_bin − 1}\n节点分裂扫描复杂度：O(#data · #features)  →  O(#bins · #features)',
      summary:
        '连续特征离散为至多 max_bin（默认 255，占 uint8_t 1 字节，省内存 ~8x）后，每次分裂只需扫描样本数更少的一侧构建直方图，另一侧以 O(#bins) 逐桶相减精确得出（误差仅浮点舍入 < 1e-12），算力减半。一手文献同时证实：直方图分桶与 Leaf-wise（Best-first）均源自前人工作（CLOUDS/McRank/pGBRT/Shi 2007），而非 LightGBM 首创。',
      assumptions: '直方图统计量 (Σg, Σh, count) 满足严格可加性；分桶边沿在建树前已固定。',
      boundaries:
        '过粗分桶（低 max_bin 或 XGBoost global eps=0.3）会损失切分精度（Higgs-10M AUC 跌 >0.02）；Leaf-wise 虽在同等叶数下获得更低训练损失，但在小样本低信噪比下极易长出非对称深枝导致过拟合。',
      citations: [
        '[Doc04-LightGBM, p.2–3, 9, Alg. 1]',
        '[Doc06-LGBM-Feat, L18–L60, L290]',
        '[Doc03-XGBoost, p.4, Fig. 3]',
      ],
    },
    {
      title: 'GOSS 无偏重加权方差增益估计与 Theorem 3.2 渐近误差界（含原论文抽样基数勘误修正）',
      kind: '数学定理/算法定义',
      formula:
        '|A| = ⌊a·n⌋,  |B| = ⌊b·n⌋ (a + b ≤ 1),  fact = (1 − a) / b\nṼ_j(d) = (1/n) · [ (Σ_{A_l} g_i + fact·Σ_{B_l} g_i)² / n_l + (Σ_{A_r} g_i + fact·Σ_{B_r} g_i)² / n_r ]\nTheorem 3.2 误差界：E(d) = O(1/√n)  当且仅当 n_l, n_r ≥ O(√n)',
      summary:
        '按 |g_i| 降序保留前 a 比例大梯度样本 A，并从剩余小梯度池 A^c 中抽取占总样本 b 比例的集合 B，对 B 梯度乘以放大系数 (1−a)/b 以保持分裂增益无偏（修正原文 p.4 误印的 |B|=b|A^c| 与 O(√n) 收敛率笔误）。忘记乘 (1−a)/b 会引发严重向下偏差（基准算例从 1.96 跌至 1.44）。',
      assumptions: '一阶方差增益设定（近似常数 Hessian）；样本量 n 足够大且左右分裂子集均满足平衡下界 n_l, n_r ≥ O(√n)；梯度分布存在明显长尾（大梯度显著高于小梯度）。',
      boundaries:
        '在小样本、深层不平衡叶子或梯度分布均匀（α_a ≈ 1）时，GOSS 理论误差界反而不如普通均匀随机采样；且因每轮仍需在全量 100% 样本上计算预测与梯度，论文 Table 2 实测仅带来 ~1.23x–2.54x 次线性提速（约 2x）。另在 LightGBM 4.x 中需用 data_sample_strategy=goss 启用（旧版 boosting=goss 已废弃）。',
      citations: ['[Doc04-LightGBM, p.3–5, 7–8, Eq. 1–2, Alg. 2, Thm. 3.2, Table 2]', '[Doc07-LGBM-Params, L194–L203, L545–L555]'],
    },
    {
      title: 'EFB 互斥特征捆绑的稀疏提速边界与原生类别特征 Fisher 最优二分',
      kind: '实证统计规律',
      formula:
        'EFB 复杂度：O(#data · #features) → O(#data · #bundles)\n偏置合并：newBin[i] = F[k].bin[i] + binRanges[k]\n类别特征排序统计量：Σg_c / (Σh_c + cat_l2)，复杂度 O(k log k)',
      summary:
        'EFB 将高维互斥稀疏特征归约为图着色问题并按非零度降序贪心合并（修正 Alg. 3 笔误 bundlesConflict[j]），以互不重叠的桶偏置无损压缩特征维度。在稀疏基准（Allstate / Flight / KDD10 / KDD12）上实测加速 5.15x–8.55x；类别特征采用 Fisher (1958) 排序切分相比 One-Hot 最高提速 8x。',
      assumptions: 'EFB 显著压缩的前提是特征矩阵高度稀疏、特征对几乎互斥（冲突率 γ ≈ 0）。',
      boundaries:
        '在稠密表格数据集 LETOR（136 维非稀疏）上，EFB 实测仅从 0.49s 降至 0.46s（仅 1.07x / +6.5% 加速）！若强行放宽冲突数 K > 0，同行多个非零特征将在合并列中发生不可逆值覆写污染。',
      citations: [
        '[Doc04-LightGBM, p.5–8, Thm. 4.1, Alg. 3–4, Table 2]',
        '[Doc06-LGBM-Feat, L67–L71]',
        '[Doc07-LGBM-Params, L851–L855]',
      ],
    },
  ],
  quizzes: [
    {
      id: 'q1-xgb-newton-lambda',
      prompt:
        '在 XGBoost / LightGBM 的二阶分裂框架中，某叶子节点梯度和 G = -6，二阶导数和 H = 2。若你将 L2 正则系数 λ 从 0 调大到 4，这片叶子的最优输出权值 w* = −G / (H + λ) 会怎样变化？且为什么纯 L1（MAE）损失不能直接套用该公式？',
      options: [
        'w* 从 +3.0 收缩到 +1.0；纯 L1 损失几乎处处二阶导 h_i ≡ 0，直接代入会使分母缺乏曲率信息而失效',
        'w* 从 -3.0 放大到 -6.0；纯 L1 损失因为一阶导数不存在最大值所以无法套用',
        'w* 始终保持 +3.0 不变，因为 λ 只影响分裂增益 Gain 而不进入叶子权值公式',
        'w* 从 +3.0 变成 0.0；因为 L2 正则只要大于 0 就会把小样本叶子直接截断归零',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '公式带负号 w* = −G/(H+λ)，且 λ 在分母中是将叶权向 0 收缩；L1 失效源于二阶导几乎处处为 0。',
        2: 'λ 同时进入叶权分母 w* = −G/(H+λ) 与分裂增益分母，对小 H 叶子施加更强收缩。',
        3: '把弱叶权硬截断归零的是 L1 正则（reg_alpha / lambda_l1）；L2 仅按比例平滑缩减，此处从 +3.0 缩至 +1.0。',
      },
      intuitionExplanation:
        '代入 w* = −G/(H+λ)：λ=0 得 +3.0，λ=4 得 +1.0，样本越少（H 越小）收缩越强；该公式要求局部严格凸（正曲率），故纯 L1 须改用常曲率代理配中位数更新。',
    },
    {
      id: 'q2-lgbm-history-subtraction',
      prompt:
        '有人认为 LightGBM 发明了直方图与 Leaf-wise，且直方图作差是靠丢弃部分数据换速度。下列哪项纠正最准确？',
      options: [
        '完全正确：直方图、Leaf-wise、GOSS 和 EFB 全部都是 Ke et al. (2017) 首次提出，直方图作差牺牲精度换 2 倍速度',
        '不对：直方图和 Leaf-wise 均源自前人工作，LightGBM 真正的两项原创算法是 GOSS 和 EFB；且直方图作差 H_large = H_parent − H_small 是精确恒等式，只扫小儿子就能零误差减出大儿子',
        '不对：直方图是 XGBoost 发明的，LightGBM 的唯一加速手段就是把浮点特征全部变成二进制 0/1 特征',
        '直方图作差只在 Level-wise 模式下成立，一旦开启 Leaf-wise 就必须重新扫描两个子节点',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '原论文明确将直方图与 Leaf-wise 归功于前人，且直方图作差是精确加减恒等式，不损失精度。',
        2: '直方图早于 XGBoost（CLOUDS 1998、McRank 2007），且 LightGBM 默认至多 255 桶（uint8）。',
        3: '父节点样本恒等于左右子样本并集，无论按层还是按叶生长，作差恒等式都精确成立。',
      },
      intuitionExplanation:
        '桶内梯度和与海森和满足严格可加性，父减小子节点零误差得大子节点，只扫不到一半样本；而 Ke et al. (2017) 真正的原创贡献是 GOSS 与 EFB。',
    },
    {
      id: 'q3-goss-reweighting-boundary',
      prompt:
        '复现 GOSS 时保留前 20% 大梯度样本，从剩余池随机抽取占总样本 40% 的小梯度样本，但漏乘放大系数 (1−a)/b = 2.0。有何后果？GOSS 在何种场景下可能失灵？',
      options: [
        '不乘系数完全没关系，因为小梯度本来就接近 0，直接丢弃反而能让分裂更纯净',
        '不乘系数会让小梯度区域的话语权被系统性腰斩，导致方差增益严重向下偏差（如基准例从 1.96 跌至 1.44）；且在样本量很小或各样本梯度分布均匀无长尾时，GOSS 误差界反而可能劣于均匀采样',
        '不乘系数只会让训练变慢，完全不影响每个切分点的增益数值和排序',
        '只要乘上 (1−a)/b，GOSS 在任何样本量（哪怕 n=30）上都能保证比全量扫描快 10 倍且零误差',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: 'Ke et al. (2017) 明确指出，未重加权地丢弃小梯度样本会扭曲数据分布、损害分裂精度。',
        2: '系数直接作用于 Σ_B g_i，漏乘会显著改变分子平方项与候选切分点排序。',
        3: 'Theorem 3.2 依赖大样本与平衡分裂，且因每轮仍全量计算梯度，实测仅提速约 2 倍。',
      },
      intuitionExplanation:
        'GOSS 靠保留大梯度稳住高误差区，靠乘以 (1−a)/b 保住小梯度分布无偏；小样本或梯度缺乏长尾时并不占优。',
    },
    {
      id: 'q4-efb-dense-and-leafwise',
      prompt:
        '在 120 列全连续稠密金融指标的小样本表上，同事预期“开 EFB 可提速 8 倍，配默认 Leaf-wise 稳赢”。最专业的诊断是？',
      options: [
        '完全赞同，EFB 对任意连续数值特征都能无损合并，和稀疏度毫无关系',
        'EFB 只能靠互斥稀疏特征发挥威力，在稠密特征上几乎无法打包（论文 LETOR 稠密集仅提速 1.07x）；而且小样本低信噪比下默认不限深度的 Leaf-wise 极易长出非对称深枝严重过拟合，还须警惕 LightGBM 默认 lambda_l2=0',
        '应该把 EFB 的最大允许冲突数 K 设成 10000 强行把 120 列稠密因子合并成 1 列，这样既快又无损',
        '稠密数据不能用 LightGBM，必须把所有连续金融因子全部做 One-Hot 编码才能训练',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: 'EFB 依赖高稀疏互斥前提；稠密特征每行全非零，K=0 时几乎无法合并。',
        2: '同一行多个非零特征被强行合并时会相互覆写原值，严重破坏数据。',
        3: 'LightGBM 同样擅长稠密连续特征，只是不可指望 EFB 带来稀疏级提速，且小样本须收紧正则。',
      },
      intuitionExplanation:
        'EFB 的 5–8 倍红利仅属于高维稀疏表（稠密 LETOR 仅 1.07x）；稠密小样本的关键在于压制 Leaf-wise 容量与抬高 lambda_l2。',
    },
  ],
};
