import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim08TimeSeriesCv } from '../components/Sim08TimeSeriesCv';

export const lesson08: LessonDefinition = {
  id: 'lesson-08-timeseries-cv-leakage',
  number: 8,
  shortTitle: '时序交叉验证与防泄露',
  title: '第 8 课：为什么你的 K-Fold 满分，上线实盘却血亏？——时间序列自相关泄露、隔离带与多重检验',
  tagline: '模型没上线前人人都是华尔街股神，一上实盘立刻原形毕露——90% 的悲剧不是树模型学得不够深，而是交叉验证悄悄在“偷看明天答案”和“反复试错撞大运”。',
  estimatedMinutes: 20,
  coreTakeaway:
    '随机 K-Fold 的数学有效性强依赖 i.i.d.（独立同分布）假设：面对强自相关序列（如 NYSE 滞后 20 日自相关仍 >0.2）与多期前瞻标签，随机洗牌等同于用前后两天夹击内插今天，制造灾难性虚假乐观；即便改用顺序切分（gap=0），多期标签末尾仍会重叠偷看验证期，需借助净化+禁运工程隔离带（Purged + Embargo：max(train)+h+e ≤ min(val)）堵死泄露。同时牢记折内预处理铁律与多重检验雪崩：在零信号上试 100 次（α=0.05），至少撞出 1 个假阳性神模型的概率（FWER）高达 99.4%！',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 先懂传统 K-Fold 的聪明之处，再掀开它的“i.i.d. 隐藏地雷”</h2>
        <p>
          在评估模型泛化能力时，数据科学界最常用<strong>5 折或 10 折交叉验证（K-Fold CV）</strong>——做法很朴素：把历史数据随机平均切成 <code>K</code> 份，轮流拿其中 1 份当考卷、其余 <code>K − 1</code> 份做训练，最后把 <code>K</code> 次成绩取平均。它之所以流行，是因为在「偏差-方差」上刚好踩中黄金甜点（<code>ISLP Ch. 5</code>）：
        </p>
        <ul>
          <li>
            <strong>单次 50/50 划分：</strong>只用一半数据训练（系统性高估误差），而且换一次随机切分分数就剧烈乱跳（高方差）；
          </li>
          <li>
            <strong>留一法 LOOCV（<code>K = n</code>）的反直觉陷阱：</strong>很多人直觉以为“每次只留 1 条验证、用 <code>n − 1</code> 条训练肯定最准”，但 ISLP Ch. 5 点破了真相——LOOCV 的 <code>n</code> 个训练集两两共享 <strong><code>n − 2</code> 条完全相同的样本</strong>，训出来的 <code>n</code> 个模型高度正相关！回忆第 4 课的相关方差公式，对高度正相关的估计值取平均，<strong>方差反而比 5-Fold / 10-Fold 更高</strong>（而且线性回归独有的“算一遍就能反推留一误差”的杠杆捷径公式 <code>(y_i − ŷ_i)/(1 − h_i)</code> 对决策树根本不成立，算 <code>n</code> 遍树慢如蜗牛）。
          </li>
        </ul>
        <p>
          但是！<strong>K-Fold 与 Bootstrap 的全部数学保证，都建立在一条极易被忘在脑后的隐藏前提上：样本必须相互独立同分布（i.i.d.）</strong>。一旦你走出静态抽样问卷，踏进<strong>时间序列（金融行情、销量预测、设备传感）</strong>或<strong>分组实体数据（同一用户/病人/股票的多条记录）</strong>，i.i.d. 假设瞬间碎成一地：
        </p>
        <ul>
          <li>
            <strong>时间自相关“粘连”（Tracking, ISLP Ch. 3.3.3）：</strong>昨天的市场恐慌、今天的波动率和明天的趋势高度粘连（今天与过去第 k 天的相似度叫<strong>自相关系数</strong>）。ISLP 用了一个极其扎心的思维实验揭示自相关的欺骗性：哪怕你只是把原数据<strong>无脑复制粘贴一遍</strong>让样本数翻倍到 <code>2n</code>（极端相关 <code>ρ = 1</code>），默认独立假设的公式就会把衡量误差不确定度的<strong>标准误</strong>凭空缩窄为真实的 <strong><code>1/√2 ≈ 0.707</code></strong>，95% 置信区间彻底坍塌！在 ISLP Ch. 10 的 <strong>NYSE 日度交易量</strong>里，甚至隔了整整 <strong>20 个交易日</strong>，自相关系数依然<strong>超过 0.2</strong>！
          </li>
          <li>
            <strong>随机 K-Fold = 拿“昨天和明天”夹击作弊：</strong>你把周一、周三放进训练集，把夹在正中间的周二放进验证集。高容量的树模型（如 LightGBM）擅长死记局部状态邻域，它根本不是在“预测未来”，而是在做<strong>前后夹击内插填空</strong>——考场上翻开答案抄，分数自然漂亮得吓人，可一到实盘（你手里永远没有明天的周三！），净值立刻瀑布式跳水！
          </li>
        </ul>

        <CalloutBox kind="case" title="真实打脸案例：ISLP Smarket 标普 500 的“52.2% 变 48.02%”与 NYSE 的滞后澄清">
          <p>
            <strong>1. Smarket（2001–2005 标普 500 涨跌，ISLP Ch. 4）：</strong>在全时段样本内评估逻辑回归，准确率看似有 <strong><code>52.2%</code></strong>（让人以为找到了稳定赚钱圣杯）；可一旦按真实时间严格切分——用 <strong>2001–2004 训练、2005 年纯未来测试</strong>——准确率瞬间暴跌至 <strong><code>48.02%</code></strong>，不仅不如抛硬币，更远输给 2005 年“天天无脑猜涨”的 56% 基准！
          </p>
          <p>
            <strong>2. 别把合法的“历史滞后特征”当成泄露（NYSE 1962–1986，ISLP Ch. 10）：</strong>
            ISLP 严格以 <code>1980-01-02</code> 为分界线划分未来测试集，同时澄清了一个常见误解——在预测测试期 <code>t</code> 日（比如 1982 年 5 月 10 日）时，使用测试期内已发生的 <strong><code>t − 1, t − 2, …, t − L</code> 历史滞后特征并不是泄露</strong>，因为站在 <code>t</code> 日开盘前，昨天的收盘价早已真实公布！真正致命的泄露，是让 <code>t + 1</code> 日的未来信息（或用未来训练出来的模型参数）倒流回 <code>t</code> 日！
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. 就算按时间顺序切分，为什么依然在“偷看未来”？——多期重叠标签与 Purge / Embargo</h2>
        <p>
          很多同学踩过随机 K-Fold 的坑后，立刻改成<strong>朴素顺序前向切分（Naive Walk-Forward）</strong>：永远用过去训练、紧接着测后面（比如前 100 天训练，第 101–130 天验证）。这样总彻底安全了吧？
        </p>
        <p>
          <strong>如果你预测的是多期前瞻目标（比如预测未来 <code>h = 10</code> 天的累计收益率 <code>y_t = r_{'{'}t+1{'}'} + … + r_{'{'}t+10{'}'}</code>），朴素顺序切分依然在严重泄密！</strong>
          掰手指头一算就明白：训练集最后一条样本是第 <code>100</code> 天，可它的标签 <code>y_100</code> 算的是第 <code>101</code> 天到第 <code>110</code> 天的真实涨跌——整整 <strong>10 天未来验证期行情</strong> 已经明目张胆写进了训练集的答案里！事实上，第 <code>92</code> 天到第 <code>100</code> 天这整整 <code>h − 1 = 9</code> 条训练样本的标签区间，全都跟验证集直接重叠！
        </p>

        <CalloutBox kind="intuition" title="工程防泄露双道防火墙：Purge（净化重叠）+ Embargo（禁运缓冲）[工程调参经验法则]">
          <p>
            基于消除多期标签区间交集与残余序列自相关渗透的统计逻辑（严格标注为<strong>工程调参经验法则</strong>，与 ISLP 时序自相关原理逻辑闭环），实战时序前向验证需在训练集终点与验证集起点之间物理架起两道隔离带：
          </p>
          <ul>
            <li>
              <strong>第一道 · 净化带 Purge（宽度 <code>h</code>）：</strong>丢弃训练集末尾所有标签覆盖区间 <code>[t+1, t+h]</code> 与验证集起点产生交集的样本，强制满足 <code>max(train) + h ≤ min(val)</code>；
            </li>
            <li>
              <strong>第二道 · 禁运带 Embargo（额外宽度 <code>e</code>）：</strong>由于金融与宏观序列存在长记忆自相关（例如 NYSE 滞后 20 日自相关 ACF 仍 &gt; 0.2），在净化后再额外留出 <code>e</code> 期空白隔离带，严格执行零泄露硬不变量：
              <code style={{ marginLeft: 4 }}>max(train) + h + e ≤ min(val)</code>！
            </li>
          </ul>
          <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
            （注：若市场存在明显风格切换/概念漂移，还可把训练集从“不断累加历史”的<strong>扩展窗口 Expanding</strong> 改为“丢弃太旧历史”的<strong>滚动窗口 Rolling</strong>。）
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>3. 动手实验：亲眼抓捕红色泄密区 &amp; 试算多重检验假阳性雪崩</h2>
        <p>
          下面这台实验室真实生成一条带记忆粘连的时间序列——<strong>AR(1) 一阶自回归状态</strong>（意思很简单：今天的状态约等于昨天乘以粘连系数 <code>φ</code> 再加一点新随机波动，<code>φ</code> 越接近 1 越粘连）叠加多期前瞻收益——并在同一份数据上同时跑完<strong>随机 K-Fold</strong>、<strong>朴素顺序切分（gap=0）</strong>、<strong>Purged+Embargo 隔离带</strong>以及从未触碰的<strong>真实未来留出集（Holdout）</strong>，下方还附带 ISLP 第 13 章的实时 <strong>FWER</strong>（反复试错下至少撞出 1 个纯靠运气假神模型的总概率）计算器：
        </p>
        <ol>
          <li>
            <strong>第一步（看红区如何制造假乐观）：</strong>在默认剧本「高自相关 + 10期前瞻灾难 (φ=0.90, h=10, e=3)」下，对照上方三条时间轴里的<strong>鲜红色泄露样本</strong>与下方柱状图——看随机 K-Fold 怎样把验证误差压得比蓝色真实未来误差低一大截！
          </li>
          <li>
            <strong>第二步（拆穿朴素顺序切分的隐形红边）：</strong>点选「仅顺序切分仍偷看未来 (φ=0.85, h=15, e=0)」，注意第 2 条时间轴虽然没有未来点，但在训练与验证交界处依然露出一排刺眼的红色重叠标签；只有第 3 条 Purged+Embargo 彻底清零！
          </li>
          <li>
            <strong>第三步（边界验证与模型切换）：</strong>点选「边界对照：近独立白噪声 (φ=0.05, h=1, e=0)」，验证当数据重回 i.i.d. 时泄露假象随之消失；也可点右上角学习器开关在「GBDT 树集成」与「岭回归 Ridge」间切换对比。
          </li>
          <li>
            <strong>第四步（拉爆 FWER 计算器）：</strong>滑动最下方的「尝试过的独立策略 / 特征 / 超参组数 m」，亲手验证为什么试探 100 组参数（<code>α=0.05</code>）即便全是废特征，也几乎 100%（<strong>99.41%</strong>）会蹦出一个“看似极显著”的虚假神模型！
          </li>
        </ol>

        <Sim08TimeSeriesCv />
      </section>

      <section className="lesson-section">
        <h2>4. 除了时序之外，另外四颗摧毁实盘的“隐形泄露地雷”</h2>
        <p>
          就算你完美写好了 Purged Walk-Forward，下面这四类高发泄露依然能在不知不觉间把验证集彻底污染（全部来自 <code>ISLP</code> 与 <code>XGBoost</code> 原典的硬核铁证）：
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>隐形泄露类型</th>
                <th>常见致命错法</th>
                <th>一手原典量化铁证</th>
                <th>唯一防线</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>1. 全量预筛选特征 / 标准化再进 CV</strong></td>
                <td>先在全量数据算相关性或特征重要性挑 Top-k，再拿这 k 列做 K-Fold</td>
                <td>ISLP Ch. 5/6 §6.5.1：哪怕 <code>Y</code> 是纯白噪声，预选特征也会让验证折标签提前泄进特征子集，跑出虚假超高分！</td>
                <td>标准化、缺失填充、特征筛选、目标编码（用历史均值替类别打分）<strong>全部严格塞进每一折的训练集内部重算</strong>（参考 XGBoost Criteo：前 10 天算历史点击率 CTR，后 10 天训练）</td>
              </tr>
              <tr>
                <td><strong>2. 把调参后的最佳 CV 当最终泛化成绩</strong></td>
                <td>在验证集上早停并反复调 50 组超参，直接汇报最低验证误差</td>
                <td>ISLP Ch. 6 Lab：全量 CV 选出的最优 Lasso MSE 为 <strong><code>115,526.71</code></strong>，一上完全独立的外层留出集立刻升至 <strong><code>132,393.84</code></strong>！</td>
                <td>严格分离<strong>验证集（早停/调参）</strong>与<strong>外层未触碰测试集（最终一次性大考）</strong>或嵌套 CV</td>
              </tr>
              <tr>
                <td><strong>3. 多重检验与数据窥探（Data Snooping）</strong></td>
                <td>一口气测 100 个因子/模型，只挑效果最好的 1 个写进报告汇报 <code>p &lt; 0.05</code></td>
                <td>ISLP Ch. 13：<code>m=100, α=0.05</code> 必出假阳性概率高达 <strong><code>99.41%</code></strong>；<code>Hitters</code> 训练集挑出的变量 <code>Walks</code> 在测试集 <code>p=0.9294</code>（接近纯抛硬币）彻底失效！</td>
                <td>如实记录<strong>总试探次数 m</strong>，对选后推断保持高度警惕，用全新样本外时期做终检</td>
              </tr>
              <tr>
                <td><strong>4. 未来事件编码（不朽时间偏倚）</strong></td>
                <td>把未来才发生的状态（如“后来是否违约/是否接受移植”）当 <code>t=0</code> 静态特征</td>
                <td>ISLP Ch. 11（Stanford Heart Transplant）：把“后续是否接受移植”当基线特征，变相要求接受者必须先活到手术日，造出巨大假收益！</td>
                <td>强制执行<strong>时间点快照（Point-in-Time）</strong>审计：<code>t</code> 时刻只能看见 <code>≤ t</code> 真实可得数据</td>
              </tr>
            </tbody>
          </table>
        </div>

        <CalloutBox kind="pitfall" title="刻进 DNA 的经典骗局：1,024 封股票预测信与 2,000 位基金经理（ISLP Ch. 13）">
          <p>
            <strong>1. 1,024 封预测信骗局：</strong>骗子第一周给 <code>1,024</code> 人发信，一半说某股下周涨、一半说跌；第二周只给上周猜对的那 <code>512</code> 人继续对半发信……连发 10 周后，必然恰好有 <strong>1 个人连续 10 周 100% 收到神准预测</strong>（概率 <code>1/2^10 = 1/1024</code>），心甘情愿奉上全部身家！——在计算机上批量跑 1,000 组 LightGBM 特征与超参组合、只把回测最漂亮的那条曲线拿去上线，本质上就是<strong>自己给自己寄了 1,024 封预测信</strong>！
          </p>
          <p>
            <strong>2. <code>Fund</code> 2,000 位基金经理真实案例：</strong>在 2,000 位经理里，不做多重检验校正时有 <strong>13 位</strong> 表现 <code>p &lt; 0.001</code>（单看像千分之一罕见高手）；可一旦施加把门槛除以 2,000 的严格 <strong>Bonferroni 校正</strong>（全局 <code>α = 0.3</code>），只剩 <strong>1 人</strong> 站得住脚；即使放宽为“允许入选名单里最多混入 30% 误判”的 <strong>Benjamini-Hochberg 法</strong>（<code>q = 0.3</code>）挑出 279 人，里面也预期混进了约 <strong><code>83.7</code> 位纯靠抛硬币撞大运的假阳性</strong>！
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="防洗脑边界：交叉验证本身也不是绝对水晶球">
          <ul>
            <li>
              <strong>CV 擅长找“相对最优的横坐标”，却未必精准等于上线绝对误差：</strong>ISLP Fig. 5.6 与 5.8 展示，CV 曲线常与真实测试误差曲线存在整体上下平移偏移；而且在极小样本下（如 ISLP <code>Carseats</code>），CV 自身也有不小的估计方差。
            </li>
            <li>
              <strong>别拿反复随机切分（<code>ShuffleSplit</code>）10 次的标准差当真实标准误：</strong>ISLP Ch. 5 Lab 明确警示，多次重复随机划分之间样本高度重叠并不独立，直接算出来的标准差会严重低估真实不确定性！
            </li>
            <li>
              <strong>分组/聚类泄露同样致命：</strong>就算没有时间轴，只要同一位客户、同一只标的或同一家医院的多条记录被随机 K-Fold 拆到训练和验证两侧，树模型就能背下实体指纹作弊——工程上必须按实体键做 <strong>Group K-Fold</strong>。
            </li>
          </ul>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '传统 CV 的偏差-方差权衡：为什么 LOOCV 方差反而高于 5/10-Fold？',
      kind: '实证统计规律',
      formula: 'LOOCV 两折共享样本数 = n − 2  ⇒  各折拟合模型高度正相关  ⇒  均值方差放大',
      summary:
        '在满足 i.i.d. 假设的数据上，单次划分方差高且因训练集减半而系统性高估误差；LOOCV 虽近似无偏，但任意两折训练集共享 n−2 条样本，导致 n 个模型高度正相关，取平均后的方差反而高于折间相关性较低的 5-Fold / 10-Fold CV。同时线性回归的杠杆值捷径公式 (y_i−ŷ_i)/(1−h_i) 仅适用于最小二乘线性/多项式模型，对树模型不成立。',
      assumptions: '观测样本满足独立同分布（i.i.d.），且各折内预处理完全隔离。',
      boundaries:
        'Repeat ShuffleSplit 产生的各次划分因样本重叠并不独立，其标准差绝非有效标准误；小样本下 CV 本身具有估计方差，往往更擅长定位最优复杂度横坐标而非精确预测绝对误差。',
      citations: ['[Doc01-ISLP, book p.198–208, 220, 357–358 / PDF p.206–216, 228, 364–365, §5.1, Fig. 5.2–5.8]'],
    },
    {
      title: '时间自相关破坏 i.i.d. 与金融严格时间留出实证（ISLP Ch. 3, 4, 10）',
      kind: '实证统计规律',
      formula: '数据原样复制（ρ = 1，样本看似 2n）⇒ 独立公式将标准误虚假缩窄为真实值的 1/√2 ≈ 0.707',
      summary:
        'ISLP Ch. 3.3.3 证明时间自相关与组内聚类相关性会导致误差“粘连”（tracking）与置信区间严重坍缩；Ch. 10 NYSE 日度交易量在滞后 20 日时自相关仍超过 0.2，强制以 1980-01-02 为界严格时间切分（并澄清使用测试期 t−1 滞后特征非泄露）；Ch. 4 Smarket 标普 500 全样本准确率 52.2%，严格按 2001–2004 训练 / 2005 未来测试即跌破 50% 至 48.02%。',
      assumptions: '时间序列或群聚数据存在非零序列自相关、状态持续性或体制漂移。',
      boundaries:
        '若数据确实是近独立无自相关横截面样本（φ ≈ 0 且 h = 1），标准随机 K-Fold 与时间前向切分差异消失，此时分层/分组 K-Fold 可更高效利用全部样本。',
      citations: [
        '[Doc01-ISLP, book p.94–96, 159–161, 421–423, 427–431 / PDF p.104–106, 168–170, 428–430, 434–438]',
      ],
    },
    {
      title: 'Purged & Embargoed Walk-Forward 多期重叠标签隔离规程（来源诚实标注）',
      kind: '工程调参经验法则',
      formula:
        '多期前瞻标签 y_t = Σ_{k=1..h} r_{t+k} 覆盖 [t+1, t+h]\n零泄露索引硬不变量：max(trainIdx) + h + e ≤ min(valIdx)  且  trainIdx ∩ valIdx = ∅',
      summary:
        '当预测跨度 h > 1 时，即便按时间顺序切分（gap = 0），训练集末尾 h−1 条样本的标签区间仍直接伸入验证期未来数据。在工程实践中，通过前移训练截止点清除重叠（Purge, h 期）并追加自相关缓冲空白带（Embargo, e 期），可彻底杜绝标签重叠泄露与边界自相关渗透。',
      assumptions: '预测标签跨越固定或已知时窗 [t+1, t+h]，且历史特征严格满足点时可用性（Point-in-Time）。',
      boundaries:
        '本规程严格标注为基于 ISLP 自相关与多期重叠几何逻辑推演的工程防泄露经验法则（依据来源诚实原则，未引用任何未落盘外部金融专著）。注意 gap = h + e 过大在极短历史序列中会牺牲过多近期训练样本，须在防泄露与样本时效性间权衡。',
      citations: ['[Doc01-ISLP, book p.94–96, 427–431 / PDF p.104–106, 434–438]', '[Doc03-XGBoost, p.8, Sec. 6.1]'],
    },
    {
      title: '折内预处理铁律、多重检验 FWER 雪崩定理与选后推断失效',
      kind: '数学定理/算法定义',
      formula:
        'FWER(α, m) = 1 − (1 − α)^m\n基准校验：α = 0.05 时，m = 1 → 5.0% | m = 20 → 64.15% | m = 100 → 99.41%',
      summary:
        'ISLP Ch. 5/6 §6.5.1 确立反泄露硬原则：特征筛选、标准化、目标编码等全部依赖样本统计量的步骤必须在每折训练集内独立拟合（正如 XGBoost Criteo 严格用前 10 天算 CTR、后 10 天训练）。ISLP Ch. 13 证明在 m 次独立全域原假设检验下 FWER 随 m 指数逼近 1（对应 2^10 = 1,024 封股票预测信骗局与 Fund 2,000 位经理案例）；且全量 CV 选参会高估泛化（ISLP Ch. 6 Lab Lasso CV 115,526.71 vs 独立留出 132,393.84）。',
      assumptions: 'FWER 精确公式假设 m 次检验相互独立且全部真实原假设成立；若检验间正相关，FWER 仍随 m 迅速膨胀。',
      boundaries:
        'Bonferroni 校正（单次阈值 α/m）虽然严控 FWER 假阳性，但在 m 极大时会严重牺牲统计检验功效（漏掉真信号）；探索性高维筛选可结合错误发现率（FDR / BH）意识，但任何最终上线模型必须经由完全未参与筛选的全新样本外时间段验收。',
      citations: [
        '[Doc01-ISLP, book p.267–268, 278–279, 426, 488, 560–587 / PDF p.275–276, 286–287, 433, 494, 566–593]',
        '[Doc03-XGBoost, p.8, Sec. 6.1]',
      ],
    },
  ],
  quizzes: [
    {
      id: 'q1-random-kfold-vs-lag',
      prompt:
        '在用 LightGBM 预测日度金融时间序列（滞后 20 日自相关仍 > 0.2）时，团队内部起了争执。以下哪位成员的判断完全正确？',
      options: [
        '成员 A：“随机 5-Fold K-Fold 误差最低最稳定，说明树模型学到了规律，直接拿它做模型选择最科学。”',
        '成员 B：“只要按 2020-01-01 切出未来测试集，在预测测试集 t 日时使用测试集里昨天（t−1 日）已公布的滞后特征也是数据泄露，必须全部删掉。”',
        '成员 C：“随机 K-Fold 会把 t−1 和 t+1 塞进训练集夹击预测 t，制造严重虚假乐观；正确做法是严格按时间切分，且站在 t 日开盘前使用已发生的 t−1 滞后特征属于合法信息、不是泄露。”',
        '成员 D：“换用留一法 LOOCV 就能彻底解决时间序列自相关泄露问题，而且方差比 5-Fold 更低。”',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '恰恰相反！随机 K-Fold 误差“看似最低”正是因为违背 i.i.d.、拿未来相邻时刻夹击内插导致的严重乐观偏差！',
        1: 'ISLP Ch. 10 NYSE 专门澄清了这一误区：预测测试期 t 日时，t−1 日的历史滞后数据早已真实发生并公布，不是未来泄露！',
        3: 'LOOCV 不仅同样拿未来全部样本预测过去（泄密更彻底！），而且即使在 i.i.d. 数据上也因为各折共享 n−2 条样本而方差高于 5/10-Fold。',
      },
      intuitionExplanation:
        '分清“过去已发生”和“未来未发生”是时序建模的第一底线：用随机洗牌让 t+1 混进训练集去猜 t 是赤裸裸的作弊；而站在 t 日使用 t−1 日的历史滞后值则是现实实盘完全合法可得的信息。',
    },
    {
      id: 'q2-overlapping-horizon-purge',
      prompt:
        '你正在构建预测“未来 h = 10 个交易日累计收益”的 LightGBM 策略，改用了顺序扩展窗口 Walk-Forward：每折直接用前 1..T 天训练，紧接着用第 T+1..T+30 天验证（gap = 0）。为什么这依然存在数据泄露？应当如何修正？',
      options: [
        '因为顺序切分绝对不能用 LightGBM，只能用线性回归才能避免泄露',
        '训练集中第 T−8 到第 T 天这 9 条样本的 10 日前瞻标签区间直接跨越到了验证期（第 T+1..T+10 天），属于标签重叠泄露！应引入 Purge 净化（加可选 Embargo 缓冲），强制满足 max(train) + h + e ≤ min(val)',
        '只要把验证集长度从 30 天拉长到 100 天，边界那 9 天重叠就会自动消失',
        '应该把训练集和验证集顺序反过来，用未来数据训练、用历史数据验证',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '标签重叠泄露是数据结构几何问题，不管是树模型还是线性模型，只要训练标签偷看了验证期行情就会泄密。',
        2: '拉长验证集只能略微稀释比例，依然没有消除训练末尾 h−1 条样本偷看验证期开端行情的泄露事实。',
        3: '用未来训练、拿过去验证是彻头彻尾的逆时前视泄露！',
      },
      intuitionExplanation:
        '画一条时间轴一眼看穿：第 T 天的标签 y_T = r_{T+1} + … + r_{T+10}，它整整装进了验证期前 10 天的未来收益！所以必须把训练截止点往回退至少 h 期（Purge），再按自相关衰减长度留出 e 期禁运缓冲（Embargo），守住 max(train) + h + e ≤ min(val)。',
    },
    {
      id: 'q3-infold-preprocessing-criteo',
      prompt:
        '数据团队有 5,000 个候选特征和 1,000 行样本。分析师先在全部 1,000 行上计算每个特征与目标 y 的相关性，挑出相关性最高的 Top 20 特征，再把这 20 个特征放进 5-Fold CV 训练 LightGBM，得到了高达 0.92 的交叉验证排序得分（CV AUC）。最靠谱的审稿意见是？',
      options: [
        '流程无懈可击，因为先降维到 20 个特征再交叉验证可以大幅节约训练时间',
        '这是教科书级全量特征筛选泄露（ISLP Ch. 5/6）：筛选 Top 20 时已经偷看了全部验证折的 y，哪怕 y 是纯白噪声也能刷出假高分！所有特征筛选、标准化和目标编码必须在每一折训练集内部独立重做',
        '只要把 5-Fold 改成 10-Fold 就能消除先挑特征带来的偏差',
        '只有标准化会泄露，挑特征不算模型训练步骤，所以在 CV 外面做完全没问题',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '这是数据科学里最高发也最隐蔽的“合法自杀”流程——验证折的标签早已通过筛选阶段渗透进模型了。',
        2: '改 10-Fold 甚至 100-Fold 都没用，因为特征筛选已经在折外偷看了全部 1,000 行的标签！',
        3: 'ISLP §6.5.1 明确强调：任何动用到标签 y（甚至 X 分布统计量）的筛选与变换都是建模过程的一部分，绝对不能放在 CV 外部！',
      },
      intuitionExplanation:
        '牢记工业界标杆（XGBoost Criteo 实验用前 10 天算 CTR、后 10 天训练）和 ISLP 铁律：把验证折当成“尚未降生的未来”——在切分完成之前，绝不允许用全量数据做特征筛选、目标编码或缩放！',
    },
    {
      id: 'q4-multiple-testing-fwer',
      prompt:
        '某量化实习生在完全没有真实预测能力的纯噪声市场里，用同一段历史验证集连续独立试探了 m = 100 组不同的特征与 LightGBM 超参组合，最后兴奋地挑出验证集上唯一 p = 0.012（满足 α = 0.05 显著门槛）的策略汇报：“统计上 95% 确定它不是运气！”按 ISLP 第 13 章，真实情况是什么？',
      options: [
        '实习生说得对，p = 0.012 < 0.05 意味着这组策略在未来实盘赚钱的概率高达 98.8%',
        '在 100 次独立零信号试探下，仅凭纯运气至少冒出 1 个“看似 p < 0.05 假神模型”的概率高达 1 − 0.95^100 = 99.41%！只报最优胜者不报试探总数 m，本质上就是“1,024 封股票预测信骗局”',
        '只要把每组 LightGBM 的 random_state 固定成 42，就能避免多重检验假阳性',
        '只要试探次数扩大到 m = 1,000 次，假阳性概率 FWER 会因为大数定律自动降到 0',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '把单次 p 值偷换概念成选后“实盘胜率”，忽略了背后暗藏的 99 次失败尝试！',
        2: '固定随机种子只能保证代码可复现，完全改变不了在有限历史噪声里反复试错撞大运的统计概率。',
        3: '刚好相反！m 越大，1 − (1−α)^m 越以指数速度冲向 100%，纯运气撞出假神模型几乎成为必然！',
      },
      intuitionExplanation:
        '单次 α = 5% 看似严苛，但连抽 100 次盲盒全不中假阳性的概率只有 0.95^100 = 0.59%，反过来必出一个“假阳性神模型”的概率高达 99.41%！这就是为什么必须记录试探总数 m、绝不把验证集当成最终测试集，必须保留一块从未碰过的未来样本外区间做最后大考！',
    },
  ],
};
