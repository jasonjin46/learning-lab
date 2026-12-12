import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig09ImportanceShap } from '../components/Fig09ImportanceShap';

export const lesson09: LessonDefinition = {
  id: 'lesson-09-importance-and-shap',
  number: 9,
  shortTitle: '特征重要性陷阱与 SHAP',
  title: '第 9 课：模型可解释性——特征重要性陷阱与 SHAP 博弈论公理',
  tagline:
    '默认特征重要性为何常把随机噪声推上榜首？当全局排序失真时，如何用博弈论公理为单笔预测公平分账？',
  estimatedMinutes: 18,
  coreTakeaway:
    'LightGBM 默认 Split 次数偏爱高基数连续列甚至纯噪声，Gain 受过拟合与共线性稀释，须配独立验证集 OOS 置换重要性核验；单样本归因中，SHAP 以三大博弈论公理确立唯一解，但须严防离流形近似、混淆因果、交互摊平及 raw_score 尺度误读。',
  visualMode: 'diagram',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 全局特征重要性的失真陷阱：Split、Gain、OOS 置换与 PDP</h2>
        <p>
          第 3 课已经指出（Friedman 2001, §10），单棵小树因高方差而结构极不稳定，单棵大树则过于庞杂不可读，因此生产归因仍须建立在稳健的集成模型之上。然而直接调用框架默认的 <code>feature_importance</code> 往往隐藏严重偏置——四种常见全局工具的统计机理截然不同：
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>全局解释工具</th>
                <th>计算原理与数据集</th>
                <th>核心优势</th>
                <th>失真陷阱与盲区</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong>Split 次数</strong>
                  <br />
                  <code>importance_type=&apos;split&apos;</code>
                </td>
                <td>统计各特征被选作分裂节点的总次数（训练集，LightGBM 默认）</td>
                <td>零额外开销，直接读取树结构</td>
                <td>
                  <strong>极端偏爱高基数连续列与纯随机白噪声</strong>，严重歧视只有 1 个切分点的二元强信号
                </td>
              </tr>
              <tr>
                <td>
                  <strong>Gain 增益</strong>
                  <br />
                  <code>importance_type=&apos;gain&apos;</code>
                </td>
                <td>累加各特征分裂带来的目标函数下降量（训练集）</td>
                <td>区分顶层大降损与底层微调；开方后与线性系数同量纲</td>
                <td>
                  Friedman 定性为启发式指标；过拟合时噪声列仍刷出高 Gain，强共线性特征相互瓜分增益，且<strong>不含作用方向</strong>
                </td>
              </tr>
              <tr>
                <td>
                  <strong>OOS 置换重要性</strong>
                  <br />
                  Permutation（验证集）
                </td>
                <td>锁死模型，在<strong>独立验证集</strong>上随机打乱单列测损失增量 ΔL</td>
                <td>直接暴露高基数纯噪声的过拟合假象（打乱后 <code>ΔL ≈ 0</code>）；模型无关</td>
                <td>
                  强相关特征下，单列打乱会造出<strong>离流形异常组合</strong>（如 5 岁配 30 年工龄），且代理特征会掩盖真实贡献
                </td>
              </tr>
              <tr>
                <td>
                  <strong>部分依赖图 PDP</strong>
                  <br />
                  Partial Dependence
                </td>
                <td>固定目标特征，对其余特征按边缘分布积分取平均预测</td>
                <td>清晰呈现非线性曲线形态与作用方向</td>
                <td>
                  存在正负反向交互时，边际平均会互相抵消成假平线；强相关区域会在稀疏空白区强行外推
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <CalloutBox kind="pitfall" title="两类高频失真：高基数噪声霸榜与共线性稀释">
          <p>
            <strong>高基数噪声霸榜：</strong>在 LightGBM 255 桶搜索下，连续噪声列拥有上百个候选切分点，二元开关仅有 1 个。深层叶子残差仅剩噪声时，连续噪声列总能凭巧合斩获微弱增益并占据 Split 榜首。
          </p>
          <p>
            <strong>共线性瓜分贡献：</strong>ISLP <code>Credit</code> 中信用额度 <code>limit</code> 与评分 <code>rating</code> 高度共线——方差膨胀因子 <code>VIF &gt; 160</code>，远超 10 的警戒线。各棵树随机选中其一即可完成切分，将原本一体的贡献瓜分拆散，换随机种子甚至导致排名洗牌。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. SHAP 博弈论公理：单样本归因的唯一公平解</h2>
        <p>
          全局排序无法回答单笔业务核查：“面对当前这位客户，模型为何给出 78 分的高风险（基线均值 50 分），多出的 <code>+28 分</code> 如何拆给收入、负债与信用历史？”2017 年 Lundberg &amp; Lee 提出的 <strong>SHAP（SHapley Additive exPlanations）</strong> 从合作博弈论公理出发，证明了单样本加性归因的唯一性：
        </p>

        <CalloutBox kind="intuition" title="SHAP 三大公理与 Theorem 1 唯一解定理">
          <p>
            将单样本预测相对基线 <code>φ₀ = E[f(X)]</code> 的偏离 <code>f(x) − φ₀</code> 分配给各特征贡献 <code>φᵢ</code>，须同时满足三条公理：
          </p>
          <ol>
            <li>
              <strong>局部准确性（Local Accuracy）：</strong>基线加全部归因值严格守恒，<code>φ₀ + φ₁ + … + φ_M = f(x)</code>，不留任何对账缺口。
            </li>
            <li>
              <strong>缺失性（Missingness）：</strong>当前样本中未出现的特征，或对任意组合输出均无影响的特征，其归因值严格等于 0。
            </li>
            <li>
              <strong>一致性（Consistency）：</strong>若模型从 <code>f</code> 变为 <code>f&apos;</code> 后，在任意特征子集上加入特征 <code>i</code> 的边际贡献都不低于旧模型，则其归因值 <code>φᵢ</code> 绝不允许反而下降。
            </li>
          </ol>
          <p>
            <strong>Theorem 1（唯一性）：</strong>在全部加性归因方法中，<strong>有且仅有 Lloyd Shapley (1953) 提出的 Shapley 值</strong>同时满足上述三条公理——即遍历全部 <code>M!</code> 种特征入场排列，对特征 <code>i</code> 每次入场带来的边际增量取等权平均。
          </p>
        </CalloutBox>

        <CalloutBox kind="case" title="实证案例：2017 年 Lundberg & Lee 原论文 Fig. 4A 与 4B 的公理检验">
          <p>
            原论文用两道可手算的规则函数，直接暴露了违背一致性公理的流行归因法如何产出荒谬结论——其中 <strong>LIME</strong> 在局部随机微调样本拟合线性代理，原版 <strong>DeepLIFT</strong> 则按局部变化率分配功劳：
          </p>
          <ul>
            <li>
              <strong>Fig. 4A（非单调病症评分）：</strong>无症状基准 <code>f(∅)=0</code>，单发烧或单咳嗽各得 <code>5</code> 分，同时出现反而降至 <code>2</code> 分，鼻塞无关。SHAP 对两种入场顺序——先到 <code>+5</code>、后到 <code>−3</code>——取平均，给出 <code>[+1.0, +1.0, 0.0]</code>，总和严格等于 <code>2</code>；而 <strong>LIME</strong> 仅盯住当前点附近的单步斜率 <code>−3</code>，竟将发烧与咳嗽双双判成约 <code>−1.15</code> 的负归因。
            </li>
            <li>
              <strong>Fig. 4B（最大值门 <code>max(x₁, x₂, x₃)</code>）：</strong>输入 <code>(5, 4, 0)</code> 输出 <code>5.0</code>。原版 DeepLIFT 因微调 <code>x₂=4</code> 撼不动最大值 5，将功劳全部划给 <code>x₁</code>（<code>[5, 0, 0]</code>）；SHAP 穷举 <code>3! = 6</code> 种顺序——3 种 <code>x₁</code> 先到得 <code>+5</code>，另 3 种 <code>x₂</code> 先到撑起 <code>+4</code> 而 <code>x₁</code> 仅补 <code>+1</code>——精确还原 <code>φ = [3.0, 2.0, 0.0]</code>。
            </li>
          </ul>
          <p>
            <strong>Kernel SHAP（Theorem 2）</strong>进一步证明：在 LIME 式局部加权线性回归中，只要把距离权重替换为精确的 <strong>U 型 Shapley 核权重</strong>——重权极简与近全特征子集、轻权半满子集并锁定首尾守恒——加权最小二乘即可无误差还原精确 Shapley 值。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>3. 归因图解：高基数噪声失真与 SHAP 一致性公理对照</h2>
        <p>
          以下两张图先以实测柱状图暴露高基数噪声在 Split 与 Gain 中的虚高排名，再对照 Fig. 4A 与 4B 拆解 SHAP 与局部启发式归因的本质分歧。
        </p>
        <Fig09ImportanceShap />
      </section>

      <section className="lesson-section">
        <h2>4. SHAP 的四大现实盲区：归因模型 ≠ 业务因果</h2>
        <p>
          在将 SHAP 报告用于业务决策前，必须守住以下四道统计与工程边界：
        </p>

        <CalloutBox kind="boundary" title="应用 SHAP 必须核查的四项现实边界">
          <div className="compare-grid" style={{ margin: '0.35rem 0 0.65rem' }}>
            <div className="compare-card">
              <h4 style={{ margin: '0 0 0.3rem', fontSize: '0.9rem' }}>盲区 1：条件期望 (Eq. 10) vs 独立近似 (Eq. 11)</h4>
              <p style={{ margin: '0 0 0.35rem', fontSize: '0.84rem' }}>
                理论公理要求按条件期望 <code>E[f(X)|X_S=x_S]</code> 补全缺失特征，但高维难以估计；Kernel / Linear SHAP 退回独立边缘期望 <code>E[f(x_S, X_补)]</code>，强相关时会构造离流形异常样本，且更换背景集会改变归因数值。
              </p>
              <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                注：Lundberg &amp; Lee（2017）尚未提出 TreeSHAP；LightGBM 内置的 <code>predict_contrib</code> 沿树路径近似计算归因。
              </p>
            </div>
            <div className="compare-card">
              <h4 style={{ margin: '0 0 0.3rem', fontSize: '0.9rem' }}>盲区 2：模型归因 ≠ 因果干预</h4>
              <p style={{ margin: 0, fontSize: '0.84rem' }}>
                SHAP 只忠实解释已训练函数 <code>f(x)</code> 的输入依赖，不包含因果结构。若模型依赖代理变量“携带打火机”预测肺癌，SHAP 会如实给其高分——切勿直接把模型归因当作因果政策抓手。
              </p>
            </div>
            <div className="compare-card">
              <h4 style={{ margin: '0 0 0.3rem', fontSize: '0.9rem' }}>盲区 3：一阶加性摊平高阶交互</h4>
              <p style={{ margin: 0, fontSize: '0.84rem' }}>
                SHAP 强制展开为 <code>φ₀ + Σ φᵢ</code>：Fig. 4A 中 <code>+5</code> 与 <code>−3</code> 被摊平为 <code>[+1.0, +1.0]</code>，单看瀑布图难以察觉交互反向；且 LightGBM <code>predict_contrib</code> 不输出交互矩阵、不支持 <code>linear_tree</code>。
              </p>
            </div>
            <div className="compare-card">
              <h4 style={{ margin: '0 0 0.3rem', fontSize: '0.9rem' }}>盲区 4：<code>predict_contrib</code> 输出的是 raw_score</h4>
              <p style={{ margin: 0, fontSize: '0.84rem' }}>
                <code>pred_contrib=True</code> 守恒在原始 <code>raw_score</code> 尺度——二分类是 log-odds，泊松/Tweedie 是 <code>log ŷ</code>，绝非概率。基线 30%（log-odds <code>−0.847</code>）加 <code>+0.847</code> 对应 <code>50%</code>，而非 <code>114.7%</code>。
              </p>
            </div>
          </div>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: 'Friedman Gain 平方影响力重要性与 LightGBM Split / Gain 双口径定义',
      kind: '数学定理/算法定义',
      formula:
        'Î_j²(T) = Σ_{t=1}^{J−1} î_t² · I(v(t) = j),   Î_j² = (1/M) · Σ_{m=1}^M Î_j²(T_m)\nLightGBM 参数：saved_feature_importance_type = 0 (Split 次数，默认) | 1 (Gain 总增益)',
      summary:
        '单棵 J 叶树对特征 X_j 的平方相对重要性定义为该树全部以 X_j 切分的内部节点所带来误差改进量 î_t² 之和；取平方根 Î_j 后与线性模型系数绝对值 |a_j| 同量纲（Friedman Table 2 在 10 维各向同性线性仿真中 100% 还原特征排序）。LightGBM 默认保存 Split 次数（0），也可切换为 Gain 增益（1）。',
      assumptions:
        'Gain 相对排序的理论校验建立在各向同性独立协变量（Cov(x) = cI）与无严重过拟合的训练集上；Split 计数隐含假设各特征候选切分点数量均等（现实几乎不成立）。',
      boundaries:
        'Friedman 明确将该指标定性为“纯启发式”；高基数连续列与纯随机白噪声在深树中极易在 Split 榜上霸榜；训练集过拟合会放大噪声列的 Gain；强共线性特征（如 ISLP Credit 中 limit 与 rating 的 VIF > 160）会相互瓜分增益导致排序高度不稳定。此外，Friedman §10 明确指出单棵小树因高方差极不稳定、单棵大树不可读，打破“单树天然最可解释”迷思。',
      citations: [
        '[Doc02-Friedman2001, p.24–25, 37, Eq. 44–45, Table 2]',
        '[Doc01-ISLP, book p.106–109, 266–267, 345–346 / PDF p.115–118, 274–275, 352–353]',
        '[Doc07-LGBM-Params, L719–L725]',
      ],
    },
    {
      title: '样本外置换重要性（OOS Permutation）与部分依赖图（PDP）边界',
      kind: '工程调参经验法则',
      formula:
        'OOS Permutation：ΔL_j^{val} = L(f̂(X_{perm(j)}^{val}), y^{val}) − L(f̂(X^{val}), y^{val})\nFriedman PDP (Eq. 51)：F̄_S(z_S) = E_{z_{\\S}}[ f̂(z_S, z_{\\S}) ]  （边际期望 ≠ 条件期望 Eq. 56）',
      summary:
        '在独立验证集上打乱单列特征并测算损失增量 ΔL_j，可直接识破训练集过拟合导致的高 Split / 高 Gain 纯随机白噪声列（打乱后 ΔL ≈ 0）。Friedman 的 PDP 通过对补集特征按边缘分布积分揭示特征方向与非线性形态。',
      assumptions:
        'OOS 置换与边际 PDP 的无畸变解释均依赖目标特征与其余特征近似独立（无强共线性），且 PDP 要求目标函数满足近似加性或乘性可分解（Eq. 54–55）。',
      boundaries:
        '当特征强相关时，独立打乱单列或沿边际分布积分都会强行在分布外“离流形（off-manifold）”荒诞组合上评估树模型，且未打乱的代理特征会掩盖真因重要性；PDP 在强正负反向交互下会互相抵消成平线，且边缘稀疏区曲线不可轻信（Friedman Fig. 8 叠加十分位刻度作警示）。',
      citations: [
        '[Doc02-Friedman2001, p.25–30, 34–37, Eq. 51–57, Fig. 8]',
        '[Doc05-SHAP, p.5–6, Eq. 10–11]',
      ],
    },
    {
      title: 'SHAP 三大公理与 Shapley 唯一解定理（Theorem 1，含 Eq. 8 勘误修正）',
      kind: '数学定理/算法定义',
      formula:
        '加性解释模型：g(z\') = φ₀ + Σ_{i=1}^M φ_i z\'_i\n公理 1 (Local Accuracy)：f(x) = φ₀ + Σ_{i=1}^M φ_i x\'_i\n公理 2 (Missingness)：x\'_i = 0 ⇒ φ_i = 0\n公理 3 (Consistency)：∀z\', f\'_x(z\')−f\'_x(z\'\\i) ≥ f_x(z\')−f_x(z\'\\i) ⇒ φ_i(f\',x) ≥ φ_i(f,x)\n唯一精确解（修正 Eq. 8）：φ_i(f, x) = Σ_{S ⊆ N\\{i}} [ |S|!(M−|S|−1)! / M! ] · [ f_x(S∪{i}) − f_x(S) ]',
      summary:
        '在全体加性特征归因方法中，Shapley 值是同时满足局部准确性、缺失性与一致性的唯一解。原论文 p.4 Eq. (8) 对含 i 子集 z\' 误印为 |z\'|!(M−|z\'|−1)!/M!（在 |z\'|=M 时产生未定义 (−1)!），经代数勘误核校为 (|z\'|−1)!(M−|z\'|)!/M!，与上式令 S = z\'\\{i} 严格等价。',
      assumptions:
        '唯一性严格针对“已固定简化输入映射 z = h_x(z\') 与背景条件期望定义 f_x(S) = E[f(X) | X_S = x_S]”成立。',
      boundaries:
        '更换背景数据分布或将条件期望 Eq. (10) 近似为特征独立边缘期望 Eq. (11)，均会改变最终算出的 SHAP 数值；一阶加性形式会摊平高阶交互；SHAP 只刻画模型函数依赖，不等于现实因果效应。',
      citations: ['[Doc05-SHAP, p.2–6, Eq. 1–11, Thm. 1]'],
    },
    {
      title: 'Kernel SHAP（Theorem 2 U 型核权）与 Fig. 4A / 4B 反例实证',
      kind: '实证统计规律',
      formula:
        'Kernel SHAP 权重 (Thm. 2)：π_{x\'}(z\') = (M − 1) / [ C(M, |z\'|) · |z\'| · (M − |z\'|) ],  1 ≤ |z\'| ≤ M−1\n边界约束：π(0) = π(M) = ∞；Linear SHAP (Cor. 1 修正)：φ₀ = b + Σ w_j E[x_j],  φ_j = w_j(x_j − E[x_j])\nFig. 4A (f(∅)=0, f({F})=f({C})=5, f({F,C})=2)：SHAP = [+1.0, +1.0, 0.0]  vs  LIME ≈ [−1.15, −1.15, −0.05]\nFig. 4B (max(5, 4, 0))：SHAP = [+3.0, +2.0, 0.0]  vs  Orig. DeepLIFT = [+5.0, 0.0, 0.0]',
      summary:
        'Theorem 2 证明在 LIME 形式的局部加权线性回归中，唯一能恢复精确 Shapley 值的是 U 型组合核权重（M=4 时 π(1)=0.25, π(2)=0.125, π(3)=0.25）；同时修正原论文 Corollary 1 笔误（基线须为 E[f(x)] 而非截距 b）。Fig. 4A/4B 与众包用户实验证实，违背公理的 LIME 会产出符号反转的荒谬负归因，原版 DeepLIFT 在 max 门上抹杀次强特征贡献。',
      assumptions:
        'Kernel SHAP 与 Linear SHAP 实用计算依赖特征独立性近似（Eq. 11）；全子集枚举复杂度为 O(2^M)，高维需蒙特卡洛子集采样。',
      boundaries:
        '2017 年 NeurIPS 原论文尚未提出针对树模型的快速多项式算法 TreeSHAP（仅列于 §6 未来工作）；采样型 Kernel SHAP 在采样不足时存在估计方差。',
      citations: ['[Doc05-SHAP, p.6–9, Thm. 2, Cor. 1, Fig. 4]'],
    },
    {
      title: 'LightGBM 内置 predict_contrib（QuadratureTreeSHAP）的 raw_score 尺度与接口限制',
      kind: '数学定理/算法定义',
      formula:
        '输出维度：(n_samples, n_features + 1)  （最后一列为 expected_value 基线 φ₀）\n效率恒等式：Σ_{j=1}^{M} contrib_j + expected_value === raw_score（非 probability！）',
      summary:
        'LightGBM 原生支持 predict_contrib=true，沿树结构与训练节点覆盖比例高效计算各样本的特征贡献（文档注明引入了 QuadratureTreeSHAP 加速），并严格在原始未变换的 raw_score 空间满足局部准确性恒等式。',
      assumptions:
        '标准分段常数树模型（linear_tree=false）；路径依赖树归因按训练样本落叶覆盖权重估算条件期望。',
      boundaries:
        '① 在二分类/多分类中 raw_score 为 log-odds，在 Poisson/Gamma/Tweedie 回归中为 log ŷ，严禁把 contrib 直接当作概率百分点加减；② 内置 predict_contrib 不输出 SHAP 交互矩阵（须借助外部 shap 工具）；③ 明确不支持 linear_tree=true。',
      citations: [
        '[Doc06-LGBM-Feat, L180–L186, L300–L316]',
        '[Doc07-LGBM-Params, L1038–L1050]',
      ],
    },
  ],
  quizzes: [
    {
      id: 'q1-split-noise-trap',
      prompt:
        '在风控 LightGBM 模型训练后，按默认 importance_type="split" 排序发现，一列连续高基数纯噪声（随机 8 位设备流水号）排在第 1 名，超过了二元 0/1 强信号“历史逾期超过 90 天”。最合理的解释与核验动作是？',
      options: [
        '设备流水号里一定藏着极其隐蔽的黑产密码，应该继续加深树深把它彻底挖干净',
        'Split 次数天生偏爱候选切分点极多的高基数连续列（在深层碎叶里靠巧合频繁被切），而二元特征切一刀就耗尽了；应立即到独立验证集跑 OOS Permutation Importance 核验，纯噪声的验证误差增量会接近 0',
        '只要把 importance_type 改成 "gain"，哪怕模型严重过拟合也绝对不会给噪声列任何增益',
        'LightGBM 有 Bug，应该把全部连续特征删除、只保留二元 0/1 特征',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '加深树只会让树更频繁地利用随机流水号拟合训练噪声，加剧验证集过拟合。',
        2: 'Gain 同样基于训练集累加；模型过拟合时，高基数噪声列同样会窃取可观的虚假训练 Gain。',
        3: '失真源于 Split 计数偏置与未清理的噪声列，而非连续特征本身不可用。',
      },
      intuitionExplanation:
        '二元强特征单树仅需一两次切分，而高基数随机列在深层残差中提供大量候选阈值导致 Split 虚高；验证集 OOS 置换会直接暴露其 ΔMSE ≈ 0。',
    },
    {
      id: 'q2-shap-max-gate',
      prompt:
        '对规则 f(x₁, x₂, x₃) = max(x₁, x₂, x₃)（基线全 0），输入 (5, 4, 0) 输出 5.0（Lundberg & Lee 2017, Fig. 4B）。为何精确 SHAP 给 x₂ = 4 分配 +2.0 而非 0？',
      options: [
        '因为 SHAP 把总输出 5.0 按照输入大小比例 5:4 粗暴切分后又四舍五入成了 3 和 2',
        '因为 SHAP 强制要求所有非零特征拿到完全相同的分数',
        '因为 Shapley 值对全部 3! = 3×2×1 = 6 种特征入场顺序取边际贡献均值：在 x₂ 先于 x₁ 入场的 3 种顺序里，x₂ 贡献了 +4（随后 x₁ 只额外抬高 +1），在另 3 种顺序里 x₂ 贡献 0，平均正好是 (3×4+3×0)/6 = +2.0，严格满足一致性公理',
        '因为 Kernel SHAP 的随机采样误差把 0.0 算成了 2.0',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '按 5:4 切分应为 2.78 与 2.22，SHAP 计算的是全部排列边际增量的精确均值。',
        1: '只有完全对称的特征（如 Fig. 4A）才会平分；此处 x₁=5 > x₂=4，归因不等。',
        3: '精确枚举与全子集 Kernel SHAP 均严格得出 [3.0, 2.0, 0.0]（误差 < 1e-9）。',
      },
      intuitionExplanation:
        '局部梯度法仅看微调 4 无法改变最大值 5 而判其归零；Shapley 值在全部 6 种顺序中计入了 x₂ 先入场时的 +4 托底贡献，严格守恒且满足一致性公理。',
    },
    {
      id: 'q3-lgbm-raw-score-trap',
      prompt:
        '二分类违约 LightGBM 执行 pred_contrib=True，某客户基线 expected_value = -1.386（20% 违约率），“近期查询次数”贡献 +1.386。同事写成“将违约概率抬高了 138.6 个百分点”，错在哪里？',
      options: [
        'LightGBM 的 pred_contrib 根本不满足局部准确性，各列之和没有意义',
        'LightGBM 二分类 pred_contrib 输出的单位是 raw_score（对数几率 log-odds），不是概率；基线 -1.386 加上 +1.386 使 log-odds 变为 0.0，对应 sigmoid(0) = 50% 概率（实际抬升 +30 个百分点，绝非 +138.6%）',
        'pred_contrib 最后一列不是基线，而是截距误差项，应该直接减掉',
        'SHAP 值只能用于回归模型，完全不能用于二分类模型',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: 'pred_contrib 严格满足局部准确性，只是守恒成立在 raw_score（log-odds）尺度上。',
        2: '最后一列即模型基线 expected_value（φ₀），须计入总和还原 raw_score。',
        3: 'SHAP 完全适用于分类模型，只需明确区分 log-odds 与概率尺度。',
      },
      intuitionExplanation:
        '二分类 pred_contrib 求和等于对数几率 z = ln[p/(1−p)]，须经非线性 sigmoid 转换方为概率，不可直接按百分点加减。',
    },
    {
      id: 'q4-shap-causality-collinearity',
      prompt:
        '健康险模型同时输入高度相关的“随身带打火机”和“每日吸烟支数”。模型主要按“带打火机”分裂，SHAP 将其排在第一（+1.8）。业务方据此策划“回收打火机防肺癌”，最严谨的评价是？',
      options: [
        '完全可行：因为 SHAP 满足三大博弈论公理，排第一的特征一定就是真实世界的头号因果抓手',
        '完全错误：SHAP 只忠实解释当前模型 f(x) 依赖了哪个特征，不等同于现实世界的因果关系；在强共线性代理变量存在时，把高 SHAP 当因果干预会引发错误决策',
        '只要把 Kernel SHAP 换成 Split 次数重要性，就能自动识别出真实因果方向',
        '应该把“每日吸烟支数”删掉，这样“带打火机”的因果效应就会更加准确',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '三大公理仅保证对既定函数 f(x) 的归因公平性，无法从观测相关性中推导出因果图。',
        2: 'Split 次数同样基于纯观测相关性，无法识别因果。',
        3: '删去真因“吸烟”只会令代理变量彻底垄断分裂，进一步掩盖真实机制。',
      },
      intuitionExplanation:
        'SHAP 只忠实反映模型内部的输入依赖；进行政策干预必须结合领域因果图、A/B 实验或专门的因果推断框架。',
    },
  ],
};
