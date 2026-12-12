import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig04BaggingForest } from '../components/Fig04BaggingForest';

export const lesson04: LessonDefinition = {
  id: 'lesson-04-bagging-random-forest',
  number: 4,
  shortTitle: 'Bagging、OOB 与随机森林',
  title: '第 4 课：Bagging、OOB 与随机森林——去相关如何击穿方差地板？',
  tagline:
    '从自助抽样覆盖率 63.2% 到相关集成方差恒等式 ρ·σ²：理解随机森林为何必须屏蔽强主导特征，以及“树多不反弹”与 Boston 反例的真实边界。',
  estimatedMinutes: 16,
  coreTakeaway:
    'Bagging 通过自助抽样平均深树降方差（约 36.8% 袋外样本提供免费 OOB 评估），但树间相关性 ρ 将方差锁死在 ρ·σ²；随机森林每节点仅抽 m 个特征以拉低 ρ，但低维强信号下盲目压小 m 反会引入高偏差而败给纯 Bagging。',
  visualMode: 'diagram',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 自助抽样与 OOB：为什么每棵树天然留出 36.8% 袋外样本？</h2>
        <p>
          单棵未剪枝深树偏差低但方差极高。若拥有 <code>B</code> 份独立训练集各自建树再取平均，方差会降至 <code>σ² / B</code>。现实中只有一份含 <code>n</code> 条记录的训练集，<strong>装袋法（Bagging, Bootstrap Aggregating）</strong>通过<strong>有放回自助抽样（Bootstrap）</strong>模拟多份数据集：为第 <code>b</code> 棵树从原始数据中有放回抽取 <code>n</code> 次构成训练集，未被抽中的样本称为<strong>袋外样本（Out-of-Bag, OOB）</strong>。
        </p>

        <CalloutBox kind="intuition" title="OOB 覆盖率极限：约三分之二训练，三分之一体检">
          <p>
            任一指定样本在单次抽取中未被抽中的概率为 <code>1 − 1/n</code>；独立抽满 <code>n</code> 次仍未命中的精确概率为 <code>(1 − 1/n)ⁿ</code>，随 <code>n</code> 增大迅速收敛至 <code>1/e ≈ 36.79%</code>。
          </p>
          <p>
            每棵树平均覆盖约 <strong>63.2%</strong> 唯一样本，每条样本则平均落在约 <strong>B / 3</strong> 棵树的袋外。汇总这些“未见过该样本”的树进行预测，即得无需额外切分验证集的<strong>袋外误差（OOB Error）</strong>，大 B 时实质等价于留一法交叉验证（LOOCV）。
          </p>
        </CalloutBox>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>样本量 n</th>
                <th className="num">单样本成为 OOB 概率 (1−1/n)ⁿ</th>
                <th className="num">袋内唯一覆盖率 1−(1−1/n)ⁿ</th>
                <th>收敛说明</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>n = 10</td>
                <td className="num">34.87%</td>
                <td className="num">65.13%</td>
                <td>极小样本已逼近 1/3</td>
              </tr>
              <tr>
                <td>n = 100</td>
                <td className="num">36.60%</td>
                <td className="num">63.40%</td>
                <td>距理论极限仅差 0.19%</td>
              </tr>
              <tr>
                <td>n = 1,000</td>
                <td className="num">36.77%</td>
                <td className="num">63.23%</td>
                <td>几乎与极限重合</td>
              </tr>
              <tr>
                <td>n → ∞</td>
                <td className="num">36.79% (e⁻¹)</td>
                <td className="num">63.21% (1 − e⁻¹)</td>
                <td>经典 2/3 训练、1/3 袋外基准</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="lesson-section">
        <h2>2. 相关集成的硬地板 <code>ρ·σ²</code> 与随机森林去相关机制</h2>
        <p>
          Bagging 的全部 <code>B</code> 棵树源自同一原始数据集，彼此并不独立。只要数据中存在少数极强主导特征，几乎每棵树的顶层都会选择同一特征切分，导致树间预测误差呈高度正相关（相关系数 <code>ρ</code> 偏高）。将成对相关性代入均值方差公式，即得集成学习的方差地板恒等式：
        </p>

        <CalloutBox kind="intuition" title="核心恒等式：相关集成的方差地板">
          <p className="mono" style={{ fontWeight: 600, margin: '0.35rem 0 0.6rem' }}>
            Var(平均 B 棵树) = ρ · σ² + ((1 − ρ) / B) · σ²
          </p>
          <p>
            两行代数即可看清推导：展开 <code>Var((1/B) Σ f_b)</code> 共得 <code>B²</code> 项协方差——其中 <code>B</code> 个对角方差项之和为 <code>B·σ²</code>，其余 <code>B(B − 1)</code> 个成对协方差项之和为 <code>B(B − 1)·ρ·σ²</code>，整体除以 <code>B²</code> 即化简为上式：
          </p>
          <ul>
            <li>
              <strong>随机平均项 <code>((1 − ρ) / B) · σ²</code>：</strong>随树数 <code>B → ∞</code> 单调趋近 <code>0</code>。
            </li>
            <li>
              <strong>相关性硬地板 <code>ρ · σ²</code>：</strong>与树数 <code>B</code> 无关。若树间相关性 <code>ρ = 0.70</code>，即便堆砌十万棵树，总方差也永远无法压低至单树方差的 70% 以下。
            </li>
          </ul>
        </CalloutBox>

        <p>
          <strong>随机森林（Random Forest）</strong>的突破极为简洁：在<strong>每次节点分裂时</strong>仅从全部 <code>p</code> 个特征中随机抽取 <code>m</code> 个候选特征（典型默认：回归 <code>m ≈ p / 3</code>，分类 <code>m ≈ √p</code>）。平均有 <code>(p − m) / p</code> 比例的切分会屏蔽强主导特征，迫使树挖掘次强与替代线索，从而压低树间相关性 <code>ρ</code>、下移方差地板。同时缩小 <code>m</code> 会略微抬高单棵树的偏差，因此本质上构成了“单树偏差 vs 树间相关性”的精细权衡。
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>模型结构</th>
                <th>单树形态</th>
                <th>每节点候选特征</th>
                <th>树间相关性 ρ</th>
                <th>方差极限 (B → ∞)</th>
                <th>增 B 会否反弹过拟合？</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>单棵未剪枝深树</td>
                <td>低偏差、极高方差</td>
                <td>全部 p 个</td>
                <td>—</td>
                <td>σ²</td>
                <td>—</td>
              </tr>
              <tr>
                <td>纯 Bagging</td>
                <td>B 棵深树并行平均</td>
                <td>全部 p 个 (m = p)</td>
                <td>偏高（强特征垄断）</td>
                <td>较高的 ρ_bag · σ²</td>
                <td>否，趋于平稳平台</td>
              </tr>
              <tr>
                <td>随机森林 (RF)</td>
                <td>B 棵深树并行平均</td>
                <td>每节点随机 m &lt; p</td>
                <td>显著压低</td>
                <td>更低的 ρ_rf · σ²</td>
                <td>否，趋于平稳平台</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="lesson-section">
        <h2>3. 架构与曲线图解：Bootstrap 抽样、随机子空间与方差地板</h2>
        <p>
          以下两张图拆解有放回抽样与每节点特征屏蔽的并行结构，并以精确曲线对比高相关 Bagging 与去相关随机森林的方差下界。
        </p>
        <Fig04BaggingForest />
      </section>

      <section className="lesson-section">
        <h2>4. 边界与实证反例：理清随机森林的三项误读</h2>

        <CalloutBox kind="case" title="实证案例：ISLP Boston 房价实验——随机森林（20.04）败给纯 Bagging（14.63）">
          <p>
            随机森林并非在任何数据集上都优于纯 Bagging，<code>m</code> 的最优取值取决于信号分布结构：
          </p>
          <ul>
            <li>
              <strong>高维强冗余（<code>Khan</code> 基因集，<code>p = 500</code>，ISLP Fig. 8.10）：</strong><code>m = √p ≈ 22</code> 大幅胜过 <code>m = p/2</code> 与纯 Bagging。
            </li>
            <li>
              <strong>低维强集中（<code>Boston</code> 房价，<code>p = 12</code>）：</strong>单棵剪枝树测试 MSE 为 <strong>28.07</strong>，纯 Bagging（<code>m = 12</code>）降至 <strong>14.63</strong>（<code>B=500</code> 稳于 <code>14.61</code>），而设 <code>m = 6</code> 的随机森林反而恶化至 <strong>20.04</strong>。
            </li>
          </ul>
          <p>
            根源在于 <code>Boston</code> 中仅 <code>lstat</code>（0.369）与 <code>rm</code>（0.334）两列就承载了超 70% 的信号。强行把候选特征减半虽压低了 <code>ρ</code>，却令大量关键分裂抽不到核心变量，注入了更大的单树偏差。因此 <code>m</code> 必须视作超参数经验证集选定。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="三项关键使用边界：不随 B 反弹 ≠ 不会过拟合">
          <ul>
            <li>
              <strong>“增 B 不过拟合”的精确含义：</strong>仅指测试误差随 <code>B</code> 增大平稳收敛到平台，不会像第 5 课 GBDT 那样抬头反弹；但深树记忆噪声形成的残余方差 <code>ρ · σ²</code> 与不可约下界 <code>Var(ε)</code> 永不归零。低信噪比下不控深或叶样本下限仍会过拟合；此外有限样本下 OOB 存在随机波动——ISLP <code>Heart</code> Fig. 8.8 中 OOB 略低于测试误差纯属偶然，而时间序列与实体聚类数据更会直接破坏 OOB 的独立前提（第 8 课详述）。
            </li>
            <li>
              <strong>硬投票 vs 平均概率结论反转（ISLP Ch.8 Ex.5）：</strong>10 棵树预测正类概率为 <code>[0.10, 0.15, 0.20, 0.20, 0.55, 0.60, 0.60, 0.65, 0.70, 0.75]</code>——多数硬投票（6/10 &gt; 0.5）判正类，而平均概率仅为 <code>0.45 &lt; 0.5</code> 判负类。硬投票丢弃了置信度幅值，风控与定价决策应优先聚合平均概率。
            </li>
            <li>
              <strong>降方差器的结构分工：</strong>随机森林依赖深树保证低偏差、再靠平均降方差；若单树受限过浅导致高偏差欠拟合，并行平均无法修复，必须转向下一课的 GBDT 串行纠偏。
            </li>
          </ul>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: 'Bootstrap 有放回抽样覆盖率定理与袋外（OOB）误差估计',
      kind: '数学定理/算法定义',
      formula:
        'P(样本 i ∈ OOB_b) = (1 − 1/n)^n  →  e⁻¹ ≈ 0.367879  (n → ∞)\n平均袋内唯一样本比例 = 1 − (1 − 1/n)^n  →  1 − e⁻¹ ≈ 0.632121',
      summary:
        '从大小为 n 的训练集中有放回抽取 n 次构成自助样本集 D^{*b}，任意样本被完全遗漏的概率精确为 (1 − 1/n)^n（n=100 时已达 0.3660）。对每个样本仅汇总将其留在袋外的约 B/3 棵树进行预测所算得的 OOB 误差，在 B 足够大时实质等价于留一法交叉验证（LOOCV），免去额外数据划分与 K 折重训成本。',
      assumptions: '样本之间满足独立同分布（i.i.d.），且单次自助抽样与原始训练集等规模、均匀有放回抽取。',
      boundaries:
        '当数据存在时间序列自相关或同实体多记录聚类时，随机有放回抽样会让相关样本同时跨落袋内与袋外，导致 OOB 误差严重乐观失真；此外有限样本下 OOB 存在随机起伏（ISLP Heart Fig. 8.8 中 OOB 略低于测试误差纯属“by chance”，不可误读为理论系统偏低）。',
      citations: ['[Doc01-ISLP, book p.209–212, 225, 344–345 / PDF p.217–220, 233, 351–352, Ch.5 Ex. 2]'],
    },
    {
      title: '相关集成方差坍缩恒等式与随机森林去相关机制',
      kind: '数学定理/算法定义',
      formula:
        'Var((1/B) · Σ_{b=1}^B f̂^{*b}(x)) = ρ · σ² + ((1 − ρ) / B) · σ²\n随机森林每次节点分裂屏蔽强主导特征的平均比例 = (p − m) / p',
      summary:
        '设 B 棵同分布自助树的单树方差为 σ²、任意两棵不同树的成对相关系数为 ρ ∈ [0, 1]。纯 Bagging（m = p）因共享强主导特征导致 ρ 偏高，即使 B → ∞ 方差也被锁死在硬地板 ρ·σ² 上；随机森林在每次节点分裂仅随机抽取 m < p 个候选特征（典型默认：回归 m ≈ p/3，分类 m ≈ √p），迫使 (p − m)/p 的切分绕开强主导特征，显著拉低 ρ 从而击穿方差地板。同时增大 B 仅单调缩小 ((1 − ρ)/B)·σ²，不会引起随 B 增大的过拟合反弹。',
      assumptions: '各基学习器同分布且成对相关性近似一致；回归场景采用平方误差度量均值预测方差。',
      boundaries:
        '“不随 B 过拟合”仅指测试误差随 B 趋于平稳，绝不代表随机森林免疫过拟合或误差可归零——单棵深树的噪声拟合残余 ρ·σ² 与不可约噪声 Var(ε) 始终存在；另外缩小 m 虽降低 ρ，但也会略微增加单棵树的偏差，存在偏差-相关性权衡。',
      citations: ['[Doc01-ISLP, book p.343–347 / PDF p.350–354, §8.2.1–8.2.2]'],
    },
    {
      title: '候选特征数 m 的数据依赖反转：Khan（高维冗余）vs Boston（精炼强信号）',
      kind: '实证统计规律',
      formula:
        'Boston 房价（p=12，ISLP Ch.8 Lab 测试 MSE）：\n单棵剪枝树 28.07  |  Bagging (m=12, B=100) 14.63  |  Bagging (B=500) 14.61  |  RF (m=6) 20.04',
      summary:
        '在高维强相关特征场景（如 Khan 基因表达 p=500，ISLP Fig. 8.10）中，较小候选特征集 m = √p 显著胜过 m = p/2 与纯 Bagging；但在低维、核心信号集中在少数变量的场景（如 Boston 中 lstat 重要性 0.369、rm 重要性 0.334）下，强行把 m 压到 6 反而导致测试 MSE 恶化至 20.04，大幅落后于纯 Bagging 的 14.63。',
      assumptions: '实证结果取决于有效特征占比、特征间共线性程度、样本量与信噪比。',
      boundaries:
        '切忌把 m = √p 或 p/3 当作绝对金科玉律；当特征总数 p 较小且少数特征承载大部分信号时，必须通过交叉验证或 OOB 曲线系统比较不同 m（包含接近 p 的取值）。',
      citations: ['[Doc01-ISLP, book p.347, 359–361 / PDF p.354, 366–368, Fig. 8.10]'],
    },
    {
      title: '分类集成“多数硬投票” vs “平均概率”结论反转与深树低偏差原则',
      kind: '数学定理/算法定义',
      formula:
        'ISLP Ch.8 Ex.5 样本概率 = [0.10, 0.15, 0.20, 0.20, 0.55, 0.60, 0.60, 0.65, 0.70, 0.75]\n多数硬投票：6 / 10 票 > 0.5  ⇒  判为正类 (1)\n平均概率法：mean(p) = 4.5 / 10 = 0.45 < 0.5  ⇒  判为负类 (0)',
      summary:
        '在分类集成聚合中，硬投票（Majority Vote）只记录每棵树过不过 0.5 的二值结果而丢弃置信度强弱，平均概率法（Average Probability）则保留每棵树输出概率的幅度信息，二者在置信度不对称时可直接得出相反分类结论。此外，Bagging 与 RF 必须保留未剪枝深树以维持低偏差，靠集成平均专门削减高方差。',
      assumptions: '二分类阈值默认 τ = 0.5；树模型在叶节点输出类比例作为局部概率估计。',
      boundaries:
        '若业务对假阳性与假阴性代价不对称或需要概率排序/校准，应优先汇总平均概率而非硬投票；若基学习器本身被限制得过浅（高偏差），Bagging/RF 平均操作无法消除系统性欠拟合偏差。',
      citations: ['[Doc01-ISLP, book p.343–344, 365 / PDF p.350–351, 372, Ch.8 Ex. 5]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-variance-floor',
      prompt:
        '你在一份包含 1 个超强主导特征和 10 个高度相关“替身”特征的表格上训练纯 Bagging（m = p），发现树数从 B = 50 加到 B = 2,000 后测试误差就卡在原地纹丝不动；换成随机森林（m = 4）后测试误差立刻明显下降。最根本的数学原因是？',
      options: [
        '纯 Bagging 把树加到 2,000 棵时必然发生严重过拟合，而随机森林永远不会过拟合',
        '纯 Bagging 中每棵树都抢着用强主导特征分裂导致树间相关性 ρ 很高，方差卡死在硬地板 ρ·σ² 上；随机森林通过每节点随机屏蔽部分特征压低了 ρ',
        '随机森林每棵树只用 36.8% 的数据训练，而纯 Bagging 用了 100% 的数据训练',
        '随机森林自动把所有深树剪枝成了深度为 1 的决策树桩，所以偏差更低',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '纯 Bagging 误差停滞并非因 B 增大反弹过拟合，而是受限于相关集成方差地板 ρ·σ²。',
        2: 'Bagging 与随机森林采用相同的 Bootstrap 抽样，均覆盖约 63.2% 唯一样本、留出约 36.8% 做 OOB。',
        3: '随机森林依赖深树保持低偏差，决策树桩会引入严重高偏差。',
      },
      intuitionExplanation:
        '在 Var = ρ·σ² + ((1−ρ)/B)·σ² 中，增大 B 仅消去第二项；随机森林通过每节点随机屏蔽特征降低树间相关性 ρ，从而实质下移硬地板 ρ·σ²。',
    },
    {
      id: 'q2-rf-no-overfit-myth',
      prompt:
        '同事认为“随机森林树越多越不会过拟合，直接开 5,000 棵无限深树就能让测试误差逼近 0”。最精准的反驳是？',
      options: [
        '说得不对，只要树数 B 超过 500，随机森林的方差就会按 B 线性爆炸',
        '不随 B 反弹仅指随机抽样平均项 ((1−ρ)/B)·σ² 趋于 0 而测试误差收敛到平稳平台；单树拟合噪声导致的残余地板 ρ·σ² 与不可约噪声 Var(ε) 永远不会归零',
        '随机森林必须用 L1 损失才能防止过拟合，L2 损失下树越多误差越大',
        '确实如此，只要 B 足够大，随机森林在任何数据集上的测试 MSE 都能压到 0',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '并行平均独立自助树不会令方差随 B 爆炸，误差会平稳收敛。',
        2: '随 B 平稳收敛是并行平均结构的性质，与损失函数无关。',
        3: '任何模型都无法在测试集上突破不可约下界 Var(ε)，且相关树还存在 ρ·σ² 残余方差。',
      },
      intuitionExplanation:
        '“不随 B 过拟合”仅意味着测试误差趋于平台而非像 Boosting 那样抬头反弹；单树记忆噪声的残余方差与不可约噪声下界始终存在。',
    },
    {
      id: 'q3-boston-counterexample',
      prompt:
        '在仅有 10 个特征、其中 2 列承载超 75% 信号的房价数据上，将纯 Bagging（m = 10）改为随机森林（m = 2），测试 MSE 反从 14.6 升至 20.0。最可能的原因是？',
      options: [
        '样本量太少导致 Bootstrap 漏掉了 90% 的训练数据',
        'm = 2 导致大量节点分裂压根抽不到那 2 个核心特征，虽然降低了树间相关性 ρ，但给单棵树注入了过大的偏差（ISLP Boston 经典反例）',
        '随机森林只能用于二分类任务，不能用于房价回归任务',
        '因为没有开启 OOB 评估导致模型无法收敛',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: 'Bootstrap 袋外比例仅取决于样本量 n（约 36.8%），与 m 无关。',
        2: '随机森林同样适用于回归任务。',
        3: 'OOB 仅为评估副产品，不影响模型训练。',
      },
      intuitionExplanation:
        '缩小 m 在降相关性 ρ 的同时会屏蔽核心特征、推高单树偏差；低维强信号集中场景下需经验证集调优 m，不可盲套默认公式。',
    },
    {
      id: 'q4-vote-vs-prob',
      prompt:
        '10 棵随机森林树对某患者输出患病概率：[0.10, 0.15, 0.20, 0.20, 0.55, 0.60, 0.60, 0.65, 0.70, 0.75]（ISLP Ch.8 Ex.5）。哪项判断正确？',
      options: [
        '两种方法一定给出相同结果，因为超过半数的树都大于 0.5',
        '多数硬投票（6/10 > 0.5）判为正类，而平均概率法（均值 0.45 < 0.5）判为负类；平均概率保留了各棵树的置信度强弱信息，更适合配合业务风险阈值决策',
        '平均概率法的结果是 0.60，所以两种方法都坚定判为正类',
        '只要把树的数量翻倍，多数硬投票就一定等价于平均概率法',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '10 个概率之和为 4.50，均值为 0.45 < 0.5，与多数硬投票结论相反。',
        2: '需对全部 10 棵树取均值（4.50 / 10 = 0.45），不可只算大于 0.5 的 6 棵。',
        3: '只要概率分布不对称，增加树数也无法消除硬投票与平均概率的分歧。',
      },
      intuitionExplanation:
        '硬投票将 0.55 与 0.10 折算为等权 1 票而丢弃置信度强弱；平均概率保留完整幅度信息，并支持按非对称代价设定业务阈值。',
    },
  ],
};
