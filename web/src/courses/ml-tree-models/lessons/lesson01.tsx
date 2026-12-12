import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig01ModelComplexity } from '../components/Fig01ModelComplexity';

export const lesson01: LessonDefinition = {
  id: 'lesson-01-what-ml-learns',
  number: 1,
  shortTitle: '机器学习到底在学什么',
  title: '第 1 课：机器学习到底在学什么？——误差分解与损失函数',
  tagline:
    '从含噪观测 Y = f(X) + ε 中还原真实规律 f(X)：看清不可约误差下界，以及 L2、L1 与 Huber 损失面对离群点时的行为分化。',
  estimatedMinutes: 15,
  coreTakeaway:
    '任何模型都无法在测试集上突破不可约噪声下界 Var(ε)；决定模型面对异常值是否崩盘的，是作为优化目标的损失函数——L2 瞄准条件均值但对大残差呈平方放大，L1 瞄准中位数且梯度有界，Huber 则在精度与抗噪间取得平衡。',
  visualMode: 'diagram',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 从含噪观测中分离规律：可约误差与不可约下界</h2>
        <p>
          监督学习的核心任务十分明确：给定一组输入特征 <code>X</code>（例如房屋面积、楼层、学区）与观测输出 <code>Y</code>（成交价），在充满随机扰动的历史数据中逼近背后的系统性关系。即便两套房屋的公开属性完全一致，成交价仍会因议价时机或未记录因素而存在偏差。因此，现实观测总可拆解为两项之和：
        </p>

        <CalloutBox kind="intuition" title="核心生成模型：观测值 = 真实规律 + 随机噪声">
          <p className="mono" style={{ fontWeight: 600, margin: '0.2rem 0 0.55rem' }}>
            Y = f(X) + ε
          </p>
          <p>
            <code>f(X)</code> 代表可学习的系统规律，<code>ε</code> 代表零均值且独立于 <code>X</code> 的随机噪声。建模的目标是构建估计函数 <code>f̂(X)</code> 逼近 <code>f(X)</code>，而非拟合随机项 <code>ε</code>。
          </p>
        </CalloutBox>

        <p>
          在平方误差度量下，模型面对未见测试样本时的期望均方误差（<strong>Test MSE</strong>）可正交分解为两项：
        </p>
        <ul>
          <li>
            <strong>可约误差（Reducible Error）：</strong><code>[f(X) − f̂(X)]²</code>，源于 <code>f̂(X)</code> 尚未准确还原 <code>f(X)</code>，可通过更换算法、调整正则化或扩充样本来压低。
          </li>
          <li>
            <strong>不可约误差（Irreducible Error）：</strong>即噪声方差 <code>Var(ε) = σ²</code>。即便直接掌握真实函数 <code>f(X)</code>，新样本自带的未知扰动仍决定测试误差<strong>不可能稳定低于 σ²</strong>。
          </li>
        </ul>

        <p>
          这条水平下界划清了训练误差与测试误差的本质差异：随模型灵活度提升，训练 MSE 几乎单调下滑，甚至跌破 <code>σ²</code> 逼近 0——这并非学得更好，而是模型正在将训练样本的偶然噪声记入参数，即<strong>过拟合（Overfitting）</strong>。此时测试 MSE 会先降后升，画出经典的 U 型曲线。
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>核心概念</th>
                <th>数学定义与直观含义</th>
                <th>随模型灵活度变化</th>
                <th>工程决策意义</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>训练误差（Train MSE）</strong></td>
                <td>模型在已见训练样本上的平均平方误差</td>
                <td>几乎单调下降，可逼近 0</td>
                <td>不能作为选型依据，天然偏向高复杂度的过拟合模型</td>
              </tr>
              <tr>
                <td><strong>测试误差（Test MSE）</strong></td>
                <td>模型在独立未见样本上的期望平方误差</td>
                <td>先降后升，呈经典 <strong>U 型曲线</strong></td>
                <td>衡量泛化能力的真实标尺，最低点对应最优复杂度</td>
              </tr>
              <tr>
                <td><strong>不可约误差（σ² / 贝叶斯错误率）</strong></td>
                <td>当前特征集下的随机噪声方差或最低错分率</td>
                <td>恒定水平下界，与复杂度无关</td>
                <td>训练误差远低于 σ² 即为明确的过拟合预警信号</td>
              </tr>
              <tr>
                <td><strong>预测 vs 推断双目标</strong></td>
                <td>最小化预测误差 vs 识别特征作用关系</td>
                <td>灵活度越高，结构透明度通常越低</td>
                <td>先明确业务需求：高精黑箱（LightGBM）还是清晰归因（线性/浅树）</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="lesson-section">
        <h2>2. 图解对照：四大损失函数惩罚几何与复杂度泛化谱系</h2>
        <p>
          下面两张图分别刻画四大损失函数在离群残差处的梯度分化，以及多项式自由度跨过最优区间后训练与测试误差的 U 型背离。
        </p>
        <Fig01ModelComplexity />
      </section>

      <section className="lesson-section">
        <h2>3. 损失函数决定优化目标：L2、L1 与 Huber 的分化机制</h2>
        <p>
          <strong>损失函数（Loss Function）</strong>定义了模型惩罚预测误差的代数规则，直接决定了它在面对离群样本时的鲁棒性。设残差为 <code>r = y − f̂(x)</code>，若一组正常样本中混入极少数偏离数十倍的脏数据，三种回归损失的表现截然不同：
        </p>
        <ul>
          <li>
            <strong>L2 平方损失（MSE）：</strong>以 <code>½r²</code> 计罚，残差放大 10 倍，惩罚即暴涨 100 倍，梯度 <code>r</code> 随离群幅度无界增长。为压低少数极端点的巨额惩罚，模型被迫大幅偏离多数正常样本，拟合的是条件均值。
          </li>
          <li>
            <strong>L1 绝对损失（MAE）：</strong>以 <code>|r|</code> 计罚，梯度恒为 <code>sign(r) ∈ {'{−1, +1}'}</code>，无论离群点偏离多远，其拉扯力严格封顶。模型收敛于条件中位数，抗噪性极强，但在洁净正态数据上统计效率略低。
          </li>
          <li>
            <strong>Huber 混合损失：</strong>设定分界阈值 <code>δ</code>——<code>|r| ≤ δ</code> 内沿用二次平滑惩罚以保持高精度，<code>|r| &gt; δ</code> 切换为线性惩罚以封顶梯度，兼顾洁净效率与重尾抗噪。
          </li>
        </ul>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>损失函数</th>
                <th>理论最优目标</th>
                <th>异常值敏感度</th>
                <th>典型适用场景</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>L2 平方损失（MSE）</strong></td>
                <td>条件均值 <code>E[Y | X]</code></td>
                <td>极度敏感（残差平方放大、梯度无界）</td>
                <td>误差近似高斯分布、无极端脏标签的常规回归</td>
              </tr>
              <tr>
                <td><strong>L1 绝对损失（MAE）</strong></td>
                <td>条件中位数 <code>median(Y | X)</code></td>
                <td>高度鲁棒（线性罚分、梯度有界 ±1）</td>
                <td>存在厚尾波动或极端脏标签的数据</td>
              </tr>
              <tr>
                <td><strong>Huber 混合损失</strong></td>
                <td>小误差趋均值，大误差线性截断</td>
                <td>兼顾高精度与强抗噪</td>
                <td>噪声尾部分布未知时的稳健回归首选</td>
              </tr>
              <tr>
                <td><strong>二分类对数损失（Log-Loss）</strong></td>
                <td>对数几率 <code>ln(p/(1−p))</code></td>
                <td>重罚高置信度误判</td>
                <td>需要输出校准概率的风控、点击率与医疗预测</td>
              </tr>
            </tbody>
          </table>
        </div>

        <CalloutBox kind="case" title="实证案例：2001 年 Friedman 100 组目标函数的“正态 vs 重尾 Slash”对决">
          <p>
            GBDT 之父 Jerome Friedman 在 2001 年奠基论文中构造了 <strong>100 组 10 维随机函数</strong>（信噪比 SNR = 1:1），系统对比了三种损失函数：
          </p>
          <ul>
            <li>
              <strong>洁净正态噪声下：</strong>默认平方损失 <code>LS_TreeBoost (L2)</code> 赢下 73/100 局（距理论最优仅差 <strong>+0.2%</strong>），<code>Huber</code> 紧贴其后（<strong>+0.9%</strong>，27/100 胜），纯 <code>L1 (LAD)</code> 略逊（<strong>+7.4%</strong>）。
            </li>
            <li>
              <strong>重尾 Slash 噪声下：</strong><code>LS_TreeBoost (L2)</code> 相对误差暴涨 <strong>+364.6%</strong>（100 局全败，仅解释 5% 方差）；而 <code>Huber</code> 拿下 68/100 冠军（<strong>+1.0%</strong>），<code>L1</code> 以 <strong>+4.1%</strong>（32/100 胜）稳居第二。
            </li>
          </ul>
          <p>
            结论明确：只要无法确保业务标签噪声严格服从正态分布，优先验证 Huber 远比盲用 L2 稳健。
          </p>
        </CalloutBox>

        <CalloutBox kind="pitfall" title="关键区分：“树模型不怕异常值”仅对输入 X 成立，对输出 Y 不成立">
          <ul>
            <li>
              <strong>输入特征 X 的离群点（如年龄误录为 999）：</strong>树模型确实几乎免疫。树分裂仅依赖特征排序位置（单调变换不变性），999 与 80 落在阈值同一侧，不会拉爆参数。
            </li>
            <li>
              <strong>输出标签 Y 的离群点（如 100 元误录为 100 万元）：</strong>在默认 L2 损失下，单个极端标签会产生天价残差与梯度，直接扭曲分裂结构与叶均值；此时必须清洗标签或改用 <code>huber</code> / <code>regression_l1</code>。
            </li>
          </ul>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>4. 边界澄清：不可约误差并非静态宿命</h2>
        <CalloutBox kind="boundary" title="何时“不可约误差”能够转化为“可约误差”？">
          <p>
            <strong>特征边界：</strong>ISLP 指出，随机项 <code>ε</code> 中既包含纯粹的随机波动，也混杂着当前尚未采集的关键变量。仅凭面积预测房价时 <code>σ²</code> 很高；引入学区与交通距离后，原本无法解释的方差立刻转化为可学习信号——特征质量往往比反复网格调参更具决定性。
          </p>
          <p>
            <strong>分类下界：</strong>分类任务同样存在理论地板——<strong>贝叶斯错误率（Bayes Error Rate）</strong>。即使知晓真实条件概率并恒选最大后验类别，仍存在不可消除的最低错分率。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '统计学习数据生成模型与可约 / 不可约误差正交分解',
      kind: '数学定理/算法定义',
      formula:
        'Y = f(X) + ε,   E[ε] = 0,   ε ⊥ X\nE[(Y − f̂(X))²] = [f(X) − f̂(X)]² (可约误差) + Var(ε) (不可约误差)',
      summary:
        '在固定估计函数 f̂ 与特征点 X 下，由于 ε 零均值且独立于 X，交叉项 2[f(X) − f̂(X)]E[ε] 严格为零，平方预测误差精确拆分为可约误差与不可约误差 Var(ε) 之和。在特征集合不变的前提下，Var(ε) 构成任何模型都无法突破的测试 MSE 硬下界。',
      assumptions: '可加零均值独立噪声 E[ε | X] = 0 且采用平方误差（L2）损失度量。',
      boundaries:
        'Var(ε) 既包含纯随机扰动，也包含未观测到的隐藏解释变量；若未来引入新的有效特征，原属不可约误差的部分可转化为可约误差。若训练集 MSE 远低于 Var(ε)，必意味着模型在拟合噪声。',
      citations: ['[Doc01-ISLP, book p.16–19 / PDF p.26–29, Eq. 2.1–2.3]'],
    },
    {
      title: '过拟合的严格操作定义与贝叶斯最优错误率下界',
      kind: '数学定理/算法定义',
      formula:
        'Train MSE = (1/n) Σ (y_i − f̂(x_i))²,    Test MSE = E[(y_0 − f̂(x_0))²]\nBayes Error Rate = 1 − E_X[ max_j Pr(Y = j | X) ]',
      summary:
        '当某高灵活性模型产生极小训练误差却伴随较大测试误差（严格而言，存在更低灵活性的模型获得更低测试误差）时，即为过拟合。在分类任务中，将每个观测分配给最大后验概率类别的贝叶斯分类器严格最小化 0-1 测试错误率，贝叶斯错误率即分类问题的不可约误差等价物。',
      assumptions: '测试点 (x_0, y_0) 独立于训练集且与训练集同分布（i.i.d.）。',
      boundaries:
        'ISLP Fig. 2.9–2.11 实证表明，无论真实函数接近线性还是高度非线性，训练 MSE 均随灵活度单调下降，而测试 MSE 呈经典 U 型；仅凭训练误差选择模型必然导致灾难性过拟合。',
      citations: ['[Doc01-ISLP, book p.29–39 / PDF p.39–49, Eq. 2.5–2.11, Fig. 2.9–2.11]'],
    },
    {
      title: '经验风险最小化下 L2、L1 与 Huber 损失对应的理论最优目标与负梯度',
      kind: '数学定理/算法定义',
      formula:
        'L2:    L = ½(y−F)²         ⇒  −∂L/∂F = y−F           ⇒  F*(x) = E[Y | x]\nL1:    L = |y−F|           ⇒  −∂L/∂F = sign(y−F)     ⇒  F*(x) = median(Y | x)\nHuber: L = ½r² (|r|≤δ) else δ(|r|−δ/2)  ⇒  大残差处梯度被截断至 ±δ',
      summary:
        '在 F*(x) = argmin_F E[L(y, F) | x] 框架下，损失函数直接决定模型拟合条件分布的哪一个统计量：L2 瞄准条件均值但对大残差呈二次方放大；L1 瞄准条件中位数且梯度有界；Huber M-损失在 |r| ≤ δ 保持二次平滑以保留高效率，在 |r| > δ 切换线性惩罚以抵御重尾离群点。',
      assumptions: '条件分布一阶矩存在（L2 需二阶矩有限以保证方差稳定）；Huber 阈值 δ 需按残差尺度或分位数合理设定。',
      boundaries:
        '树模型仅对输入特征 X 的单调变换与极端异常值具有不变性，而对输出标签 y 的离群点是否鲁棒完全取决于损失函数选择；此外 L1 几乎处处二阶导数为 0，在二阶泰勒框架下需改为中位数叶权更新（如 LightGBM linear_tree 不支持 regression_l1）。',
      citations: ['[Doc02-Friedman2001, p.7–11, Eq. 14–22]', '[Doc07-LGBM-Params, L122–L168, L807]'],
    },
    {
      title: 'Friedman (2001) 正态噪声 vs 重尾 Slash 噪声的 100 组蒙特卡洛实证基准',
      kind: '实证统计规律',
      formula:
        '正态噪声 (SNR=1:1): LS +0.2% (73/100胜) | Huber +0.9% (27/100胜) | LAD +7.4% (0/100胜)\nSlash重尾 (u/v):    Huber +1.0% (68/100胜) | LAD +4.1% (32/100胜) | LS +364.6% (0/100胜, 仅解释5%方差)',
      summary:
        '在 100 个随机生成的 10 维非张量积目标函数上，LS_TreeBoost（L2）在洁净高斯误差下仅略胜 Huber 0.7%，却在重尾 Slash 误差下发生灾难性崩塌；M_TreeBoost（Huber, α=0.9）在两种极端分布下都保持在最优值 1% 以内。',
      assumptions: '10 维连续特征、信噪比 SNR = 1/1、5000 训练样本与 2500 验证选轮、11 叶回归树与 ν = 0.1。',
      boundaries:
        '在无极端离群值的离散/有限取值真实数据（如论文表 5 的 Demographic 数据集）上，L2 / L1 / Huber 之间的差异会显著收窄（0.57–0.63），并非所有场景都能观察到百倍差距。',
      citations: ['[Doc02-Friedman2001, p.17–18, 35, §6.2, Fig. 2, Table 5]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-irreducible-floor',
      prompt:
        '在房价预测中，当前特征集下的不可约误差方差约为 σ² = 0.25。同事提高模型复杂度后，将训练集 MSE 压至 0.01 并认为结果极佳。最合理的判断是？',
      options: [
        '训练集 MSE 已经突破了 0.25 的不可约下界，说明测试集 MSE 也一定能低于 0.25',
        '高度危险：训练集 MSE 远低于 σ² 说明模型正在记忆训练样本的随机噪声，新数据上的测试误差很可能大幅恶化',
        '只要把损失函数从 L2 换成 L1，测试集 MSE 就能稳定低于不可约下界 0.25',
        '训练集 MSE 越接近 0 永远越好，只需要把这批数据再多复制几遍训练就行',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '不可约误差 σ² = 0.25 是测试集的理论下界；训练集可以靠拟合噪声逼近 0，但新样本上不可能稳定跌破 σ²。',
        2: '更换损失函数能提升对异常值的抗噪性，但无法改变数据本身自带的不可约随机噪声下界。',
        3: '复制已有训练数据不引入新信息，只会令模型更顽固地记忆原有噪声点。',
      },
      intuitionExplanation:
        '特征集合不变时，新样本期望测试 MSE 严格满足「可约误差 + σ² ≥ 0.25」。训练 MSE 远低于 0.25 说明模型已把随机项 ε 编入参数，属于典型过拟合。',
    },
    {
      id: 'q2-overfitting-def',
      prompt:
        '假设真实规律是直线 y = 1.5x + 0.4 + 噪声。分别用 1 次直线和 12 次多项式拟合这批带噪训练样本，哪种现象最符合统计学习规律？',
      options: [
        '12 次多项式连训练集 MSE 都会比 1 次直线更高，因为它太复杂算不过来',
        '1 次直线和 12 次多项式在测试集上表现完全一样，因为 12 次多项式包含直线作为特例',
        '12 次多项式在训练集 MSE 更低，但因为它为了迎合噪声弯弯曲曲，测试集 MSE 明显高于 1 次直线',
        '只要样本量不超过 30 条，模型次数越高测试集误差越低',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '无正则化时，12 次多项式包含 1 次直线作为特例，其训练 MSE 必然小于等于 1 次直线。',
        1: '有限带噪样本下，无约束高次多项式会调动高次系数迎合噪声，导致测试集误差剧增。',
        3: '恰恰相反，样本越少时高次多项式越容易剧烈震荡，测试误差放大越显著。',
      },
      intuitionExplanation:
        '过拟合的操作定义正是：存在灵活度更低的模型（1 次直线）在测试集上击败了训练误差更低的复杂模型（12 次多项式）。',
    },
    {
      id: 'q3-outlier-y-vs-x',
      prompt:
        '风控团队用回归树预测用户季度消费额 y。输入特征“注册天数 X”含几个 99999 的脏值，目标标签 y 含 5 笔多打两个零的天价错账。直接用默认 L2 (MSE) 训练时，哪类脏数据杀伤力最大？',
      options: [
        '输入特征 X 的异常值杀伤力最大，因为树模型会把它乘进线性回归系数里导致数值爆炸',
        '输出标签 y 的天价错账杀伤力最大，因为默认 L2 平方损失会把大残差平方放大，把树分裂和叶均值彻底拽歪',
        '两者都完全没影响，因为树模型天生对一切异常值 100% 免疫',
        '两者都会让树模型彻底报错崩溃，无法完成任何一次切分',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '决策树切分仅依赖特征大小排序（如 X > 1000），不做特征乘法，因此对输入 X 的极端值几乎免疫。',
        2: '树对输入 X 异常值鲁棒，但在默认 L2 损失下对输出标签 y 的极端离群点极为脆弱。',
        3: '树模型会静默完成训练，但分裂阈值与叶均值已被 5 笔脏标签严重拉偏。',
      },
      intuitionExplanation:
        '树按特征秩次切分，天然免疫输入 X 的单调缩放与离群点；但输出 y 的极端值在 L2 平方惩罚下会主导梯度与叶均值，必须清洗或切换 Huber / L1 损失。',
    },
    {
      id: 'q4-missing-feature-boundary',
      prompt:
        '医院仅用“年龄 + 体重”预测血糖，无论换线性回归、随机森林还是 LightGBM，测试集 MSE 都卡在 4.2（接近当前不可约地板）。哪项措施最可能真正突破 4.2？',
      options: [
        '把树模型的深度从 5 层狂拉到 30 层，让训练集 MSE 压到 0.001',
        '继续在现有两列特征上反复穷举微调 500 组参数（网格调参）',
        '补充收集“空腹胰岛素水平、近期饮食糖分、家族病史”等关键缺失特征',
        '把测试集样本偷偷并进训练集里一起训练再评估',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '加深树只能压低训练误差，在特征不变时无法突破当前的不可约地板 4.2，反而诱发过拟合。',
        1: '调参只能缩小可约误差；贴近不可约地板 σ² 后，继续死磕超参几乎没有收益。',
        3: '把测试集并入训练集属于数据泄露，得到的分数不具备任何样本外预测价值。',
      },
      intuitionExplanation:
        '不可约方差 σ² 中包含了尚未入表的关键驱动变量；引入有效新特征能将原本不可解释的噪声转化为可学习信号，从根源下移误差地板。',
    },
  ],
};
