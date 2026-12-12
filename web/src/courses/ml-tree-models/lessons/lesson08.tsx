import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig08TimeSeriesCv } from '../components/Fig08TimeSeriesCv';

export const lesson08: LessonDefinition = {
  id: 'lesson-08-timeseries-cv-leakage',
  number: 8,
  shortTitle: '时序交叉验证与防泄露',
  title: '第 8 课：时序交叉验证与防泄露——自相关泄露、隔离带与多重检验',
  tagline:
    '为何随机 K-Fold 满分、实盘却大幅回撤？拆解 i.i.d. 假设失效、多期重叠标签的 Purged + Embargo 隔离带，以及多重检验 FWER 雪崩。',
  estimatedMinutes: 20,
  coreTakeaway:
    '随机 K-Fold 依赖 i.i.d. 假设；在强自相关时间序列与多期前瞻标签上，随机洗牌等同于前后夹击内插未来，甚至朴素顺序切分仍存在末尾重叠泄露，须满足隔离不变量 max(train)+h+e ≤ min(val)。同时严守折内预处理纪律与多重检验审计。',
  visualMode: 'diagram',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. K-Fold 的偏差-方差优势，以及隐藏的 i.i.d. 前提</h2>
        <p>
          在独立同分布样本上，<strong>5 折或 10 折交叉验证（K-Fold CV）</strong>之所以成为标准评估方案，是因为它在估计误差的偏差-方差权衡上居于甜点（<code>ISLP Ch. 5</code>）：
        </p>
        <ul>
          <li>
            <strong>单次 50/50 划分：</strong>仅用一半数据训练，系统性高估真实测试误差，且换一次随机划分分数即剧烈波动（高方差）。
          </li>
          <li>
            <strong>留一法 LOOCV（<code>K = n</code>）的反直觉缺陷：</strong>任意两折训练集共享 <strong><code>n − 2</code> 条相同样本</strong>，拟合出的 <code>n</code> 个模型高度正相关，取平均后<strong>方差反而高于 5-Fold / 10-Fold</strong>；且最小二乘的杠杆捷径 <code>(y_i − ŷ_i)/(1 − h_i)</code> 对树模型并不成立。
          </li>
        </ul>
        <p>
          然而，K-Fold 与 Bootstrap 的全部统计保证都依赖一条隐含前提：<strong>观测样本必须独立同分布（i.i.d.）</strong>。一旦进入时间序列（金融行情、销量预测、传感监控）或分组实体数据（同一用户/标的的多条记录），i.i.d. 假设立刻失效：
        </p>
        <ul>
          <li>
            <strong>时间自相关粘连（Tracking, ISLP Ch. 3.3.3）：</strong>若将原数据原样复制令样本看似翻倍至 <code>2n</code>（<code>ρ = 1</code>），独立公式会把标准误虚假缩窄为真实的 <strong><code>1/√2 ≈ 0.707</code></strong>。ISLP Ch. 10 的 <strong>NYSE 日度交易量</strong>中，滞后 <strong>20 个交易日</strong>自相关仍 <strong>&gt; 0.2</strong>。
          </li>
          <li>
            <strong>随机 K-Fold 等同于前后夹击内插：</strong>周一、周三落入训练集而周二落入验证集时，高容量树模型只需记忆相邻状态即可精准内插，制造严重虚假乐观；而实盘预测永远不存在“明天的周三”。
          </li>
        </ul>

        <CalloutBox kind="case" title="实证案例：ISLP Smarket 标普 500 切分落差与 NYSE 滞后澄清">
          <p>
            <strong>1. Smarket（2001–2005 标普 500，ISLP Ch. 4）：</strong>全时段样本内评估逻辑回归准确率为 <strong><code>52.2%</code></strong>；一旦改为严格按时间切分——2001–2004 训练、2005 未来测试——准确率立刻跌破一半至 <strong><code>48.02%</code></strong>，远低于 2005 年恒猜上涨的 56% 基准。
          </p>
          <p>
            <strong>2. 区分合法滞后与未来泄露（NYSE 1962–1986，ISLP Ch. 10）：</strong>ISLP 以 <code>1980-01-02</code> 为界切分未来测试集，同时澄清：预测测试期 <code>t</code> 日时，使用测试期内已公布的 <strong><code>t − 1, …, t − L</code> 滞后特征并不算泄露</strong>——真正致命的泄露，是让 <code>t + 1</code> 之后的未来信息倒流回 <code>t</code> 日。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. 顺序切分为何仍会偷看未来？多期重叠标签与 Purge / Embargo</h2>
        <p>
          即便放弃随机 K-Fold、改用<strong>朴素顺序前向切分（Naive Walk-Forward）</strong>——例如前 100 天训练、第 101–130 天验证——只要预测目标涉及<strong>多期前瞻窗口</strong>（如未来 <code>h = 10</code> 天累计收益 <code>y_t = r_{'{'}t+1{'}'} + … + r_{'{'}t+10{'}'}</code>），边界处依然存在严重泄密。
        </p>
        <p>
          训练集末尾第 <code>100</code> 天的标签 <code>y_100</code> 统计的是第 <code>101–110</code> 天行情，已把整整 <strong>10 天未来验证期收益</strong>写进训练目标；第 <code>91–100</code> 天共 <code>h = 10</code> 条训练样本的前瞻区间全部跨入 <code>t ≥ 101</code> 验证期，其中第 <code>92–100</code> 天共 <code>h − 1 = 9</code> 条更与首个验证样本 <code>y_101</code> 的标签区间 <code>[102, 111]</code> 直接重叠。
        </p>

        <CalloutBox kind="intuition" title="时序隔离双防线：Purge（净化）+ Embargo（禁运）[工程调参经验法则]">
          <p>
            基于消除标签区间交集与边界自相关渗透的统计逻辑——此规程严格标注为工程调参经验法则，与 ISLP 时序自相关原理保持闭环——实战前向验证应在训练终点与验证起点之间物理留出两段隔离带：
          </p>
          <ul>
            <li>
              <strong>净化带 Purge（宽度 <code>h</code>）：</strong>剔除训练集末尾标签区间 <code>[t+1, t+h]</code> 触及验证期的全部样本，强制满足 <code>max(train) + h ≤ min(val)</code>。
            </li>
            <li>
              <strong>禁运带 Embargo（额外宽度 <code>e</code>）：</strong>针对长记忆序列（如 NYSE 滞后 20 日 ACF 仍 &gt; 0.2），在净化后再追加 <code>e</code> 期缓冲，守住零泄露硬不变量：<code style={{ marginLeft: 4 }}>max(train) + h + e ≤ min(val)</code>。
            </li>
          </ul>
          <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
            若业务存在明显体制切换或概念漂移，还可将不断累加历史的<strong>扩展窗口（Expanding）</strong>调整为定期淘汰陈旧历史的<strong>滚动窗口（Rolling）</strong>。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>3. 时序切分图解：四种验证协议与多期标签重叠边界解剖</h2>
        <p>
          以下两张图对比随机 K-Fold 至 Purged + Embargo 四种时序切分协议，并放大解剖多日前瞻标签如何跨越边界渗入验证期。
        </p>
        <Fig08TimeSeriesCv />
      </section>

      <section className="lesson-section">
        <h2>4. 四类隐形泄露地雷与多重检验雪崩</h2>
        <p>
          除时序切分外，以下四类高发泄露同样会在不经意间污染评估结果，均源自 <code>ISLP</code> 与 <code>XGBoost</code> 论文的一手实证：
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>隐形泄露类型</th>
                <th>常见错法</th>
                <th>原典量化实证</th>
                <th>唯一防线</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>1. 折外预筛选与预处理</strong></td>
                <td>先在全量数据做相关性筛选 Top-k 或标准化，再送入 K-Fold</td>
                <td>ISLP §6.5.1：即便 <code>Y</code> 为纯白噪声，折外筛选也会将验证折标签提前泄入特征集，刷出假高分</td>
                <td>标准化、填充、特征筛选与目标编码<strong>全部严格在每折训练集内重算</strong>——如 XGBoost Criteo 用前 10 天算 CTR、后 10 天训练</td>
              </tr>
              <tr>
                <td><strong>2. 混淆验证集与最终测试集</strong></td>
                <td>在同一验证集上反复早停调参 50 轮，直接汇报最低 CV 误差</td>
                <td>ISLP Ch. 6 Lab：全量 CV 选出的最优 Lasso MSE 为 <strong><code>115,526.71</code></strong>，独立外层留出集立刻升至 <strong><code>132,393.84</code></strong></td>
                <td>严格分离<strong>验证集（调参早停）</strong>与<strong>未触碰测试集（最终一次性验收）</strong>或嵌套 CV</td>
              </tr>
              <tr>
                <td><strong>3. 多重检验与数据窥探</strong></td>
                <td>批量试探 100 组特征/超参，仅汇报最优那 1 组的 <code>p &lt; 0.05</code></td>
                <td>ISLP Ch. 13：<code>m=100, α=0.05</code> 必出假阳性概率高达 <strong><code>99.41%</code></strong>；<code>Hitters</code> 选出的 <code>Walks</code> 在测试集 <code>p=0.9294</code> 彻底失效</td>
                <td>如实记录<strong>总试探次数 m</strong>，对选后推断保持克制，用全新未来区间终检</td>
              </tr>
              <tr>
                <td><strong>4. 未来事件编码（不朽时间偏倚）</strong></td>
                <td>把未来才发生的状态（如“后续是否移植”）当 <code>t=0</code> 静态特征</td>
                <td>ISLP Ch. 11（Stanford Heart Transplant）：将后续移植状态作基线特征，隐含要求受试者必须先活到手术日，虚构巨大疗效</td>
                <td>强制执行<strong>时间点快照（Point-in-Time）</strong>审计：<code>t</code> 时刻只能使用 <code>≤ t</code> 真实可得信息</td>
              </tr>
            </tbody>
          </table>
        </div>

        <CalloutBox kind="pitfall" title="多重检验警示：1,024 封预测信与 2,000 位基金经理（ISLP Ch. 13）">
          <p>
            <strong>1. 1,024 封预测信机制：</strong>首周向 <code>1,024</code> 人对半发送涨跌预测，随后每期只给上周猜中者继续对半发信——10 周后必然有 <strong>1 人连续 10 周收到全对预测</strong>（概率 <code>1/2^10</code>）。在历史数据上盲试上千组 LightGBM 超参却只汇报最佳曲线，本质上与此完全同构。
          </p>
          <p>
            <strong>2. <code>Fund</code> 2,000 位基金经理实证：</strong>未做多重检验校正时有 <strong>13 位</strong>满足 <code>p &lt; 0.001</code>；施加门槛除以 2,000 的 <strong>Bonferroni 校正</strong>（全局 <code>α = 0.3</code>）后仅存 <strong>1 人</strong>；即便改用 <strong>Benjamini-Hochberg 法</strong>（<code>q = 0.3</code>）筛出 279 人，预期仍混入约 <strong><code>83.7</code> 位纯靠运气命中的假阳性</strong>。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="评估方法自身的三项边界">
          <ul>
            <li>
              <strong>CV 擅长定位相对最优复杂度，未必等于上线绝对误差：</strong>ISLP Fig. 5.6 与 5.8 显示，CV 曲线常与真实测试曲线存在整体平移偏移，且极小样本下 CV 本身具有显著方差。
            </li>
            <li>
              <strong>重复随机切分（<code>ShuffleSplit</code>）的标准差并非真实标准误：</strong>ISLP Ch. 5 Lab 警示，多次随机划分之间样本高度重叠，直接取标准差会严重低估真实不确定性。
            </li>
            <li>
              <strong>分组聚类泄露：</strong>即便不存在时间轴，同一客户、同一标的或同一医院的多条记录若被随机 K-Fold 拆至训练与验证两侧，树模型会记忆实体指纹作弊，必须改用 <strong>Group K-Fold</strong>。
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
        '当预测跨度 h > 1 时，即便按时间顺序切分（gap = 0），训练集末尾 h 条样本的前瞻区间仍全部跨入验证期（其中末尾 h−1 条更与首个验证样本的前瞻标签区间直接重叠）。在工程实践中，通过前移训练截止点清除跨界与重叠样本（Purge, h 期）并追加自相关缓冲空白带（Embargo, e 期），可彻底杜绝标签重叠泄露与边界自相关渗透。',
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
        0: '随机 K-Fold 误差看似偏低，正源于违背 i.i.d.、用未来相邻时刻夹击内插所造成的乐观偏差。',
        1: 'ISLP Ch. 10 NYSE 明确指出，站在 t 日使用已公布的 t−1 日历史滞后特征是合法信息，并非未来泄露。',
        3: 'LOOCV 不仅同样拿未来预测过去，且在 i.i.d. 下因各折共享 n−2 条样本而方差高于 5/10-Fold。',
      },
      intuitionExplanation:
        '时序验证的核心边界是严格区分过去与未来：随机洗牌将 t+1 混入训练集属于泄露，而使用 t 日之前已公布的历史滞后特征完全合规。',
    },
    {
      id: 'q2-overlapping-horizon-purge',
      prompt:
        '构建预测未来 h = 10 个交易日累计收益的 LightGBM 策略，改用顺序扩展窗口（1..T 训练，T+1..T+30 验证，gap = 0）。为何仍有泄露，应如何修正？',
      options: [
        '因为顺序切分绝对不能用 LightGBM，只能用线性回归才能避免泄露',
        '训练集中第 T−9 到第 T 天共 10 条样本的 10 日前瞻标签区间跨入了验证期 t ≥ T+1（其中第 T−8 到第 T 天共 9 条更与首个验证标签 y_{T+1} 直接重叠），把验证期涨跌提前泄露给了模型；应引入 Purge 净化与可选 Embargo 缓冲，强制满足 max(train) + h + e ≤ min(val)',
        '只要把验证集长度从 30 天拉长到 100 天，边界那 10 条跨界与重叠样本就会自动消失',
        '应该把训练集和验证集顺序反过来，用未来数据训练、用历史数据验证',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '标签重叠泄露属于时序几何问题，无论线性模型还是树模型都会受影响。',
        2: '拉长验证集只能稀释比例，并未消除训练集末尾 h 条样本跨入验证期（及 h−1 条与首个验证标签直接重叠）的泄露。',
        3: '用未来训练、拿过去验证属于逆时前视泄露。',
      },
      intuitionExplanation:
        '第 T 天标签 y_T 包含未来 10 天收益，直接伸入验证期；必须将训练终点前移至少 h 期（Purge）并留出自相关缓冲 e 期（Embargo），守住 max(train) + h + e ≤ min(val)。',
    },
    {
      id: 'q3-infold-preprocessing-criteo',
      prompt:
        '在 5,000 特征、1,000 样本数据上，分析师先在全量 1,000 行计算相关性选出 Top 20 特征，再送入 5-Fold CV 跑出 0.92 AUC。最准确的评审意见是？',
      options: [
        '流程无懈可击，因为先降维到 20 个特征再交叉验证可以大幅节约训练时间',
        '这是典型的折外特征筛选泄露（ISLP Ch. 5/6）：筛选 Top 20 时已经偷看了全部验证折的 y，哪怕 y 是纯白噪声也能刷出假高分；所有特征筛选、标准化和目标编码必须在每一折训练集内部独立重做',
        '只要把 5-Fold 改成 10-Fold 就能消除先挑特征带来的偏差',
        '只有标准化会泄露，挑特征不算模型训练步骤，所以在 CV 外面做完全没问题',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '在划分之前全量选特征已让验证折标签渗入建模流程，得到的 AUC 严重失真。',
        2: '折数再多也无法修复切分之前已发生的验证集标签泄露。',
        3: 'ISLP §6.5.1 明确规定，所有依赖标签或样本分布的筛选与变换都必须置于各折训练集内部。',
      },
      intuitionExplanation:
        '正如 XGBoost Criteo 实验用前 10 天算 CTR、后 10 天训练，所有特征筛选、缩放与目标编码均须在每折训练集内独立拟合。',
    },
    {
      id: 'q4-multiple-testing-fwer',
      prompt:
        '在零信号纯噪声数据上，实习生在同一历史验证集上独立试探了 m = 100 组特征与超参，汇报唯一 p = 0.012（α = 0.05）的策略称“95% 确定非运气”。按 ISLP Ch. 13，真相是？',
      options: [
        '实习生说得对，p = 0.012 < 0.05 意味着这组策略在未来实盘赚钱的概率高达 98.8%',
        '在 100 次独立零信号试探下，仅凭运气至少冒出 1 个 p < 0.05 假阳性的概率高达 1 − 0.95^100 = 99.41%；只报最优胜者不报试探总数 m，本质上与 1,024 封股票预测信同构',
        '只要把每组 LightGBM 的 random_state 固定成 42，就能避免多重检验假阳性',
        '只要试探次数扩大到 m = 1,000 次，假阳性概率 FWER 会因为大数定律自动降到 0',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '将单次检验 p 值混同为选后实盘胜率，忽略了背后 99 次失败尝试的筛选偏差。',
        2: '固定随机种子仅保障复现性，不改变多次试探产生假阳性的统计概率。',
        3: 'm 越大，FWER = 1 − (1 − α)^m 越以指数速率趋近 100%。',
      },
      intuitionExplanation:
        '连续 100 次零信号试探全部不出现 p < 0.05 的概率仅 0.95^100 = 0.59%，必出假阳性的概率达 99.41%；必须记录总试探次数 m 并保留独立未来留出集做终检。',
    },
  ],
};
