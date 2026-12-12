import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim02BiasVariance } from '../components/Sim02BiasVariance';

export const lesson02: LessonDefinition = {
  id: 'lesson-02-bias-variance',
  number: 2,
  shortTitle: '偏差与方差的跷跷板',
  title: '第 2 课：偏差-方差权衡——为什么“训练满分”往往在测试集崩盘？',
  tagline:
    '将可约误差正交拆分为偏差平方与方差，看清随机森林“降方差”、GBDT“降偏差”的分工起点，并厘清“双下降”现象的真实边界。',
  estimatedMinutes: 15,
  coreTakeaway:
    '平方损失下，期望测试 MSE 严格恒等于 Bias² + Variance + σ²；随灵活度提升，偏差下降而方差上升。随机森林专攻降方差，GBDT 专攻降偏差，现代“双下降”并未推翻带噪表格中的经典权衡。',
  visualMode: 'interactive',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 偏差-方差正交分解：U 型测试曲线的数学来源</h2>
        <p>
          第 1 课观察到，测试 MSE 随模型灵活度呈 U 型曲线。统计学习用<strong>偏差-方差分解（Bias-Variance Decomposition）</strong>揭示了背后的双引擎冲突——假设从同一分布重复抽取多批独立训练集并分别拟合模型 <code>f̂_D</code>：
        </p>
        <ul>
          <li>
            <strong>高偏差（High Bias / 欠拟合）：</strong>模型结构过于僵硬（如用直线拟合非线性曲线）。跨训练集重复拟合时预测曲线高度一致（方差极低），但平均预测系统性偏离真实规律 <code>f(x₀)</code>。
          </li>
          <li>
            <strong>高方差（High Variance / 过拟合）：</strong>模型灵活度过高（如 12 次多项式或未剪枝深树），紧贴每批样本的偶然噪声。多次抽样的平均预测接近真相（低偏差），但单次拟合结果随训练集更换剧烈摇摆。
          </li>
        </ul>

        <CalloutBox kind="intuition" title="平方损失下的精确正交恒等式">
          <p className="mono" style={{ fontWeight: 600, margin: '0.2rem 0 0.55rem' }}>
            期望测试 MSE = Bias²（偏差平方） + Variance（模型方差） + σ²（不可约噪声）
          </p>
          <p>
            三项严格非负且精确相加。随着模型自由度上升，拟合曲线更容易贴近复杂规律，偏差单调下降；但每个参数分摊到的有效样本减少，单批数据的随机噪声会强烈牵动参数估计，导致方差单调攀升。总测试误差的最低点，恰好落在偏差降幅与方差增幅相互抵消的平衡处。
          </p>
        </CalloutBox>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>诊断状态</th>
                <th>训练集表现</th>
                <th>测试集表现</th>
                <th>典型代表模型</th>
                <th>对症策略</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>高偏差 · 低方差（欠拟合）</strong></td>
                <td>差（远高于 σ²）</td>
                <td>差（与训练集接近）</td>
                <td>直线拟合曲线、极浅树桩、大 K 值 KNN</td>
                <td>提升灵活度、增加有效特征、<strong>Boosting 串行降偏差（第 5 课）</strong></td>
              </tr>
              <tr>
                <td><strong>低偏差 · 高方差（过拟合）</strong></td>
                <td>极好（逼近 0）</td>
                <td>差（与训练集鸿沟巨大）</td>
                <td>高次多项式、K=1 近邻、未剪枝深树</td>
                <td>扩充样本、正则化、<strong>Bagging / 随机森林并行降方差（第 4 课）</strong></td>
              </tr>
              <tr>
                <td><strong>低偏差 · 低方差（最优区）</strong></td>
                <td>贴近 σ²</td>
                <td>贴近训练集与 σ²</td>
                <td>恰当正则化的树集成</td>
                <td>仅能靠引入新特征下移 σ²</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="lesson-section">
        <h2>2. 互动模拟：45 组平行重抽样中的 Bias² 与 Variance</h2>
        <p>
          在 45 次重抽样下，多项式次数、KNN 邻居数 K 与样本量 n 如何牵动偏差与方差的此消彼长？
        </p>
        <Sim02BiasVariance />
      </section>

      <section className="lesson-section">
        <h2>3. 经典基准与正则化杠杆：KNN 实证与缩减原理</h2>
        <CalloutBox kind="case" title="实证案例：ISLP KNN 二分类基准（贝叶斯理论下界 = 13.04%）">
          <p>
            在一个已知真实分布的模拟二分类数据集上，理论最优贝叶斯分类器的最低错分率为 <strong>13.04%</strong>。在 KNN 中模型灵活度正比于 <code>1/K</code>，不同邻居数呈现完整 U 型轨迹：
          </p>
          <ul>
            <li>
              <strong><code>K = 1</code>（极致灵活、高方差）：</strong>训练集错分率严格为 <strong>0.00%</strong>，测试集却升至 <strong>16.95%</strong>，决策边界分裂为大量孤岛。
            </li>
            <li>
              <strong><code>K = 10</code>（平衡点）：</strong>测试错分率降至 <strong>13.63%</strong>，紧贴 13.04% 理论下界。
            </li>
            <li>
              <strong><code>K = 100</code>（过度平滑、高偏差）：</strong>决策边界退化为近直线，测试错分率反弹至 <strong>19.25%</strong>。
            </li>
          </ul>
        </CalloutBox>

        <p>
          值得注意的是，局部非参数方法 KNN 对特征维度极为敏感：ISLP Ch. 3（Fig. 3.20）实证显示，在样本量 <code>n = 50</code> 时，只要混入 <code>p ≥ 4</code> 维纯噪声特征，高维空间中的“最近邻”实际已相距甚远，测试 MSE 会飙升 10 倍以上。这也直接引出下一课具备内置特征选择能力的决策树。
        </p>

        <p>
          除离散切换模型复杂度外，工程上更常用连续杠杆——<strong>正则化（Regularization / 缩减 Shrinkage）</strong>，例如岭回归（Ridge，L2）与 Lasso（L1）。在惩罚系数 <code>λ = 0</code> 附近，略微收紧权重带来的偏差平方增量起初极缓，却能令估计量方差骤降，从而以微小偏差换取总测试误差的大幅收敛。后续 XGBoost 与 LightGBM 中的 <code>lambda_l2</code> 和 <code>learning_rate</code>，本质上遵循同一机制。
        </p>
      </section>

      <section className="lesson-section">
        <h2>4. 边界澄清：“双下降”是否推翻了经典偏差-方差权衡？</h2>
        <CalloutBox kind="boundary" title="ISLP §10.8 实证澄清：参数个数 ≠ 真实有效灵活度">
          <p>
            深度学习领域常提及<strong>双下降（Double Descent）</strong>——无正则模型在参数量超过样本数后，测试误差会出现第二次下降。部分从业者由此误以为表格树模型也可放任深度拉满、强行零训练误差插值。
          </p>
          <p>
            ISLP §10.8 通过受控自然样条实验（<code>n = 20</code>、高信噪比 <code>SNR = 5.9</code>、拟合 <code>sin(X)</code>）厘清了机理：
          </p>
          <ul>
            <li>
              当自由度 <code>d</code> 撞上样本数 <code>n = 20</code>（插值阈值）时，仅有唯一曲线能强行穿过全部带噪点，剧烈震荡令测试误差飙至尖峰。
            </li>
            <li>
              当 <code>d &gt; 20</code>（如 <code>42, 80</code>）时，过参数化解有无穷多条，最小 L2 范数约束从中挑出<strong>摆动最克制、真实方差更低</strong>的那一条，测试误差随之回落。
            </li>
            <li>
              <strong>结论：</strong>偏差-方差权衡从未失效，失效的只是拿“裸参数个数 <code>d</code>”度量真实灵活度。在含噪表格数据中，恰当正则化（不强行把训练误差插值归零）几乎总是稳定击败无正则插值解。
            </li>
          </ul>
          <p style={{ marginTop: '0.5rem' }}>
            <strong>补充数学边界：</strong>精确三项可加恒等式 <code>Bias² + Var + σ²</code> 仅对回归平方损失成立；分类 0-1 错误率下偏差与方差并非简单线性相加，但宏观 U 型权衡规律依然稳固。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '期望测试均方误差的偏差-方差精确正交分解定理',
      kind: '数学定理/算法定义',
      formula:
        'E_{D, ε₀}[ (y₀ − f̂_D(x₀))² ] = Var_D(f̂_D(x₀)) + [ E_D(f̂_D(x₀)) − f(x₀) ]² + Var(ε₀)',
      summary:
        '固定未见测试点 x₀，对所有随机抽样的训练集 D 及独立测试噪声 ε₀ 取数学期望，总测试 MSE 严格恒等于方差、偏差平方与不可约噪声方差 σ² 之和，三项均非负。随着模型灵活度单调提高，偏差通常单调下降而方差单调上升，两者的相对变化率决定了测试 MSE 的经典 U 型拐点。',
      assumptions: '平方误差损失（MSE）；测试观测噪声 ε₀ 零均值且统计独立于训练集 D。',
      boundaries:
        '对分类 0-1 损失，偏差与方差不构成精确线性可加恒等式；且当真实函数本身近似线性时（ISLP Fig. 2.10），低灵活度模型已近零偏差，增加灵活度几乎只带来方差损失。',
      citations: ['[Doc01-ISLP, book p.33–36 / PDF p.43–46, Eq. 2.7, Fig. 2.12]'],
    },
    {
      title: 'KNN 分类灵活度（1/K）与偏差-方差经典实证基准',
      kind: '实证统计规律',
      formula:
        'Bayes 最优错误率 = 0.1304\nK=1 (高方差): Train=0.0000, Test=0.1695 | K=10 (最优): Test=0.1363 | K=100 (高偏差): Test=0.1925',
      summary:
        '在 KNN 中，灵活性与 1/K 成正比：K 越小边界越曲折、偏差越低但方差剧增（K=1 强制零训练误差却严重过拟合）；K 越大边界越平滑趋近线性、方差极低但偏差激增。适中 K=10 逼近理论贝叶斯下界。',
      assumptions: '二维连续模拟二分类分布，欧氏距离度量。',
      boundaries:
        'ISLP Ch.3 (Fig. 3.20) 进一步警示：作为局部非参数方法，KNN 在特征维度升高时遭遇灾难性维度诅咒（n=50 时加入 p≥4 维纯噪声即令 MSE 暴增 10 倍以上），高维表格任务中通常需要具备内置特征选择的树模型或稀疏正则化模型。',
      citations: [
        '[Doc01-ISLP, book p.39–41 / PDF p.49–51, Fig. 2.14–2.17]',
        '[Doc01-ISLP, book p.114–115 / PDF p.123–124, Fig. 3.20]',
      ],
    },
    {
      title: '正则化缩减（Ridge / Lasso）的偏差-方差杠杆原理',
      kind: '数学定理/算法定义',
      formula:
        'Ridge: min Σ(y_i − β₀ − Σ β_j x_ij)² + λ Σ β_j²\nLasso: min Σ(y_i − β₀ − Σ β_j x_ij)² + λ Σ |β_j|',
      summary:
        '惩罚系数 λ 从 0 增大时，收缩惩罚会略微引入非零偏差，但能显著压低估计量的方差（尤其在 p 较大或特征高度共线时），从而取得显著低于无约束 OLS 的测试 MSE。这一机制直接映射到现代梯度提升树的叶子权重 L1/L2 正则项与学习率收缩。',
      assumptions: '预测特征需先标准化（尺度一致），且最优正则强度 λ 需由交叉验证选定。',
      boundaries:
        '当 λ 过大时，所有非截距系数被过度压缩趋向 0，模型退化为全局均值预测，迅速坠入高偏差欠拟合区。',
      citations: ['[Doc01-ISLP, book p.237–246 / PDF p.245–254, Fig. 6.5, 6.8]'],
    },
    {
      title: '插值与双下降（Double Descent）机制澄清及表格树模型警示',
      kind: '实证统计规律',
      formula:
        'Y = sin(X) + ε, X ~ U[-5,5], n = 20, σ = 0.3 (SNR = 5.9)\nd > n 过参数化区取最小 L2 范数插值解: min Σ β̂_j²  s.t.  f̂_d(x_i) = y_i',
      summary:
        '在无正则化自然样条回归中，测试误差在插值阈值 d = n = 20 飙至尖峰，但在 d > 20（如 d = 42, 80）因采用最小范数约束选出更平滑的插值函数而再次下降。ISLP 明确指出，这并非偏差-方差权衡失效，而是“基函数个数 d”在超过插值阈值后不再准确反映模型的真实方差/灵活度。',
      assumptions: '无显式正则化、高信噪比（如 SNR = 5.9）、存在隐式或显式最小范数偏好（如 SGD 或最小二乘伪逆）。',
      boundaries:
        'ISLP §10.8 总结：在有噪声的常规数据与表格树模型中，恰当正则化（不强行把训练误差插值到 0）的非插值模型往往仍能稳定击败零训练误差的过参数化插值模型，绝不应在树模型调参中盲目追求零训练误差。',
      citations: ['[Doc01-ISLP, book p.432–435 / PDF p.439–442, §10.8, Fig. 10.20–10.21]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-diagnose-train-test',
      prompt:
        '你在训练一个客户流失预测模型，发现它在训练集上的表现非常糟糕（MSE = 0.82），而在独立测试集上也同样糟糕（MSE = 0.85），两者几乎没有拉开差距。已知该问题的不可约噪声地板大约在 0.15 左右。这个模型目前的主要病根是什么？',
      options: [
        '严重的高方差（过拟合），应该立刻加大正则化惩罚并减少特征',
        '严重的高偏差（欠拟合），模型太简陋没抓到真实规律，应该提高模型灵活度或补充非线性/交互表达能力',
        '不可约误差太高，说明换任何模型都无法把测试 MSE 降到 0.80 以下',
        '随机种子没选好，多换几个随机种子重新划分数据集就能解决',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '高方差过拟合的特征是训练极好、测试很差且差距悬殊；此处训练集误差同样很高，加大正则化只会加剧欠拟合。',
        2: '不可约误差仅约 0.15，而当前高达 0.85，说明存在约 0.70 的可约误差。',
        3: '高偏差源于模型结构表达力不足，更换随机种子无法改变系统性欠拟合。',
      },
      intuitionExplanation:
        '训练误差与测试误差同步远高于 σ²，说明模型连训练规律都未能充分拟合（高偏差），应优先提升灵活度或引入 Boosting 降偏差。',
    },
    {
      id: 'q2-knn-k-direction',
      prompt:
        '使用 K 近邻（KNN）时，K = 1 训练集错分率为 0%，但测试集错分率偏高且决策边界碎裂。为了降低方差缓解过拟合，应如何调整 K？',
      options: [
        '把 K 调得更小（比如 0.5），减少邻居干扰',
        '把 K 调大（例如调到 8~15），让更多邻近样本投票平均以平滑决策边界',
        '保持 K = 1 不变，只把训练样本量砍掉一半',
        'K 的大小只影响计算速度，完全不影响偏差和方差',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: 'K 须为正整数；K 越小灵活度 1/K 越高、方差越大，方向正好相反。',
        2: '缩减训练样本会令最近邻更不稳定，进一步放大方差。',
        3: 'K 是 KNN 的核心复杂度旋钮：K = 1 极高方差，K = n 退化为全局常数（极高偏差）。',
      },
      intuitionExplanation:
        'KNN 的有效灵活度与 1/K 成正比：增大 K 扩大局部投票半径，平滑决策边界并压低方差，但过大则会转向高偏差。',
    },
    {
      id: 'q3-bullseye-identity',
      prompt:
        '在 50 组平行重抽样实验中，某回归模型在测试点测得 Bias² = 0.04、Var = 0.36，不可约噪声 σ² = 0.10。按精确正交分解，哪项判断最准确？',
      options: [
        '期望测试 MSE 精确等于 0.50，且当前可约误差里 90% 的祸首都是方差（手太抖），应优先考虑降方差手段',
        '期望测试 MSE 等于 0.40，因为不可约噪声只在训练集里起作用',
        '模型偏差几乎为 0，所以换一套训练数据重新训练时，预测结果也一定非常稳定',
        '只要把偏差平方进一步降到 0.00，总期望测试 MSE 就能跌破 0.10',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '不可约噪声 σ² = 0.10 随新测试点产生，计入期望测试 MSE = 0.04 + 0.36 + 0.10 = 0.50。',
        2: '偏差小只代表多次拟合的平均位置准确，方差高达 0.36 说明单次训练结果极不稳定。',
        3: '即便 Bias² 与 Var 归零，期望测试 MSE 最低仍受限于 σ² = 0.10。',
      },
      intuitionExplanation:
        '总期望测试 MSE = 0.04 + 0.36 + 0.10 = 0.50，其中方差占可约误差的 90%，应优先采用正则化、增加样本或随机森林降方差。',
    },
    {
      id: 'q4-double-descent-myth',
      prompt:
        '有人援引“双下降（Double Descent）”提议在表格 LightGBM 上彻底取消深度、叶数限制与早停，把训练误差逼到 0 以期待二次下降。最严谨的回应是？',
      options: [
        '完全正确，双下降证明偏差-方差权衡已经彻底过时，任何模型越复杂越好',
        '不对：双下降并不否定偏差-方差权衡，它依赖无正则化、高信噪比与最小范数插值等前提；在带噪表格树模型中，合理正则化通常稳定击败零训练误差插值解',
        '双下降只在样本量大于一亿条时才存在，小样本光滑拼接曲线（自然样条）里根本不可能发生双下降',
        '只要打开 L2 正则化，双下降的二次谷底就会变得更深、误差更低',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: 'ISLP §10.8 证实 d > n 处的二次下降源于最小范数选出了方差更低的平滑曲线，偏差-方差权衡依然成立。',
        2: 'ISLP Fig. 10.20–10.21 正是用仅 n = 20 的一维自然样条演示了双下降。',
        3: '恰当正则化会直接消除插值阈值尖峰，呈现出整体更低、更平滑的测试误差。',
      },
      intuitionExplanation:
        '双下降揭示的是“参数个数不等于真实灵活度”；在常规带噪表格中，合理正则化与剪枝依然稳定优于零训练误差插值解。',
    },
  ],
};
