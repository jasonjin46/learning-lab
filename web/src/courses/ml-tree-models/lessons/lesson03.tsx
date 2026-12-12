import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim03DecisionTree2D } from '../components/Sim03DecisionTree2D';

export const lesson03: LessonDefinition = {
  id: 'lesson-03-decision-tree-cart',
  number: 3,
  shortTitle: '决策树如何切分空间',
  title: '第 3 课：决策树切分几何——为什么用基尼和熵，不用 0-1 错误率？',
  tagline:
    '理解 CART 轴对齐矩形划分与严格凹不纯度的必要性，看清最弱链接后剪枝如何避开短视早停，以及单棵树必然走向集成学习的结构根源。',
  estimatedMinutes: 16,
  coreTakeaway:
    'CART 贪心二分切出互不相交的轴对齐矩形；分类树生长必须采用严格凹的基尼指数或交叉熵，否则同多数类提纯分裂的 0-1 错误率增益严格为 0；单棵树受限于斜线锯齿低效与极高方差，很少单独用于生产。',
  visualMode: 'interactive',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 轴对齐矩形划分：CART 的自顶向下贪心二分</h2>
        <p>
          <strong>CART（分类与回归树）</strong>通过一系列沿坐标轴垂直或水平落刀的二元阈值判断（<code>X_j &lt; s</code>），将特征空间递归划分为互不相交的矩形叶区域。落入同一叶子的所有样本共享同一输出——回归树取叶内均值，分类树取多数类或类别比例。
        </p>

        <CalloutBox kind="intuition" title="经典原书示例：ISLP Hitters 棒球手年薪 3 叶回归树">
          <ul>
            <li>
              <strong>第 1 刀（根节点）：球龄 <code>Years &lt; 4.5</code>？</strong>年轻球员落入左叶，预测年薪约 <strong>16.5 万美元</strong>——原书先对千美元年薪取自然对数，对应叶值 <code>5.107</code>，还原得 <code>e^5.107 ≈ 165</code>。
            </li>
            <li>
              <strong>第 2 刀（老将分支）：上季安打 <code>Hits &lt; 117.5</code>？</strong>普通老将落入中叶，预测约 <strong>40.3 万美元</strong>（<code>5.999</code>）；高产老将落入右叶，升至 <strong>84.5 万美元</strong>（<code>6.740</code>）。
            </li>
          </ul>
          <p>
            仅两刀三叶，树结构便自动刻画了<strong>球龄与安打的条件交互</strong>——年轻球员阶段安打数并未进入分支，而老将阶段安打数成为核心分水岭，同时不需要人工设定交互乘积项或对特征做尺度标准化。
          </p>
        </CalloutBox>

        <p>
          由于全局枚举所有矩形划分属于计算不可行问题，CART 采用<strong>自顶向下贪心二分</strong>：每步遍历全部特征 <code>j</code> 与切分阈值 <code>s</code>，按加权不纯度降幅最大化原则选出当前最优一刀：
        </p>
        <p className="mono" style={{ fontWeight: 600, margin: '0.3rem 0 0.7rem', paddingLeft: '0.8rem', borderLeft: '3px solid var(--accent-primary)' }}>
          ΔI(j, s) = I(父节点) − (n_L / n_P)·I(左子节点) − (n_R / n_P)·I(右子节点)
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>任务类型</th>
                <th>不纯度指标</th>
                <th>纯叶取值</th>
                <th>统计含义</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>回归树</strong></td>
                <td>均方误差 MSE（等价于残差平方和 RSS）</td>
                <td>0（叶内全相等）</td>
                <td>最小化叶内样本相对均值的离散程度</td>
              </tr>
              <tr>
                <td><strong>分类树（推荐）</strong></td>
                <td><strong>基尼指数（Gini）</strong> <code>1 − Σ p_k²</code></td>
                <td>0（100% 纯类）</td>
                <td>叶内随机抽两个样本分属不同类的概率</td>
              </tr>
              <tr>
                <td><strong>分类树（推荐）</strong></td>
                <td><strong>交叉熵（Cross-Entropy）</strong> <code>−Σ p_k ln p_k</code></td>
                <td>0（100% 纯类）</td>
                <td>衡量类别分布不确定性的信息熵，曲线形态与 Gini 极近</td>
              </tr>
              <tr>
                <td><strong>分类树（生长禁用）</strong></td>
                <td>0-1 分类错误率 <code>1 − max p_k</code></td>
                <td>0（100% 纯类）</td>
                <td>仅度量多数类误判比例，对同多数类提纯完全失明</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="lesson-section">
        <h2>2. 为什么分类树生长不能用 0-1 错误率？严格凹性的决定作用</h2>
        <p>
          业务考核往往直接关注分类准确率（即 <code>1 − 0-1 错误率</code>），但如果在建树生长阶段直接用 0-1 错误率挑选切分，就会在极高价值的提纯分裂上完全失灵。
        </p>

        <CalloutBox kind="case" title="实证案例：ISLP Heart 心脏病数据 RestECG 同类分裂反例">
          <p>
            ISLP 第 8 章图 8.6 给出了精确解剖：父节点含 <code>[16 患病 Yes, 4 健康 No]</code>，按心电图指标 <code>RestECG</code> 切分为左叶 <code>[7 Yes, 4 No]</code> 与右叶 <code>[9 Yes, 0 No]</code>——右叶已达 <strong>100% 纯患病</strong>，但两侧多数类均为 Yes：
          </p>
          <ul>
            <li>
              <strong>0-1 错误率：</strong>父节点 <code>4/20 = 0.2000</code>，子节点加权 <code>(11/20)×(4/11) + (9/20)×0 = 0.2000</code> → <strong>增益严格为 0.0000</strong>，拒绝切分。
            </li>
            <li>
              <strong>基尼指数（Gini）：</strong><code>0.3200 → 0.2545</code> → <strong>增益 +0.0655</strong>。
            </li>
            <li>
              <strong>交叉熵（Cross-Entropy）：</strong><code>0.5004 → 0.3605</code> → <strong>增益 +0.1399</strong>。
            </li>
          </ul>
          <p>
            几何根源在于<strong>严格凹性与琴生不等式</strong>：对二分类概率 <code>p</code>，Gini 为 <code>2p(1−p)</code>、交叉熵为 <code>−p ln p − (1−p) ln(1−p)</code>，二者图像均为向上拱起的严格凹弧线——只要分裂将父节点拆向纯度不同的两端，弦上加权均值必然严格落在弧线下方，产生正增益。而 0-1 错误率 <code>1 − max(p, 1−p)</code> 在 <code>p ≥ 0.5</code> 为笔直斜坡，三点共线榨不出任何增益。ISLP 明确规定：<strong>生长阶段必须用 Gini 或交叉熵，仅当剪枝关注准确率时才可选用 0-1 错误率</strong>。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>3. 互动模拟：2D 切分几何、剪枝路径与 Heart 增益解剖</h2>
        <p>
          轴对齐决策树面对 45° 斜线与 XOR 棋盘会暴露什么软肋？成本复杂度剪枝 α 如何挽救噪声过拟合？
        </p>
        <Sim03DecisionTree2D />
      </section>

      <section className="lesson-section">
        <h2>4. 先长满再剪枝 vs 近视早停，以及单棵树的三大硬伤</h2>
        <p>
          面对深树过拟合，直觉方案是在生长时设立增益门槛（近视早停）。但这种做法极易错失<strong>两步交互结构</strong>（如 XOR 棋盘）：第一刀本身增益极微，却是解锁下一层高增益分裂的必经步骤。
        </p>
        <p>
          CART 因此采用<strong>先长满大树 <code>T₀</code>，再自下而上做最弱链接成本复杂度剪枝</strong>——最小化带叶数惩罚的目标 <code>R(T) + α|T|</code>。随惩罚系数 <code>α</code> 从 0 连续增大，每次剪去单位叶子风险增量 <code>(R(t) − R(T_t)) / (|T_t| − 1)</code> 最小的“最弱链接”子树，数学上可证其形成唯一嵌套最优子树序列，最后交由 K 折交叉验证选定最优 <code>α*</code>。不过小样本下交叉验证自身也带有估计方差——例如 ISLP <code>Carseats</code> 中，CV 剪枝树测试准确率（72.0%）便略低于未剪枝树（73.5%）。
        </p>

        <CalloutBox kind="boundary" title="单棵决策树的三大结构性硬伤（集成学习的直接诱因）">
          <ol>
            <li>
              <strong>轴对齐锯齿与旋转脆弱性（ISLP Fig. 8.7）：</strong>面对 <code>收入 − 负债 &gt; 0</code> 这类 45° 斜边界，单特征切分被迫拼出大量锯齿阶梯，效率远逊线性模型，且不具旋转不变性；ISLP Fig. 8.3 还指出，某些简单矩形划分甚至无法由递归二分法生成。
            </li>
            <li>
              <strong>分段常数阶梯：</strong>叶内输出恒为常数，既难以平滑逼近连续函数，也埋下第 10 课“越界平顶、无法外推”的根源。
            </li>
            <li>
              <strong>层级放大导致极高方差：</strong>自顶向下的嵌套结构意味着只要根节点切分因样本微扰换了特征，下方全树结构即彻底洗牌——将数据集随机对半拆分各训一棵树，往往得到结构迥异的两棵树。正如 Friedman (2001, p.37) 所警示：单棵小树因剧烈不稳定难以支撑稳健业务归因，单棵大树则过于庞杂不可读。
            </li>
          </ol>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: 'CART 回归树分段常数表示与自顶向下贪心二分目标',
      kind: '数学定理/算法定义',
      formula:
        'f̂(X) = Σ_{j=1}^J c_j · I(X ∈ R_j),    c_j = mean_{i ∈ R_j}(y_i)\nmin_{j, s} [ Σ_{x_i ∈ R_1(j,s)} (y_i − ŷ_{R1})² + Σ_{x_i ∈ R_2(j,s)} (y_i − ŷ_{R2})² ]',
      summary:
        'CART 通过递归二元切分将特征空间划分为互不相交的轴对齐超矩形 R_1,...,R_J，并在每个叶子输出样本均值以最小化节点内总残差平方和（RSS）。在 Hitters 基准案例中，3 叶回归树按 Years < 4.5 与 Hits < 117.5 切出三档预测年薪（约 $165k / $403k / $845k）。',
      assumptions: '假设目标函数可在特征空间中被有限个局部常数矩形合理近似；贪心算法每步仅做单步最优选择。',
      boundaries:
        '局部贪心不保证全局最优（例如对称 XOR 异或问题单步分裂增益近似为 0）；递归二分“断头台切法”甚至无法表示某些特定矩形划分（ISLP Fig. 8.3）。',
      citations: ['[Doc01-ISLP, book p.332–335 / PDF p.339–342, Eq. 8.1–8.3, Fig. 8.1–8.3]'],
    },
    {
      title: '分类树三种不纯度指标与 ISLP Heart RestECG 同类分裂严格凹性证明',
      kind: '数学定理/算法定义',
      formula:
        '0-1 Error:     E_m = 1 − max_k p̂_mk             (分段线性，非严格凹)\nGini Index:    G_m = 1 − Σ_k p̂_mk²              (严格凹)\nCross-Entropy: D_m = −Σ_k p̂_mk ln(p̂_mk)         (严格凹)\nHeart [16,4] → [7,4] & [9,0]: ΔE = 0.0000 | ΔG = +0.0655 | ΔD = +0.1399',
      summary:
        '分裂增益 ΔI = I(P) − (n_L/n_P)I(L) − (n_R/n_P)I(R)。由于 Gini 与 Cross-Entropy 关于类别概率向量严格凹，任何打破父节点比例的分裂都严格获得正增益；而 0-1 错误率在多数类未发生改变的区域呈线性斜坡，导致 ISLP Heart RestECG 切出 [9 Yes, 0 No] 纯叶时增益严格为 0。',
      assumptions: '分类树节点概率由叶内经验频数 p̂_mk 估计；自然对数 ln 与 log_2 仅差常数倍 ln 2 ≈ 0.6931，完全不改变切分排序。',
      boundaries:
        '树生长阶段必须使用 Gini 或交叉熵以维持节点提纯灵敏度；若最终评价目标仅关注分类准确率，则在后续剪枝阶段可采用 0-1 错误率。另注意 ISLP Ch.8 Lab 中需区分单样本平均 log_loss 与总 Deviance = 2 Σ n_m D_m。',
      citations: [
        '[Doc01-ISLP, book p.339–341 / PDF p.346–348, Eq. 8.5–8.7, Fig. 8.6]',
        '[Doc01-ISLP, book p.355–356 / PDF p.362–363]',
      ],
    },
    {
      title: '最弱链接成本复杂度剪枝（Cost-Complexity / Weakest-Link Pruning）',
      kind: '数学定理/算法定义',
      formula:
        'C_α(T) = Σ_{m=1}^{|T|} Σ_{i: x_i ∈ R_m} (y_i − ŷ_{Rm})² + α|T|    (α ≥ 0)',
      summary:
        '先在训练集上生长出充分大的树 T_0，再随非负叶数惩罚参数 α 从 0 连续增大，每次剪去单位叶子风险增量 (R(t) − R(T_t)) / (|T_t| − 1) 最小的“最弱链接”子树，可证明得到唯一一串嵌套最优子树序列，最后以 K 折交叉验证选择最优 α*。',
      assumptions: '通过交叉验证估计各 α 对应子树的样本外泛化误差（依赖样本 i.i.d. 假设）。',
      boundaries:
        '先长满再剪枝能跨越“当前步增益小、下一步增益巨大”的近视早停陷阱；但在小样本下 CV 本身具有方差（如 ISLP Carseats 中 CV 剪枝树测试准确率 72.0% 略低于未剪枝树 73.5%）。',
      citations: [
        '[Doc01-ISLP, book p.335–338 / PDF p.342–345, Eq. 8.4, Alg. 8.1]',
        '[Doc01-ISLP, book p.357–358 / PDF p.364–365]',
      ],
    },
    {
      title: '单棵决策树的轴对齐几何局限、旋转非不变性与高方差不稳定性',
      kind: '实证统计规律',
      formula:
        '线性决策边界: f(X) = β₀ + Σ β_j X_j  (ISLP Eq. 8.8)  vs  轴对齐矩形树: f(X) = Σ c_m I(X ∈ R_m)  (Eq. 8.9)',
      summary:
        '当真实决策边界呈 45° 斜线等线性组合时，单棵树不得不切出大量锯齿阶梯才能勉强逼近，效率远劣于线性分类器（ISLP Fig. 8.7）。此外，单棵树虽对单变量单调变换不变，但对特征旋转不具不变性，且层级结构导致极高方差——样本微小扰动即可彻底改写顶层分裂与全树结构。',
      assumptions: '基于常规轴对齐单特征阈值 CART 树（非斜决策树）。',
      boundaries:
        'Friedman (2001, p.37) 亦打破“单棵树最可解释”的刻板印象：单棵小树因剧烈不稳定难以信任其结构解读，而单棵大树过于庞杂不可读；但单棵树的高方差弱点恰恰可以通过 Bagging / Random Forest 的并行平均大幅克服。',
      citations: [
        '[Doc01-ISLP, book p.341–343 / PDF p.348–350, Eq. 8.8–8.9, Fig. 8.7]',
        '[Doc02-Friedman2001, p.36–37]',
      ],
    },
  ],
  quizzes: [
    {
      id: 'q1-heart-same-class-split',
      prompt:
        '某二分类节点的样本分布为 [16 正类, 4 负类]。候选切分将其分为左子节点 [7 正类, 4 负类] 和右子节点 [9 正类, 0 负类]（右叶实现 100% 纯正类）。若分别用 0-1 分类错误率和基尼指数评估这一刀的纯度增益，结果是？',
      options: [
        '两者都给出正增益，因为右叶已经变成 100% 纯节点了',
        '0-1 错误率增益严格等于 0（判定该切分毫无用处），而基尼指数给出显著正增益（+0.0655）',
        '0-1 错误率给出正增益，但基尼指数因为左叶变杂了所以给出负增益',
        '两者增益都严格等于 0，因为父节点和两个子节点的多数类全部都是正类',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '左叶 [7, 4] 与右叶 [9, 0] 的多数类同为正类，总错分人数仍为 4/20 = 20%，0-1 错误率增益为 0。',
        2: '基尼指数严格凹，由琴生不等式保证：只要分裂改变类别比例，加权不纯度必然严格下降。',
        3: '仅分段线性的 0-1 错误率增益为 0，Gini 与交叉熵均能识别出右叶提纯的价值。',
      },
      intuitionExplanation:
        '父节点与两侧子节点多数类相同，导致 0-1 错误率加权和不变（ΔE = 0）；严格凹的 Gini（+0.0655）与交叉熵（+0.1399）则灵敏捕捉到节点提纯。',
    },
    {
      id: 'q2-diagonal-staircase',
      prompt:
        '信贷审批的真实边界为 45° 斜线「月收入 − 月负债 > 5,000 元」。不做特征工程直接用单棵 CART 决策树学习，会发生什么？',
      options: [
        '决策树只需要 1 层深度、切 1 刀就能完美学出这条 45° 斜线',
        '决策树只能切垂直或水平的矩形，被迫切出大量锯齿状阶梯来笨拙逼近斜线，需要很深的树且泛化效率不如线性模型',
        '决策树会因为斜线不是非线性曲线而直接报错拒绝运行',
        '把“基尼指数”换成“交叉熵”就能让决策树直接切出 45° 斜线边界',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '标准 CART 每次只沿单一坐标轴设阈值，无法一刀切出 45° 斜线。',
        2: '树不会报错，而是通过不断加深分层拼出锯齿阶梯来近似斜线。',
        3: '更换不纯度准则改变不了 CART 轴对齐切分的几何约束。',
      },
      intuitionExplanation:
        '轴对齐切分面对斜超平面天然低效；工程上构造「月净结余 = 月收入 − 月负债」这一线性组合特征，即可让树一刀精确切分。',
    },
    {
      id: 'q3-myopic-early-stop-vs-pruning',
      prompt:
        '为什么经典 CART 推荐“先长满再做成本复杂度后剪枝”，而不是“生长中增益低于阈值就立刻早停”？',
      options: [
        '因为后剪枝计算速度永远比早停快十倍',
        '因为某步当前增益看似很小，却可能像“搭桥”一样为下一层解锁极高增益的切分；近视早停会提前堵死这条路，而后剪枝能跨过局部平坡再回头剪掉真无用的枝叶',
        '因为早停生成的树不能用于回归任务，只能用于分类任务',
        '因为后剪枝能保证测试集准确率达到 100%',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '先长满再剪枝计算开销更大，换取的是跨越局部增益平坡的视野。',
        2: '预剪枝早停同样适用于回归与分类树，缺陷在于容易错过两步协同的交互分裂。',
        3: '任何剪枝方法都受限于不可约噪声，无法保证 100% 准确率。',
      },
      intuitionExplanation:
        '面对需两步协同的交互结构（如 XOR），第一刀单步增益微弱但不可或缺；先长满再用 α 淘汰低性价比分支可避免短视截断。',
    },
    {
      id: 'q4-single-tree-instability',
      prompt:
        '业务方希望用单棵决策树指导长期风控，理由是“流程图直观且稳定”。最需要向他们提示哪项核心风险？',
      options: [
        '单棵决策树无法处理缺失值或非线性关系，必须先对所有特征做标准化',
        '单棵决策树具有极高的方差（结构极不稳定）：把训练样本稍微增删或对半拆分，顶层切分特征就可能改变并引发整棵树结构大洗牌',
        '单棵决策树在训练阶段永远无法降低训练误差',
        '单棵决策树的偏差通常远高于简单线性回归',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '决策树天然支持非线性与交互，且基于排序切分无需特征标准化。',
        2: '未剪枝深树能将训练误差压至近零，这正是其高方差过拟合的来源。',
        3: '深树偏差极低，核心缺陷是结构不稳定的高方差。',
      },
      intuitionExplanation:
        '层级嵌套令单棵树对样本扰动高度敏感，根节点变化会触发全树结构改写——这正是工业界转向随机森林与 GBDT 集成的根本动因。',
    },
  ],
};
