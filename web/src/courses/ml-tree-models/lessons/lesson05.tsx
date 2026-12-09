import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim05GbdtStepper } from '../components/Sim05GbdtStepper';

export const lesson05: LessonDefinition = {
  id: 'lesson-05-gbdt-gradient-boosting',
  number: 5,
  shortTitle: 'GBDT 与函数空间梯度下降',
  title: '第 5 课：GBDT 核心机制——从“错题本接力”到函数空间梯度下降',
  tagline: '随机森林请 100 位专家同时独立打分取平均；GBDT 则让 100 棵浅树排成纵队，每棵树只专攻前辈留下的“错题残差”，用小步慢学把偏差一寸寸磨平。',
  estimatedMinutes: 18,
  coreTakeaway:
    'GBDT 的本质是“函数空间里的梯度下降”：每轮先算出当前损失的负梯度（伪残差），用一棵浅回归树拟合它，再按各叶最优步长乘以小学习率 ν 缓慢累加。与随机森林截然相反，GBDT 树数 M 过多必然过拟合；将 ν 压到 0.1 以下能把误差狠砍三分之一，而 ν ≥ 2 会触发数学发散；面对输出标签 y 的极端离群点，默认 L2 损失会惨烈崩盘，必须切到 Huber 或 L1 损失。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 换一种组队哲学：并行投票（RF）vs 串行“错题本接力”（GBDT）</h2>
        <p>
          上一课我们看到，随机森林的拿手绝活是<strong>降方差</strong>——让很多棵又深又复杂的树各自独立预测，再靠平均把随机抖动抵消掉。但如果每棵树本身都很浅、看不清复杂曲线（<strong>高偏差</strong>），并行平均根本帮不上忙。
        </p>
        <p>
          <strong>梯度提升决策树（GBDT, Gradient Boosted Decision Trees）</strong>走了一条完全相反的路线——像备考高三的<strong>错题本接力</strong>：
        </p>
        <ol>
          <li>
            <strong>第 0 轮（最偷懒的基准猜测 F₀）：</strong>一棵树还没种，先给所有样本猜同一个全局常数（比如 L2 回归直接猜所有人平均值）。显然误差很大。
          </li>
          <li>
            <strong>第 1 轮（第一本错题本）：</strong>把每个样本<strong>还差多少没猜准</strong>（<code>残差 = 真实值 y − 当前预测 F₀</code>）抄下来，专门种一棵小小的浅树 <code>h₁(x)</code> 去预测这份错题差值！但别一股脑全加上去，只乘以一个很小的步长（学习率 <code>ν</code>，比如 <code>0.1</code>）轻轻补一笔：<code>F₁(x) = F₀(x) + ν · h₁(x)</code>。
          </li>
          <li>
            <strong>第 2 轮到第 M 轮（接力消错）：</strong>重新核算 <code>F₁</code> 剩下的新错题，再派第 2 棵浅树 <code>h₂(x)</code> 专门修补这些残余错误……如此串行接力 <code>M</code> 轮，成百上千棵小弱树合力拼出极其精细的复杂预测曲线！
          </li>
        </ol>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>核心对比维度</th>
                <th>Bagging / 随机森林（第 4 课）</th>
                <th>GBDT 梯度提升树（本课）</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>建树顺序</td>
                <td>并行独立（各树互不相识）</td>
                <td>串行依赖（每棵树专为修正前序误差而生）</td>
              </tr>
              <tr>
                <td>单棵基树形态</td>
                <td>未剪枝深树（低偏差、高方差）</td>
                <td>受限浅树 / 小叶数（高偏差、低方差）</td>
              </tr>
              <tr>
                <td>首要数学战果</td>
                <td>通过平均 + 去相关大幅<strong>降方差</strong></td>
                <td>通过残差接力逐步<strong>降偏差</strong></td>
              </tr>
              <tr>
                <td>树的数量增多会否过拟合？</td>
                <td><strong>不会随 B 反弹</strong>，趋于平稳平台</td>
                <td><strong>一定会过拟合！</strong>必须靠验证集早停选 M</td>
              </tr>
              <tr>
                <td>最高特征交互阶数</td>
                <td>深树天然包含高阶交互</td>
                <td>严格受单树叶数 J 限制：至多 min(J − 1, p) 阶</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="lesson-section">
        <h2>2. Friedman (2001) 的天才一跃：把“拟合残差”升级成“函数空间梯度下降”</h2>
        <p>
          上面用“真实值减预测值（<code>y − F</code>）”打比方非常顺口，但仔细一想会卡壳：这招只对<strong>平方损失（L2 / MSE）</strong>成立！如果我想用抗异常值的 <strong>L1 绝对损失</strong>、<strong>Huber 损失</strong>，或者做<strong>二分类预测概率（Log-Loss）</strong>，该拿什么当“错题残差”呢？
        </p>
        <p>
          2001 年，斯坦福统计大师 Jerome Friedman 在奠基论文中完成了惊艳一跃：你可以把<strong>梯度下降</strong>想象成蒙眼站在雾蒙蒙的山坡上——脚下哪边往下坡倾斜得最陡，就朝哪边迈一小步。与其只调整几个数字参数，Friedman 直接把<strong>整个预测函数在 N 个样本上的预测值向量</strong> <code>[F(x₁), …, F(x_N)]</code> 当作下山对象！在每一轮 <code>m</code>，对任意平滑可求导的损失函数 <code>L(y, F)</code>，顺着下山最快的方向求一次<strong>负梯度</strong>：
        </p>

        <CalloutBox kind="intuition" title="大白话翻译：什么是“伪残差（Pseudo-Residuals）”？">
          <p className="mono" style={{ fontWeight: 600, margin: '0.35rem 0 0.55rem' }}>
            伪残差 rᵢ^(m) = − [ ∂L(yᵢ, F(xᵢ)) / ∂F(xᵢ) ]  （在当前累计预测 F_{'{m−1}'} 处求值）
          </p>
          <p>
            别被偏导符号吓到——它其实就是损失地形在每个样本点上的<strong>“最速下坡箭头”</strong>：箭头朝上说明当前预测猜低了，箭头朝下说明猜高了，箭头长度代表有多急着改。恰好在 L2 平方损失 <code>½(y − F)²</code> 下，这个负梯度算出来正好等于 <code>y − F</code>（字面残差）！
          </p>
          <p>
            更妙的是 Friedman 的两步分离设计：第一步，不管外层任务是抗噪回归还是二分类，内层建树永远只需用最快的 <strong>MSE 回归树</strong>去拟合这批负梯度箭头，划出 <code>J</code> 个叶区域；第二步（TreeBoost 独门秘技），树分好之后，<strong>在每一片叶子内部单独求解原始损失 L 的精确最优叶权 <code>γ_jm</code></strong>，再乘以学习率 <code>ν</code> 累加进总模型！
          </p>
        </CalloutBox>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>损失函数 L(y, F)</th>
                <th>第 m 轮负梯度（伪残差 rᵢ）</th>
                <th>叶节点精确最优步长 γ_jm</th>
                <th>最终学到的条件目标</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>L2 平方损失</strong> (LS)</td>
                <td className="mono">yᵢ − F(xᵢ)</td>
                <td>叶内残差的<strong>均值</strong></td>
                <td>条件平均值 E[Y | x]</td>
              </tr>
              <tr>
                <td><strong>L1 绝对损失</strong> (LAD)</td>
                <td className="mono">sign(yᵢ − F(xᵢ)) ∈ {'{−1, +1}'}</td>
                <td>叶内残差的<strong>中位数</strong></td>
                <td>条件正中间值 median(Y | x)</td>
              </tr>
              <tr>
                <td><strong>Huber 鲁棒损失</strong> (M)</td>
                <td>小残差保留 <code>y − F</code>；超出阈值截断为 <code>±δ_m</code></td>
                <td>以叶内残差中位数为中心的截断一步更新</td>
                <td>正常区近似均值，离群区按中位数封顶</td>
              </tr>
              <tr>
                <td><strong>二分类 Log-Loss</strong></td>
                <td className="mono">yᵢ − pᵢ  （其中 pᵢ = σ(F(xᵢ))）</td>
                <td className="mono">Σ(yᵢ − pᵢ) / Σ[pᵢ(1 − pᵢ)]（牛顿步）</td>
                <td>赔率取对数 log-odds = ln(p / (1 − p))</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p style={{ fontSize: '0.92rem', color: 'var(--ink-secondary)' }}>
          <strong>零基础速懂最后一行：</strong>做二分类时，多棵树相加很容易算出 <code>−0.3</code> 或 <code>1.8</code>，这显然不是合法的 0%–100% 概率。所以 GBDT 先让树在可以自由加减的<strong>对数几率（log-odds，即赔率取对数）</strong>上累加，最后再套上一层 S 形压缩函数 <strong>Sigmoid <code>σ(F)</code></strong>，把任何实数平滑压回 0 到 1 之间变成概率；而表里的<strong>牛顿步</strong>就是同时结合坡度与弯度算出的一步精准更新。
        </p>

        <p>
          顺带揭开一个初学者常忽略的结构规律：所谓<strong>“二阶交互”</strong>，是指两个特征必须联手才触发变化（比如“收入低 <em>且</em> 负债高”才高风险违约）。一棵只有 <code>J</code> 片叶子的树（最多经历 <code>J − 1</code> 次分裂），从根到叶路径上最多只能组合 <code>min(J − 1, p)</code> 个特征！因为 GBDT 只是把很多棵树加起来，所以<strong>整个 GBDT 集成的最高变量交互阶数，被单棵树的叶数 J 死死卡住</strong>：
        </p>
        <ul>
          <li>
            <strong>决策树桩（<code>J = 2</code>，即 <code>maxDepth = 1</code>）：</strong>每棵树只切 1 刀，数学上<strong>严格零交互</strong>，无论堆 10,000 棵也只能拟合纯加性主效应 <code>∑ fⱼ(xⱼ)</code>——在 Friedman 的 100 组含交互模拟目标中，<code>J = 2</code> 的误差比最佳树规模暴增 <strong>+23.2%</strong>。
          </li>
          <li>
            <strong>实战甜点（<code>J = 4 ~ 8</code> 或浅深度 <code>2 ~ 4</code>）：</strong>真实表格数据很少存在超过 3 阶的稳定交互，适度浅树既能捕捉二三阶交互，又不会像超大树（如 <code>J = 21</code>）那样因捕捉虚假高阶噪声交互而拉高方差。
          </li>
        </ul>
      </section>

      <section className="lesson-section">
        <h2>3. 动手步进实验室：亲手按 <code>+1 棵树</code> 看伪残差一步步被吃掉</h2>
        <p>
          下面是一台完整实现 Friedman (2001) 算法 1–5 的实时步进实验室（支持 L2、L1、Huber、二分类 Log-Loss 与随机子采样）。上下两张图横轴严格逐像素对齐，建议按这 4 个剧本逐一亲手验证：
        </p>
        <ol>
          <li>
            <strong>玩法 1（逐轮拆解接力）：</strong>在默认的「阶梯正弦波 · 标准慢学 (L2, ν=0.20)」下，连续点击 <strong>「+1 棵树」</strong> 或 <strong>「自动播放」</strong>——观察上方橙色虚线 <code>F_{'{m−1}'}</code> 如何加上下方青色新树 <code>ν·h_m(x)</code> 跃迁为蓝实线 <code>F_m(x)</code>，而下方的竖棒残差一轮轮被削矮。
          </li>
          <li>
            <strong>玩法 2（离群点屠杀 L2 vs Huber 救场）：</strong>点击经典实验剧本「<strong>10% 离群尖峰 · L2 崩盘 vs Huber 救场</strong>」，先看几个带红圈的 <code>±5</code> 离群点如何把 L2 蓝线拉扯变形；然后一键把目标损失函数切换成 <strong>「Huber 鲁棒损失」</strong> 或 <strong>「L1 绝对损失」</strong>——盯着下方橙色 <code>±δ</code> 截断线怎么一刀削平极端梯度！
          </li>
          <li>
            <strong>玩法 3（亲眼引爆 ν ≥ 2 数学发散）：</strong>点击「<strong>步长过大发散警报 (ν=2.10 炸裂实验)</strong>」，连点「+1 棵树」见证损失曲线直接冲出天际；再把「学习率 / 收缩率 ν」滑块退回到 <code>1.50</code> 观察残差正负号反复翻转的“过冲震荡”。
          </li>
          <li>
            <strong>玩法 4（捕捉过拟合拐点 &amp; 二分类牛顿步）：</strong>切换「<strong>过拟合拐点实战 (ν=0.80, 深度 d=3)</strong>」，看最下方轨迹图里测试红线如何先降后升（点击「跳到最佳验证轮」一键回撤到谷底）；最后切换「<strong>二分类概率拟合 (Log-Loss 牛顿步)</strong>」，看 Log-Loss 牛顿步如何拼出平滑的 S 型概率曲线。
          </li>
        </ol>

        <Sim05GbdtStepper />
      </section>

      <section className="lesson-section">
        <h2>4. 为什么“慢慢学（Shrinkage ν ≤ 0.1）”比“大步到位”强出整整一个档次？</h2>
        <p>
          初次接触 GBDT 的人常有一个直觉疑问：既然第 1 棵树已经算出了当前最优叶权 <code>γ_jm</code>，为什么还要故意乘一个像 <code>0.05</code> 或 <code>0.1</code> 这么小的学习率 <code>ν</code>，把自己辛辛苦苦算出来的步长砍掉 90% 呢？
        </p>
        <p>
          打个雕塑的比方：给一块大理石雕像，如果一锤子（<code>ν = 1.0</code>）狠狠凿下去，稍微敲歪一点就永远补不回来了；而如果每一锤只轻轻削掉一层薄屑（<code>ν = 0.06</code>），虽然多敲几百下，但每敲完一下都能重新端详整体轮廓、换用不同角度的特征切入，刻出来的线条平滑得多！
        </p>
        <p>
          Friedman (2001) 在 <strong>Table 1</strong>（<code>N = 5,000</code> 训练、<code>10,000</code> 验证、10 个特征、11 叶树）里拿出了震撼整个机器学习界的量化证据（表里<strong>二分类 Deviance</strong> 就是把对数损失 Log-Loss 乘以 2 的经典统计写法，越低代表预测概率越准）：
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>学习率 ν</th>
                <th className="num">LS 回归误差（最佳轮 M*）</th>
                <th className="num">LAD 回归误差（M*）</th>
                <th className="num">二分类 Deviance（M*）</th>
                <th className="num">二分类 0-1 错分率（M*）</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="mono"><strong>1.00</strong>（不收缩）</td>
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

        <p>
          仔细盯住上面这张表，里面藏着三条足以让你少走三年弯路的黄金洞见：
        </p>
        <ul>
          <li>
            <strong>洞见 1（降幅高达 33% 且有边际甜点）：</strong>不加收缩（<code>ν = 1.0</code>）时，LS 回归在第 <strong>15 轮</strong>、Deviance 在第 <strong>20 轮</strong>就光速触底开始过拟合；把学习率降到 <code>ν = 0.06</code> 后，虽然需要更多轮数，但 LS 测试误差直接从 <code>0.48</code> 暴降到 <code>0.32</code>（整整砍掉 <strong>33%</strong>），LAD 从 <code>0.57</code> 降至 <code>0.35</code>（砍掉 <strong>39%</strong>）！继续压到 <code>0.03</code> 误差几乎不再下降，只是白白多花 2~3 倍算力。
          </li>
          <li>
            <strong>洞见 2（必须是“每步增量收缩”，事后整体缩放无效！）：</strong>Friedman 专门做过对照：如果先按 <code>ν = 1.0</code> 训完所有树，最后再统一乘个缩放系数（全局收缩），效果微乎其微！只有<strong>每步收缩</strong>才会改写下一轮的残差分布，诱导后续树长出完全不同、更加多元的分裂路径。更震撼的是（Friedman Fig. 4–5）：无收缩时三大 Boosting 算法流派 <code>LK_TreeBoost</code>、<code>LogitBoost</code>、<code>AdaBoost.MH</code> 误差相差最高达 15%，但一旦全都开启 <code>ν = 0.1</code> 收缩，三者差距几乎彻底消失！
          </li>
          <li>
            <strong>洞见 3（校准与准确率的惊人背离，第 10 课伏笔！）：</strong>盯着 <code>ν = 1.0</code> 那一行右侧两列——衡量概率准确度的 <strong>Deviance 在第 20 轮就见底并开始严重过拟合恶化</strong>，但 <strong>0-1 分类错分率竟然一路继续下降到第 436 轮</strong>！原因在于：错分率只看预测值正负号有没有跨过 0，而概率校准依赖数值幅度。所以“分类准确率还在涨”绝不代表你的输出概率没有彻底失真！
          </li>
        </ul>
        <p>
          此外，在每轮拟合弱树前开启<strong>随机行子采样（<code>subsample &lt; 1.0</code>，无放回抽样）</strong>，既能直接提速，又能像 Bagging 一样给串行残差树注入随机去相关扰动，进一步压低方差——这就是现代 XGBoost 与 LightGBM 标配的“随机梯度提升（Stochastic Gradient Boosting）”思想。
        </p>
      </section>

      <section className="lesson-section">
        <h2>5. 反洗脑红线：GBDT 过拟合铁律、<code>ν ≥ 2</code> 数学发散与“X 异常值 vs y 异常值”</h2>

        <CalloutBox kind="pitfall" title="反洗脑红线一：“树模型不怕异常值”？千万分清输入 X 异常值 vs 输出 y 异常值！">
          <p>
            无数教程笼统地说“树模型对异常值免疫”，这其实只说对了一半，另一半会直接把你的模型送进火葬场：
          </p>
          <ul>
            <li>
              <strong>输入特征 X 的异常值（如某用户年收入误录成 999 亿元）：</strong>确实免疫！因为决策树切分只看特征值的<strong>大小排序位置</strong>（具有严格单调变换不变性），把 100 万改成 999 亿根本不改变任何切分点。
            </li>
            <li>
              <strong>输出标签 y 的异常值 / 重尾噪声（如金融暴涨暴跌尖峰、脏标签）：</strong>默认 <strong>L2 平方损失（LS）会灾难性崩盘！</strong>因为平方惩罚把大残差平方级放大，少数几个极端脏点会劫持整棵树的梯度方向。
            </li>
          </ul>
          <p>
            <strong>Friedman (2001) §6.2 硬核铁证（100 组随机目标函数，SNR = 1:1）：</strong>在干净的正态噪声下，<code>L2 (+0.2% 差于最优，73/100 胜)</code> 与 <code>Huber (+0.9%，27/100 胜)</code> 几乎并驾齐驱，<code>L1 (+7.4%)</code> 略逊；但一旦换成极端重尾的 <strong>Slash 噪声</strong>，<strong><code>L2 (LS_TreeBoost)</code> 相对误差暴涨 <code>+364.6%</code>（0/100 胜，平均误差高达 0.95，仅解释 5% 方差）彻底崩坏</strong>，而 <strong><code>Huber (M_TreeBoost)</code> 仅落后最优 <code>+1.0%</code>（68/100 夺冠）</strong>，<code>L1 (LAD)</code> 也稳守 <code>+4.1%</code>（32/100 胜）！因此只要数据可能存在标签脏点或重尾尖峰，务必远离裸 L2，果断测试 Huber 或 L1。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="反洗脑红线二：GBDT 树数 M 必然会过拟合，且学习率 ν > 1 过冲、ν ≥ 2 指数爆炸！">
          <p>
            <strong>与第 4 课随机森林的本质对立：</strong>ISLP Fig. 8.13 在 <code>Heart</code> 数据上直接把 Boosting 与另一种贝叶斯树集成（BART）同框对比——Boosting 的训练误差一路贴向 0，但测试误差在几百轮之后明显抬头反弹！因为串行残差接力在吃光真实规律之后，就会开始精准背诵每一条训练噪声 <code>εᵢ</code>。工程上必须遵守铁律：<strong>“小学习率 ν + 足够大上限 M + 独立验证集早停（Early Stopping）”</strong>。
          </p>
          <p>
            <strong>学习率越界的精确算术炸弹：</strong>假设某轮 L2 弱树精准拟合了当前残差 <code>r₀</code>，更新一步后的新残差为 <code>r₁ = (1 − ν) · r₀</code>，新均方误差为 <code>MSE₁ = (1 − ν)² · MSE₀</code>：
          </p>
          <ul>
            <li>
              <code>0 &lt; ν &lt; 1</code>：<code>(1 − ν)² &lt; 1</code>，误差平滑收缩；
            </li>
            <li>
              <code>1 &lt; ν &lt; 2</code>：<code>1 − ν</code> 变负，进入<strong>过冲震荡区</strong>（每一步都矫枉过正，残差符号正负交替甩尾）；
            </li>
            <li>
              <code>ν ≥ 2</code>：<code>(1 − ν)² ≥ 1</code>，每加一棵树误差不降反增！例如模拟器里的 <code>ν = 2.10</code>，单步就把 MSE 放大到 <code>(−1.1)² = 1.21</code> 倍，十几轮直接指数级炸穿屏幕。
            </li>
          </ul>
          <p>
            <strong>通往下一课的钥匙：</strong>Friedman (2001) 的经典 GBDT 在建树分裂时只用了<strong>一阶梯度（MSE 拟合伪残差）</strong>，直到算叶权时才对 Log-Loss 借用了一下二阶牛顿步。如果把<strong>二阶曲率（Hessian hᵢ）与显式正则项（λ, γ）</strong>直接贯通进每一次切分打分，再叠加上直方图分桶、GOSS、EFB 与 Leaf-wise 提速引擎——那就是下一课要彻底拆透的 <strong>XGBoost 与 LightGBM 现代架构革命</strong>！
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
        '同事把第 4 课随机森林的经验直接照搬到 GBDT 上：“既然树越多越稳、不会过拟合，那我们把 GBDT 的学习率设为 ν = 0.8、迭代轮数直接拉到 M = 2,000，也不用留验证集早停了！”这么做大概率会发生什么？',
      options: [
        '效果极佳，GBDT 和随机森林一样，树越多测试误差越平滑收敛，绝不会反弹',
        '训练误差会迅速逼近 0，但测试误差在几十轮触底后剧烈反弹过拟合——因为 GBDT 串行拟合前序残差，学完真实规律后会把训练噪声逐轮刻进新树',
        '模型会在第 1 轮就停止分裂，因为学习率 0.8 太大导致所有残差变成 0',
        '只要把单树深度从 3 改成 10，就能彻底杜绝 GBDT 随轮数过拟合',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '这是最致命的概念混淆！随机森林是并行平均降方差（随 B 收敛），GBDT 是串行补残差降偏差（随 M 过拟合，见 ISLP Fig. 8.13 与 Friedman Table 1）。',
        2: 'ν = 0.8 < 1 时每轮残差还剩至少 20%，模型不会停止，反而会极其激进地追逐残差噪声并在早期过拟合。',
        3: '更深的树单轮拟合能力更强，只会让 GBDT 更快过拟合噪声，火上浇油！',
      },
      intuitionExplanation:
        'Bagging/RF 并行平均是“降方差”，增加 B 不会引起反弹；GBDT 串行接力是“降偏差”，树数 M 和学习率 ν 共同决定模型拟合强度。Friedman Table 1 证明高学习率下模型短短十几二十轮就见底过拟合，必须搭配“小 ν + 验证集早停”。',
    },
    {
      id: 'q2-outliers-x-vs-y',
      prompt:
        '你接手一份高频交易与物流延误回归数据，发现其中约 5% 的样本存在传感器故障导致的极端“目标值 y 尖峰离群点”（真实值约 10，故障记录成 500）。如果继续使用默认 L2 平方损失训练 GBDT，最准确的预判与改进方案是？',
      options: [
        '完全不用管，因为树模型对一切异常值（包括 X 和 y）都 100% 免疫',
        '输入 X 异常值确实不影响树切分，但输出 y 的极端尖峰会被 L2 平方损失急剧放大、彻底拉歪梯度与叶均值（Friedman Slash 噪声下误差暴涨 +364.6%）；应切换为 Huber 或 L1 损失',
        '把学习率 ν 调大到 2.1 就能直接跳过这些离群点',
        '只需把树改成决策桩（maxDepth = 1），L2 损失就完全不受 y 离群点影响了',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '千万别被半截口号骗了！决策树按秩次切分只对“输入特征 X”的异常值免疫，对“输出标签 y”的极端离群点，L2 平方损失极其脆弱！',
        2: 'ν = 2.1 ≥ 2 会直接触发 (1 − ν)² = 1.21 > 1 的指数级数值发散，模型立刻炸毁。',
        3: '即使在深度为 1 的决策桩里，L2 的叶值仍是残差算术均值，一颗 500 的脏点依然会把整片叶子的均值严重拉偏。',
      },
      intuitionExplanation:
        '牢记 Friedman (2001) 的生死区分：树切分看排序 ⇒ 免疫输入 X 异常值；L2 梯度等于残差本身、叶值取均值 ⇒ 被输出 y 异常值彻底劫持！切换 Huber（截断超过 ±δ 的梯度）或 L1（只保留 ±1 符号并取中位数）才能稳稳保住主干规律。',
    },
    {
      id: 'q3-shrinkage-and-divergence',
      prompt:
        '在上面的 GBDT 步进模拟器中，你在 4 点台阶数据上用 L2 损失把学习率调到了 ν = 2.10，结果每按一次「+1 棵树」，训练 MSE 不降反升、一路指数暴涨。背后的数学机理是？',
      options: [
        '因为模拟器代码故意写死了 ν > 2 时加随机噪声',
        '因为 L2 损失下弱树完美拟合残差 r₀ 后，新残差变为 (1 − ν)·r₀，新 MSE 变为 (1 − ν)²·MSE₀；当 ν = 2.1 时每步把误差放大为 (−1.1)² = 1.21 倍并反复变号发散',
        '因为学习率大于 1 时决策树无法找到任何切分阈值',
        '因为样本量只有 4 个，换成 4,000 个样本时 ν = 2.1 就能正常收敛',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '没有任何假代码！这是梯度下降步长越过稳定上界的纯粹代数定理。',
        2: '树依然正常找到了切分阈值和残差均值，只是乘以 ν = 2.1 后加得太猛，直接冲过了目标点并且反超到更远的一侧！',
        3: '与样本量无关——只要单树能有效拟合残差，ν ≥ 2 在大样本上同样满足过冲放大，必然发散。',
      },
      intuitionExplanation:
        '函数空间梯度下降和普通梯度下降遵守完全相同的步长稳定律：0 < ν < 1 温和收敛，1 < ν < 2 矫枉过正、正负震荡，ν ≥ 2 直接越界发散！而在 0 < ν ≤ 0.1 的“慢学区”，每步增量收缩还会改写后续残差路径，带来额外正则化红利。',
    },
    {
      id: 'q4-deviance-vs-error-and-interaction',
      prompt:
        '你训练了一个二分类 GBDT 模型用于信贷违约概率定价（必须输出校准准确的违约概率，而不是只猜 0/1 类别）。迭代到第 300 轮时，验证集 0-1 分类准确率还在微微上升，但验证集 Log-Loss (Deviance) 早在第 60 轮就见底并持续恶化。同时业务方确信“收入 × 负债率”存在强二阶交互。你的最佳决策是？',
      options: [
        '继续训练到第 1,000 轮追逐更高 0-1 准确率，并把所有树设为深度 1（J = 2 决策桩）以防过拟合',
        '盯紧验证集 Log-Loss (Deviance) 在第 60 轮附近早停（或调小学习率 ν 重训）以保住概率校准；同时保持单树叶数 J ≥ 3（深度 ≥ 2），因为 J = 2 决策桩在数学上严格无法表达任何两变量交互',
        '把损失函数改成 L2 平方损失，因为二分类 Log-Loss 无法输出概率',
        '先以 ν = 1.0 训完 1,000 轮，最后再把总输出乘以 0.06（全局缩放）就完全等价于 ν = 0.06 慢学',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '踩了两个大坑：① 超过 Deviance 谷底继续训会让预测概率严重过拟合失准（Friedman Table 1 经典现象）；② J = 2 决策桩严格零交互，彻底学不到“收入 × 负债率”交互！',
        2: 'Log-Loss 正是逼模型老实说出真实概率的“诚实打分尺”（严格适当评分规则），经 Sigmoid 直接给出校准后的概率；L2 回归可能输出小于 0 或大于 1 的非法概率。',
        3: 'Friedman (2001) §5 明确证伪了这一点：事后全局缩放几乎无效，只有每步增量收缩才能重塑后续每轮残差与树分裂结构。',
      },
      intuitionExplanation:
        '这道题串联了 Friedman (2001) 两大精髓：① 0-1 错分率只看符号、Deviance 同时看概率幅值，做概率定价必须以 Log-Loss 早停为准；② 单树叶数 J 锁死集成的最高交互阶数 min(J − 1, p)，要捕捉二阶交互至少需要 J ≥ 3（深度 ≥ 2）。',
    },
  ],
};
