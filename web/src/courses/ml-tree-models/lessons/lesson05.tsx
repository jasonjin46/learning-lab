import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim05GbdtStepper } from '../components/Sim05GbdtStepper';

export const lesson05: LessonDefinition = {
  id: 'lesson-05-gbdt-gradient-boosting',
  number: 5,
  shortTitle: 'GBDT 与函数空间梯度下降',
  title: '第 5 课：GBDT 核心机制——函数空间梯度下降与增量收缩',
  tagline:
    '当单棵树不再各自为战，而是沿着损失负梯度串行接力修补残差，小步收缩便成了决定泛化与发散的命门。',
  estimatedMinutes: 18,
  coreTakeaway:
    'GBDT 将梯度下降推广至函数空间：每轮用浅回归树拟合损失负梯度，再对各叶独立求原始损失最优步长并乘小学习率 ν 累加。与随机森林相反，GBDT 随轮数 M 必过拟合，且 ν ≥ 2 将触发数值发散。',
  visualMode: 'interactive',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 从并行降方差到串行降偏差：GBDT 的加性残差接力</h2>
        <p>
          随机森林并行平均多棵深树，专攻降方差；若基学习器受限于浅树而存在系统性欠拟合（高偏差），并行平均无济于事。<strong>梯度提升决策树（GBDT）</strong>采用相反的串行接力路线：
        </p>
        <ol>
          <li>
            <strong>第 0 轮初始化：</strong>先输出使全局损失最小的常数预测 <code>F₀(x)</code>——平方损失下即全体样本均值 <code>ȳ</code>。
          </li>
          <li>
            <strong>第 1 轮残差修正：</strong>计算当前残余误差 <code>rᵢ = yᵢ − F₀(xᵢ)</code>，训练一棵受限浅树 <code>h₁(x)</code> 拟合该残差，再乘以小学习率 <code>ν</code> 缓慢更新：<code>F₁(x) = F₀(x) + ν · h₁(x)</code>。
          </li>
          <li>
            <strong>第 2 至 M 轮串行迭代：</strong>基于最新累计预测 <code>F_{'{m−1}'}</code> 重新核算残余误差，派下一棵浅树接力修补，由数百棵弱树叠加出精细的非线性边界。
          </li>
        </ol>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>对比维度</th>
                <th>Bagging / 随机森林（第 4 课）</th>
                <th>GBDT 梯度提升树（本课）</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>建树顺序</td>
                <td>并行独立</td>
                <td>串行依赖（每棵树修补前序残余误差）</td>
              </tr>
              <tr>
                <td>单棵基树形态</td>
                <td>未剪枝深树（低偏差、高方差）</td>
                <td>受限浅树 / 小叶数（高偏差、低方差）</td>
              </tr>
              <tr>
                <td>首要数学作用</td>
                <td>平均 + 去相关大幅<strong>降方差</strong></td>
                <td>残差接力逐步<strong>降偏差</strong></td>
              </tr>
              <tr>
                <td>增大树数会否过拟合？</td>
                <td><strong>不随 B 反弹</strong>，收敛至平台</td>
                <td><strong>必然过拟合</strong>，须靠独立验证集早停</td>
              </tr>
              <tr>
                <td>最高特征交互阶数</td>
                <td>深树天然覆盖高阶交互</td>
                <td>严格受单树叶数 <code>J</code> 封顶：至多 <code>min(J − 1, p)</code> 阶</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="lesson-section">
        <h2>2. Friedman (2001) 核心框架：函数空间梯度下降与逐叶最优步长</h2>
        <p>
          直接拟合 <code>y − F</code> 仅适用于平方损失（L2）。线性模型沿参数向量做梯度下降；为了统一处理抗噪回归（L1 / Huber）与二分类概率（Log-Loss），Jerome Friedman（2001）将优化对象直接切换为样本预测值向量 <code>[F(x₁), …, F(x_N)]</code>，在函数空间里将每轮迭代分离为两步：
        </p>

        <CalloutBox kind="intuition" title="TreeBoost 两步分离机制：伪残差定结构，原始损失定叶权">
          <p className="mono" style={{ fontWeight: 600, margin: '0.35rem 0 0.55rem' }}>
            伪残差 rᵢ^(m) = − [ ∂L(yᵢ, F(xᵢ)) / ∂F(xᵢ) ]_{'{F = F_{m−1}}'}
          </p>
          <p>
            第一步，计算各样本处当前损失的<strong>负梯度（伪残差）</strong>，指向损失下降最快的方向——在 L2 下恰为 <code>y − F</code>；随后统一用高速 MSE 回归树拟合伪残差，划定 <code>J</code> 个叶区。第二步，在每片叶区内单独求解原始损失 <code>L</code> 的精确最优叶权 <code>γ_jm</code>，再乘以学习率 <code>ν</code> 累加。
          </p>
        </CalloutBox>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>损失函数 L(y, F)</th>
                <th>第 m 轮负梯度（伪残差 rᵢ）</th>
                <th>叶节点最优步长 γ_jm</th>
                <th>收敛目标</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>L2 平方损失</strong> (LS)</td>
                <td className="mono">yᵢ − F(xᵢ)</td>
                <td>叶内残差<strong>均值</strong></td>
                <td>条件均值 E[Y | x]</td>
              </tr>
              <tr>
                <td><strong>L1 绝对损失</strong> (LAD)</td>
                <td className="mono">sign(yᵢ − F(xᵢ)) ∈ {'{−1, +1}'}</td>
                <td>叶内残差<strong>中位数</strong></td>
                <td>条件中位数 median(Y | x)</td>
              </tr>
              <tr>
                <td><strong>Huber 鲁棒损失</strong> (M)</td>
                <td>小残差保留 <code>y − F</code>；越界截断为 <code>±δ_m</code></td>
                <td>以叶内中位数为中心的截断更新</td>
                <td>正常区近均值，离群区封顶</td>
              </tr>
              <tr>
                <td><strong>二分类 Log-Loss</strong></td>
                <td className="mono">yᵢ − pᵢ （pᵢ = σ(F(xᵢ))）</td>
                <td className="mono">Σ(yᵢ − pᵢ) / Σ[pᵢ(1 − pᵢ)]（牛顿步）</td>
                <td>对数几率 ln(p / (1 − p))</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p style={{ fontSize: '0.92rem', color: 'var(--ink-secondary)' }}>
          二分类场景下，多棵树在实数轴上累加<strong>对数几率（log-odds）</strong>，再经 Sigmoid <code>σ(F)</code> 映射回 <code>(0, 1)</code> 概率；牛顿步则利用一阶斜率与二阶曲率比值实现高效叶权更新。Friedman 论文使用的半对数几率形式与现代框架的全对数几率牛顿步仅差精确 2 倍系数（<code>w* = 2γ</code>），还原出的预测概率完全一致。
        </p>

        <p>
          按多元函数的 <strong>ANOVA 交互展开</strong> <code>F(x) = Σ fⱼ(xⱼ) + Σ f_jk(xⱼ, x_k) + …</code>，一棵含 <code>J</code> 片叶子的树从根到叶至多切分 <code>J − 1</code> 次；由于 GBDT 是多棵树的线性加和，<strong>整个集成的最高特征交互阶数严格被单树叶数封顶于 <code>min(J − 1, p)</code></strong>。
        </p>
        <p>
          决策树桩（<code>J = 2</code>）严格零交互，在 Friedman 100 组含交互仿真中误差偏高 <strong>+23.2%</strong>；实战中 <code>J = 4 ~ 8</code>（浅深度 2~4）通常兼顾低阶交互捕捉与方差控制，避免 <code>J = 21</code> 这类大树拟合虚假高阶噪声交互。
        </p>
      </section>

      <section className="lesson-section">
        <h2>3. 互动模拟：步进观察残差消减、Huber 截断与 ν ≥ 2 发散</h2>
        <p>
          单步累加新树如何吃掉残差？学习率跨过 1 与 2 会怎样从震荡滑向发散，Huber 又如何压住离群梯度？
        </p>
        <Sim05GbdtStepper />
      </section>

      <section className="lesson-section">
        <h2>4. Shrinkage 增量收缩律与三大工程边界</h2>
        <p>
          既然单轮已求出叶内最优步长 <code>γ_jm</code>，为何还要乘以很小的学习率 <code>ν</code> 主动削减单步更新？若一步到位（<code>ν = 1.0</code>），前几棵树会激进锁定带有噪声的局部结构，后续很难纠偏；缩小步长迫使模型每轮重新核算全局残差，让不同特征轮流切入修正。
        </p>
        <p>
          Friedman (2001) <strong>Table 1</strong> 在 <code>N = 5,000</code> 训练、<code>10,000</code> 验证、10 特征与 11 叶树设定下给出了量化对照——表中二分类 Deviance 即 <code>2 × Log-Loss</code>：
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>学习率 ν</th>
                <th className="num">LS 回归误差（M*）</th>
                <th className="num">LAD 回归误差（M*）</th>
                <th className="num">二分类 Deviance（M*）</th>
                <th className="num">0-1 错分率（M*）</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="mono"><strong>1.00</strong></td>
                <td className="num">0.48（M* = 15）</td>
                <td className="num">0.57（M* = 19）</td>
                <td className="num">0.60（M* = 20）</td>
                <td className="num">0.111（M* = 436）</td>
              </tr>
              <tr>
                <td className="mono">0.50</td>
                <td className="num">0.40（M* = 43）</td>
                <td className="num">0.44（M* = 19）</td>
                <td className="num">0.50（M* = 80）</td>
                <td className="num">0.106（M* = 371）</td>
              </tr>
              <tr>
                <td className="mono">0.25</td>
                <td className="num">0.34（M* = 77）</td>
                <td className="num">0.38（M* = 84）</td>
                <td className="num">0.46（M* = 310）</td>
                <td className="num">0.099（M* = 967）</td>
              </tr>
              <tr>
                <td className="mono"><strong>0.125</strong></td>
                <td className="num"><strong>0.32</strong>（M* = 146）</td>
                <td className="num"><strong>0.35</strong>（M* = 307）</td>
                <td className="num">0.45（M* = 570）</td>
                <td className="num">0.098（M* = 580）</td>
              </tr>
              <tr>
                <td className="mono"><strong>0.06</strong></td>
                <td className="num"><strong>0.32</strong>（M* = 326）</td>
                <td className="num"><strong>0.35</strong>（M* = 509）</td>
                <td className="num"><strong>0.44</strong>（M* = 1000）</td>
                <td className="num"><strong>0.094</strong>（M* = 994）</td>
              </tr>
              <tr>
                <td className="mono">0.03</td>
                <td className="num">0.32（M* = 855）</td>
                <td className="num">0.35（M* = 937）</td>
                <td className="num">0.45（M* = 1000）</td>
                <td className="num">0.097（M* = 979）</td>
              </tr>
            </tbody>
          </table>
        </div>

        <ul>
          <li>
            <strong>慢学红利与边际甜点：</strong>不收缩时 LS 第 15 轮、Deviance 第 20 轮即开始过拟合；降到 <code>ν = 0.06</code> 将 LS 误差砍掉 <strong>33%</strong>（0.48→0.32）、LAD 砍掉 <strong>39%</strong>（0.57→0.35），压至 <code>0.03</code> 收益微薄却成倍拖慢训练。每轮配合无放回行子采样（<code>subsample &lt; 1.0</code>）则进一步为串行树注入去相关降方差效应。
          </li>
          <li>
            <strong>必须每步收缩：</strong>按 <code>ν = 1.0</code> 训完再统一缩放几乎无效，唯独每步收缩能重塑后续残差与树分裂结构；Friedman Fig. 4–5 证实，开启 <code>ν = 0.1</code> 后三大 Boosting 流派原本高达 15% 的性能差距几乎归零。
          </li>
          <li>
            <strong>校准早于准确率过拟合：</strong><code>ν = 1.0</code> 时 Deviance 第 20 轮见底反弹，但 0-1 错分率仍持续下降至第 436 轮——这一背离将在第 10 课深入拆解。
          </li>
        </ul>

        <CalloutBox kind="boundary" title="核心边界：过拟合必然性、ν ≥ 2 发散与标签离群点">
          <p>
            <strong>1. 树数过多必过拟合：</strong>与随机森林相反，串行接力耗尽真实规律后必然逐轮记忆噪声 <code>εᵢ</code>（ISLP Fig. 8.13），必须采用<strong>小 ν + 足够大上限 M + 独立验证集早停</strong>。
          </p>
          <p>
            <strong>2. 步长稳定界：</strong>在 L2 下单轮精准拟合残差 <code>r₀</code> 后，新残差满足 <code>r₁ = (1 − ν)·r₀</code> 且 <code>MSE₁ = (1 − ν)²·MSE₀</code>。<code>0 &lt; ν &lt; 1</code> 平滑收敛；<code>1 &lt; ν &lt; 2</code> 正负过冲震荡；<code>ν ≥ 2</code> 使误差按 <code>(1 − ν)² ≥ 1</code> 指数发散——例如 <code>ν = 2.1</code> 单步便把 MSE 放大 1.21 倍。
          </p>
          <p>
            <strong>3. 标签离群点与通往下一课：</strong>呼应第 1 课实证——重尾 Slash 噪声下 L2 误差暴涨 <strong>+364.6%</strong>，而 Huber 仅落后最优 +1.0%——面对脏标签务必远离裸 L2。若再将二阶曲率 <code>hᵢ</code> 与显式正则 <code>(λ, γ)</code> 贯通进每次切分打分，即步入下一课的 <strong>XGBoost 与 LightGBM</strong>。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: 'Friedman (2001) 函数空间梯度下降与 TreeBoost 逐叶精确最优更新',
      kind: '数学定理/算法定义',
      formula:
        'F_0(x) = argmin_ρ Σ_i L(y_i, ρ)\n伪残差：ỹ_{im} = −[∂L(y_i, F(x_i)) / ∂F(x_i)]_{F=F_{m−1}}\n逐叶最优步长：γ_{jm} = argmin_γ Σ_{x_i ∈ R_{jm}} L(y_i, F_{m−1}(x_i) + γ)\n更新：F_m(x) = F_{m−1}(x) + ν · Σ_{j=1}^J γ_{jm} · I(x ∈ R_{jm})',
      summary:
        '将优化变量从有限维参数空间推广至样本函数值向量空间 F ∈ R^N。每轮先计算当前预测处的损失负梯度（伪残差），以高速最小二乘回归树拟合伪残差划定叶区 {R_{jm}}，再针对每个互斥叶区独立求解原始损失 L 的最优叶权（L2 取残差均值、L1 取残差中位数、Huber 取中位数中心截断一步更新、二分类 Log-Loss 取单步 Newton-Raphson 步长）。在二分类下，Friedman 半对数几率公式 γ = Σỹ / Σ|ỹ|(2−|ỹ|) 与现代全对数几率公式 w* = −Σ(p−y) / Σp(1−p) 满足精确 2 倍恒等（w* = 2γ），概率预测完全一致。',
      assumptions: '损失函数 L(y, F) 关于 F 几乎处处可微（Log-Loss 牛顿步另要求局部二阶导和严格为正）；训练样本用于近似总体期望风险。',
      boundaries:
        '纯 L1 损失二阶导几乎处处为 0，不能直接套用标准二阶牛顿叶权公式而必须改为残差中位数；若二分类出现全叶极端纯净（所有样本 p(1−p) → 0），牛顿步分母趋零需加下界或 L2 正则 λ 保护。',
      citations: ['[Doc02-Friedman2001, p.2–13, Eq. 1–34, Alg. 1–5]', '[Doc01-ISLP, book p.348–349 / PDF p.355–356, Alg. 8.2]'],
    },
    {
      title: '增量收缩（Shrinkage ν）正则化律、步长发散边界与校准-准确率分离现象',
      kind: '实证统计规律',
      formula:
        'L2 单步完美拟合残差时：r_1 = (1 − ν)·r_0，MSE_1 = (1 − ν)²·MSE_0  ⇒  ν ≥ 2 必然发散\nFriedman Table 1 (N=5000, 10维, 11叶树)：\nν=1.0 → LS 0.48 (M*=15) | LAD 0.57 (M*=19) | Deviance 0.60 (M*=20) | 0-1 Err 0.111 (M*=436)\nν=0.06 → LS 0.32 (M*=326) | LAD 0.35 (M*=509) | Deviance 0.44 (M*=1000) | 0-1 Err 0.094 (M*=994)',
      summary:
        '与 Bagging/RF 随树数 B 收敛不同，GBDT 迭代轮数 M 过大必然过拟合（ISLP Fig. 8.13 直观展示 Boosting 测试误差在几百轮后回升）。将增量收缩学习率 ν 从 1.0 降至 ≤ 0.125 可将测试误差大幅削减约 33%–39%，且事后全局缩放无法替代每步增量收缩；更进一步，启用 ν = 0.1 收缩后 LK_TreeBoost、LogitBoost 与 AdaBoost.MH 三大变体的性能差异几乎消失（Fig. 4–5）。同时 Table 1 揭示二分类中 Deviance 在 M=20 已触底过拟合，但 0-1 错分率仍持续下降至 M=436。',
      assumptions: '实证基准基于 10 维高斯输入、SNR=2/1 回归与零贝叶斯误差分类模拟设定；最优 M* 需由独立验证集或交叉验证早停确定。',
      boundaries:
        'ν 过小（如 < 0.03）会带来严重边际收益递减与线性增长的训练算力开销；若业务依赖预测概率校准而非仅看 0-1 准确率，必须盯紧 Log-Loss / Deviance 曲线执行早停。',
      citations: ['[Doc02-Friedman2001, p.12–15, 21–22, Eq. 36–38, Table 1, Fig. 1, 4–5]', '[Doc01-ISLP, book p.349, 352–353 / PDF p.356, 359–360, Fig. 8.13]'],
    },
    {
      title: '输入 X 异常值免疫 vs 输出 y 重尾离群点下 L2 崩盘与 Huber 鲁棒性',
      kind: '实证统计规律',
      formula:
        'Friedman §6.2 Fig. 2（100 组随机目标函数，SNR = 1:1，相对最优算法超额误差）：\n干净正态噪声：LS +0.2% (73/100 胜) | Huber(α=0.9) +0.9% (27/100 胜) | LAD +7.4% (0/100)\n重尾 Slash 噪声：Huber +1.0% (68/100 胜) | LAD +4.1% (32/100 胜) | LS +364.6% (0/100，误差 0.95)',
      summary:
        '所有基于决策树的 Boosting 因切分仅依赖特征秩次（单调变换不变性），天然对输入特征 X 的重尾与离群点免疫；但面对输出响应 y 的极端离群点或重尾噪声（Slash 分布），默认 L2 平方损失会因残差平方惩罚彻底崩溃（相对最优恶化 +364.6%）。采用自适应分位数截断的 Huber (M_TreeBoost) 在洁净高斯噪声与极端重尾噪声下均紧贴最优（超额误差均 ≤ 1%），综合鲁棒性最强。',
      assumptions: '回归任务，误差项独立于输入且按式 (41) 校准至 1:1 信噪比；Huber 截断阈值 δ_m 按残差绝对值 α = 0.9 分位数逐轮自适应更新。',
      boundaries:
        '在无极端输出离群点的离散或短尾数据集（如 Friedman Table 5 的 Demographic 数据）上，LS、LAD 与 Huber 表现几乎无差异（0.57–0.63）；此外 Huber 回归的理论目标介于条件均值与中位数之间，若业务严格要求无偏条件均值（如总保费赔付求和），需谨慎评估截断带来的均值偏移。',
      citations: ['[Doc02-Friedman2001, p.9–11, 17–19, 35–36, Alg. 4, Fig. 2, Table 5]'],
    },
    {
      title: 'ANOVA 展开与单树叶数 J 决定的最高特征交互阶数上界定理',
      kind: '数学定理/算法定义',
      formula:
        'F(x) = Σ_j f_j(x_j) + Σ_{j,k} f_{jk}(x_j, x_k) + Σ_{j,k,l} f_{jkl}(x_j, x_k, x_l) + …\nMax Interaction Order(Σ_{m=1}^M h_m(x; J)) ≤ min(J − 1, p)',
      summary:
        '一棵拥有 J 个叶节点的决策树至多包含 J − 1 次内部切分，因此每条根到叶路径最多涉及 J − 1 个不同变量；由于 Boosting 是多棵基树的线性加和，整个集成永远无法突破单棵基树所能表达的最高交互阶数。J = 2（深度为 1 的决策桩）严格等价于零交互的纯加性主效应模型，在含交互目标上平均误差偏高 +23.2%；实践中 4 ≤ J ≤ 8（或浅深度 2–4）通常兼顾低阶交互表达与方差控制。',
      assumptions: '基学习器为轴对齐二元决策树，集成形式为线性加性展开。',
      boundaries:
        '若真实规律几乎无交互（如 Friedman Table 5 的 Demographic 数据），J = 2 即可逼近最优（0.60 vs J=21 的 0.59）；但若盲目将 J 设得过大（如 J = 21），在低阶交互数据上会因拟合虚假高阶交互而拉高测试误差（Fig. 6 中 +3.7% 劣于 J=11 的 +2.2%）。',
      citations: ['[Doc02-Friedman2001, p.21–24, 35, Eq. 42–43, Fig. 6, Table 5]', '[Doc01-ISLP, book p.349 / PDF p.356]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-gbdt-vs-rf-overfit',
      prompt:
        '同事把随机森林的经验直接照搬到 GBDT 上，将学习率设为 ν = 0.8、迭代轮数拉到 M = 2,000，且不留验证集早停。这么做大概率会发生什么？',
      options: [
        '效果极佳，GBDT 和随机森林一样，树越多测试误差越平滑收敛，绝不会反弹',
        '训练误差会迅速逼近 0，但测试误差在几十轮触底后剧烈反弹过拟合——因为 GBDT 串行拟合前序残差，学完真实规律后会把训练噪声逐轮刻进新树',
        '模型会在第 1 轮就停止分裂，因为学习率 0.8 太大导致所有残差变成 0',
        '只要把单树深度从 3 改成 10，就能彻底杜绝 GBDT 随轮数过拟合',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '随机森林靠并行平均降方差，随 B 收敛；GBDT 靠串行补残差降偏差，随 M 必然过拟合。',
        2: 'ν = 0.8 时每轮仍有未消化的残差，模型不会停止，而是迅速追逐噪声过拟合。',
        3: '单树越深拟合能力越强，只会加速 GBDT 过拟合。',
      },
      intuitionExplanation:
        'GBDT 串行拟合前序残差，树数 M 与学习率 ν 共同决定拟合强度，必须配合小 ν 与独立验证集早停。',
    },
    {
      id: 'q2-outliers-x-vs-y',
      prompt:
        '物流延误回归数据中约 5% 样本存在极端目标值 y 尖峰（真实 10、错录 500）。若继续使用默认 L2 损失训练 GBDT，最准确的预判与改进是？',
      options: [
        '完全不用管，因为树模型对一切异常值（包括 X 和 y）都 100% 免疫',
        '输入 X 异常值确实不影响树切分，但输出 y 的极端尖峰会被 L2 平方损失急剧放大、彻底拉歪梯度与叶均值（Friedman Slash 噪声下误差暴涨 +364.6%）；应切换为 Huber 或 L1 损失',
        '把学习率 ν 调大到 2.1 就能直接跳过这些离群点',
        '只需把树改成决策桩（maxDepth = 1），L2 损失就完全不受 y 离群点影响了',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '决策树仅对输入 X 的离群点免疫；对输出标签 y 的极端值，L2 平方损失高度脆弱。',
        2: 'ν = 2.1 ≥ 2 会触发 (1 − ν)² = 1.21 > 1 的指数发散。',
        3: '即便在深度 1 的决策桩中，L2 叶值仍为算术均值，极端脏点仍会拉偏整叶。',
      },
      intuitionExplanation:
        '输入 X 按秩次切分具备鲁棒性，但输出 y 在 L2 下梯度无界且叶权取均值；改用 Huber（截断梯度）或 L1（中位数叶权）才能保住主干规律。',
    },
    {
      id: 'q3-shrinkage-and-divergence',
      prompt:
        '在 4 点台阶数据上用 L2 损失把学习率调至 ν = 2.10，每新增一棵树训练 MSE 不降反升并指数发散。背后的数学机理是？',
      options: [
        '因为模拟器代码故意写死了 ν > 2 时加随机噪声',
        '因为 L2 损失下弱树完美拟合残差 r₀ 后，新残差变为 (1 − ν)·r₀，新 MSE 变为 (1 − ν)²·MSE₀；当 ν = 2.1 时每步把误差放大为 (−1.1)² = 1.21 倍并反复变号发散',
        '因为学习率大于 1 时决策树无法找到任何切分阈值',
        '因为样本量只有 4 个，换成 4,000 个样本时 ν = 2.1 就能正常收敛',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '这是梯度下降步长越过稳定上界的纯粹代数性质。',
        2: '树正常完成了分裂与均值拟合，只是步长 2.1 越过目标点并在反方向进一步拉大残差。',
        3: '只要单树能有效拟合残差，ν ≥ 2 在大样本上同样满足过冲放大。',
      },
      intuitionExplanation:
        '函数空间梯度下降遵守相同的步长稳定界：0 < ν < 1 温和收敛，1 < ν < 2 过冲震荡，ν ≥ 2 指数发散。',
    },
    {
      id: 'q4-deviance-vs-error-and-interaction',
      prompt:
        '训练二分类 GBDT 用于违约概率定价：第 300 轮时验证 0-1 准确率仍在微升，但 Log-Loss (Deviance) 早在第 60 轮见底反弹；且业务存在“收入 × 负债率”强二阶交互。最佳决策是？',
      options: [
        '继续训练到第 1,000 轮追逐更高 0-1 准确率，并把所有树设为深度 1（J = 2 决策桩）以防过拟合',
        '盯紧验证集 Log-Loss (Deviance) 在第 60 轮附近早停（或调小学习率 ν 重训）以保住概率校准；同时保持单树叶数 J ≥ 3（深度 ≥ 2），因为 J = 2 决策桩在数学上严格无法表达任何两变量交互',
        '把损失函数改成 L2 平方损失，因为二分类 Log-Loss 无法输出概率',
        '先以 ν = 1.0 训完 1,000 轮，最后再把总输出乘以 0.06（全局缩放）就完全等价于 ν = 0.06 慢学',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '超过 Deviance 谷底继续训练会令概率过度自信失真；且 J = 2 决策桩严格零交互，学不到双变量交互。',
        2: 'Log-Loss 经 Sigmoid 直接输出校准概率；L2 回归无法保证输出落在 [0, 1]。',
        3: 'Friedman (2001) §5 证伪了事后全局缩放——唯有每步增量收缩能重塑后续残差与分裂路径。',
      },
      intuitionExplanation:
        '概率定价必须以验证集 Log-Loss 早停为准，同时保持单树叶数 J ≥ 3 以跨越决策桩的零交互上限。',
    },
  ],
};
