import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim09RoicMoat } from '../components/Sim09RoicMoat';

export const lesson09: LessonDefinition = {
  id: 'lesson-09-roic-moat',
  number: 9,
  shortTitle: '资本配置与护城河 ROIC',
  title: '第 9 课：增长一定会让公司更值钱吗？——ROIC vs WACC 的残酷真相',
  tagline:
    '如果开一家新店每年只能赚 6%，你借钱的成本却要 10%，那么开店速度越快，公司反而亏得越惨、越不值钱！',
  estimatedMinutes: 16,
  coreTakeaway:
    '营收与利润增长本身并不自动创造股东价值。价值创造的唯一试金石是投入资本回报率（ROIC）与资本成本（WACC）之间的利差（ROIC − WACC）：当 ROIC ≡ WACC 时，再高的增长率对公司内在价值都毫无贡献；当 ROIC < WACC 时，高增长需要的高额再投资会像黑洞一样加速摧毁股东财富。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 一句颠覆常识的话：没有护城河的增长，往往是在亏钱</h2>
        <p>
          大多数投资者聊起一家公司，张口就问：“今年营收涨了 30% 吗？明年利润能翻倍吗？”
        </p>
        <p>
          但资本市场里最惨痛的亏损，恰恰来自那些<strong>营收连年猛涨、新厂开遍全国、最后股价却跌去八成</strong>的“扩张狂魔”。
        </p>
        <p>
          原因用大白话一秒就能说透：假设市场平均要求 <code>10%</code> 的年回报（WACC = 10%），而你新开一家奶茶店一年只能赚回 <code>6%</code>（ROIC = 6%）。
        </p>
        <p>
          如果你硬要把赚到的现金全砸进去按 <code>12%</code> 疯狂扩店，每一块钱投进去在市场眼里只值 6 毛钱——你扩得越快，帮股东毁掉的财富就越多！
        </p>
        <ul>
          <li>
            <strong>投入资本回报率（ROIC = NOPAT ÷ 投入资本）：</strong>其中 <strong>NOPAT</strong> 是税后净营业利润（不扣利息的经营利润减税），<strong>IC₀</strong> 是期初投入资本（股东与债主投进去的全部本钱）。ROIC 衡量每 100 块总本金一年能赚回多少税后经营回报。
          </li>
          <li>
            <strong>经济利润（EVA = (ROIC − WACC) × 投入资本）：</strong>扣除全部资金机会成本之后，公司今年真正“净赚出来”的超额财富。
          </li>
          <li>
            <strong>护城河（Economic Moat）的数学定义：</strong>能让公司在长达十年以上的时间里稳稳守住 <code>ROIC &gt; WACC</code> 正利差的结构性壁垒（品牌、网络效应、成本优势或转换成本）。
          </li>
        </ul>
      </section>

      <section className="lesson-section">
        <h2>2. 动手实验：两阶段 ROIC vs WACC 价值毁灭与复利模拟器</h2>
        <p>
          下面的模拟器采用严格的两阶段内生再投资引擎（一阶段允许高增长，终值期收敛于稳态），并实时校验现金流与经济利润 EVA 的精确守恒。
        </p>
        <ol>
          <li>
            <strong>目睹“增长毁灭价值”：</strong>默认状态是 <code>ROIC = 6% &lt; WACC = 10%</code>、一阶段增速 <code>12%</code>——注意图 A 里红色曲线一路向下倾斜，且 <code>EV/IC₀</code> 远低于 <code>1.0x</code>！
          </li>
          <li>
            <strong>验证“零护城河平线”：</strong>点击「零护城河对照组 (ROIC ≡ WACC)」，再怎么上下拖动增长率 <code>g₁</code>，企业价值始终纹丝不动恒等于投入本金 <code>$1,000M</code>（<code>1.00x</code>）。
          </li>
          <li>
            <strong>重建护城河通关：</strong>把一阶段与稳态 ROIC 提升至显著跑赢 WACC（<code>≥ WACC+3% / +2%</code>），看着累计 EVA 转正、<code>EV/IC₀ ≥ 1.35x</code>！
          </li>
        </ol>

        <Sim09RoicMoat />
      </section>

      <section className="lesson-section">
        <h2>3. 算对 ROIC 的三个“照妖镜”调整与历史警钟</h2>
        <p>
          很多公司账面看起来 ROIC 很高，其实只是把重资产和研发费用“藏在了利润表或表外”。Damodaran 强制要求做三项还原：
        </p>
        <div className="compare-grid">
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-primary)' }}>1. 经营租赁必须还原进资本</h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              服装零售商 <strong>The Gap (2003)</strong> 原本表观资本回报（ROC，即投入资本回报率 ROIC）高达 <code>12.90%</code>；一旦把表外店铺租约（<code>+$4,397M</code>）还原进投入资本，真实 ROC 立刻被打回原形至 <strong>9.30%</strong>。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-positive)' }}>2. 研发支出（R&amp;D）资本化</h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              <strong>欧莱雅（L&apos;Oréal）</strong>把历年研发重算为长期资产后，账面权益从 <code>€3,768M</code> 加上 <code>€2,914M</code> 跃升至 <strong>€6,682M</strong>，从而防止轻资产幻觉虚高回报率。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-warning)' }}>3. 收购并购也是再投资</h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              靠不停高价买对手换来的增长（如 Cisco 加上并购后真实再投资暴增至 <code>38 倍</code>），必须把商誉和收购价全算进分母，否则分母太小会严重高估 ROIC。
            </p>
          </div>
        </div>

        <CalloutBox kind="case" title="经典算例与行业教训：Damodaran $1,000 → $714 与航空业诅咒">
          <p>
            <strong>Damodaran 经典数学实证：</strong>假设第 6 年起税后营业利润 <code>NOPAT = $100</code>、<code>WACC = 10%</code>、永续增速 <code>g = 3%</code>。
          </p>
          <p>
            如果公司稳态资本回报率 <code>ROC = 10%</code>，那它和零增长一模一样，值 <strong>$1,000</strong>；一旦 <code>ROC = 6% &lt; WACC</code>，强行按 <code>3%</code> 扩张必须每年拿走一半利润去填低效窟窿，终值直接被活活毁灭到 <strong>$714.29</strong>！
          </p>
          <p>
            <strong>现实里的“无护城河增长”：</strong>全球传统航空业与重资本大宗商品常年陷入价格战，2020 年全美航空业 ROE 跌至 <code>-47.03%</code>，无数老牌巨头靠举债买飞机扩张版图，最终在周期寒冬里把股东本金亏光。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="反洗脑边界：小心 IRR 陷阱 &amp; 边际增量 ROIC 才是未来">
          <p>
            <strong>边界一：项目评估看 NPV 胜过看 IRR。</strong>先搞懂两个常见工具：<strong>净现值（NPV）</strong>是“未来全部现金流折现总和 − 今天投出去的本钱”，直接算项目净赚多少钱；<strong>内部收益率（IRR）</strong>是“让项目刚好保本（NPV = 0）的临界年化收益率”。
          </p>
          <p>
            OpenStax 教材指出：像奥运场馆这种 <code>-$350M / +$950M / -$620M</code> 先赔后赚再花钱拆除的项目，因为现金流正负号反转两次，会算出<strong>两个矛盾的 IRR</strong>；而且投 $100 赚 100%（高 IRR）在绝对财富上也远不如投 $10,000 赚 30%（高 NPV）。
          </p>
          <p>
            <strong>边界二：历史高 ROIC 不代表新项目也有高 ROIC。</strong>老业务（如传统搜索引擎或核心单品）可以维持 40% 回报，但公司跨界烧钱投的新业务如果只能赚 5%，照样是在毁灭新增现金流。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '两阶段 ROIC 价值驱动模型与 EVA 严格守恒恒等式',
      kind: '会计/数学恒等式与央行硬机制',
      formula:
        'Reinvestment_t = NOPAT_t × (g / ROIC) = IC_{t-1} × g\nFCF_t = NOPAT_t − Reinvestment_t,   EVA_t = (ROIC − WACC) × IC_{t-1}\nEV_0 = PV(Stage-1 FCF) + PV(Terminal Value) ≡ IC_0 + PV(Stage-1 EVA) + PV(Terminal EVA)',
      summary:
        '企业价值既可以表达为未来自由现金流的现值，也可以在代数上完全等价地拆解为“期初投入资本 IC_0 + 全部未来经济利润 EVA 的现值”。该恒等式直接证明：当 ROIC === WACC 时，EVA 恒为零，EV_0 严格等于 IC_0，与增速 g 毫无关系。',
      assumptions:
        '一阶段允许有限年期的高增速 g_1 > WACC（无奇异点），终值期要求稳态 g_terminal < WACC 且 ROIC_terminal > 0，再投资均按期初投入资本增量计提。',
      boundaries:
        '历史账面投入资本可能受历史通货膨胀、激进并购商誉或未资本化研发扭曲，必须先做租赁与研发资本化还原后再计算真实 ROIC。',
      citations: ['[DCF1, p.161-190, p.205-210]'],
    },
    {
      title: 'Damodaran ROC < WACC 增长毁灭价值基准算例与资本调整实证',
      kind: '会计/数学恒等式与央行硬机制',
      formula:
        '基准条件：NOPAT = $100, WACC = 10%, g = 3%\nROC = 10% ⇒ TV = $100×(1−0.3)/0.07 = $1,000 | ROC = 6% ⇒ TV = $100×(1−0.5)/0.07 = $714.29 (−$285.71 毁灭)',
      summary:
        '精确代数算例揭露了“高增长一定高估值”的致命幻觉：当企业资本回报率低于资金成本时，扩张所需的再投资率（3%/6% = 50%）高于赚取的回报价值，导致增长越多估值越低；The Gap 还原 +$4,397M 经营租赁后 ROC 从 12.90% 降至 9.30%，欧莱雅还原研发后账面权益增至 €6,682M。',
      assumptions: '稳态永续再投资与资本成本维持恒定，且不考虑期权或破产清算期权价值。',
      boundaries:
        '实际企业可分拆现有资产 ROIC 与边际增量资本回报（ROIC_marginal）：只要企业能及时停止低效扩张并把现金全部分红回购，老资产依然可以维持高估值。',
      citations: ['[DCF1, p.126-135, p.145, p.209]'],
    },
    {
      title: '资本预算中 NPV 与 IRR/PI 的冲突及多解边界',
      kind: '会计/数学恒等式与央行硬机制',
      formula:
        'NPV = Σ_{t=0}^n CF_t / (1 + r)^t,   PI = 1 + NPV / Initial Investment\n非常规现金流示例（奥运场馆）：[-$350M, +$950M, -$620M] ⇒ 出现两个正的 IRR 解',
      summary:
        '独立项目 NPV > 0 与 ROIC > WACC 一脉相承；互斥项目决策必须选 NPV 最高者而非 IRR 最高者，因为 IRR 忽略体量规模差异且隐含“中途回收现金能按高 IRR 继续复利”的虚幻假设（MIRR 通过按 WACC 复利终值修复该缺陷）；资本受限下则按盈利指数 PI 从高到低组合排序。',
      assumptions: '各互斥项目风险等级匹配对应折现率 WACC，且现金流估算准确。',
      boundaries:
        '当现金流正负号改变超过一次时（如矿山开采后复垦支出、大型赛事拆建），IRR 方程可能出现多个根或无实数根，此时 IRR 彻底失效。',
      citations: ['[OPF, p.486-501]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-roic-equals-wacc',
      prompt:
        '假设一家零售公司目前的资本成本 WACC 是 10%，而无论它开多少家新店，每家店投入资本的税后回报率 ROIC 也恰好只有 10%。如果管理层宣布把未来 5 年的扩张增速从 0% 猛提至 15%，公司内在企业价值会怎样变化？',
      options: [
        '一定会大幅暴涨，因为增速从 0% 变成了 15%',
        '严格保持不变（EV 始终等于期初投入资本 IC₀），因为多赚的 10% 利润刚好只够支付 10% 的资本成本，超额经济利润 EVA 永远为零',
        '一定会暴跌一半，因为只要扩张就亏钱',
        '取决于公司把会计准则选成 GAAP 还是 IFRS',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '这就是最普遍的增长幻觉！没有 ROIC > WACC 的正利差支撑，高速扩张需要把赚来的利润拿去再投资，结果和把钱分给股东去买同等 10% 风险资产一模一样。',
        2: '只有当 ROIC 严格低于 WACC（比如 6% < 10%）时，扩张才会毁灭价值；等于 WACC 时恰好不赚不赔。',
        3: '经济现金流与 EVA 守恒不受记账标签影响。',
      },
      intuitionExplanation:
        '如果市场要求 10% 的最低回报，而你辛辛苦苦新开一家店也刚好只赚 10%，那你等于白忙活一场——给股东创造的超额经济利润 EVA = (10% - 10%) × 资本 = 0。不管把盘子做多大，价值都纹丝不动！',
    },
    {
      id: 'q2-damodaran-714',
      prompt:
        '在 Damodaran 的经典算例中，第 6 年起 NOPAT = $100、WACC = 10%：如果公司不增长（g = 0%），终值为 $1,000；但如果公司稳态资本回报率 ROC 只有 6%（低于 WACC 10%），管理层却强行维持 3% 的永续增长，结果终值变成了多少？',
      options: [
        '涨到 $1,428，因为有 3% 增长总比不增长好',
        '不变，依然是 $1,000',
        '惨跌至 $714.29，强行增长反而活活毁灭了 -$285.71 的公司价值',
        '变成无穷大，因为 g = 3% 触发了奇异点',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '恰恰算反！为了买来这 3% 增长，需要再投资 g/ROC = 3%/6% = 50% 的利润，自由现金流从 $100 砍半到 $50，按 (10%-3%)=7% 折现仅值 $50 ÷ 0.07 = $714.29！',
        1: '只有当 ROC = 10% 时才会保持 $1,000 不变。',
        3: '10% > 3%，分母是 +7%，没有触发奇异点。',
      },
      intuitionExplanation:
        '把 10 块钱本钱强行锁进一个每年只赚 6 毛、市场却要求赚 1 块的烂生意里，当然只值 6 块钱！这就是为什么成熟期行业一旦丧失护城河，最明智的资本配置不是硬扩产，而是停下低效 CapEx、把现金通过分红和回购还给股东。',
    },
    {
      id: 'q3-gap-lease-roic',
      prompt:
        '服装零售商 The Gap（2003）表面资产负债表上债务很少、资本回报率高达 12.90%。但估值师把它的门店长期经营租赁承诺资本化还原后，为什么资本回报率跌到了 9.30%？',
      options: [
        '因为经营租赁本质上就是“分期买下门店使用权”的隐藏债务，还原这 $4,397M 资产与负债后，投入资本分母大幅变大，戳穿了原本虚高的轻资产回报假象',
        '因为门店房租不需要付钱，还原只是为了惩罚企业',
        '因为 The Gap 当年突然卖掉了所有仓库',
        '因为经营租赁还原会永久减少公司的实际现金流',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '门店租约是要刚性付多年租金的，经济实质与借债买店高度相似。',
        2: '不是卖掉仓库，而是把长期合同里隐含的“租赁资产与租赁负债”从表外搬回表内。',
        3: '会计口径还原不改变已经发生或未来的真实营运现金流，它改变的是资本结构与分母投入资本 IC，从而让跨公司对比公平。',
      },
      intuitionExplanation:
        '好比一家航空公司买飞机记在资产里，另一家全部租飞机藏在表外。如果不把租飞机的长期承诺还原成“投入资本”，租飞机那家的 ROIC 就会看起来高得离谱——这正是 The Gap 案例要防范的“表外轻资产假象”。',
    },
    {
      id: 'q4-irr-vs-npv',
      prompt:
        '某市政府评估两个互斥的大型基建方案，其中方案 X（奥运场馆）现金流为：第 0 年投入 -$350M，第 1 年运营赚 +$950M，第 2 年赛后拆除花费 -$620M。财务总监只看 IRR 指标来做决策，会遇到什么麻烦？',
      options: [
        '只要现金流正负号发生两次反转，IRR 方程就会算出两个截然不同的正 IRR，且 IRR 会误以为中间赚到的钱能按高 IRR 继续复利、还忽视项目绝对体量差异——必须以净现值 NPV 为最高准绳',
        '没有任何麻烦，IRR 永远比 NPV 更可靠、绝对唯一',
        '因为第 2 年有现金流出，所以这个项目的 NPV 也算不出来',
        'IRR 会自动按盈利指数 PI 从小到大排序',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '只要现金流出现“负 → 正 → 负”两次变号，多项式方程就可能产生多个正实根，根本不知道该听哪个 IRR 的！',
        2: 'NPV 只是把每期现金流按固定 WACC 折现相加，无论现金流正负号变多少次，NPV 永远唯一且精确！',
        3: 'IRR 和 PI 是两个不同指标；资金受限时应按 PI = 1 + NPV / I_0 从高到低组合。',
      },
      intuitionExplanation:
        '记住资本预算第一铁律：NPV 直接衡量给股东口袋里净增加了多少真金白银（绝对金额），永远唯一且忠实；IRR 只是百分比，遇到先赚后赔的现金流（如矿山复垦、赛后拆除）就会精神分裂出两个答案，互斥比较时还会被小额高比例项目带偏！',
    },
  ],
};
