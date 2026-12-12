import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig10ExtrapolationCalibration } from '../components/Fig10ExtrapolationCalibration';

export const lesson10: LessonDefinition = {
  id: 'lesson-10-extrapolation-and-calibration',
  number: 10,
  shortTitle: '外推盲区、漂移与概率校准',
  title: '第 10 课：树模型的结构边界——零外推、分布漂移与概率校准',
  tagline:
    '树模型不会在越界或分布漂移时报错，它只会以高置信度静默输出失效预测——看清边界，才知何时该换工具。',
  estimatedMinutes: 18,
  coreTakeaway:
    '标准树模型天生只能输出分段常数，越界时必然呈现斜率为 0 的平顶截断；开启 linear_tree=true 伴随高噪外推发散与破坏 monotone_constraints 等硬约束。分类落地中，晚停与 scale_pos_weight 都会在 AUC 不变时摧毁校准，应坚持“上游保校准、下游按最优阈值 t* = c_FP / (c_FP + c_FN) 解耦决策”。',
  visualMode: 'diagram',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 零外推定理：平顶截断与 <code>linear_tree=true</code> 的硬限制</h2>
        <p>
          若历史数据中推广预算全部落在 <code>[0, 10]</code> 万元且满足线性增长，新大促将预算提至 <strong>18 万元</strong>时，标准 LightGBM 的预测却会锁死在 10 万元附近的水平线上。这不是训练不足，而是所有标准树模型——从 CART、随机森林到 XGBoost 与 LightGBM——共同的代数属性：<strong>零外推（平顶截断）</strong>。
        </p>

        <CalloutBox kind="intuition" title="单调变换不变性的背面：为何免缩放必然换来零外推？">
          <p>
            树分裂仅依赖特征值的<strong>大小秩次</strong>——Friedman 称之为单调变换不变性：将 <code>x</code> 替换为 <code>log(x)</code> 或 <code>eˣ</code> 不改变任何切分结构。这赋予树免标准化与抗输入 <code>X</code> 离群点的优势，却也剥夺了它度量“越界距离”的能力。无论新点是 <code>x = 11</code>、<code>18</code> 还是 <code>10,000</code>，全部滑入同一最右边界叶，外推斜率严格为 <strong><code>0</code></strong>。
          </p>
        </CalloutBox>

        <p>
          面对通胀、营收扩张或创新高股价等长期单调趋势，工程上有两条应对路径：
        </p>
        <ul>
          <li>
            <strong>首选稳健方案（去趋势 / 预测变化率）：</strong>改预测环比增幅或对数收益率 <code>ln(P_t / P_{'{t-1}'})</code>，或先用线性模型剥离趋势，再由 LightGBM 拟合平稳残差。
          </li>
          <li>
            <strong>带约束方案（LightGBM <code>linear_tree=true</code>）：</strong>在每片叶子内拟合局部岭回归直线，以 <code>linear_lambda</code> 约束斜率。干净趋势上可延续斜率，但在少样本或高噪边界叶上，歪斜的局部斜率外推反而会剧烈发散。
          </li>
        </ul>

        <CalloutBox kind="pitfall" title="开启 linear_tree=true 前须核查的五项官方硬约束">
          <ol>
            <li>
              <strong>静默破坏单调约束：</strong><code>monotone_constraints</code> 仅在选切分点时生效，<strong>叶内线性回归完全不遵守单调约束</strong>，可能悄悄产出逆向斜率。
            </li>
            <li>
              <strong>多项核心能力禁用：</strong>明确不支持 <code>regression_l1</code>、CUDA GPU 加速、分布式并行与内置 <code>predict_contrib</code> (SHAP)，且内存占用成倍上升。
            </li>
            <li>
              <strong>首树与类别特征特例：</strong>第一棵树强制为常数叶；类别特征仅参与树分裂，不进入叶内线性方程。
            </li>
            <li>
              <strong>丧失免缩放便利：</strong>官方明确禁止用 0 编码缺失值——必须传 <code>NaN</code>，并建议训练前对数值特征做尺度归一化。
            </li>
            <li>
              <strong>高噪边界叶外推发散：</strong>当 <code>linear_lambda</code> 过小且边缘叶噪声大时，外推误差随越界距离急剧放大。
            </li>
          </ol>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. 分布漂移（Distribution Shift）下的静默退化</h2>
        <p>
          树模型面对分布迁移不会抛出异常，只会以高置信度静默输出过时叶值。线上性能衰减主要源自两类漂移：
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>漂移形态</th>
                <th>数学变化</th>
                <th>树模型失效表现</th>
                <th>案例与应对</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong>协变量漂移</strong>
                  <br />
                  Covariate Shift
                </td>
                <td>输入分布 <code>P(X)</code> 移位，映射规律 <code>P(Y | X)</code> 不变</td>
                <td>越界样本触发<strong>平顶截断</strong>，或落入训练稀疏叶导致预测失稳</td>
                <td>通胀推高客单价；需先去趋势、相对化特征，并监控 PSI 与越界率</td>
              </tr>
              <tr>
                <td>
                  <strong>概念漂移</strong>
                  <br />
                  Concept Shift
                </td>
                <td>输入分布不变，条件映射 <code>P(Y | X)</code> 发生结构变迁</td>
                <td>锁死在旧阈值上的树结构全面过时</td>
                <td>
                  ISLP <code>Smarket</code> 全样本准确率为 52.2%，按 2001–2004 训练、2005 测试即跌至 <strong>48.02%</strong>；须靠独立滚窗监控与定期重训
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <p>
          LightGBM 的增量微调 <code>refit</code>——以 <code>refit_decay_rate=0.9</code> 刷新叶值——并非概念漂移解法。官方文档明确说明 <code>refit</code> <strong>只更新叶内输出数值，不改动已固化的分裂阈值与树结构</strong>，且 Friedman §10 亦警示续训易遗忘旧模式；结构变迁时必须执行滚动窗口全量重训。
        </p>
      </section>

      <section className="lesson-section">
        <h2>3. 高 AUC 不等于概率校准：晚停过自信与 <code>scale_pos_weight</code> 失真</h2>
        <p>
          模型输出落在 <code>[0, 1]</code> 区间并不意味着它等于真实发生概率。二分类 Boosting 在实际落地中面临两项最隐蔽的校准破坏源：
        </p>

        <CalloutBox kind="case" title="实证案例：2001 年 Friedman Table 1 的校准与错分率背离">
          <p>
            在无收缩（<code>ν = 1.0</code>）的 <code>L2_TreeBoost</code> 实验中：衡量概率准确度的<strong>对数似然偏差（Deviance）</strong>早在 <strong>第 20 轮</strong>见底（<code>0.60</code>）并持续恶化；而 <strong>0-1 错分率</strong>却继续下降直至 <strong>第 436 轮</strong>（<code>0.111</code>）。
          </p>
          <p>
            0-1 错分率与 ROC AUC 仅依赖 log-odds 的符号与排序，而后期 Boosting 为压缩残余误差会把 log-odds 不断推向 <code>±∞</code>，将本应 70% 的事件挤向 <strong>99.9% 或 0.1%</strong>，令概率严重过度自信。若按 Accuracy 或 AUC 早停，概率校准早已崩塌。
          </p>
        </CalloutBox>

        <p>
          另一项高频校准事故是面对不平衡样本时盲目开启 <strong><code>is_unbalance=true</code> 或 <code>scale_pos_weight</code></strong>。LightGBM 官方文档明确警示：二者互斥，且会<strong>严重扭曲个体类别后验概率估计</strong>。数学上，正类加权 <code>w₊</code> 等价于给 log-odds 施加单调平移 <code>+ln(w₊)</code>——<strong>ROC AUC 纹丝不动</strong>，但输出概率被系统性虚高，直接代入预期坏账损失 <code>p × 敞口</code> 或仓位公式将造成严重误算。
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>概率质量标尺</th>
                <th>统计定义</th>
                <th>核心特点与防坑要点</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>ROC AUC</strong></td>
                <td>随机正样本得分高于随机负样本的概率</td>
                <td><strong>纯排序指标</strong>，对任意单调平移完全盲目——高 AUC 不背书概率校准</td>
              </tr>
              <tr>
                <td><strong>Log-Loss（对数损失）</strong></td>
                <td>严格适当评分规则，重罚高置信度误判</td>
                <td>4 样本中仅 1 个负类误报 <code>0.99</code> 即令 Log-Loss 飙至 <strong>1.159</strong>，远劣于恒猜 0.5（0.693）</td>
              </tr>
              <tr>
                <td><strong>Brier Score</strong></td>
                <td>预测概率与真实 0/1 标签的均方误差 <code>mean((p−y)²)</code></td>
                <td>有界于 <code>[0, 1]</code>（恒猜 0.5 得 0.25），稳健易比对</td>
              </tr>
              <tr>
                <td><strong>可靠性图 &amp; ECE</strong></td>
                <td>分箱比对平均预测置信度与箱内实际发生率</td>
                <td>完美校准紧贴 <strong>45° 对角线</strong>，ECE 越近 0 越可靠</td>
              </tr>
            </tbody>
          </table>
        </div>

        <CalloutBox kind="intuition" title="解耦法则与 ISLP Default 算例：不靠重加权，靠最优阈值 t*">
          <p>
            设误报代价为 <code>c_FP</code>、漏报代价为 <code>c_FN</code>。面对非对称错分代价，正确做法是<strong>上游保持未扭曲的校准概率 <code>p</code>，下游直接代入贝叶斯最小期望代价阈值</strong>：
          </p>
          <p className="mono" style={{ fontWeight: 600, margin: '0.4rem 0 0.6rem' }}>
            t* = c_FP / (c_FP + c_FN)
          </p>
          <p>
            在 ISLP Ch. 4 <strong><code>Default</code> 信用卡违约</strong>数据中——10,000 名客户仅 <code>333</code> 人违约，占比 <strong>3.33%</strong>——死用默认 <code>t = 0.50</code> 虽总错率仅 <code>2.75%</code>，却漏掉 <strong>252/333（75.7%）</strong>真违约者；当漏报代价为误报的 4 倍时，切换 <code>t* = 1/(1+4) = 0.20</code>，总错率仅微升至 <code>3.73%</code>，漏报率却腰斩至 <strong>41.4%（138/333）</strong>，9:1 代价则对应 <code>t* = 0.10</code>。
          </p>
          <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
            回归对数目标提醒：对右偏目标建模 <code>log(Y)</code> 后直接取 <code>exp(ŷ)</code> 还原得到的是几何均值；由 <strong>Jensen 不等式</strong> <code>E[eᶻ] &gt; e^(E[Z])</code>，直接还原求和会系统性低估总理赔额或总营收。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>4. 边界图解：树模型零外推断崖与概率校准可靠性曲线</h2>
        <p>
          以下两张图依次展示标准树越界后的水平截断与分段线性外推差异，以及正类重加权如何在 ROC AUC 纹丝不动时将预测概率推离对角线。
        </p>
        <Fig10ExtrapolationCalibration />
      </section>

      <section className="lesson-section">
        <h2>5. 课程收官：范式选型全景图——何时应当放弃 LightGBM？</h2>
        <p>
          由<strong>没有免费午餐定理（No Free Lunch Theorem）</strong>，不存在支配全部数据分布的单一算法。结合全课程实证结果，可按下表确定首选范式：
        </p>

        <CalloutBox kind="boundary" title="模型范式选型对照：何时重仓树模型，何时切换范式？">
          <div className="data-table-wrap" style={{ margin: '0.5rem 0 0.75rem' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>数据与任务形态</th>
                  <th>更合适的首选范式</th>
                  <th>实证依据与工程锚点</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>小样本、强线性信号或对角倾斜边界</strong></td>
                  <td>OLS / Ridge / Lasso / Relaxed Lasso / Logistic</td>
                  <td>
                    轴对齐锯齿低效（ISLP Fig. 8.7）；<code>Hitters</code>（n=263）上 4 变量 <strong>Relaxed Lasso（MAE 224.8）</strong>击败 OLS 与 1,345 参数神经网络（257.4）
                  </td>
                </tr>
                <tr>
                  <td><strong>需跨区间外推的强趋势预测</strong></td>
                  <td>线性趋势模型 + 残差树混合 / 差分平稳化</td>
                  <td>标准树越界必然平顶截断；优先去趋势或预测变化率，慎用带硬约束的 <code>linear_tree</code></td>
                </tr>
                <tr>
                  <td><strong>原始图像、语音、长文本等非结构化感知</strong></td>
                  <td>深度学习（CNN / RNN / Transformer）</td>
                  <td>
                    依靠时空权重共享取胜——ISLP MNIST 错分率 1.8% 远胜逻辑回归 7.2%；但反过来 IMDb 词袋上极简 <strong>Lasso（~88%）</strong>打平神经网络，NYSE 日度序列上 <strong>16 参数 AR(5)</strong> 打平 205 参数 RNN
                  </td>
                </tr>
                <tr>
                  <td><strong>超大规模高基数稀疏 ID（如广告点击流）</strong></td>
                  <td>深度 Embedding + 历史统计特征 + GBDT 融合</td>
                  <td>
                    XGBoost Criteo 实验表明树更擅长连续统计特征（需折内防泄露），且 2015 Kaggle 17 份 XGBoost 夺冠方案中有 9 份融合了神经网络
                  </td>
                </tr>
                <tr>
                  <td><strong>中大规模异构表格、非单调交互、含缺失与厚尾噪声（区间内预测）</strong></td>
                  <td><strong>LightGBM / GBDT 主场</strong></td>
                  <td>
                    配齐课程防线：<code>num_leaves &lt; 2^max_depth</code>、主动设 <code>lambda_l2</code>、Purged Walk-Forward 折内防泄露、OOS Permutation + SHAP 交叉体检、上游保校准 + 下游按 <code>t*</code> 决策
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '分段常数树模型零外推定理与单调变换不变性',
      kind: '数学定理/算法定义',
      formula:
        'f̂(x) = F₀ + Σ_{m=1}^M ν · Σ_{j=1}^{J_m} w_{jm} · I(x ∈ R_{jm})\n∀ x₁, x₂ > max(x_train)：f̂(x₁) ≡ f̂(x₂)  ⇒  外推斜率 ∂f̂/∂x ≡ 0\n单调变换不变性：x_j → log(x_j), e^{x_j}, x_j^a (a>0) 产生完全相同的树分裂结构',
      summary:
        '任意标准分段常数树集成的所有切分阈值严格落在训练特征支撑区间 [x_min, x_max] 内。越界测试点一律落入同一组最边缘叶节点，输出严格平顶/平底常数，无法外推任何线性趋势。其深层代数根源在于树仅依赖特征秩次序（单调变换不变性）。',
      assumptions:
        '标准分段常数叶权决策树、随机森林与 GBDT（未启用叶内参数化线性模型）。',
      boundaries:
        '在有单调长期趋势（通胀、增长、趋势价格）的回归问题中，直接预测绝对水平将在测试期触发严重外推偏差；即使在训练区间内部，分段常数阶梯也可能错过局部清晰单调趋势（ISLP Fig. 7.2）。工程上应采用差分/收益率目标或“线性趋势 + 树残差”分解。',
      citations: [
        '[Doc01-ISLP, book p.292–293, 334, 341 / PDF p.300–301, 341, 348, Fig. 7.2, Eq. 8.9]',
        '[Doc02-Friedman2001, p.6, 18–19, 36, Eq. 15]',
        '[Doc07-LGBM-Params, L813]',
      ],
    },
    {
      title: 'LightGBM 分段线性树（linear_tree=true）与增量续训（refit）官方硬边界',
      kind: '数学定理/算法定义',
      formula:
        '叶内岭线性回归：ŷ_j(x) = β_{j,0} + β_{j,1}^T (x − x̄_j)，惩罚系数 linear_lambda（默认 0.01）\nrefit 叶值衰减更新：refit_decay_rate = 0.9（仅改叶值，树分裂结构完全锁定）',
      summary:
        'LightGBM 的 linear_tree=true 允许每个叶节点基于路径上的数值特征拟合局部线性模型以改善平滑性与外推；refit 允许用新数据按衰减率刷新既有树的叶子值以轻度适应近期数据变化。',
      assumptions:
        'linear_tree=true 要求训练区间边缘叶具有足够样本量与较高信噪比，否则局部线性斜率估计方差极大；refit 假设数据仅发生轻微均值偏移而特征交互结构未变。',
      boundaries:
        'LightGBM 官方明确列出 linear_tree=true 五大硬限制：① 破坏 monotone_constraints（仅选分裂点时生效，叶内线性模型不遵守）；② 不支持 regression_l1、CUDA、分布式并行与 predict_contrib (SHAP)；③ 类别特征不进叶内线性模型、首树为常叶；④ 禁止用 0 编码缺失值且建议特征缩放；⑤ 显著增加内存消耗。另据 Friedman §10，概念漂移改变分裂结构时仅靠增量续训/refit 无法修复结构老化。',
      citations: [
        '[Doc07-LGBM-Params, L497–499, L641–645, L789–811, L1050]',
        '[Doc02-Friedman2001, p.37]',
        '[Doc01-ISLP, book p.159–161 / PDF p.168–170]',
      ],
    },
    {
      title: 'Friedman Table 1 实证：Boosting 概率校准（Deviance）远早于 0-1 错分率过拟合',
      kind: '实证统计规律',
      formula:
        'L2_TreeBoost (ν = 1.0, [Doc02-Friedman2001, Table 1])：\nDeviance（负对数似然）最优轮数 M* = 20（最低值 0.60），此后持续恶化\n0-1 错分率最优轮数 M* = 436（最低值 0.111），比 Deviance 晚 20 倍以上！',
      summary:
        '二分类 Boosting 在持续迭代过程中会不断放大间隔、把对数几率 |F_M(x)| 推向无穷大。由于 0-1 错误率与 ROC AUC 仅依赖符号或单调排序，二者在后期依然平稳或微降，但对应的概率预测已经严重向 0/1 两端极端坍缩（过度自信），导致 Deviance / Log-Loss 早在数十轮时就发生明显过拟合。',
      assumptions:
        '基于 Friedman 模拟基准（高维非线性二分类边界，ν = 1.0）；调低学习率 ν（如 0.06）可显著推迟并改善最佳 Deviance（从 0.60 降至 0.44），但两类指标的最优轮数错位机理依然普遍存在。',
      boundaries:
        '在任何需要输出可信概率（定价、风控预期损失、多模型概率融合）的业务里，严禁仅凭验证集 Accuracy 或 ROC AUC 选择早停轮数，必须直接监控验证集 Log-Loss（Deviance）或 Brier Score。',
      citations: [
        '[Doc02-Friedman2001, p.13–15, Table 1, Fig. 1]',
        '[Doc01-ISLP, book p.451–453 / PDF p.458–460]',
      ],
    },
    {
      title: '严格适当评分规则、AUC 单调不变性与 scale_pos_weight 校准破坏警告',
      kind: '数学定理/算法定义',
      formula:
        'Log-Loss = −(1/n) Σ [y_i ln p̂_i + (1−y_i) ln(1−p̂_i)]；   Brier = (1/n) Σ (p̂_i − y_i)²\nECE = Σ_{b=1}^K (|B_b| / n) · |acc(B_b) − conf(B_b)|\n正类加权偏移：z\'_i = z_i + ln(w_+)  ⇒  ROC AUC(z\') ≡ ROC AUC(z)（严格不变），但 p̂\'_i ≠ P(Y=1 | x_i)',
      summary:
        'Log-Loss 与 Brier Score 均为严格适当评分规则（Strictly Proper Scoring Rules），当且仅当 p̂(x) ≡ P(Y=1|x) 时期望损失达到唯一全局最小。ROC AUC 对任何严格递增单调变换保持绝对不变；而 LightGBM 官方文档明确警告，开启 is_unbalance=true 或 scale_pos_weight != 1.0（二者互斥）会直接破坏个体类别后验概率估计的准确性。',
      assumptions:
        '验证集标签 y_i ∈ {0, 1} 来自真实目标总体分布（未做人工过采样/欠采样扭曲）；ECE 依赖分箱数 K（常用 K = 10）。',
      boundaries:
        '对 1 例高置信度错判（y=0, p̂=0.99），Log-Loss 单点惩罚达 −ln(0.01) = 4.605（4 样本均值 1.159 远差于恒猜 0.5 的 0.693）；若因工程原因必须使用类别重加权或重采样，上线输出概率前必须在独立校准集上做先验赔率还原或后校准。',
      citations: [
        '[Doc07-LGBM-Params, L1130–L1148]',
        '[Doc01-ISLP, book p.152–156 / PDF p.161–165]',
      ],
    },
    {
      title: '非对称错分代价贝叶斯最优阈值定理与 ISLP Default 信用卡实证',
      kind: '数学定理/算法定义',
      formula:
        '预测正类期望代价 = (1 − p)·c_FP；预测负类期望代价 = p·c_FN\n贝叶斯最优决策阈值：t* = c_FP / (c_FP + c_FN)\n基准标杆：(1, 1) → 0.50  |  (1, 4) → 0.20 (ISLP Default)  |  (1, 9) → 0.10',
      summary:
        '当上游后验概率 p = P(Y=1 | x) 经过良好校准时，令两类决策的期望代价相等即得唯一最小期望代价阈值 t* = c_FP/(c_FP + c_FN)。在 ISLP Default（333/10,000 = 3.33% 违约）中，默认 t = 0.5 造成高达 75.7%（252/333）的违约漏报率；调至 t = 0.20（4:1 代价）后总错误率仅从 2.75% 微升至 3.73%，而违约漏报率腰斩至 41.4%（138/333）。',
      assumptions:
        '模型输出的概率 p 必须经过良好校准（若开了 scale_pos_weight 扭曲了 p，则直接代入公式 t* 会错位）；单样本错分代价矩阵 (c_FP, c_FN) 相对稳定。',
      boundaries:
        '若单笔业务的敞口金额各不相同（例如每笔贷款本金从 1 万到 500 万不等），应把常量代价升级为样本级期望损失比较 p_i · LGD_i · EAD_i vs 机会成本，这更加要求上游概率 p_i 严格校准；此外，在回归中对 log(Y) 建模后直接取 exp(ŷ) 会因 Jensen 不等式 E[e^Z] > e^{E[Z]} 系统性低估条件期望。',
      citations: [
        '[Doc01-ISLP, book p.152–155, 332–333 / PDF p.161–164, 339–340, Table 4.4–4.5, Fig. 4.7]',
        '[Doc02-Friedman2001, p.9, 11–12]',
      ],
    },
  ],
  quizzes: [
    {
      id: 'q1-flat-extrapolation-and-linear-tree',
      prompt:
        '在月营收 100~500 万的历史数据上训练标准 LightGBM 预测下月销售额；业务爆发后新客流量达历史极值的 2 倍，模型预测却停在 500 万出头纹丝不动。最准确的成因诊断与稳健修复方案是？',
      options: [
        '树的数量不够，把 num_iterations 从 200 加到 5,000 就能让标准树学会沿直线继续往外延伸',
        '标准树模型是分段常数结构，所有越界点都会滑入同一片最右边界叶导致“平顶截断”；首选应将目标改为预测环比增幅/差分，或先用线性模型提取趋势再由树拟合残差；若改用 linear_tree=true 则须严防高噪边界叶斜率爆炸且留意它会破坏 monotone_constraints',
        '把特征取对数 log(x) 再喂给标准 LightGBM，就能彻底解决越界平顶截断问题',
        '只要打开 linear_tree=true 就能无痛解决一切外推问题，同时完全兼容 monotone_constraints、CUDA 和 SHAP',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '无论堆多少棵分段常数树，最右边界叶均为常数，相加后外推斜率仍严格为 0。',
        2: '树模型具备单调变换不变性，对输入取对数不会改变树结构与平顶截断。',
        3: 'LightGBM 官方文档明确指出 linear_tree=true 会破坏叶内 monotone_constraints，且不支持 CUDA、regression_l1 与 predict_contrib (SHAP)。',
      },
      intuitionExplanation:
        '零外推源于分段常数与排序切分结构；首选目标去趋势化（预测增长率或线性+残差树），选用 linear_tree=true 则须权衡高噪发散与官方硬约束。',
    },
    {
      id: 'q2-scale-pos-weight-auc-trap',
      prompt:
        '2% 违约率数据集上开启 scale_pos_weight = 15，验证集 ROC AUC 保持 0.8624 不变，团队据此将输出概率乘贷款金额算坏账拨备。上线后最可能发生什么？',
      options: [
        '因为 ROC AUC 保持 0.8624 没掉，说明概率估计依然完全准确，预期坏账拨备精确可靠',
        '开启 scale_pos_weight 相当于对 log-odds 施加单调平移 +ln(15)，ROC AUC 对单调变换完全盲目所以纹丝不动，但个体预测概率被严重系统性高估（ECE/Brier 崩塌），导致全行预期坏账拨备荒谬虚高数倍',
        'scale_pos_weight 会让预测概率整体系统性偏低，导致拨备严重不足',
        '只要同时再打开 is_unbalance = true，就能把两个参数的偏差互相抵消',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: 'AUC 仅评估排序，对单调拉伸或平移完全不敏感，不能为概率校准背书。',
        2: '正类权重 w_+ = 15 > 1 带来正向偏移 +ln(15) ≈ +2.71，会系统性推高正类概率估计。',
        3: 'LightGBM 明确规定 is_unbalance 与 scale_pos_weight 互斥，且两者均会破坏概率校准。',
      },
      intuitionExplanation:
        'log-odds 单调平移不改变样本排序，令 AUC 保持不变却令后验概率严重失真；凡下游依赖真实概率定价的场景，严禁滥用类别重加权。',
    },
    {
      id: 'q3-friedman-deviance-vs-error',
      prompt:
        '二分类 GBDT 验证集 Log-Loss（Deviance）在第 45 轮见底后持续恶化，而准确率与 AUC 至第 350 轮仍在微升。若目标是输出精准违约概率用于利率定价，应如何选择？',
      options: [
        '毫不犹豫选第 350 轮，因为准确率和 AUC 更高，Log-Loss 变差只是无伤大雅的数学细节',
        '应该在第 45 轮附近早停（或调低学习率并做概率校准）：正如 Friedman Table 1 揭示的“概率校准远早于错分率过拟合”现象——第 350 轮的 Boosting 已经把 log-odds 推向极端过度自信，定价概率严重失真',
        '说明验证集一定发生了数据泄露，必须把树模型全部丢弃改用 KNN',
        '把分类阈值从 0.5 改到 0.9 就能直接修复第 350 轮的 Log-Loss',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '利率定价依赖概率数值本身而非仅看排序，第 350 轮的过度自信概率会直接扭曲各档定价。',
        2: '这是二分类 Boosting 持续推大边际间隔的固有动力学（Friedman Table 1）。',
        3: 'Log-Loss 基于连续概率值计算，调整二值分类阈值对其毫无影响。',
      },
      intuitionExplanation:
        'Boosting 后期持续放大 log-odds 虽不改变符号（错分率不恶化），却令概率极端坍缩至 0/1；概率定价场景必须紧盯 Log-Loss / Brier 执行早停。',
    },
    {
      id: 'q4-bayesian-asymmetric-threshold',
      prompt:
        '医院部署了高度校准（ECE = 0.01）的早期癌症筛查 LightGBM 模型，漏诊代价为误报复查代价的 9 倍（c_FN = 9, c_FP = 1）。数学上最优的落地策略是？',
      options: [
        '保持上游校准模型原封不动，将下游转诊复查的决策阈值设定在 t* = c_FP / (c_FP + c_FN) = 1 / (1 + 9) = 0.10',
        '保持下游阈值死锁在 0.50，同时把训练集里的阳性样本强行复制 20 份重训模型',
        '既然成本比是 9:1，应该把判定阈值提高到 0.90，只给 90% 以上把握的病人复查',
        '因为模型已经高度校准，直接按默认 0.50 阈值判定就能自动实现最小医疗总代价',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '过采样复制样本会直接破坏已有概率校准，且 20 倍与 9:1 代价并不匹配。',
        2: '漏诊代价越高门槛越应下调（宁可多复查、少漏诊），抬高至 0.90 将漏掉绝大多数患者。',
        3: '默认 0.50 仅在假阳性与假阴性代价 1:1 对称时最优。',
      },
      intuitionExplanation:
        '上游守住未扭曲的校准概率 p，下游按贝叶斯最小期望代价设 t* = c_FP/(c_FP + c_FN) = 0.10——当患病概率达 10% 时，漏诊期望代价 0.9 已追平复查误报代价 0.9。',
    },
  ],
};
