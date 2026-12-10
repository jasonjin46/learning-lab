import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim04BaggingForest } from '../components/Sim04BaggingForest';

export const lesson04: LessonDefinition = {
  id: 'lesson-04-bagging-random-forest',
  number: 4,
  shortTitle: 'Bagging、OOB 与随机森林',
  title: '第 4 课：Bagging、OOB 与随机森林——为什么“集体投票”必须先拆散盲从？',
  tagline: '把 100 个复读机凑在一起开会表决，结论不会比 1 个人更准——只有先随机蒙住每个评委的一部分线索，群体智慧才能真正击穿方差地板。',
  estimatedMinutes: 16,
  coreTakeaway:
    'Bagging 通过有放回自助抽样（每棵树看约 63.2% 唯一样本、留下 36.8% 袋外 OOB 做免费体检）并行平均多棵深树以坍缩方差；但树间高度正相关会把方差死锁在硬地板 ρ·σ²（树间雷同度 × 单树方差）上，随机森林在每次切分随机只看 m 个特征，正是为了打断主导特征垄断、拉低 ρ。同时请牢记：树多不反弹 ≠ 随机森林不会过拟合，特征少而精时（如 ISLP Boston 房价）盲目缩小 m 反而会惨败给纯 Bagging。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 从“单棵神树”到“自助抽样”：为什么总有 36.8% 的样本被留在袋子外面？</h2>
        <p>
          上一课我们拆解了一棵决策树（CART）是怎么一步步贪心切分的。它最大的痛点并不是“看不懂复杂规律”，而是
          <strong>脾气太不稳定（方差极高）</strong>：把同一份训练数据随机劈成两半，各自种一棵深树，长出来的树形结构可能面目全非。
        </p>
        <p>
          统计学家给出的第一剂解药很直觉：找 <code>B = 100</code> 个专家各自独立判断再<strong>平均</strong>（回归）或<strong>投票</strong>（分类）！若 <code>B</code> 个判断独立且方差为 <code>σ²</code>，平均方差直接降至 <code>σ² / B</code>。
        </p>
        <p>
          但现实里你手里只有<strong>一份</strong>包含 <code>n</code> 条数据的训练集，上哪儿凭空变出 100
          份全新数据去喂给 100 棵树？这就引出了统计学最巧妙的“薅自己头发飞上天”技巧——
          <strong>自助抽样（Bootstrap）与装袋法（Bagging, Bootstrap Aggregating）</strong>：
        </p>
        <ul>
          <li>
            把 <code>n</code> 条训练样本想象成 <code>n</code> 张写着考题的抽认卡，装进一个黑布袋。
          </li>
          <li>
            为了训练第 <code>b</code> 棵树，你从袋子里随机摸出 1 张抄下来，然后<strong>立刻放回袋子摇匀</strong>，重复抽满{' '}
            <code>n</code> 次。
          </li>
          <li>
            因为每次都放回，有些卡片会被重复抽到 2~3 次，而另一些卡片干脆<strong>一次都没被摸到</strong>——这些被漏掉的样本，就叫
            <strong>袋外样本（Out-of-Bag, OOB）</strong>。
          </li>
        </ul>

        <CalloutBox kind="intuition" title="大白话算一笔账：为什么每棵树天然只用 ~63.2%，剩下 ~36.8%？">
          <p>
            某张特定卡片在单次抽取中<strong>没被摸到</strong>的概率是 <code>1 − 1/n</code>；连续独立抽{' '}
            <code>n</code> 次依然一次都没摸到它的概率，就是 <code>(1 − 1/n)ⁿ</code>。当样本量 <code>n</code>{' '}
            稍微大一点，这个数字会飞快锁死在自然常数倒数 <code>1/e ≈ 36.79%</code>（约三分之一）！
          </p>
          <p>
            于是每棵树平均只见过 <strong>63.2%</strong> 唯一样本，每条样本平均有 <strong>B / 3</strong> 棵树没见过它。
          </p>
          <p>
            请这些“没背过题的树”现场打分汇总，就白捡了一份等价于<strong>留一法交叉验证（LOOCV）</strong>的免费<strong>袋外误差（OOB Error）</strong>，无需额外切验证集！
          </p>
        </CalloutBox>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>训练集样本量 n</th>
                <th className="num">单样本成为 OOB 的精确概率 (1−1/n)ⁿ</th>
                <th className="num">平均袋内唯一覆盖率 1−(1−1/n)ⁿ</th>
                <th>直觉参考</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>极小样本 n = 10</td>
                <td className="num">34.87%</td>
                <td className="num">65.13%</td>
                <td>已经非常接近 1/3</td>
              </tr>
              <tr>
                <td>中小样本 n = 100</td>
                <td className="num">36.60%</td>
                <td className="num">63.40%</td>
                <td>和理论极限仅差 0.19%</td>
              </tr>
              <tr>
                <td>中等样本 n = 1,000</td>
                <td className="num">36.77%</td>
                <td className="num">63.23%</td>
                <td>几乎与极限无法区分</td>
              </tr>
              <tr>
                <td>大样本极限 n → ∞</td>
                <td className="num">36.79% (e⁻¹)</td>
                <td className="num">63.21% (1 − e⁻¹)</td>
                <td>经典“三分之二训练 / 三分之一袋外”口诀</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="lesson-section">
        <h2>2. 为什么纯 Bagging 会撞上 <code>ρ·σ²</code> 硬地板？随机森林的真正动机</h2>
        <p>
          如果 Bagging 已经这么厉害，为什么后来还需要<strong>随机森林（Random Forest）</strong>？问题出在上面那句悄悄埋下的前提——
          <strong>“如果 100 个专家彼此独立”</strong>。
        </p>
        <p>
          遗憾的是，Bagging 的 100 棵树从<strong>同一份原始数据</strong>反复抽样，并不独立！若数据里有一个<strong>超级主导强特征</strong>（如“学区均价”），几乎每棵树第一刀都会抢着用它切分。
        </p>
        <p>
          这就像 100 个评委开会前都读了同一份头版头条——看似 100 人投票，实则像 <strong>100 个复读机</strong>，预测误差高度正相关（<code>ρ</code> 很大，<code>ρ = 0</code> 才表示完全独立）。
        </p>
        <p>
          把相关系数 <code>ρ</code> 带回高中方差公式，你会得到整门集成树课程里最值得背下来的一条<strong>硬核恒等式</strong>：
        </p>

        <CalloutBox kind="intuition" title="核心公式：相关集成的方差地板定理">
          <p className="mono" style={{ fontWeight: 600, margin: '0.35rem 0 0.6rem' }}>
            集成方差 Var(平均 B 棵树) = ρ · σ² + ((1 − ρ) / B) · σ²
          </p>
          <p>
            把公式拆成两截看，瞬间顿悟：
          </p>
          <ul>
            <li>
              <strong>后半截 <code>((1 − ρ) / B) · σ²</code>：</strong>分母上有树的数量 <code>B</code>
              ，只要你多加树（<code>B → ∞</code>），这一项就会乖乖趋近于 <code>0</code>。
            </li>
            <li>
              <strong>前半截 <code>ρ · σ²</code>：</strong>里面<strong>根本没有 <code>B</code></strong>
              ！它是一块水泥浇死的硬地板——哪怕你把 Bagging 堆到 10 万棵树，只要两棵树之间的相关性{' '}
              <code>ρ = 0.70</code>，总方差永远压缩不到单棵树的 70% 以下！
            </li>
          </ul>
        </CalloutBox>

        <p>
          怎么砸穿这块 <code>ρ · σ²</code> 硬地板？随机森林的做法简单到令人拍案叫绝：在<strong>每一个节点准备分裂时</strong>，不再把全部{' '}
          <code>p</code> 个特征摊在桌面上任挑，而是<strong>临时随机盲抽 <code>m</code> 个候选特征</strong>（工程默认通常是回归{' '}
          <code>m ≈ p / 3</code>、分类 <code>m ≈ √p</code>），强行规定这一刀只能从这 <code>m</code> 个里选！
        </p>
        <p>
          算一下就知道有多狠：平均有 <code>(p − m) / p</code> 的切分干脆把那个“超级霸屏特征”蒙住了眼睛，逼着决策树去挖掘其他原本没机会登台的次强特征与替补线索。结果每棵树长得各具特色，树间相关性{' '}
          <code>ρ</code> 应声骤降，一锤砸穿了纯 Bagging 的方差地板！
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>模型结构</th>
                <th>单棵树形态</th>
                <th>每次分裂看的候选特征</th>
                <th>树间相关性 ρ</th>
                <th>集成方差极限 (B → ∞)</th>
                <th>增大树数 B 会否过拟合？</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>单棵未剪枝深树</td>
                <td>深树（低偏差、极高方差）</td>
                <td>全部 p 个</td>
                <td>—（仅 1 棵）</td>
                <td>σ²（毫无保护）</td>
                <td>—</td>
              </tr>
              <tr>
                <td>纯 Bagging</td>
                <td>B 棵深树并行平均</td>
                <td>全部 p 个 (m = p)</td>
                <td>偏高（强特征垄断）</td>
                <td>卡死在较高的 ρ_bag · σ²</td>
                <td>不会随 B 反弹，趋于平稳</td>
              </tr>
              <tr>
                <td>随机森林 (RF)</td>
                <td>B 棵深树并行平均</td>
                <td>每节点随机 m &lt; p 个</td>
                <td>显著降低 (ρ_rf &lt; ρ_bag)</td>
                <td>压低至更低的 ρ_rf · σ²</td>
                <td>不会随 B 反弹，趋于平稳</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="lesson-section">
        <h2>3. 动手实验室：亲眼看多特征去相关、方差地板与投票反转</h2>
        <p>
          下面的模拟器由真实的多特征 CART 决策树与 Bootstrap 引擎实时计算（绝无假曲线）。建议按这 3 步把直觉彻底锁死：
        </p>
        <ol>
          <li>
            <strong>第一步（见证去相关降地板）：</strong>默认从退化的纯 Bagging 起步（<code>m = p = 16</code>、<code>B = 15</code>）。把树数量拉到 <code>40~60</code>、把 <code>m</code> 调至 <code>4~6</code>，看蓝线（随机森林）大幅甩开橙线（Bagging），相关性 <code>ρ̂</code> 骤降并代入下方公式台！
          </li>
          <li>
            <strong>第二步（亲手触发两大反例）：</strong>把数据场景切换为「少而精核心特征 (p=6 · Boston 类反例)」（会自动把{' '}
            <code>m</code> 设为 <code>2</code>，也可拉到 <code>1</code>）——亲眼看随机森林被纯 Bagging 反杀！接着试着把「单棵树最大深度 maxDepth」拖到{' '}
            <code>2</code>，感受为什么平均再多浅树也救不了高偏差。
          </li>
          <li>
            <strong>第三步（玩转投票反转器）：</strong>查看底部的「ISLP 习题 5 分类聚合反转器」，拖动判定阈值 <code>τ</code>，亲眼验证
            6 票支持正类的硬投票为什么会和 <code>0.45</code> 的平均概率打出完全相反的结论。
          </li>
        </ol>

        <Sim04BaggingForest />
      </section>

      <section className="lesson-section">
        <h2>4. 反洗脑重灾区：戳破关于随机森林的三大流行迷思</h2>
        <p>
          因为随机森林开箱即用、表现稳健，市面上流传着不少以偏概全的“神化口号”。真正用好树模型，必须牢记以下三条一手教材反复强调的边界：
        </p>

        <CalloutBox kind="pitfall" title="反洗脑红线一：“随机森林树越多越不会过拟合”——请千万别把这句话读歪了！">
          <p>
            教材说“增大树数 <code>B</code> 不会导致 Bagging/RF 过拟合”，精确含义<strong>仅仅是指</strong>：因各树并行独立，随机平均项 <code>((1 − ρ) / B) · σ²</code> 会随 <code>B</code> 增大平稳衰减到 <code>0</code>。
          </p>
          <p>
            因此测试误差不会像第 5 课 GBDT 那样抬头反弹（ISLP <code>Boston</code> 中 <code>B = 100 → 500</code> 时 MSE 从 <code>14.63</code> 稳停在 <code>14.61</code>）。
          </p>
          <p>
            但这<strong>绝不等于</strong>“随机森林永远不会过拟合”，更不等于误差能降到 0：
          </p>
          <ul>
            <li>
              每棵未剪枝深树本身都在死记硬背训练噪声，平均之后依然保留了 <code>ρ · σ²</code> 的残余方差和不可约噪声下界{' '}
              <code>Var(ε)</code>；在极低信噪比（有用信号很弱、杂音很吵）的强噪声表格上，不限制单树深度或叶子最小样本数，随机森林依然会过拟合！
            </li>
            <li>
              <strong>OOB 的有限样本与结构边界：</strong>ISLP <code>Heart</code>（Fig. 8.8）中 OOB 略低于测试集纯属有限样本偶然波动（“by chance”）；若存在时间自相关或实体聚类，随机 Bootstrap 会跨袋泄密（见第 8 课）。
            </li>
          </ul>
        </CalloutBox>

        <CalloutBox kind="case" title="真实反例二：ISLP Boston 房价惨案——随机森林（20.04）竟大败给纯 Bagging（14.63）！">
          <p>
            很多人背诵“随机森林一定比 Bagging 强”，但斯坦福教材 ISLP 第 8 章实验亲手给出了响亮打脸：
          </p>
          <ul>
            <li>
              在拥有 <code>p = 500</code> 个高度相关基因特征的 <code>Khan</code> 数据集上（ISLP Fig. 8.10），随机森林（
              <code>m = √p ≈ 22</code>）的确大幅碾压 <code>m = p/2</code> 与纯 Bagging（<code>m = p</code>）。
            </li>
            <li>
              但在仅有 <code>p = 12</code> 个特征的 <code>Boston</code> 房价数据上：单棵剪枝树测试 MSE 为{' '}
              <strong>28.07</strong>，纯 Bagging（<code>m = 12</code>）暴降至 <strong>14.63</strong>，而设{' '}
              <code>m = 6</code> 的随机森林测试 MSE 竟然飙回 <strong>20.04</strong>，大幅惨败！
            </li>
          </ul>
          <p>
            原因一针见血：<code>Boston</code> 中 <code>lstat</code>（0.369）与 <code>rm</code>（0.334）两列扛走超 70% 信号。
          </p>
          <p>
            把候选特征砍半让一半节点抽不到核心变量，虽然降低了 <code>ρ</code>，却注入巨大<strong>额外偏差（Bias）</strong>！因此 <code>m</code> 必须靠验证集调优，切忌盲背默认公式。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="反例三：ISLP 第 8 章习题 5 投票反转 & “降方差器”的能力边界">
          <p>
            <strong>分类聚合反转（ISLP Ch.8 Ex.5）：</strong>10 棵树正类概率为 <code>0.10, 0.15, 0.20, 0.20, 0.55, 0.60, 0.60, 0.65, 0.70, 0.75</code>。
          </p>
          <p>
            按<strong>多数硬投票</strong>（&gt;0.5）有 6 票判正类（1）；按<strong>平均概率</strong>仅 <code>0.45 &lt; 0.5</code> 判负类（0）！硬投票丢掉了置信度轻重，业务决策应优先聚合平均概率。
          </p>
          <p>
            <strong>分工边界（预告第 5 课）：</strong>Bagging/RF 是<strong>“降方差器”</strong>，依赖深树低偏差。若瓶颈是浅树欠拟合（高偏差），平均一万棵浅树也救不回来——必须换用下一课的 <strong>GBDT 串行残差接力</strong>。
          </p>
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
        0: '纯 Bagging 误差卡死不是因为 B 过大反弹过拟合，而是受限于相关集成方差硬地板 ρ·σ²！',
        2: '不对！Bagging 和随机森林同样采用 Bootstrap 抽样，每棵树都覆盖约 63.2% 的唯一训练样本、留下约 36.8% 做 OOB。',
        3: '恰恰相反！随机森林依赖未剪枝的深树保持低偏差，深度为 1 的树桩会造成严重高偏差欠拟合。',
      },
      intuitionExplanation:
        '根据相关集成方差公式 Var = ρ·σ² + ((1−ρ)/B)·σ²，增加树数 B 只能消除后一项；面对强主导特征，Bagging 的树高度雷同（ρ 很大），堆 2,000 棵树也击不穿 ρ·σ² 硬地板。随机森林在每次节点切分屏蔽 (p−m)/p 比例的特征，迫使树挖掘替补信号，从根源拉低 ρ。',
    },
    {
      id: 'q2-rf-no-overfit-myth',
      prompt:
        '团队里有同事自信地说：“教科书都写着随机森林树越多越不会过拟合，所以我们不用管噪声、也不用调 max_depth 或 max_features，直接开 5,000 棵无限深随机森林，测试误差就能无限逼近 0！”哪一项反驳最精准？',
      options: [
        '说得不对，只要树数 B 超过 500，随机森林的方差就会按 B 线性爆炸',
        '不随 B 反弹仅指随机抽样平均项 ((1−ρ)/B)·σ² 趋于 0 而测试误差收敛到平稳平台；单树拟合噪声导致的残余地板 ρ·σ² 与不可约噪声 Var(ε) 永远不会归零',
        '随机森林必须用 L1 损失才能防止过拟合，L2 损失下树越多误差越大',
        '确实如此，只要 B 足够大，随机森林在任何数据集上的测试 MSE 都能压到 0',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '并行平均多棵独立自助树不会让方差随 B 爆炸，测试误差会趋于平稳而非线性飙升。',
        2: '不随 B 反弹是并行平均结构的性质，和是否用 L1 损失无关。',
        3: '违背了统计学习铁律：任何模型的期望测试 MSE 都永远无法突破不可约噪声下界 Var(ε)，且相关树还存在 ρ·σ² 地板。',
      },
      intuitionExplanation:
        '“B 越大不会引起随机森林过拟合”准确含义是：测试误差随 B 增大平稳收敛到平台，不会像 Boosting 那样抬头回升。但它绝不是“免过拟合金牌”或“零误差神器”——高噪声下深树依然在记忆噪声，相关地板 ρ·σ² 与不可约误差 Var(ε) 都会牢牢托住测试误差底线。',
    },
    {
      id: 'q3-boston-counterexample',
      prompt:
        '你在一个只有 10 个特征的房价数据集上建模，已知其中 2 个核心特征贡献了超过 75% 的真实预测信号。你把纯 Bagging（m = 10）改成激进的随机森林（m = 2），结果测试 MSE 反而从 14.6 暴涨到 20.0！最可能发生了什么？',
      options: [
        '样本量太少导致 Bootstrap 漏掉了 90% 的训练数据',
        'm = 2 导致大量节点分裂压根抽不到那 2 个核心特征，虽然降低了树间相关性 ρ，但给单棵树注入了过大的偏差（ISLP Boston 经典反例）',
        '随机森林只能用于二分类任务，不能用于房价回归任务',
        '因为没有开启 OOB 评估导致模型无法收敛',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: 'Bootstrap 留出比例只取决于样本量 n，约 36.8%，与候选特征数 m 无关。',
        2: '随机森林完全支持回归（默认 m ≈ p/3）与分类（默认 m ≈ √p）。',
        3: 'OOB 只是评估误差的副产品，开关 OOB 根本不会改变树本身的训练结果。',
      },
      intuitionExplanation:
        '这正是 ISLP Boston 房价实验（Bagging 14.63 vs RF m=6 20.04）的经典警示：缩小 m 是一把双刃剑——一方面降相关性 ρ（降方差），另一方面会频繁屏蔽关键特征（增偏差）。在特征总数不多且信号高度集中的数据集上，激进缩小 m 会得不偿失，必须把 m 当作超参数来验证！',
    },
    {
      id: 'q4-vote-vs-prob',
      prompt:
        '在医疗高风险筛查中，10 棵随机森林树对一位患者输出患病概率为：[0.10, 0.15, 0.20, 0.20, 0.55, 0.60, 0.60, 0.65, 0.70, 0.75]（ISLP 第 8 章习题 5）。关于两种聚合方式，以下哪项判断正确？',
      options: [
        '两种方法一定给出相同结果，因为超过半数的树都大于 0.5',
        '多数硬投票（6/10 > 0.5）判为正类，而平均概率法（均值 0.45 < 0.5）判为负类；平均概率保留了各棵树的置信度强弱信息，更适合配合业务风险阈值决策',
        '平均概率法的结果是 0.60，所以两种方法都坚定判为正类',
        '只要把树的数量翻倍，多数硬投票就一定等价于平均概率法',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '算一笔总账：10 个数相加是 4.50，平均值只有 0.45 < 0.5，直接和多数投票的“6/10 正类”打架！',
        2: '注意不要只看后 6 棵树！把 10 个数全加起来除以 10：(0.10+0.15+0.20+0.20+0.55+0.60+0.60+0.65+0.70+0.75)/10 = 0.45。',
        3: '即使树数量再多，只要各树概率分布偏斜不对称（如一边微弱过线、另一边极度笃定），硬投票与平均概率仍会给出相反判决。',
      },
      intuitionExplanation:
        '硬投票把“0.55（几乎在猜）”和“0.10（九成把握是负类）”都粗暴折算成等重的 1 票，丢失了关键置信度信息；平均概率完整保留了每棵树的把握程度（均值 0.45），且支持后续根据漏诊/误诊代价灵活调整判定阈值 τ。',
    },
  ],
};
