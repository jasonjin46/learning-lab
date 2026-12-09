import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim06XgbLgbCore } from '../components/Sim06XgbLgbCore';

export const lesson06: LessonDefinition = {
  id: 'lesson-06-xgboost-lightgbm-core',
  number: 6,
  shortTitle: 'XGBoost 与 LightGBM 核心',
  title: '第 6 课：XGBoost 与 LightGBM 凭什么统治表格赛场？——二阶牛顿步、直方图、GOSS、EFB 与 Leaf-wise',
  tagline: '把“错题本接力”开成高铁的秘密：用二阶曲率精准刹车、用直方图作差砍半算力，再靠 GOSS 与 EFB 在亿级稀疏表格里杀出重围——同时拆穿流传最广的算法神话。',
  estimatedMinutes: 20,
  coreTakeaway:
    'XGBoost 把二阶弯度（海森曲率 h_i）与显式结构刹车 (λ, γ) 贯通进每一次分裂打分（w* = −G/(H+λ)）；LightGBM 并非“发明”了直方图或按叶优先分裂（Leaf-wise），它真正的两项原创算法是大梯度保留采样 GOSS（必须乘 (1−a)/b 才能无偏）与互斥特征捆绑 EFB（稀疏高维提速 5–8 倍，但稠密表格仅 1.07x）。Leaf-wise 在同等叶数下训练降损更快，代价是在小样本低信噪比下极易长出非对称针刺深枝。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 从一阶“摸黑下坡”到二阶“带刹车的牛顿步”：XGBoost 的核心跃升</h2>
        <p>
          上一课的 Friedman (2001) 经典 GBDT 已经非常强大，但它在「建树找切分点」时有一个小小的遗憾：它只看一阶导数（坡度朝哪边斜），却不看二阶导数（弯道有多急），而且目标函数里没有给树结构装显式刹车。
        </p>
        <p>
          想象你在山路夜骑下坡：<strong>一阶梯度 <code>g_i</code></strong> 告诉你“坡朝哪边倾斜、有多陡”；而<strong>二阶海森曲率 <code>h_i</code></strong> 告诉你“前面弯道有多急、你这一脚油门踩下去会不会飞出悬崖”。Tianqi Chen &amp; Carlos Guestrin (2016) 的 <strong>XGBoost</strong> 干了一件极其优雅的事：它在每一轮把任意平滑碗状（凸二阶可微）损失曲线，在当前点附近用一条开口向上的二次抛物线精准贴合（<strong>二阶泰勒展开</strong>），并把两个“结构刹车”焊死进目标函数里：
        </p>
        <ul>
          <li>
            <strong>刹车一：叶权重 L2 正则 <code>λ</code>（<code>reg_lambda</code>）</strong>——把样本稀少的孤立叶权向 0 温柔拉回，防止一两张异常错题把整片叶子拽飞；
          </li>
          <li>
            <strong>刹车二：新增叶子过路费 <code>γ</code>（<code>gamma</code>）</strong>——每多劈出一片新叶子，必须交 <code>γ</code> 的复杂度税；如果分裂带来的收益连过路费都赚不回，干脆不劈！
          </li>
        </ul>

        <CalloutBox kind="intuition" title="大白话速懂 XGBoost 三大闭式公式（记住“斜率除以曲率加刹车”）">
          <p>
            把落进同一片叶子里的所有样本一阶导数加起来叫 <code>G</code>，二阶导数加起来叫 <code>H</code>，那么最优叶权和分裂增益根本不用数值迭代，直接一行小学除法秒算：
          </p>
          <p className="mono" style={{ fontWeight: 600, margin: '0.45rem 0 0.55rem' }}>
            最优叶权 w* = −G / (H + λ)
            <br />
            分裂增益 Gain = 0.5 × [ G_L²/(H_L+λ) + G_R²/(H_R+λ) − (G_L+G_R)²/(H_L+H_R+λ) ] − γ
          </p>
          <p>
            顺手算一个能秒懂 <code>λ</code> 威力的迷你算例：假设 4 个样本的梯度 <code>g = [-2, -1, +1, +2]</code>、曲率 <code>h = [1, 1, 1, 1]</code>，左右平分得 <code>G_L = -3, H_L = 2</code> 与 <code>G_R = +3, H_R = 2</code>：
            不加正则（<code>λ=0, γ=0</code>）时叶权为 <code>±1.50</code>、增益 <code>4.50</code>；把 <code>λ</code> 调到 <code>1</code>，叶权立刻稳健收缩到 <code>±1.00</code>、增益降为 <code>3.00</code>；再设过路费 <code>γ=0.5</code>，净增益变为 <code>2.50</code>（且严格等于“父叶目标 − 子叶目标之和”）。注意配方法对应的牛顿伪目标是 <strong><code>−g_i / h_i</code></strong>（原论文 p.4 此处曾出现一处加减号印刷笔误，务必以负号为准！）。
          </p>
        </CalloutBox>

        <p>
          除了二阶公式，XGBoost 在系统工程上还做了三项杀手级提速：
        </p>
        <ul>
          <li>
            <strong>加权分位数草图（Weighted Quantile Sketch）：</strong>给每个样本按二阶弯度 <code>h_i</code> 加权重来选候选切分点，把算力集中在模型最拿不准的样本上；
          </li>
          <li>
            <strong>稀疏感知分裂（Sparsity-Aware）：</strong>遇到缺失值或海量 0 值时，干脆先跳过它们、最后自动学一条“默认往左还是往右走”的捷径（在 Allstate 稀疏集上提速超 <strong>50 倍</strong>）；
          </li>
          <li>
            <strong>列块预排序：</strong>提前把每列特征排好序装进刚好契合电脑高速缓存（CPU Cache）的小数据块里（每块大小 <code>B = 2^16 = 65,536</code>），避免每轮重复排序。
          </li>
        </ul>
      </section>

      <section className="lesson-section">
        <h2>2. 先破除流传最广的历史误区，再拆透 LightGBM 四大引擎</h2>
        <p>
          当表格数据膨胀到千万行、上千维时，哪怕经过工程加速的预排序精确切分，每轮依然要扫描全量数据与全量特征（计算量与“数据行数 × 特征列数”成正比，记作 <code>O(#data × #features)</code>），内存与耗时双双告急。2017 年微软团队的 <strong>LightGBM（Ke et al., NeurIPS 2017）</strong> 横空出世，在五大基准上跑出最高 <strong>15–21 倍</strong>加速。但在吹捧它之前，必须先给两句满天飞的“伪科普”泼盆冷水：
        </p>

        <CalloutBox kind="boundary" title="防洗脑澄清：直方图和 Leaf-wise 都不是 LightGBM 发明的！">
          <p>
            很多二手博客写“LightGBM 首创了直方图算法和 Leaf-wise 生长”。<strong>这完全违背一手文献事实：</strong>
          </p>
          <ul>
            <li>
              <strong>直方图分桶加速</strong>早有先例（CLOUDS 1998、McRank 2007、pGBRT 2011、XGBoost <code>hist</code>），LightGBM 原论文明确把直方图归功于前人工作；
            </li>
            <li>
              <strong>Leaf-wise（Best-first）最大增益优先分裂</strong>同样源自前人研究（Haijian Shi 2007，微软官方 <code>Features.rst</code> 直接给出引文）；
            </li>
            <li>
              Ke et al. (2017) 真正的<strong>两项原创核心算法贡献</strong>是 <strong>GOSS（基于梯度的单边采样）</strong> 与 <strong>EFB（互斥特征捆绑）</strong>，并将其与直方图、作差加速、Leaf-wise 及原生类别特征最优二分深度融合。
            </li>
          </ul>
        </CalloutBox>

        <h3>引擎一：直方图分桶（Histogram）+ 直方图作差砍半（Histogram Subtraction）</h3>
        <p>
          与其在几百万个带小数点的数字里逐一排序找切分点，不如在训练前把每个连续特征装进最多 <code>max_bin = 255</code> 个有序小水桶里——为什么偏偏是 <code>255</code>？因为 <code>0..255</code> 恰好能塞进 <strong>1 个字节的无符号小整数（<code>uint8_t</code>）</strong>，相比常规 8 字节浮点数，内存直接省下约 <strong>8 倍</strong>！每次找分裂只需扫完最多 255 个桶（<code>O(#bins × #features)</code>），而且粗糙分桶顺带过滤了微小浮点抖动，意外自带轻微正则化效果。
        </p>
        <p>
          更拍案叫绝的是<strong>直方图作差恒等式</strong>：父节点分裂成一大一小两个子节点时，三个直方图逐桶满足 <code>H_大儿子 = H_父节点 − H_小儿子</code>！既然父节点直方图早就建好了，算法只需老老实实扫描<strong>样本数较少的那一侧小儿子</strong>，另一侧大儿子的直方图直接用 255 次数组减法瞬间算出来——零样本扫描，速度直接再砍半（最高近 2 倍加速）！
        </p>

        <h3>引擎二：Leaf-wise（挑最痛的疮挖）vs Level-wise（按层齐步走）</h3>
        <p>
          传统树（如早期 XGBoost 默认）采用 <strong>Level-wise</strong>：像修梯田一样，把第 1 层所有叶子劈完，再把第 2 层所有叶子一起劈完——哪怕左边那片叶子已经很干净、再劈几乎没增益，也要白花预算去劈。
        </p>
        <p>
          LightGBM 默认采用 <strong>Leaf-wise（最优叶优先）</strong>：每一刀都不管层级，直接在当前全部叶子里挑出<strong>分裂增益最大</strong>的那一片一分为二。好处显而易见：<strong>在相同叶数预算下，Leaf-wise 几乎总能获得更低的训练损失</strong>；但致命代价是它会把分裂名额集中砸向局部高误差区，长出一条极深、极不对称的“细长针枝”——在数据少或噪声大时，这根针枝会把偶然噪声刺穿，瞬间过拟合！
        </p>

        <h3>引擎三：GOSS 单边采样——记住“必须乘 (1−a)/b”与 Theorem 3.2 边界</h3>
        <p>
          在 GBDT 里，一阶梯度绝对值 <code>|g_i|</code> 大的样本，代表模型还没学好、错得最离谱（信息金矿）；<code>|g_i|</code> 接近 0 的样本已经学得滚瓜烂熟。GOSS 的想法很聪明：把按 <code>|g_i|</code> 降序排名前 <code>a</code> 的大梯度样本 <strong>100% 原封保留（集合 A）</strong>，再从剩余小梯度池里随机抽取占全量比例 <code>b</code> 的样本（<code>|B| = b·n</code>，要求 <code>a + b ≤ 1</code>）。
        </p>
        <p>
          但这里藏着一个生死关键：<strong>绝对不能直接把抽出来的集合 A 和 B 直接算分裂增益！</strong>因为你扔掉了绝大部分小梯度样本，如果直接算，小梯度区域的话语权被严重腰斩，数据分布彻底变形！你必须在计算方差增益时，把集合 B 的梯度和乘以<strong>无偏放大系数 <code>(1 − a) / b</code></strong>：
        </p>
        <p>
          举例（下文模拟器可直接点出）：<code>n = 10</code>、大梯度保留 <code>a = 0.2</code>（2 个 <code>±5</code>）、小梯度抽样 <code>b = 0.4</code>（4 个 <code>±0.5</code>），放大系数 <code>(1−0.2)/0.4 = 2.0</code>。均衡抽样下重加权 GOSS 精确复原全量方差增益 <strong><code>1.9600</code></strong>；一旦忘记乘 <code>2.0</code>，增益瞬间塌陷到 <strong><code>1.4400</code></strong>（惨烈向下偏差 <code>−26.5%</code>）！
        </p>

        <CalloutBox kind="case" title="GOSS 的真实加速比与 Theorem 3.2 失效边界（打破无损神话）">
          <p>
            <strong>1. 为什么只抽 20% 样本，实测却只快了 ~2 倍而不是 5 倍？</strong>
            论文 Table 2 实测 GOSS 提速仅 <code>1.23x–2.54x</code>（作者诚实称为 “nearly 2x”），因为每一轮 Boosting 依然必须在 <strong>100% 全量数据</strong>上重新算一遍预测值和梯度，省掉的只是建树找分裂的那一半耗时。
          </p>
          <p>
            <strong>2. 什么时候 GOSS 会比普通随机采样更差？（Theorem 3.2 边界）</strong>
            GOSS 估计误差以 <code>O(1/√n)</code> 收敛（样本量翻 4 倍、误差减半）有两个硬前提：左右子节点不能太小或太偏斜（要求 <code>n_l, n_r ≥ O(√n)</code>），且大梯度必须真的远大于小梯度（长尾分布，大梯度与小梯度比值 <code>α_a</code> 够大）。在<strong>小样本表格</strong>、<strong>极端偏斜深叶</strong>或<strong>所有样本梯度差不多大（无长尾）</strong>的场景下，GOSS 理论误差界反而劣于普通均匀随机采样！
          </p>
          <p>
            <strong>3. LightGBM 4.x 实盘参数迁移提醒：</strong>
            早期教程常写 <code>boosting=goss</code>，但在 <strong>LightGBM 4.x</strong> 中该写法已被废弃；正确开启方式是设置 <code>data_sample_strategy=goss</code>（同时可搭配 <code>top_rate</code> 与 <code>other_rate</code>，且与普通 <code>bagging</code> 互斥）。
          </p>
        </CalloutBox>

        <h3>引擎四：EFB 互斥特征捆绑 &amp; 原生类别特征 Fisher 最优二分</h3>
        <p>
          在广告点击日志、文本词袋或 <strong>One-Hot 独热编码</strong>（把一个多类别拆成几十列“只有一格为 1、其余全为 0”的开关列）的高维稀疏表里，几百列特征往往<strong>互斥</strong>——同一行里几乎从不同时出现两个非零值。EFB 把「怎么用最少包把互斥特征全装下」类比成经典的“地图填色”问题（图着色问题，精确求解计算极慢，属 NP-Hard，因此用“先塞最忙的列”的贪心法近似解决），再给同包里的每个特征分配<strong>互不重叠的桶号偏置（Offset）</strong>：比如特征 A 占桶 <code>[0, 10)</code>，特征 B 占桶 <code>[0, 20)</code>，把 B 的非零值统一加偏置 <code>+10</code> 后塞进 <code>[0, 30)</code>，两列秒变一列且 100% 无损可逆解码！
        </p>
        <p>
          但请务必记住论文 Table 2 里的<strong>防洗脑反例</strong>：EFB 在高维稀疏集（Allstate / KDD10 / KDD12）上狂飙 <strong><code>5.15x–8.55x</code></strong> 加速，可在<strong>稠密特征集 LETOR（136 列几乎全非零）</strong>上，开启 EFB 耗时只从 <code>0.49s</code> 降到 <code>0.46s</code>——<strong>仅提速 <code>1.07x</code>（+6.5%）</strong>！因为稠密金融因子或物理指标每行都同时非零，根本捆不到一起；如果强行调大冲突容忍度 <code>K</code> 硬捆，同一行后遍历的特征会直接<strong>覆写</strong>前一个特征的值！
        </p>
        <p>
          顺带一提，遇到“城市、职业”这类多类别特征时别傻傻手动 One-Hot：若有 <code>k</code> 个类别，硬枚举所有左右分法多达 <code>2^(k−1)−1</code> 种（100 个城市就是天文数字）；LightGBM 利用 <strong>Fisher (1958) 定理</strong>，每次分裂把 <code>k</code> 个类别按 <code>sum_gradient / (sum_hessian + cat_l2)</code> 排一次序后从左到右切一刀，计算量骤降到极快的 <code>O(k log k)</code> 就能找到全局最优二分（官方称比 One-Hot 最高快 <strong>8 倍</strong>）。
        </p>
      </section>

      <section className="lesson-section">
        <h2>3. 动手实验：亲眼拆开 XGBoost 与 LightGBM 的发动机舱</h2>
        <p>
          下面这个双分页实验室由纯 TypeScript 算法引擎实时运算，没有任何假动画。建议你按这 3 步把核心直觉一次性吃透：
        </p>
        <ol>
          <li>
            <strong>第一步（分页「1. 树生长剧场 &amp; 直方图作差」）：</strong>保持默认剧本「非对称深枝对照 (Leaf-wise 钻深)」，把「同步分裂步进（第 k 次分裂）」先拉回 <code>0</code> 再逐步拖到 <code>7</code>——对比左右两棵树在完全相同叶数下的深度差异和下方目标函数下降曲线；再点「深度封顶 max_depth=3（仍为 Leaf-wise!）」（会自动停在第 4 步露出分叉），验证限深后右图<strong>依然是 Leaf-wise</strong> 而非 Level-wise！
          </li>
          <li>
            <strong>第二步（直方图作差砍半）：</strong>点击「直方图分桶 + 作差砍半扫描」，观察下方三联桶图怎样只扫小儿子、零扫描减出大儿子，以及累计扫描次数的真实降幅。
          </li>
          <li>
            <strong>第三步（分页「2. GOSS 重加权 &amp; EFB 捆绑」）：</strong>先在 GOSS 检验台亲眼核对「教科书精确算例 (1.96 vs 1.44)」的无偏重加权对比，再切到「反例：均匀无长尾梯度 (Thm 3.2 边界)」；最后在 EFB 检验台对比「稀疏互斥双特征 (A[0..9] + B[0..19] → 2合1)」与「反例：稠密金融因子矩阵 (LETOR 现实：无法打包!)」（调大冲突数 <code>K</code> 立刻触发红字冲突覆盖！）。
          </li>
        </ol>

        <Sim06XgbLgbCore />
      </section>

      <section className="lesson-section">
        <h2>4. XGBoost vs LightGBM 参数“罗塞塔石碑”与跨框架避坑</h2>
        <p>
          真实工程中，你经常要在 XGBoost 和 LightGBM 之间对照实验。最容易翻车的不是算法原理，而是<strong>两个框架给同一个数学概念起了不同名字，甚至默认值截然相反</strong>！下面这张对照表建议直接收藏：
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>控制维度</th>
                <th>XGBoost 参数名（默认）</th>
                <th>LightGBM 主参数名（默认）</th>
                <th>核心避坑提示</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>树结构容量</td>
                <td><code>max_depth</code>（6，Level-wise 主控）</td>
                <td><code>num_leaves</code>（<strong>31</strong>）+ <code>max_depth</code>（<strong>-1 不限</strong>）</td>
                <td>绝不可机械设 <code>num_leaves = 2^max_depth</code>！</td>
              </tr>
              <tr>
                <td>叶权 L2 正则 <code>λ</code></td>
                <td><code>reg_lambda</code>（<strong>默认 1.0</strong>）</td>
                <td><code>lambda_l2</code>（<strong>默认 0.0！关闭</strong>）</td>
                <td>迁移到 LightGBM 小样本时务必手动调大！</td>
              </tr>
              <tr>
                <td>叶权 L1 正则</td>
                <td><code>reg_alpha</code>（0.0）</td>
                <td><code>lambda_l1</code>（0.0）</td>
                <td>像收“固定手续费”一样，把微弱叶权直接压成精确的 0（软阈值截断）</td>
              </tr>
              <tr>
                <td>最小分裂增益 <code>γ</code></td>
                <td><code>gamma</code> / <code>min_split_loss</code>（0.0）</td>
                <td><code>min_gain_to_split</code>（0.0）</td>
                <td>收益不抵过路费直接预剪枝停劈</td>
              </tr>
              <tr>
                <td>叶节点二阶导下限</td>
                <td><code>min_child_weight</code>（1.0）</td>
                <td><code>min_sum_hessian_in_leaf</code>（<strong>1e-3</strong>）</td>
                <td>二分类下即 Σp(1−p)（概率越近 50% 越大）；另配 <code>min_data_in_leaf=20</code></td>
              </tr>
              <tr>
                <td>按树列采样</td>
                <td><code>colsample_bytree</code>（1.0）</td>
                <td><code>feature_fraction</code>（1.0）</td>
                <td>高维提速抗过拟合，但低维稠密可能掉点</td>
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
                <td><code>bagging_fraction</code>（1.0）+ <code>bagging_freq</code>（<strong>0！</strong>）</td>
                <td><strong>头号暗坑</strong>：<code>bagging_freq=0</code> 让行采样完全空转！</td>
              </tr>
              <tr>
                <td>步长学习率</td>
                <td><code>eta</code> / <code>learning_rate</code>（0.3）</td>
                <td><code>learning_rate</code>（0.1）</td>
                <td>小步慢学 + 独立验证集早停（第 7 课详拆）</td>
              </tr>
            </tbody>
          </table>
        </div>

        <CalloutBox kind="pitfall" title="三个常被忽略的硬核反例：列采样掉点、粗分桶掉点与 L1 曲率为零">
          <ul>
            <li>
              <strong>列采样并非永远更好（Higgs-1M 反例）：</strong>XGBoost 原论文 Table 3 vs Table 4 显示，在高维 Yahoo! LTRC（700 维）上 <code>colsample=0.5</code> 提速 40% 且指标微升；但在<strong>低维稠密 Higgs-1M（仅 28 维）</strong>上，<code>colsample=0.5</code> 反而把测试 <strong>AUC</strong>（衡量把正负样本排对顺序的能力，1.0 满分、0.5 瞎猜，第 10 课详讲）从 <strong><code>0.8304</code> 拉跌到 <code>0.8245</code></strong>！
            </li>
            <li>
              <strong>粗糙分桶的精度代价（Higgs-10M 反例）：</strong>XGBoost 论文 Fig. 3 证实，若全局分位数分桶太粗（<code>global eps=0.3</code>），测试 AUC 会直接暴跌超过 <strong><code>0.02</code></strong>（<code>~0.800</code> vs 精确切分 <code>~0.823</code>），且无加权分位会把大量桶浪费在低曲率（<code>h_i ≈ 0</code>）样本上。
            </li>
            <li>
              <strong>L1 绝对损失无法直接套用牛顿比值：</strong>二阶最优公式 <code>−G/(H+λ)</code> 严格依赖凸且二阶可微（<code>H + λ &gt; 0</code>）。纯 L1（MAE）损失几乎处处二阶导 <code>h_i ≡ 0</code>，此时框架必须退回常曲率代理并改用叶内中位数更新叶值！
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
      citations: ['[Doc04-LightGBM, p.3–5, 7–8, Eq. 1–2, Alg. 2, Thm. 3.2, Table 2]', '[Doc07-LGBM-Params, L298–L306]'],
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
        1: '符号和方向都反了！公式带负号 w* = −G/(H+λ)，且 λ 在分母上是把权值向 0 收缩而非放大；L1 一阶导有界（±1），真正出问题的是二阶导几乎处处为 0。',
        2: 'λ 同时进入叶权分母 w* = −G/(H+λ) 和分裂增益分母，正是靠拉大分母对小 H 叶子实施强力收缩。',
        3: '像收固定手续费一样把弱叶权硬截断归零的是 L1 正则（reg_alpha / lambda_l1）的软阈值特性；L2 正则只是平滑按比例缩小，从 +6/2 = +3.0 收缩为 +6/(2+4) = +1.0。',
      },
      intuitionExplanation:
        '把数字代进 w* = −G / (H + λ)：λ = 0 时为 −(−6)/2 = +3.0；λ = 4 时变为 −(−6)/(2+4) = +1.0，可见 L2 对样本少（H 小）的叶子刹车力度极大！同时该闭式解要求损失函数凸且有正曲率，纯 L1 损失几乎处处二阶导为 0，因此框架必须改用常曲率代理配合叶内中位数。',
    },
    {
      id: 'q2-lgbm-history-subtraction',
      prompt:
        '面试官问你：“LightGBM 跑得比早期 XGBoost 快那么多，是不是因为微软团队发明了直方图算法和 Leaf-wise 生长，而且直方图作差是靠近似丢数据省算力的？”下列哪项回答最严谨准确？',
      options: [
        '完全正确：直方图、Leaf-wise、GOSS 和 EFB 全部都是 Ke et al. (2017) 首次提出，直方图作差牺牲精度换 2 倍速度',
        '不对：直方图和 Leaf-wise 均源自前人工作，LightGBM 真正的两项原创算法是 GOSS 和 EFB；且直方图作差 H_large = H_parent − H_small 是精确恒等式，只扫小儿子就能零误差减出大儿子',
        '不对：直方图是 XGBoost 发明的，LightGBM 的唯一加速手段就是把浮点特征全部变成二进制 0/1 特征',
        '直方图作差只在 Level-wise 模式下成立，一旦开启 Leaf-wise 就必须重新扫描两个子节点',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '这是中文博客最常见的双料误区：原论文明确将直方图和 Leaf-wise 归功于前人，且直方图作差是精确加减恒等式，并不丢数据。',
        2: '直方图同样早于 XGBoost（CLOUDS 1998、McRank 2007 等），且 LightGBM 默认是最多 255 桶（uint8），并非二值化。',
        3: '只要保存了父节点直方图，无论按层还是按叶分裂，父节点样本永远严格等于左右子样本并集，作差恒等式始终精确成立。',
      },
      intuitionExplanation:
        '直方图里每个桶存的是梯度和、海森和与样本数，满足严格可加性：父节点减去小儿子精确等于大儿子，只需扫描不超过一半的样本！同时记住历史真相：Ke et al. (2017) 真正原创的是 GOSS 与 EFB。',
    },
    {
      id: 'q3-goss-reweighting-boundary',
      prompt:
        '在复现 LightGBM 的 GOSS（单边梯度采样）时，一位工程师保留了前 20% 大梯度样本，从剩余小梯度池中随机抽了占总样本 40% 的样本，但写代码算分裂增益时忘记给小梯度样本乘以放大系数 (1−a)/b = 2.0。会发生什么？另外 GOSS 在什么场景下可能失灵？',
      options: [
        '不乘系数完全没关系，因为小梯度本来就接近 0，直接丢弃反而能让分裂更纯净',
        '不乘系数会让小梯度区域的话语权被系统性腰斩，导致方差增益严重向下偏差（如基准例从 1.96 跌至 1.44）；且在样本量很小或各样本梯度分布均匀无长尾时，GOSS 误差界反而可能劣于均匀采样',
        '不乘系数只会让训练变慢，完全不影响每个切分点的增益数值和排序',
        '只要乘上 (1−a)/b，GOSS 在任何样本量（哪怕 n=30）上都能保证比全量扫描快 10 倍且零误差',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: 'Ke et al. (2017) 明确警示：直接丢弃或低估小梯度样本会严重扭曲数据分布，毁掉分裂精度！',
        2: '乘数直接作用在 Σ_{B} g_i 上，少了 2.0 倍放大会显著改变分子平方项与各候选切分点的增益大小。',
        3: 'Theorem 3.2 明确要求大样本与平衡分裂（n_l, n_r ≥ O(√n)），而且因为每轮仍需全量算梯度，论文实测 GOSS 仅提速约 ~2x 而非 10x。',
      },
      intuitionExplanation:
        'GOSS 的精髓是“大梯度全留保重点，小梯度抽样并乘 (1−a)/b 保分布无偏”。你在上面的实验室亲眼验证过：忘乘 2.0 会让增益从 1.96 塌陷到 1.44；而且当所有样本梯度差不多大（无长尾）或小样本时，GOSS 并无免费午餐。',
    },
    {
      id: 'q4-efb-dense-and-leafwise',
      prompt:
        '你的团队要把 LightGBM 用在一个 120 列、全是连续稠密金融指标（动量、波动率、估值等，几乎没有 0 值）的小样本数据集上，有同事兴奋地说：“开启 EFB 就能自动把特征压成十几列提速 8 倍，再配默认 Leaf-wise 稳赢！”最专业的泼冷水诊断是？',
      options: [
        '完全赞同，EFB 对任意连续数值特征都能无损合并，和稀疏度毫无关系',
        'EFB 只能靠互斥稀疏特征发挥威力，在稠密特征上几乎无法打包（论文 LETOR 稠密集仅提速 1.07x）；而且小样本低信噪比下默认不限深度的 Leaf-wise 极易长出非对称深枝严重过拟合，还须警惕 LightGBM 默认 lambda_l2=0',
        '应该把 EFB 的最大允许冲突数 K 设成 10000 强行把 120 列稠密因子合并成 1 列，这样既快又无损',
        '稠密数据不能用 LightGBM，必须把所有连续金融因子全部做 One-Hot 编码才能训练',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '违背 EFB 基本前提！EFB 要求捆绑在一起的特征几乎从不同时非零（高稀疏互斥），稠密因子每行全非零，K=0 时压缩比为 1.00x。',
        2: '在 Alg. 4 里一旦同一行多个特征同时非零，后遍历的特征会直接覆写前一个特征的值，强行调大 K 会把数据彻底毁掉！',
        3: 'LightGBM 的直方图分桶和二阶分裂完全擅长稠密连续特征，只是不能指望 EFB 带来稀疏集那样的 5–8 倍提速，且小样本必须收紧 Leaf-wise 正则。',
      },
      intuitionExplanation:
        '看清工具边界才是高手：EFB 是高维稀疏特征（如 One-Hot、词袋）的大杀器，在稠密金融表上几乎帮不上忙（LETOR 实测仅 1.07x）；而面对稠密小样本，真正决定成败的不是 EFB，而是怎么给 Leaf-wise 戴上紧箍咒（第 7 课主角）！',
    },
  ],
};
