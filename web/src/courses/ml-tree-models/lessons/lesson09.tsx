import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim09ImportanceShap } from '../components/Sim09ImportanceShap';

export const lesson09: LessonDefinition = {
  id: 'lesson-09-importance-and-shap',
  number: 9,
  shortTitle: '特征重要性陷阱与 SHAP',
  title: '第 9 课：模型可解释性——特征重要性照妖镜与 SHAP 博弈论公理',
  tagline:
    '模型甩给你一张漂亮的特征重要性柱状图，却可能把“纯随机噪声列”排在第一名——用合作博弈论的公平分账标尺拆穿黑箱，也看清 SHAP 自己的四大盲区。',
  estimatedMinutes: 18,
  coreTakeaway:
    'LightGBM 默认的 Split 次数严重偏爱高基数连续列甚至纯随机噪声，Gain 则受训练集过拟合与共线性稀释，必须配合独立验证集的 OOS 置换重要性做交叉体检；对单样本归因，SHAP 以“局部准确、缺失归零、单调一致”三大博弈论公理给出唯一公平分账解，但切忌神化它——SHAP 存在独立近似造出“现实中不存在的怪物组合”（离流形争议）、只解释模型不代表因果、摊平高阶交互，且 LightGBM 的 predict_contrib 求和等于 raw_score（log-odds）绝非概率。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 先泼一盆冷水：为什么“单棵树最可解释”是半真半假的旧神话？</h2>
        <p>
          业务方问你“这个 LightGBM 为什么拒绝了这位客户的贷款？”，很多初学者第一反应是：“那我把集成树扔了，换一棵简单的决策树画成流程图不就一清二楚了吗？”
        </p>
        <p>
          梯度提升之父 Jerome Friedman 在奠基论文第 10 节亲自泼了冷水：<strong>一棵小树因为方差极高、结构极其不稳定，训练集稍微增减几行，整棵树的切分变量就会面目全非</strong>
          ——拿着一棵随时变脸的树去讲业务故事，本质上是在给随机噪声写童话；而如果把单棵树种大到够准，几百片叶子密密麻麻，人类同样根本读不懂。
        </p>
        <p>
          既然离不开 GBDT / LightGBM 这样的强集成模型，我们就需要可靠的“黑箱听诊器”。现实里大家最常随手调用的，就是框架自带的{' '}
          <code>feature_importance</code>。但绝大多数人踩进的第一个大坑，就是<strong>直接把 LightGBM 默认的柱状图贴进汇报 PPT</strong>！
        </p>

        <CalloutBox kind="intuition" title="大白话比喻：一场招聘面试里的三种“贡献打分法”">
          <p>
            假设你的团队有 4 名成员（对应 4 个特征）一起完成了 100 道模拟题（训练集）和 100 道真实高考题（验证集），现在要给每个人的重要程度排名：
          </p>
          <ul>
            <li>
              <strong>Split 次数（谁举手最多）：</strong>
              LightGBM 默认（<code>importance_type=&apos;split&apos;</code>）。高基数连续列（哪怕纯噪声！）在树深处靠巧合反复被点名轻松霸榜；而只有 0/1 两个取值的核心开关，每棵树一刀切完就没话可说，排名惨遭腰斩！
            </li>
            <li>
              <strong>Gain 增益（模拟题提分最多）：</strong>
              累加各特征在<strong>训练集</strong>带来的损失降幅（<code>importance_type=&apos;gain&apos;</code>）。Friedman 定性它为<strong>“纯启发式”</strong>：过拟合时噪声列照样刷出高 Gain；共线性双胞胎特征还会轮流切分、把功劳劈成两半！
            </li>
            <li>
              <strong>OOS 置换重要性（高考真题掉分最惨）：</strong>
              锁死训练好的模型，在<strong>独立验证集</strong>上把某列整列随机打乱，看验证误差暴涨多少。噪声列就算在训练集切了 100 刀，验证集打乱它 <code>ΔMSE ≈ 0</code>，假神一秒现出原形！
            </li>
          </ul>
        </CalloutBox>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>全局解释工具</th>
                <th>计算原理与评估数据集</th>
                <th>核心优势</th>
                <th>致命盲区与失真陷阱</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong>Split 次数</strong>
                  <br />
                  <code>importance_type=&apos;split&apos;</code>
                </td>
                <td>统计各特征被选作分裂节点的总次数（训练集）</td>
                <td>零额外计算成本，直接读树结构</td>
                <td>
                  <strong>极端偏爱高基数连续列与纯随机白噪声</strong>，严重歧视二元/低基数强特征
                </td>
              </tr>
              <tr>
                <td>
                  <strong>Gain 增益</strong>
                  <br />
                  <code>importance_type=&apos;gain&apos;</code>
                </td>
                <td>累加各特征分裂带来的目标函数下降量（训练集）</td>
                <td>区分“大刀砍误差”与“碎叶微调”；开方后与线性系数同量纲</td>
                <td>
                  过拟合时噪声列依然虚高；强共线性特征相互抢夺瓜分增益；<strong>看不出正负作用方向</strong>
                </td>
              </tr>
              <tr>
                <td>
                  <strong>OOS 置换重要性</strong>
                  <br />
                  Permutation（验证集）
                </td>
                <td>在<strong>独立验证集</strong>上随机打乱单列，测验证损失增幅 ΔL</td>
                <td>一秒拆穿高基数纯噪声的过拟合假象；模型无关</td>
                <td>
                  强相关特征下，单独打乱一列会造出<strong>现实中不存在的“离流形组合”</strong>（如年龄 5 岁且工龄 30 年），且替代特征会分流掩盖真实重要性
                </td>
              </tr>
              <tr>
                <td>
                  <strong>部分依赖图 PDP</strong>
                  <br />
                  Partial Dependence
                </td>
                <td>固定目标特征值，把其余特征按全体样本分布逐一代入取平均预测（边缘分布平均）</td>
                <td>直观画出非线性曲线与作用方向</td>
                <td>
                  存在正负反向交互时，边际平均会互相抵消成一条假平线；强相关时会在空白稀疏区强行外推
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <CalloutBox kind="pitfall" title="真实踩坑现场：高基数噪声霸榜 & 共线性把头号功臣砍半">
          <p>
            <strong>坑一（高基数噪声霸榜）：</strong>
            在 LightGBM 默认 255 桶搜索下，连续噪声列拥有上百个切分点，二元开关却只有 1 个。树稍微深一点、残差只剩噪声时，随机噪声总能靠巧合抢到微小增益、轻松爬上 Split 榜第一！
          </p>
          <p>
            <strong>坑二（共线性把头号功臣砍半）：</strong>
            ISLP <code>Credit</code> 中信用额度 <code>limit</code> 与评分 <code>rating</code> 几乎共线（方差膨胀因子 <code>VIF &gt; 160</code>，&gt;10 即预警）；高维基因 SNP 更甚。树每次随机撞上谁就切谁，把两者 Gain 强行平分，换个种子排名甚至洗牌。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. SHAP 直觉：把单样本预测当成一顿“必须绝对公平的团队分账”</h2>
        <p>
          就算你用验证集置换重要性排出了全局榜单，风控经理依然会追问一个更扎心的问题：“别跟我扯全局！我就问<strong>张三今天这个具体客户</strong>，模型为什么给他打出 78 分的高风险（全体均值才 50 分）？这多出来的 <code>+28 分</code> 里，收入、负债和信用历史各自要背几分锅？”
        </p>
        <p>
          2017 年 Lundberg &amp; Lee 在 NeurIPS 提出了 <strong>SHAP（SHapley Additive exPlanations）</strong>。他们没有拍脑袋发明玄学规则，而是先问了一个直击灵魂的问题：
        </p>
        <p>
          <strong>如果一套单样本归因方法值得信任，它必须死守哪三条不容讨价还价的底线（公理）？</strong>
        </p>

        <CalloutBox kind="intuition" title="合作博弈论的“公平分账三铁律”：SHAP 三大公理">
          <p>
            想象 3 位厨师（3 个特征）合作做出了一道超出平均水准的菜，最终比基准分 <code>φ₀ = E[f(X)]</code> 多挣了 <code>f(x) − φ₀</code> 的总奖金。要给每个人分配功劳 <code>φᵢ</code>，必须满足：
          </p>
          <ol>
            <li>
              <strong>公理 1 · 局部准确性（Local Accuracy，账目严丝合缝）：</strong>
              基线加上所有人的功劳，必须<strong>一分不差地等于最终预测值</strong>：<code>φ₀ + φ₁ + φ₂ + … + φ_M === f(x)</code>。绝不允许总奖金 28 分，大家分完一合计变成 19 分或 41 分！
            </li>
            <li>
              <strong>公理 2 · 缺失性（Missingness，没干活不拿钱）：</strong>
              如果某个特征在当前样本里根本没出场（或者无论怎么组队它对模型输出都毫无影响），它分到的功劳必须<strong>严格等于 0</strong>。
            </li>
            <li>
              <strong>公理 3 · 一致性（Consistency，贡献变大绝不能反降薪）：</strong>
              假设升级了模型 <code>f → f&apos;</code>，在<strong>任何一种队友组合</strong>里，加入特征 A 带来的边际提升都比旧模型更大或持平——那么新模型给特征 A 算出的归因值 <code>φ_A</code> <strong>绝不允许反而变小</strong>！
            </li>
          </ol>
          <p>
            <strong>震撼的数学定理（Theorem 1）：</strong>
            Lundberg &amp; Lee 证明，在所有“加法型归因方法”中，<strong>全世界有且仅有唯一一种算法</strong>同时满足这三条公理——那就是 Lloyd Shapley (1953) 提出的 <strong>Shapley 值</strong>。
          </p>
          <p>
            核心算式就是：让所有特征按全部 <code>M!</code> 种先后顺序依次入场，计算特征 <code>i</code> 每次入场瞬间带来的边际增量，再对全部顺序等权平均！
          </p>
        </CalloutBox>

        <CalloutBox kind="case" title="原论文名场面（Doc05 Fig. 4A & 4B）：LIME 与原版 DeepLIFT 是怎么翻车的？">
          <p>
            很多人觉得“公理听着太学院派，<strong>LIME</strong>（在当前样本周围随机微调造一批邻近点、硬画一条局部直线来解释的流行方法）或<strong>原版 DeepLIFT</strong>（早期按局部变化率给特征分功劳的神经网络解释法）不也挺好用吗？”论文用两道小学就能手算的规则，直接展示了违背公理有多荒唐：
          </p>
          <ul>
            <li>
              <strong>名场面 A（非单调病症评分，Fig. 4A）：</strong>
              无症状基准 <code>f(∅)=0</code>，<strong>单发烧或单咳嗽</strong>各给 <code>5</code> 分，<strong>两者同时出现</strong>反降到 <code>2</code> 分，鼻塞无关。
            </li>
            <li>
              <strong>SHAP vs LIME 对决（Fig. 4A）：</strong>
              SHAP 对两种入场顺序平均（先到 <code>+5</code>，后到 <code>2−5=−3</code>），得 <code>φ_Fever = φ_Cough = +1.0</code>、<code>φ_Congestion = 0.0</code>（守恒 <code>0+1+1+0=2</code>）。而 <strong>LIME</strong> 只盯 1 步邻域斜率 <code>−3</code>，荒谬地把发烧和咳嗽都判成强负归因（约 <code>−1.15</code>，鼻塞约 <code>−0.05</code>）！
            </li>
            <li>
              <strong>名场面 B（竞价最大值 <code>max(x₁, x₂, x₃)</code>，Fig. 4B）：</strong>
              输入 <code>(5, 4, 0)</code> 输出 <code>5.0</code>。原版 DeepLIFT 因微调 <code>x₂=4</code> 撼不动最大值 5，竟把功劳全给 <code>x₁</code>（<code>(5, 0, 0)</code>）。
            </li>
            <li>
              <strong>SHAP 穷举 3!=6 种顺序还原公平（Fig. 4B）：</strong>
              3 种 <code>x₁</code> 先到时 <code>x₁</code> 拿 <code>+5</code>、<code>x₂</code> 拿 <code>0</code>；另 3 种 <code>x₂</code> 先到时 <code>x₂</code> 先撑起 <code>+4</code>、<code>x₁</code> 只添 <code>+1</code>。平均得 <code>φ₁=3.0, φ₂=2.0, φ₃=0.0</code>，合计 <code>5.0</code>！
            </li>
          </ul>
          <p>
            更巧妙的是 <strong>Kernel SHAP（Theorem 2）</strong>：哪怕沿用 LIME 的局部加权直线回归框架，只要把距离权重换成精确的 <strong>U 型 Shapley 核权重</strong>（高配“孤立单特征/缺一特征”子集、低配“半满混乱”子集，并锁死首尾账目对齐），加权最小二乘也能<strong>分毫不差还原精确 Shapley 值</strong>！
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>3. 动手实验：特征重要性照妖镜 + 精确 SHAP 瀑布归因器</h2>
        <p>
          下面这个双面板实验室全部由真实的 TypeScript 树模型与精确 Shapley / Kernel SHAP 引擎驱动（没有任何写死的假柱子）。建议按这 3 步亲自验证：
        </p>
        <ol>
          <li>
            <strong>第一步（面板 1 · 拆穿 Split 造假）：</strong>
            保持「深树无正则」，看 <code>纯随机白噪声</code> 的橙色 <strong>Split</strong> 条如何拿到比 <code>binary_signal</code> 多十倍以上的切分，而绿色 <strong>OOS Permutation</strong> 一秒把它打回原形！再开正则并降深度到 ≤4，观察为什么 Split 仍歧视二元特征，最后选出真第一信号通关。
          </li>
          <li>
            <strong>第二步（面板 2 · 客户画像归因）：</strong>
            切到「2. 精确 SHAP 瀑布与公理」，点「低收入 + 高负债」看交互如何拉爆风险分，再拖 <code>RandomNoise</code> 滑块看它几乎零归因，并核对 <code>Exact vs Kernel SHAP 最大差 &lt; 1e-9</code>。
          </li>
          <li>
            <strong>第三步（面板 2 · 手验原论文 Fig. 4A 与 4B）：</strong>
            点开「Doc05 Fig. 4A · 非单调病症评分」与「Doc05 Fig. 4B · max(x₁, x₂, x₃)」，对照 6 种入场顺序透明算表，拖动 <code>x₁, x₂, x₃</code> 亲眼看着 <code>max(5, 4, 0) → [3.0, 2.0, 0.0]</code> 实时演化！
          </li>
        </ol>

        <Sim09ImportanceShap />
      </section>

      <section className="lesson-section">
        <h2>4. 防洗脑红线：SHAP 绝不是万能神谕——必须牢记的四大现实盲区</h2>
        <p>
          工业界现在有个很危险的风气：只要在汇报里贴了一张花花绿绿的 SHAP 蜂群图或瀑布图，大家就立刻觉得“我们找到了业务真相，赶紧按 SHAP 排第一的变量去改产品策略吧！”——这往往是灾难的开始。精读原论文与 LightGBM 官方文档后，有<strong>四条反洗脑红线</strong>你必须刻进骨子里：
        </p>

        <CalloutBox kind="boundary" title="SHAP 的四大现实盲区（不看懂这四条，千万别拿 SHAP 做业务决策）">
          <div className="compare-grid" style={{ margin: '0.35rem 0 0.65rem' }}>
            <div className="compare-card">
              <h4 style={{ margin: '0 0 0.3rem', fontSize: '0.9rem' }}>盲区 1：条件期望 (Eq. 10) vs 独立近似 (Eq. 11)</h4>
              <p style={{ margin: '0 0 0.35rem', fontSize: '0.84rem' }}>
                理论公理要求按条件期望 <code>E[f(X)|X_S=x_S]</code> 补全缺失特征，但高维难算；Kernel/Linear SHAP 退回独立假设 <code>E[f(x_S, X_补)]</code>，强相关时会制造“5 岁配 30 年工龄”等离流形怪物，且换背景集结果会变！
              </p>
              <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                注：2017 原论文 <code>[Doc05]</code> 尚未提出 TreeSHAP；LightGBM <code>predict_contrib</code> 路径算法严格依据 <code>[Doc06/Doc07]</code>。
              </p>
            </div>
            <div className="compare-card">
              <h4 style={{ margin: '0 0 0.3rem', fontSize: '0.9rem' }}>盲区 2：相关性 ≠ 现实因果干预</h4>
              <p style={{ margin: 0, fontSize: '0.84rem' }}>
                SHAP 只忠实解释模型 <code>f(x)</code>，不懂现实因果。若模型恰好挑了“带打火机”预测肺癌，SHAP 会把高归因颁给打火机——切勿把<strong>模型归因</strong>当成<strong>因果干预</strong>去下政策！
              </p>
            </div>
            <div className="compare-card">
              <h4 style={{ margin: '0 0 0.3rem', fontSize: '0.9rem' }}>盲区 3：一阶加性会“摊平”高阶交互</h4>
              <p style={{ margin: 0, fontSize: '0.84rem' }}>
                SHAP 强制拆成 <code>φ₀ + Σ φᵢ</code>：Fig. 4A 里 <code>+5</code> 与 <code>−3</code> 被摊平为 <code>[+1.0, +1.0]</code>，单看瀑布图看不出交互反向！且 LightGBM <code>predict_contrib</code> 不算交互值、也不支持 <code>linear_tree</code>。
              </p>
            </div>
            <div className="compare-card">
              <h4 style={{ margin: '0 0 0.3rem', fontSize: '0.9rem' }}>盲区 4：<code>predict_contrib</code> 吐的是 raw_score！</h4>
              <p style={{ margin: 0, fontSize: '0.84rem' }}>
                <code>pred_contrib=True</code> 之和等于原始 <code>raw_score</code>（二分类是 log-odds、泊松/Tweedie 是 <code>log ŷ</code>），绝不是概率！基线 30%（log-odds <code>−0.847</code>）加上 <code>+0.847</code> 是 <code>50%</code>，不是 <code>114.7%</code>。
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
        '你在风控 LightGBM 模型训练完后，直接按默认 importance_type="split" 画了特征重要性前十名，惊讶地发现一列“用户随机生成的 8 位设备流水号”（连续高基数纯噪声）竟然排在第 1 名，超过了“历史逾期是否超过 90 天”（二元 0/1 强信号）！最合理的解释与核验动作是？',
      options: [
        '设备流水号里一定藏着极其隐蔽的黑产密码，应该继续加深树深把它彻底挖干净',
        'Split 次数天生偏爱候选切分点极多的高基数连续列（在深层碎叶里靠巧合疯狂被切），而二元特征切一刀就耗尽了；应立即到独立验证集跑 OOS Permutation Importance 核验，纯噪声的验证误差增量会接近 0',
        '只要把 importance_type 改成 "gain"，哪怕模型严重过拟合也绝对不会给噪声列任何增益',
        'LightGBM 有 Bug，应该把全部连续特征删除、只保留二元 0/1 特征',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '盲目加深树只会让树更疯狂地拿随机流水号死记训练集噪声，验证集误差会更惨！',
        2: '注意！Gain 同样是在训练集上累积计算的：在严重过拟合的深树上，高基数噪声依然能窃取不小的虚假训练 Gain，必须依靠独立验证集的 OOS 置换重要性做最终裁决。',
        3: '问题出在“用 Split 次数衡量重要性”的偏置和未做特征/正则清理，而不是连续特征本身不能用。',
      },
      intuitionExplanation:
        '二元强特征每棵树顶多切一两刀就完成大局划分，而拥有几百个桶的高基数纯随机列在深层残差叶子中提供了海量巧合切分点，导致 Split 次数严重虚高；切换到独立验证集做 OOS 置换重要性，打乱纯噪声列不会让样本外误差变差（ΔMSE ≈ 0），瞬间拆穿假象。',
    },
    {
      id: 'q2-shap-max-gate',
      prompt:
        '设某简单规则模型为 f(x₁, x₂, x₃) = max(x₁, x₂, x₃)（基线全 0），当前样本输入为 (5, 4, 0)，输出 5.0（[Doc05-SHAP, Fig. 4B]）。某解释工具给出的归因是 (5.0, 0.0, 0.0)，而精确 SHAP 给出 (3.0, 2.0, 0.0)。为什么精确 SHAP 坚持给 x₂ = 4 分了 +2.0 而不是 0？',
      options: [
        '因为 SHAP 把总输出 5.0 按照输入大小比例 5:4 粗暴切分后又四舍五入成了 3 和 2',
        '因为 SHAP 强制要求所有非零特征拿到完全相同的分数',
        '因为 Shapley 值对全部 3! = 3×2×1 = 6 种特征入场顺序取边际贡献均值：在 x₂ 先于 x₁ 入场的 3 种顺序里，x₂ 贡献了 +4（随后 x₁ 只额外抬高 +1），在另 3 种顺序里 x₂ 贡献 0，平均正好是 (3×4+3×0)/6 = +2.0，严格满足一致性公理',
        '因为 Kernel SHAP 的随机采样误差把 0.0 算成了 2.0',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '如果按 5:4 比例分，结果应是 2.78 和 2.22，绝不是精确的 3.0 和 2.0！SHAP 是按所有排列的边际贡献求平均，不是按特征值大小分比例。',
        1: '不对！只有对称等价的特征（如 Fig. 4A 的发烧与咳嗽）才会平分，这里 x₁=5 > x₂=4，两者分得 3.0 和 2.0 并不相等。',
        3: '精确枚举与全子集 Kernel SHAP 算出的都是严格的 [3.0, 2.0, 0.0]（两者误差 < 1e-9），绝非随机误差。',
      },
      intuitionExplanation:
        '仅看当前点的一阶局部梯度（如原版 DeepLIFT）会误以为 x₂ = 4 毫无贡献，因为微调 4 变不成 5；但站在合作博弈论视角，如果没有 x₁，x₂ 自己就能扛起 4 分大旗！遍历 6 种入场顺序取平均，精确得出 φ₁ = 3.0, φ₂ = 2.0, φ₃ = 0.0，既守恒（3+2+0=5）又公平反映次强特征的托底价值。',
    },
    {
      id: 'q3-lgbm-raw-score-trap',
      prompt:
        '同事在二分类违约 LightGBM 上跑了 model.predict(X, pred_contrib=True)，看到某客户的基线列 expected_value = -1.386（对应基础违约概率 20%），而“近期查询次数”的 SHAP 贡献值是 +1.386。他立刻在周报里写道：“仅凭近期查询次数一项，就把该客户的违约概率抬高了 138.6 个百分点！”他的错误出在哪里？',
      options: [
        'LightGBM 的 pred_contrib 根本不满足局部准确性，各列之和没有意义',
        'LightGBM 二分类 pred_contrib 输出的单位是 raw_score（对数几率 log-odds），不是概率！基线 -1.386 加上 +1.386 使 log-odds 变为 0.0，对应 sigmoid(0) = 50% 概率（实际抬升 +30 个百分点，绝非 +138.6%）',
        'pred_contrib 最后一列不是基线，而是截距误差项，应该直接减掉',
        'SHAP 值只能用于回归模型，完全不能用于二分类模型',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '错！LightGBM 的 pred_contrib 严格满足局部准确性，只是守恒成立在 raw_score（log-odds）尺度上，而非 sigmoid 后的概率尺度。',
        2: '最后一列正是模型的期望基线 expected_value（φ₀），必须参与相加才能还原 raw_score。',
        3: 'SHAP 完全可以用于二分类与多分类，只需时刻明确解释输出所在的数学尺度（log-odds vs 概率）。',
      },
      intuitionExplanation:
        '这是 LightGBM 生产落地最常犯的汇报错误之一（[Doc06-LGBM-Feat, L183–186]）：效率公理保证 Σ contrib_j + expected_value === raw_score。在二分类下 raw_score 是对数几率 z = ln[p/(1−p)]，经过非线性 sigmoid(z) = 1/(1+e⁻ᶻ) 变换才变成概率——绝不能直接把 log-odds 差值当概率百分点念给业务听！',
    },
    {
      id: 'q4-shap-causality-collinearity',
      prompt:
        '某健康险理赔模型里同时输入了高度相关的两个特征：“是否随身携带打火机”和“每日吸烟支数”。模型碰巧主要按“带打火机”做了树分裂，SHAP 瀑布图显示“带打火机”对肺癌风险的贡献高达 +1.8（排第一）。业务团队准备据此发起“免费回收打火机防肺癌”活动。以下哪项判断最专业？',
      options: [
        '完全可行！因为 SHAP 满足三大博弈论公理，排第一的特征一定就是真实世界的头号因果抓手',
        '完全错误！SHAP 只忠实解释“当前训练好的模型 f(x) 依赖了哪个特征”，绝不等同于现实世界的因果关系；在强共线性代理变量存在时，把高 SHAP 当因果干预会闹出荒唐决策',
        '只要把 Kernel SHAP 换成 Split 次数重要性，就能自动识别出真实因果方向',
        '应该把“每日吸烟支数”删掉，这样“带打火机”的因果效应就会更加准确',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '三大公理只保证对“给定预测函数 f(x)”的分账公平性，无法凭空从观测数据里变出因果图！',
        2: 'Split 次数同样基于纯观测相关性，更不可能识别因果，且还会叠加高基数偏置。',
        3: '删掉真因“吸烟”只会让代理特征“带打火机”在模型里一家独大，把相关性伪装得更像因果，彻底南辕北辙！',
      },
      intuitionExplanation:
        '记住可解释性领域的第一戒律：相关性 ≠ 因果性（Correlation ≠ Causation），解释模型 ≠ 推断因果！SHAP 是一面照向“模型内部逻辑”的镜子——模型认错了代理变量，SHAP 就会忠实地报告模型认了代理变量。要做业务干预决策，必须结合领域因果知识、随机对照实验（A/B 测试）或专门的因果推断框架。',
    },
  ],
};
