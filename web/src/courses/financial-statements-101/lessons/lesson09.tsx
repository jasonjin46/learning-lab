import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim09RoicMoat } from '../components/Sim09RoicMoat';

export const lesson09: LessonDefinition = {
  id: 'lesson-09-roic-moat',
  number: 9,
  shortTitle: '资本配置与护城河 ROIC',
  title: '第 9 课：资本配置与护城河——ROIC 与 WACC 的价值分水岭',
  tagline:
    '若新增项目回报率低于资本成本，营收扩张越快，企业内在价值萎缩得越快。',
  estimatedMinutes: 16,
  coreTakeaway:
    '增长本身不自动创造价值，决定股东财富增减的是投入资本回报率（ROIC）与资本成本（WACC）的利差：ROIC ≡ WACC 时增速对企业价值毫无贡献；ROIC < WACC 时，高增长所需的再投资会持续毁灭企业价值。',
  visualMode: 'interactive',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 增长创造价值的前提：ROIC 必须高于 WACC</h2>
        <p>
          市场常把高营收增速等同于高质量公司，但不少连年扩张、产能翻倍的企业最终却让股东长期亏损。原因在于资本配置的底层算术：若资本市场要求 <code>10%</code> 的年回报（<code>WACC = 10%</code>），而新投项目每年只能赚回 <code>6%</code>（<code>ROIC = 6%</code>），那么每砸进 1 元再投资在市场上仅值 0.6 元——扩张速度越快，毁灭的股东财富越多。
        </p>
        <ul>
          <li>
            <strong>投入资本回报率（ROIC = NOPAT ÷ IC₀）：</strong>以税后净营业利润 <strong>NOPAT</strong> 除以期初投入资本 <strong>IC₀</strong>——即股东与债权人投入的全部经营本金，衡量每百元总资本的税后经营回报。
          </li>
          <li>
            <strong>经济利润（EVA = (ROIC − WACC) × IC₀）：</strong>扣除全部资本机会成本后，企业当期净创造的超额经济价值。
          </li>
          <li>
            <strong>护城河的数学定义：</strong>能够支撑企业在十年以上周期内维持 <code>ROIC &gt; WACC</code> 正利差的结构性壁垒，包括品牌定价权、网络效应、规模成本优势或高转换成本。
          </li>
        </ul>
      </section>

      <section className="lesson-section">
        <h2>2. 互动模拟：两阶段 ROIC vs WACC 价值模拟与 EVA 守恒</h2>
        <p>
          调节投入资本回报率与增速，观察 ROIC 低于、等于、高于 WACC 时企业价值曲线的三种走向。
        </p>

        <Sim09RoicMoat />
      </section>

      <section className="lesson-section">
        <h2>3. 投入资本的三项口径还原与资本预算边界</h2>
        <p>
          若将长期租约、研发支出或并购对价留在投入资本分母之外，账面 ROIC 会系统性虚高。Damodaran 要求核算前完成三项还原：
        </p>
        <div className="compare-grid">
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-primary)' }}>1. 经营租赁还原进资本</h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              <strong>The Gap（2003）</strong>表观资本回报率（ROC）为 <code>12.90%</code>；将 <code>+$4,397M</code> 门店租约还原进投入资本后，真实 ROC 下修至 <strong>9.30%</strong>。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-positive)' }}>2. 研发支出（R&amp;D）资本化</h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              <strong>欧莱雅（L&apos;Oréal）</strong>将历年研发还原为长期资产后，账面权益由 <code>€3,768M</code> 增至 <strong>€6,682M</strong>，消除了轻资产错觉。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-warning)' }}>3. 并购对价计入再投资</h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              依赖连续收购扩张的企业，如思科计入并购后净再投资增至 <code>38 倍</code>，必须把收购对价与商誉全额计入投入资本分母。
            </p>
          </div>
        </div>

        <CalloutBox kind="case" title="算例实证与行业教训：ROC < WACC 毁灭价值">
          <p>
            在 Damodaran 的基准算例中，假定第 6 年起 <code>NOPAT = $100</code>、<code>WACC = 10%</code>、永续增速 <code>g = 3%</code>。若稳态资本回报率 <code>ROC = 10%</code>，其终值与零增长完全相同，严格等于 <strong>$1,000</strong>。
          </p>
          <p>
            但若 <code>ROC = 6% &lt; WACC</code>，强行维持 3% 增长须将一半利润（<code>3% ÷ 6% = 50%</code>）投入低回报扩张，自由现金流折半为 $50，终值骤降至 <strong>$714.29</strong>——增长本身反而摧毁了 <code>-$285.71</code> 价值。
          </p>
          <p>
            全球传统航空业长期受困于低回报价格战，2020 年全美航空业 ROE 更跌至 <code>-47.03%</code>，正是无护城河重资本扩张侵蚀股东价值的典型写照。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="决策边界：NPV 优先于 IRR，且未来取决于边际 ROIC">
          <p>
            <strong>净现值（NPV）</strong>衡量未来现金流现值扣除初始投资后的绝对净增值；<strong>内部收益率（IRR）</strong>则是使 NPV 归零的临界折现率。
          </p>
          <p>
            对于现金流正负号反转两次的项目——例如教材奥运场馆的 <code>-$350M / +$950M / -$620M</code>——IRR 方程会产生<strong>两个矛盾的正实根</strong>，且 IRR 忽视项目体量差异，互斥决策应以 NPV 为最高准绳。
          </p>
          <p>
            此外，历史高 ROIC 并不保证新增资本拥有同等回报：老业务即便维持 40% 回报，跨界投入仅赚 5% 的新项目依然会拖累整体增量价值。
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
        '某零售企业资本成本 WACC 为 10%，每家新店的税后投入资本回报率 ROIC 也恰好为 10%。若管理层将未来 5 年扩张增速从 0% 提至 15%，企业内在价值如何变化？',
      options: [
        '显著上升，因为营收增速由 0% 提至 15%',
        '严格保持不变（EV 恒等于期初投入资本 IC₀），因为新增 10% 回报仅刚好覆盖 10% 资本成本，超额经济利润 EVA 恒为零',
        '价值腰斩，因为任何扩张都消耗现金',
        '取决于报表采用 GAAP 还是 IFRS',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '缺乏 ROIC > WACC 正利差时，扩张所需的再投资恰好抵消新增现金流现值，不产生超额财富。',
        2: '仅当 ROIC 严格低于 WACC 时扩张才毁灭价值；两者相等时价值中性。',
        3: '经济现金流与 EVA 守恒不受会计准则标签影响。',
      },
      intuitionExplanation:
        '依据 EV₀ ≡ IC₀ + PV(EVA)，当 ROIC ≡ WACC 时各期 EVA 恒为零，无论增速多高，内在企业价值始终等于期初投入资本。',
    },
    {
      id: 'q2-damodaran-714',
      prompt:
        '在 Damodaran 算例中，第 6 年起 NOPAT = $100、WACC = 10%：零增长时终值为 $1,000；若稳态 ROC 仅 6%（低于 WACC），管理层却强行维持 3% 永续增长，终值变为多少？',
      options: [
        '升至 $1,428，因为 3% 增长优于零增长',
        '保持 $1,000 不变',
        '降至 $714.29，低回报扩张反而毁灭了 -$285.71 价值',
        '发散至无穷大，因为 g = 3% 触发奇异点',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '维持 3% 增长需再投资 g/ROC = 3%/6% = 50% 利润，自由现金流缩水至 $50，按 (10%−3%) 折现得 $50 ÷ 0.07 = $714.29。',
        1: '只有当 ROC = 10% 时终值才维持 $1,000 不变。',
        3: 'WACC (10%) 严格大于 g (3%)，分母为正，未触发发散。',
      },
      intuitionExplanation:
        '将资金持续锁入回报率低于资本成本的业务，每一元再投资的现值均不足一元；成熟低回报企业更明智的选择是缩减低效 CapEx 并通过分红回购返还现金。',
    },
    {
      id: 'q3-gap-lease-roic',
      prompt:
        '服装零售商 The Gap（2003）账面债务较少、表观资本回报率达 12.90%。将门店长期经营租赁承诺资本化还原后，为何其资本回报率降至 9.30%？',
      options: [
        '长期经营租约经济上等同于隐性债务，还原 +$4,397M 租赁资产与负债扩大了投入资本分母，修正了虚高的轻资产回报',
        '门店租金本无需支付，还原只是惩罚性调整',
        'The Gap 当年出售了全部仓库',
        '经营租赁还原永久减少了公司实际现金流',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '门店长期租约构成多年刚性付款义务，经济实质与举债购置相近。',
        2: '调整内容是将表外长期租约折现并入表内资产与负债，而非出售仓库。',
        3: '估值口径还原不改变实际营运现金流，而是拉平分母投入资本以实现跨公司可比性。',
      },
      intuitionExplanation:
        '不把表外长期租约还原为投入资本，租用资产的企业会比自购资产的企业显得 ROIC 虚高；The Gap 还原后分母扩大，真实回报率随之回归。',
    },
    {
      id: 'q4-irr-vs-npv',
      prompt:
        '评估互斥基建项目时，某奥运场馆现金流为：第 0 年 -$350M，第 1 年 +$950M，第 2 年拆除 -$620M。仅凭 IRR 决策会遭遇什么缺陷？',
      options: [
        '现金流正负号反转两次会导致 IRR 方程出现两个矛盾正实根，且 IRR 隐含按高利率再投资的假设并忽视绝对体量，互斥决策应以 NPV 为准绳',
        '没有缺陷，IRR 永远比 NPV 更可靠且唯一',
        '第 2 年出现负现金流会导致 NPV 同样无法计算',
        'IRR 会自动按盈利指数 PI 从小到大排序',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '现金流出现“负 → 正 → 负”两次变号时，多项式方程可产生多个正实根，IRR 无法给出唯一指引。',
        2: 'NPV 按固定折现率 WACC 逐期折现求和，无论现金流变号多少次，结果均唯一确定。',
        3: 'IRR 与 PI 属于不同指标；资本受限时应按盈利指数 PI = 1 + NPV / I₀ 排序组合。',
      },
      intuitionExplanation:
        'NPV 直接度量项目为股东创造的净现值金额，结果始终唯一；IRR 在非常规现金流下可能多解，互斥比选时也容易受小体量高比例项目误导。',
    },
  ],
};
