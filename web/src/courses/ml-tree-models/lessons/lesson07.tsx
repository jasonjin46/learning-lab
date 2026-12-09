import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim07LgbRegularization } from '../components/Sim07LgbRegularization';

export const lesson07: LessonDefinition = {
  id: 'lesson-07-lightgbm-regularization',
  number: 7,
  shortTitle: '低信噪比与 LightGBM 调参',
  title: '第 7 课：低信噪比小样本里的过拟合核爆——LightGBM 保命调参完全指南',
  tagline: '同样一套 LightGBM 默认参数，在千万行清晰点击日志里所向披靡，扔进几百行低信噪比金融/临床表格却可能 20 轮就过拟合核爆——手把手拆解 4 道保命防线与 5 个官方静默暗坑。',
  estimatedMinutes: 19,
  coreTakeaway:
    '低信噪比小样本叠加 LightGBM 默认参数（num_leaves=31、max_depth=-1、lambda_l2=0.0）会让 Leaf-wise 疯狂把纯噪声列切进超深针刺叶。保命必须牢记四条官方硬规则：num_leaves 严格小于 2^max_depth（限深后仍为 Leaf-wise）、主动抬高 lambda_l2 与 min_data_in_leaf（注意其 Hessian 近似与 path_smooth 要求 min_data≥2）、以及绝对避开 bagging_freq=0 空转与 feature_pre_filter 复用丢特征两大静默陷阱。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 为什么“Kaggle 冠军默认参数”一进低信噪比小样本就核爆？</h2>
        <p>
          很多同学学完上一课，兴冲冲把 LightGBM 直接套进自己的业务表格里——比如几百条股票每周指标、几百位患者的复诊结局，或者高波动的营销转化表——结果一跑傻眼了：<strong>训练集误差一路俯冲逼近 0，独立测试集误差却在十几轮后掉头暴涨！</strong>
        </p>
        <p>
          这绝不是 LightGBM 不行，而是你把一辆为「千万行高清晰度高速公路」调校的 F1 赛车，直接一脚油门开进了「碎石坑洼的雾霾山路」：
        </p>
        <ul>
          <li>
            <strong>低信噪比 + 干扰特征（ISLP Fig. 6.24 铁律）：</strong>当真实信号方差远小于随机噪声方差（比如信噪比 <code>SNR = Var(f) / Var(ε) = 0.3</code>，意思是有用信号的能量还不到杂音的三分之一！），且表里混着 8–20 列纯噪声干扰因子时，哪怕是彻底随机的垃圾列，在只有两三百行的训练集里也能凭巧合切出好看的局部残差下降；
          </li>
          <li>
            <strong>LightGBM 四个“极度激进”的默认值叠加引爆：</strong>
            默认 <code>num_leaves = 31</code>、<strong><code>max_depth = -1</code>（深度完全不设上限！）</strong>、<strong><code>lambda_l2 = 0.0</code>（不像 XGBoost 默认 1.0，LightGBM 默认彻底关闭 L2 正则！）</strong>、<code>min_gain_to_split = 0.0</code>。在 Leaf-wise 贪心驱动下，树会追着噪声最大的孤立样本长出 8–12 层针刺深枝，把训练集里的随机误差 <code>ε</code> 背得一字不差！
          </li>
        </ul>

        <CalloutBox kind="intuition" title="记住这条铁律：任何把训练 MSE 压到远低于噪声地板 Var(ε) 的树，都是在背噪声！">
          <p>
            回忆第 1 课的正交分解：测试误差永远不可能低于不可约噪声方差 <code>Var(ε)</code>。在低信噪比数据里，你的目标从来不是把训练误差打到 <code>0.00</code>，而是<strong>给树戴上紧箍咒，让它只切真正站得住脚的粗轮廓信号，坚决拒绝为随机噪声开新叶子</strong>。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. LightGBM 四大保命旋钮与 5 个鲜为人知的官方隐蔽暗坑</h2>
        <p>
          对照微软 LightGBM 官方完整源码文档（<code>Parameters.rst</code> 与 <code>Parameters-Tuning.rst</code>），以下四条保命防线加上暗坑清单，几乎覆盖了实战 90% 的踩雷现场：
        </p>

        <h3>防线一：容量双锁——<code>num_leaves &lt; 2^max_depth</code>（且限深不等于变 Level-wise！）</h3>
        <p>
          从 XGBoost 迁移到 LightGBM 时，最常见也最致命的错误就是按“深度换算公式”把 <code>num_leaves</code> 设成 <code>2^max_depth</code>。官方文档（<code>Parameters-Tuning.rst L25–32</code>）专门举过反例：如果一棵 Level-wise 树在 <code>max_depth = 7</code> 表现不错（满二叉树有 <strong><code>2^7 = 128</code></strong> 片叶——注：官方文档此处手误印成 <code>127</code>，127 其实是内部节点数），你在 LightGBM 里绝不能直接设 <code>num_leaves = 128</code>，否则会<strong>严重过拟合</strong>！官方建议调低到 <strong><code>70–80</code></strong>（小样本低 SNR 场景甚至应大胆压到 <strong><code>num_leaves = 7–15</code> 配 <code>max_depth = 3–4</code></strong>）。
        </p>
        <p>
          顺带澄清一个高频误解：<strong>把 <code>max_depth</code> 设为正整数（如 3 或 5），并不会把 LightGBM 切换成 Level-wise！</strong>树依然按 Leaf-wise 挑全局最大增益叶子，只是深度触达 <code>max_depth</code> 的叶子被硬性禁止继续分裂。
        </p>

        <h3>防线二：叶底板双锁——<code>min_data_in_leaf</code>（附 Hessian 近似冷知识）与 <code>min_sum_hessian_in_leaf</code></h3>
        <ul>
          <li>
            <strong><code>min_data_in_leaf</code>（默认 20，别名 <code>min_child_samples</code>）：</strong>每片叶子至少要装下这么多条样本，直接兜住单叶估计的方差底线（大数据集设几百到数千，小样本低 SNR 常调至 <code>20–50</code>）。但很少有人读到官方文档 L361 的小字注脚：<strong>LightGBM 底层对 <code>min_data_in_leaf</code> 采用的是基于 Hessian 的近似检查，因此在偶发情况下，你仍可能观察到某片叶子的实际样本数略少于设定值！</strong>
          </li>
          <li>
            <strong><code>min_sum_hessian_in_leaf</code>（默认 <code>1e-3</code>，别名 <code>min_child_weight</code>）：</strong>直接卡住叶内二阶导之和 <code>H_j = Σh_i</code>。在回归 MSE 下 <code>h_i ≡ 1</code>，它等价于叶样本数；但在<strong>二分类 Log-Loss 下 <code>h_i = p_i(1−p_i)</code></strong>——一旦某片叶子里的样本预测概率逼近 <code>0.01</code> 或 <code>0.99</code>，每个样本贡献的 Hessian 只有 <code>~0.01</code>！调高 <code>min_sum_hessian_in_leaf</code>（如 <code>1.0–10.0</code>）能极其精准地拦住“饱和极端概率叶”继续细分引发的对数几率爆炸！
          </li>
        </ul>

        <h3>防线三：权重刹车双剑——<code>lambda_l2</code>（别忘它默认是 0！）与 <code>path_smooth</code></h3>
        <p>
          把 <code>lambda_l2</code> 从默认的 <code>0.0</code> 抬高到 <code>5–30</code>，往往是低信噪比表格里性价比最高的“一键稳盘”旋钮——因为分母 <code>H_j + λ</code> 会对小样本叶子施加极强刹车，却几乎不耽误大样本稳健叶子的学习。
        </p>
        <p>
          另一把专治 Leaf-wise 细长深枝的秘密武器是<strong>层次路径平滑 <code>path_smooth</code>（参数 <code>s ≥ 0</code>）</strong>：它像让孤立小子叶“向父节点借一点经验”一样，把每片叶子的原始权值 <code>w_leaf</code> 按样本量 <code>n</code> 向父节点权值 <code>w_parent</code> 做加权拉回（样本越少拉回越狠）：
        </p>
        <p className="mono" style={{ fontWeight: 600, margin: '0.35rem 0 0.7rem', paddingLeft: '0.8rem', borderLeft: '3px solid var(--accent-primary)' }}>
          w_smooth = (n · w_leaf + s · w_parent) / (n + s)
        </p>
        <p>
          感受一下它的优雅程度（假设 <code>w_leaf = 10, w_parent = 0, s = 10</code>）：样本极少的高危孤立叶（<code>n = 2</code>）被狠狠压到 <strong><code>1.67</code></strong>；中等叶（<code>n = 20</code>）温和收至 <strong><code>6.67</code></strong>；大样本稳健叶（<code>n = 100</code>）几乎原封不动保留 <strong><code>9.09</code></strong>！但务必牢记官方硬门槛：<strong>启用 <code>path_smooth &gt; 0</code> 必须保证 <code>min_data_in_leaf ≥ 2</code></strong>（否则不会生效）。
        </p>

        <CalloutBox kind="pitfall" title="必避的 5 个 LightGBM 官方静默暗坑（不看源码文档几乎人人中招！）">
          <ol>
            <li>
              <strong>暗坑 1 · <code>bagging_freq = 0</code> 让 <code>bagging_fraction</code> 彻底空转（Doc07 L198）：</strong>
              很多人照搬 XGBoost 习惯，只写 <code>bagging_fraction = 0.7</code> 却忘了改 <code>bagging_freq</code>（默认 <strong><code>0</code></strong>）。结果 LightGBM <strong>完全不报错、也完全不执行任何行采样</strong>！必须同时设 <code>bagging_freq ≥ 1</code> 且 <code>bagging_fraction &lt; 1.0</code> 才生效；并且记住 LightGBM 的 bagging 是<strong>无放回随机子采样</strong>，并非有放回 Bootstrap！
            </li>
            <li>
              <strong>暗坑 2 · <code>feature_pre_filter = true</code> 复用数据容器悄悄丢特征（Doc07 L867–873）：</strong>
              默认 <code>feature_pre_filter=true</code> 会在训练前把数据打包成 LightGBM 专用容器（<code>Dataset</code> 对象）时，按当时的 <code>min_data_in_leaf</code> 把“当时切不开”的特征永久剔除。如果你在调参循环里复用同一个 <code>Dataset</code> 对象并把 <code>min_data_in_leaf</code> 调小，那些特征<strong>已经永久失踪且全程静默无报错</strong>！调参复用 Dataset 务必设 <code>feature_pre_filter = false</code>。
            </li>
            <li>
              <strong>暗坑 3 · <code>feature_fraction</code> vs <code>feature_fraction_bynode</code>：</strong>
              按树列采样 <code>feature_fraction</code> 能加速训练；按节点列采样 <code>feature_fraction_bynode</code> <strong>无法加速训练</strong>；二者同开时抽样比例会<strong>相乘叠加</strong>（如 0.7 × 0.7 = 0.49）。
            </li>
            <li>
              <strong>暗坑 4 · 分位数回归 <code>alpha</code> 默认值陷阱（Doc07 L1170）：</strong>
              Huber 与用来预测“第 50% 中位数或第 90% 高位线”的分位数回归（<code>Quantile</code>）共用参数 <code>alpha</code>，默认值是 <strong><code>0.9</code></strong>！想用 <code>objective=quantile</code> 做中位数回归却忘了手动设 <code>alpha=0.5</code>，模型会悄悄给你拟合<strong>第 90 百分位数</strong>！
            </li>
            <li>
              <strong>暗坑 5 · 随机化与粗分桶组合技：</strong>
              除上述外，把 <code>max_bin</code> 从 <code>255</code> 压低到 <code>63/127</code>（粗化离散抗噪）、开启极端随机切分 <code>extra_trees = true</code>、遇到上千种冷门选项的类别列（如细分邮编/商家 ID）调大类别平滑 <code>cat_smooth</code>（默认 10），都是在极低信噪比下极好用的降方差护盾。
            </li>
          </ol>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>3. 动手实验：低信噪比小样本 LightGBM 保命驾驶舱</h2>
        <p>
          下面这台模拟器内置了完整的 10 旋钮 Leaf-wise 二阶 GBDT 真实训练引擎（忠实复现 <code>path_smooth</code> 门禁与 <code>bagging_freq=0</code> 空转行为！）。请你亲自完成这 4 步实战演练：
        </p>
        <ol>
          <li>
            <strong>第一步（亲历核爆）：</strong>在默认剧本「低信噪比默认参数核爆 (leaves=31, depth=-1, L2=0)」下，盯着绿色 Train MSE 怎么一路砸穿灰色不可约噪声地板 <code>Var(ε)</code>，而红色 Test MSE 在早停点之后剧烈反弹——再看下方的条形图，<strong>纯噪声干扰列竟抢走了超过一半的分裂次数</strong>！
          </li>
          <li>
            <strong>第二步（单旋钮排雷）：</strong>别急着点保守预设，先试着<strong>只把「叶权 L2 正则 lambda_l2」从 0 拉到 15</strong>，或只把「最小叶样本 min_data_in_leaf」从 2 拉到 20，亲眼观察哪一个旋钮最先止住红线飙升！
          </li>
          <li>
            <strong>第三步（触发并修复静默 Bug）：</strong>点击「静默 Bug：bagging_freq=0 陷阱 (设了 0.5 却空转!)」，看红色告警栏显示的 <code>0 / 45 次</code>，点右侧「一键把 bagging_freq 改为 1」观察真实变化。
          </li>
          <li>
            <strong>第四步（保命通关）：</strong>切到「保守保命配置 (leaves=7, depth=3, min_data=20, L2=10)」，观察测试 MSE 紧贴噪声地板、过拟合缺口大幅萎缩，再试着把 <code>min_data_in_leaf</code> 拉回 <code>1</code> 亲测 <code>path_smooth</code> 官方门禁拦截！
          </li>
        </ol>

        <Sim07LgbRegularization />
      </section>

      <section className="lesson-section">
        <h2>4. 官方四步调参作战清单与“防洗脑红线”</h2>
        <p>
          面对一份全新的低信噪比表格，千万不要一上来把 20 个参数扔进黑箱网格暴力乱搜（不仅算力爆炸，还会在下一课讲的多重检验里把验证集搜过拟合！）。遵循 LightGBM 官方 <code>Parameters-Tuning.rst</code> 的四道防线按顺序调，事半功倍：
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>调参优先级</th>
                <th>核心防线</th>
                <th>重点旋钮与低 SNR 小样本起点建议</th>
                <th>解决什么病症</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>第 1 步（最优先）</strong></td>
                <td>压住单棵树容量</td>
                <td><code>max_depth=3–5</code>、<code>num_leaves=7–15</code>（严格 <code>&lt; 2^d</code>）、<code>min_data_in_leaf=20–100</code></td>
                <td>斩断 Leaf-wise 细长针刺深枝</td>
              </tr>
              <tr>
                <td><strong>第 2 步</strong></td>
                <td>加权与分裂刹车</td>
                <td><code>lambda_l2=5–30</code>、<code>path_smooth=5–20</code>（需 <code>min_data≥2</code>）、<code>min_gain_to_split &gt; 0</code></td>
                <td>压制小叶权爆冲、滤掉微弱噪声分裂</td>
              </tr>
              <tr>
                <td><strong>第 3 步</strong></td>
                <td>注入随机与粗化</td>
                <td><code>feature_fraction=0.6–0.8</code>、<code>bagging_fraction=0.7–0.8</code> + <strong><code>bagging_freq=1</code></strong>、<code>max_bin=63–127</code>、<code>extra_trees=true</code></td>
                <td>打破强特征/噪声列垄断，进一步坍缩方差</td>
              </tr>
              <tr>
                <td><strong>第 4 步（收尾）</strong></td>
                <td>慢学 + 严格早停</td>
                <td><code>learning_rate=0.01–0.05</code> + 大轮数 + <strong>无泄露独立验证集</strong>早停</td>
                <td>平滑路径正则化（Friedman Table 1 红利）</td>
              </tr>
            </tbody>
          </table>
        </div>

        <CalloutBox kind="boundary" title="防洗脑红线：调参救不了真线性小样本，更别迷信“双下降自动变好”！">
          <p>
            <strong>红线一：别以为调好 LightGBM 就能在任何表格上碾压线性模型。</strong>
            ISLP 第 10 章经典的 <strong><code>Hitters</code> 小样本基准（<code>n = 263, p = 19</code>）</strong> 给了一记响亮耳光：仅保留 4 个核心变量的极简精简线性模型（<strong>Relaxed Lasso</strong>）拿到测试集 <strong><code>MAE = 224.8</code></strong>，同时击败普通线性回归 OLS（254.7）与拥有 1,345 个参数的神经网络（257.4）。如果数据本身量小且接近线性，强行上复杂非线性树模型往往事倍功半，永远先用岭回归 / Lasso 跑一个极简基线！
          </p>
          <p>
            <strong>红线二：别拿深度学习里的“双下降（Double Descent）”当放纵过拟合的借口。</strong>
            ISLP §10.8 明确澄清：双下降仅在无正则、高信噪比（如 <code>SNR = 5.9</code>）并寻找最小 L2 范数插值解的特定设置下出现；在带噪声的常规表格数据里，<strong>恰当正则化的非插值模型几乎总是严格击败零训练误差的过度拟合模型</strong>。偏差-方差权衡在树模型中永远是不可违背的铁律！
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: 'Leaf-wise 深度与叶数约束铁律：num_leaves < 2^max_depth（含文档算术勘误）',
      kind: '工程调参经验法则',
      formula: 'max_depth = d  ⇒  满二叉树最大叶数 = 2^d\n防过拟合硬规则：num_leaves < 2^max_depth（如 d=7 时 2^7=128，官方建议 70–80）',
      summary:
        'Leaf-wise 按全局最大增益优先分裂，在相同叶数下易长出极深不对称分枝而在小数据上严重过拟合。官方文档明确警告切勿将 num_leaves 设成 2^max_depth（并注：原文 L31 将 2^7=128 误写为 127）；同时明确指出设置 max_depth > 0 仅限制叶深度，树依然按 Leaf-wise 生长而非切换为 Level-wise。',
      assumptions: '训练样本量有限或信噪比较低，深层叶子中有效样本稀疏、易拟合噪声。',
      boundaries:
        '若数据量极大、信噪比极高且存在高阶复杂非线性交互，过度压低 num_leaves 与 max_depth 会引入显著欠拟合偏差，应通过独立验证集确定最佳容量平衡点。',
      citations: ['[Doc06-LGBM-Feat, L53–L60]', '[Doc07-LGBM-Params, L230–L232, L351–L355]', '[Doc08-LGBM-Tuning, L19–L39]'],
    },
    {
      title: 'min_data_in_leaf 的 Hessian 近似机制与 min_sum_hessian_in_leaf 的损失尺度依赖',
      kind: '数学定理/算法定义',
      formula:
        'MSE 回归：h_i ≡ 1  ⇒  H_j = Σ_{i∈I_j} h_i = n_j\n二分类 Log-Loss：h_i = p_i(1 − p_i)  ⇒  概率趋近 0/1 时 h_i → 0',
      summary:
        'min_sum_hessian_in_leaf 强制每片终叶的二阶导之和不低于设定阈值（默认 1e-3），在 Log-Loss 下能精准防止高置信度饱和叶子继续分裂产生爆炸对数几率。另需注意官方源码披露：min_data_in_leaf（默认 20）底层系基于 Hessian 的近似约束，故偶发叶子的实际样本数可能略低于设定值。',
      assumptions: '二阶梯度提升框架，损失函数在工作点处具备非负二阶导 h_i。',
      boundaries:
        '不同损失函数的 Hessian 量纲完全不同（如回归 MSE vs Log-Loss vs Poisson），绝不可跨任务机械照搬同一个 min_sum_hessian_in_leaf 数值；复用同一 Dataset 调小 min_data_in_leaf 时必须关闭 feature_pre_filter=false，否则特征已提前被静默滤除。',
      citations: ['[Doc07-LGBM-Params, L357–L365, L867–L873]', '[Doc08-LGBM-Tuning, L33–L36, L94, L126–L135]'],
    },
    {
      title: 'path_smooth 层次叶权平滑公式与 bagging_freq=0 静默失效硬规则',
      kind: '数学定理/算法定义',
      formula:
        'w_smooth = (n_leaf · w_leaf + s · w_parent) / (n_leaf + s)    (硬门槛：min_data_in_leaf ≥ 2)\n行采样激活条件：bagging_freq > 0  AND  bagging_fraction < 1.0（无放回抽样）',
      summary:
        'path_smooth 沿父子路径将小样本叶权向父节点权值做贝叶斯收缩（基准校验 w_leaf=10, w_parent=0, s=10：n=2→1.67, n=20→6.67, n=100→9.09），且硬性要求 min_data_in_leaf ≥ 2。bagging_fraction 默认配对 bagging_freq=0，若忘记将 bagging_freq 改为正整数，行采样完全不会触发；且 LightGBM 行采样为无放回随机子采样，非有放回 Bootstrap。',
      assumptions: 'path_smooth 假设子节点与父节点共享局部层级先验；无放回行采样假设每轮丢弃部分样本能降低树间相关性。',
      boundaries:
        '当 lambda_l2 保持 LightGBM 默认 0.0 且未启用 path_smooth 与行/列采样时，低信噪比小样本极易过拟合；另需防范 Quantile 损失与 Huber 共用 alpha=0.9 导致误拟合 90% 分位数的静默错配。',
      citations: ['[Doc07-LGBM-Params, L194–L199, L367–L387, L489–L503, L667–L679, L1170–L1174]', '[Doc08-LGBM-Tuning, L173–L175]'],
    },
    {
      title: '高维噪声特征过拟合崩溃、Hitters 线性反例与 Double Descent 边界澄清',
      kind: '实证统计规律',
      formula: 'SNR = Var(f(X)) / Var(ε)；Test MSE ≥ Var(ε)（不可约误差硬下界）',
      summary:
        'ISLP Fig. 6.24 证实随纯噪声特征增多，训练 R² 虚假趋近 1 而独立测试 MSE 剧烈恶化；Hitters（n=263, p=19）上 4 变量 Relaxed Lasso（MAE 224.8）同时击败 OLS（254.7）与 1,345 参数神经网络（257.4）；ISLP §10.8 亦证明在常规带噪数据上，恰当正则化的非插值模型通常严格击败零训练误差的过参数化插值模型。',
      assumptions: '有限样本且含不可约随机噪声，特征维度中夹杂大量弱信号或纯噪声列。',
      boundaries:
        '在超大规模清晰感知数据（如 MNIST/CIFAR）上深度模型凭借结构归纳偏置占优；但在小样本低信噪比表格数据上，必须以正则化线性模型为基线对照，严防过度调参自欺欺人。',
      citations: ['[Doc01-ISLP, book p.264–267, 425–427, 432–435 / PDF p.272–275, 432–434, 439–442]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-num-leaves-vs-depth',
      prompt:
        '你把一个在 XGBoost 上用 max_depth = 7 表现很好的模型迁移到 LightGBM。以下哪种做法最符合微软官方调参指南，且对 max_depth 的理解完全正确？',
      options: [
        '把 num_leaves 设为 128（刚好等于 2^7），同时不设 max_depth，这样两棵树结构完全一样',
        '把 max_depth 设为 7 就会自动把 LightGBM 切回 Level-wise 模式，所以 num_leaves 可以随便设成 1000',
        '设置 max_depth = 7 限制深枝的同时，把 num_leaves 设得严格小于 2^7 = 128（例如 70–80）；且清楚知道限深后树依然按 Leaf-wise 生长',
        '把 max_depth 保持默认 -1，把 num_leaves 调大到 255，因为叶子越多树模型泛化越强',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '官方 Parameters-Tuning.rst 明确举的就是 max_depth=7 的反例：把 num_leaves 设到接近满叶 128 会导致严重过拟合！',
        1: '常见大误区！LightGBM 官方文档 L354 明确说明：设定 max_depth > 0 不会变成 Level-wise，它依然按 Leaf-wise 挑最大增益叶分裂。',
        3: '在有限样本下，不限深度配超大 num_leaves 会让 Leaf-wise 长出针刺深枝疯狂背诵噪声。',
      },
      intuitionExplanation:
        '满二叉树 7 层有 2^7 = 128 片叶，Leaf-wise 若拿到 128 叶预算就会长得比 Level-wise 极度不平衡且严重过拟合。所以官方铁律是 num_leaves < 2^max_depth（如 70–80），且牢记 max_depth 只是给 Leaf-wise 装上“天花板”，并未改变其最优叶优先本色。',
    },
    {
      id: 'q2-bagging-freq-silent-trap',
      prompt:
        '为了抑制低信噪比过拟合，同事把 LightGBM 的 bagging_fraction 从 1.0 改成了 0.6，其他参数保持默认，但重跑完发现训练曲线和预测结果与之前一模一样、小数点后十位都纹丝不动！最可能的原因是什么？',
      options: [
        'LightGBM 的行采样只在二分类下生效，回归任务会自动忽略 bagging_fraction',
        '忘记把默认 bagging_freq = 0 改成正整数（如 1），导致行采样 0 次触发彻底空转；且生效后执行的是无放回随机子采样而非有放回 Bootstrap',
        '因为没有同时开启 is_unbalance = true，所以行采样被禁用了',
        '因为 LightGBM 只能按列采样（feature_fraction），不支持按行采样',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '行采样对回归、分类、排序任务均有效，绝非仅限二分类。',
        2: 'is_unbalance 是类别不平衡加权开关（还会破坏概率校准），与行采样毫无关系。',
        3: 'LightGBM 完全支持无放回行采样，只要同时设 bagging_freq > 0 与 bagging_fraction < 1.0 即可激活。',
      },
      intuitionExplanation:
        '这是 LightGBM 最出名的静默坑（Doc07 L198）：bagging_freq 默认是 0（每 0 轮抽一次 = 永不抽样！）。哪怕你把 bagging_fraction 调到 0.5，只要 bagging_freq 还是 0，引擎就会静默空转 0 次触发。我们在上面的驾驶舱里已经亲眼抓过这个现行！',
    },
    {
      id: 'q3-path-smooth-and-l2',
      prompt:
        '你在低信噪比数据里启用了 path_smooth = 10（并确保 min_data_in_leaf ≥ 2），同时把 lambda_l2 从 LightGBM 默认值调到了 10。关于这两个正则旋钮，下列说法哪项最准确？',
      options: [
        'LightGBM 默认 lambda_l2 已经是 1.0，调到 10 只是微调；path_smooth 会把大样本叶和小样本叶按完全相同的比例缩小',
        'LightGBM 默认 lambda_l2 为 0.0（默认关闭）；path_smooth 按 (n·w_leaf + s·w_parent)/(n+s) 对小样本叶子施加强力向父叶收缩，而对大样本稳健叶子几乎不伤及信号',
        '只要把 min_data_in_leaf 设为 1，path_smooth 的平滑效果最强',
        'path_smooth 只能用于 Level-wise 树，且会把所有叶子权重统一拉向全局常数 0',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '别跟 XGBoost 搞混！XGBoost 的 reg_lambda 默认是 1.0，而 LightGBM 的 lambda_l2 默认是 0.0；并且 path_smooth 的收缩力度高度依赖样本数 n（n 越小拉得越狠）。',
        2: '恰恰相反！官方文档 L675 硬性规定 path_smooth 要求 min_data_in_leaf ≥ 2，设为 1 会被直接阻断失效。',
        3: 'path_smooth 专治 Leaf-wise 深枝小叶，并且是沿路径拉向父节点权值 w_parent，而不是一刀切拉向 0。',
      },
      intuitionExplanation:
        '看公式 (n·w_leaf + s·w_parent)/(n+s)：当 s=10、w_parent=0 时，只有 2 条样本的高危叶权会被砍掉 83%（10 → 1.67），而 100 条样本的扎实叶子保留了 91%（10 → 9.09），精准狙击小叶过拟合！同时切记 LightGBM 的 lambda_l2 默认关闭（0.0）。',
    },
    {
      id: 'q4-prefilter-and-hessian-leaf',
      prompt:
        '在一次超参数网格搜索中，团队为了省内存先用默认 min_data_in_leaf = 100 打包好一份 LightGBM 数据容器（Dataset）并反复复用它来测试 min_data_in_leaf = 10 的效果；同时在二分类 Log-Loss 下把 min_sum_hessian_in_leaf 设到了 5.0。关于这两个操作，以下哪项诊断完全正确？',
      options: [
        '复用 Dataset 完全无副作用；在 Log-Loss 下 min_sum_hessian_in_leaf = 5.0 等价于要求每片叶子至少有 5 条样本',
        '默认 feature_pre_filter = true 已经在建 Dataset 时按 100 永久删掉了当时不可分裂的特征，调小到 10 时这些特征已静默失踪；且在 Log-Loss 下 h_i = p_i(1−p_i) ≤ 0.25，H_j ≥ 5.0 实际至少需要 20 条（概率接近 0/1 时甚至需数百条）样本',
        'feature_pre_filter = true 只影响 GPU 训练，CPU 上复用 Dataset 永远安全',
        'Log-Loss 的二阶导数 h_i 恒等于 1，所以 min_sum_hessian_in_leaf 在任何目标函数下含义完全一致',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '两半都踩坑了！复用 Dataset 遇默认 feature_pre_filter=true 会静默丢特征；且 Log-Loss 下 p(1−p) 最大才 0.25，5.0 绝不是 5 条样本！',
        2: 'feature_pre_filter 发生在 Dataset 构建阶段，与 CPU/GPU 无关，官方专门警告调小 min_data_in_leaf 时须设 feature_pre_filter=false。',
        3: 'h_i ≡ 1 仅对 L2（MSE）回归成立；二分类 Log-Loss 的二阶导是 p_i(1−p_i)，越接近 0 或 1 越小。',
      },
      intuitionExplanation:
        '这一题浓缩了两个极具含金量的 LightGBM 源码级细节：① 复用 Dataset 调小 min_data_in_leaf 必须配 feature_pre_filter=false；② Log-Loss 的二阶导 p(1−p) 最大值仅 0.25（在 p=0.5 处），当样本概率为 0.99 时单个 h_i 只有 ~0.01，因此 min_sum_hessian_in_leaf 在饱和叶上的样本门槛远高于表面数字！',
    },
  ],
};
