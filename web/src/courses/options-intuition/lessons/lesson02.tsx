import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim02IntrinsicAndParity } from '../components/Sim02IntrinsicAndParity';

export const lesson02: LessonDefinition = {
  id: 'lesson-02-intrinsic-parity',
  number: 2,
  shortTitle: '内在价值与平价铁律',
  title: '第 2 课：内在价值 vs 时间价值 & Put-Call Parity（平价铁律）',
  tagline: '期权价格由“现在立刻兑现值多少”和“未来还有多大想象空间”组成；而同一个行权价的 Call 和 Put 之间，横着一条谁也违背不了的物理等式。',
  estimatedMinutes: 15,
  coreTakeaway:
    '欧式 Put-Call Parity（C − P = S·e^(−qT) − K·e^(−rT)）完全不依赖任何波动率模型；一旦两边脱节，交易员就能通过“卖贵腿 + 买便宜腿 + 现货与现金对冲”零风险锁死确定差价——除非现实中的高额借券费或提前行权打破了无摩擦前提。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 把期权价格剥成两半：现在能吃到的 vs 未来可能发生的</h2>
        <p>
          假设一只股票现价 <strong>$100</strong>，你手里拿着一张行权价 <strong>$90</strong> 的看涨期权（Call），目前市场报价 <strong>$13</strong>。这 $13 块其实由完全不同的两块肉组成：
        </p>
        <ul>
          <li>
            <strong>内在价值（Intrinsic Value）：</strong>假设现在立刻行权能直接拿走多少钱？对于 Call 是 <code>max(S − K, 0) = $10</code>，对于 Put 是 <code>max(K − S, 0)</code>。这是实打实的“纸面折现”。
          </li>
          <li>
            <strong>时间价值（Time / Extrinsic Value）：</strong>总价减去内在价值剩下的部分，这里是 <code>$13 − $10 = $3</code>。它买的不是“现在”，而是<strong>到期前股价继续大涨、以及下跌时能弃权的“可能性溢价”</strong>。
          </li>
        </ul>

        <div className="compare-card" style={{ marginBottom: '1.1rem' }}>
          <strong style={{ fontSize: '0.92rem' }}>行话速查小卡片（30 秒搞懂 5 个高频词）</strong>
          <ul style={{ marginTop: '0.45rem', marginBottom: 0 }}>
            <li>
              <strong>实值 / 平值 / 虚值（ITM / ATM / OTM）：</strong>假如此刻立刻行权<strong>能直接赚到钱</strong>（Call 的 <code>S &gt; K</code>，或 Put 的 <code>S &lt; K</code>）叫<strong>实值（ITM）</strong>；现价贴着行权价（<code>S ≈ K</code>）叫<strong>平值（ATM）</strong>；现在行权<strong>一分不值</strong>（Call 的 <code>S &lt; K</code>，或 Put 的 <code>S &gt; K</code>）叫<strong>虚值（OTM）</strong>。
            </li>
            <li>
              <strong>欧式 vs 美式期权：</strong><strong>欧式（European）</strong>只能等到到期日当天才能行权；<strong>美式（American）</strong>在到期前的任何一天都可以随时提前行权。
            </li>
          </ul>
        </div>

        <CalloutBox kind="intuition" title="为什么平值附近时间价值最大？以及反直觉的“负时间价值”！">
          <p>
            当股价刚好卡在行权价附近（<code>S ≈ K</code>，平值 ATM）时，未来是涨是跌最悬念重重，所以时间价值达到巅峰。一旦变成深度实值或深度虚值，胜负几乎已定，时间价值就瘪了下去。
          </p>
          <p>
            但这里藏着一个连老手都会踩的冷知识：<strong>在正利率下，深度实值的欧式 Put 时间价值可以是负数！</strong>比如 <code>S=$65, K=$100, r=8%, T=1年, σ=15%</code> 时，即期内在价值是 <code>$35.00</code>，但因为欧式期权必须熬到 1 年后才能拿到那 $100 现金（损失了利息），期权理论市价只有 <code>$27.35</code>，时间价值变成 <code>-$7.65</code>！
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. Put-Call Parity：完全不用猜波动率的市场物理铁律</h2>
        <p>
          如果有人问：“同股票、同到期日、同行权价 <code>K=$100</code> 的欧式 Call 和 Put，价格之间有硬关系吗？”很多人以为必须算复杂的波动率模型。
        </p>
        <p>
          其实根本不用！诺贝尔奖得主 Robert Merton 用一个极简的“双胞胎魔术”就证明了：下面两套组合在到期那一天，<strong>无论股价涨成一万还是跌成一分，最终价值一模一样</strong>：
        </p>

        <div className="compare-grid">
          <div className="compare-card">
            <strong style={{ color: 'var(--accent-primary)' }}>组合 A（保底看涨组合）</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: 0, fontSize: '0.9rem' }}>
              买入 <strong>1 份欧式 Call</strong> + 银行存入现值 <strong>K·e^(−rT)</strong> 现金（其中 <code>r</code> 为年化无风险利率，到期刚好变成 $K 现金）。
              <br />
              • 若到期 <code>S_T &gt; K</code>：花 $K 现金行权买股，手里变成 <code>S_T</code>。<br />
              • 若到期 <code>S_T ≤ K</code>：不买股，手里留着 <code>K</code>。<br />
              结论：到期恒等于 <strong>max(S_T, K)</strong>。
            </p>
          </div>
          <div className="compare-card">
            <strong style={{ color: 'var(--accent-positive)' }}>组合 B（买股配保险组合）</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: 0, fontSize: '0.9rem' }}>
              买入 <strong>e^(−qT) 股股票</strong>（其中 <code>q</code> 为连续股息率，分红自动再投资后到期正好滚成整整 1 股 <code>S_T</code>；若不分红 <code>q = 0</code>，就是直接买 1 股）+ 买入 <strong>1 份欧式 Put</strong>。
              <br />
              • 若到期 <code>S_T &gt; K</code>：Put 作废，手里留着 <code>S_T</code>。<br />
              • 若到期 <code>S_T ≤ K</code>：行使 Put 按 $K 卖掉股票，手里变成 <code>K</code>。<br />
              结论：到期也恒等于 <strong>max(S_T, K)</strong>！
            </p>
          </div>
        </div>

        <p>
          既然到期结果 100% 相同，无套利铁律要求它们<strong>今天的建造价格必须相等</strong>：
          <code>C + K·e^(−rT) = S·e^(−qT) + P</code>，移项就是鼎鼎大名的 <strong>Put-Call Parity</strong>：<code>C − P = S·e^(−qT) − K·e^(−rT)</code>。
        </p>
      </section>

      <section className="lesson-section">
        <h2>3. 动手实验：拆解时间价值，亲自捕获一份无风险平价套利</h2>
        <p>
          在下方模拟器中，左半边让你切换 Call/Put 观察内在价值与时间价值（别忘了点一下右上角<strong>「深度实值欧式 Put 负时间价值」</strong>亲眼验证）；右半边则故意把 Call 报高了 <strong>+$2.50</strong>，请你找出精准的四腿对冲指令把无风险利润锁进兜里！
        </p>

        <Sim02IntrinsicAndParity />
      </section>

      <section className="lesson-section">
        <h2>4. 为什么书本上的“无风险套利”，在现实里有时抓不到？</h2>
        <CalloutBox kind="case" title="真实历史案例：2000 年 3Com/Palm 分拆狂热与逼空期的“借券费悬崖”">
          <p>
            2000 年 3 月互联网泡沫巅峰期，3Com 分拆上市子公司 Palm，1 股 3Com 隐含对应 1.5 股 Palm，但市场一度把 Palm 炒到母公司整体市值之上（按理卖空 Palm、买进 3Com 稳赚），却因为 <strong>Palm 融券极度稀缺、年化借券费率飙至数十个百分点且根本借不到券</strong>，导致价差持续数月无法被套利抹平。
          </p>
          <p>
            同一年间在大量难借股票（Hard-to-Borrow）的美股期权上，表面上看 <code>C − P</code> 大幅低于理论平价（Put 贵得离谱、Call 便宜得离谱），但想要“买 Call + 卖 Put + 卖空正股”套利的交易员却全部被挡在门外——因为卖空正股不仅要付天价借券费，监管规则还会冻结卖空所得现金使其无法全额生息。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="三条必须牢记的平价现实边界">
          <ul>
            <li>
              <strong>美式提前行权把等式变成不等式：</strong>个股美式期权随时可能被提前指派，平价等式退化为区间 <code>S − K ≤ C_amer − P_amer ≤ S − K·e^(−rT)</code>。
            </li>
            <li>
              <strong>卖空资金隔离与借券费：</strong>Merton (1971) 脚注 17–18 早就点破，反向套利（卖 Put + 买 Call + 卖空股票）一旦碰到资金冻结或高额借券成本，相当于给股票注入了“隐性负股息”，价差看似存在实则无利可图。
            </li>
            <li>
              <strong>加密衍生品的贴水隐含负利率：</strong>在 Deribit 熊市期货贴水（期货价 <code>F</code> 低于现货价 <code>S</code>，隐含利率为负）期间，同 <code>K</code> 下 Put 价格会显著高于按现货直觉估算的水平，这是合理的远期锚定而非免费套利。
            </li>
          </ul>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '欧式 Put-Call Parity（无股息与连续股息通用平价定理）',
      kind: '数学定理/交易所硬规则',
      formula:
        'C − P = S·e^(−qT) − K·e^(−rT) = e^(−rT)·(F − K)\n(其中远期价格 F = S·e^((r − q)T))',
      summary:
        '在无套利、无交易摩擦且借贷利率相同的市场中，买入 1 份欧式 Call 配 K·e^(−rT) 现金，与买入 e^(−qT) 股标的配 1 份欧式 Put，在到期日 T 的任意价格下终值恒等于 max(S_T, K)。该恒等式不依赖任何股价随机过程或波动率假设。',
      assumptions: '欧式行权（无提前行权）、无交易成本与买卖价差、无限制卖空且卖空资金按无风险利率 r 全额计息、到期前无离散不确定派息。',
      boundaries:
        '美式期权因存在提前行权权（尤其正利率下美式 Put），等式失效并退化为 Merton 不等式区间：S − K ≤ C_amer − P_amer ≤ S − K·e^(−rT)（无股息情形）。',
      citations: ['[Doc02-Merton71, p.37-47]', '[Doc01-MIT-BS, p.12]', '[Doc05-Deribit, L144-L157]'],
    },
    {
      title: '无分红欧式看涨永不提前行权 vs 深度实值欧式 Put 的“负时间价值”',
      kind: '数学定理/交易所硬规则',
      formula:
        'Call 下界: C ≥ max(0, S − K·e^(−rT)) > max(0, S − K)   (当 r > 0, T > 0, S > K)\nPut 表面时间价值: TV_put = P_euro − (K − S) = C_euro − K·(1 − e^(−rT))',
      summary:
        '因为推迟支付行权价 K 能省下利息 K·(1 − e^(−rT))，无分红美式 Call 的继续持有价值严格高于立即行权价值（永远“活着比死掉值钱”）。相反，欧式 Put 持有人被迫延迟收取现金 K，当标的极低（C_euro 趋近 0）且 r > 0 时，P_euro 趋近 K·e^(−rT) < K，导致其表面时间价值严格为负。',
      assumptions: '无分红标的资产（q = 0），无风险利率 r > 0，剩余期限 T > 0。',
      boundaries:
        '若股票在到期前派发高额股息，美式 Call 可能在除息前夕提前行权以获取股息；而美式 Put 即使在零股息下也会在深度实值时提前行权以早拿现金生息。',
      citations: ['[Doc02-Merton71, p.15-19, 41-47]', '[Doc03-CRR79, p.6-7]'],
    },
    {
      title: '卖空限制、借券费用与借贷利差导致的平价边界裂变',
      kind: '实战经验法则',
      formula:
        '含借贷利差与卖空摩擦时，单一平价线裂变为不可套利带（No-Arbitrage Band）',
      summary:
        '正向套利（卖 Call + 买 Put + 买正股）无需卖空正股，执行阻力极小；反向套利（买 Call + 卖 Put + 卖空正股）须承担卖空资金冻结损失与高额借券费，是现实市场“表面平价偏离”迟迟不被抹平的最主要原因。',
      assumptions: '真实券商融资融券与做市商盘口环境。',
      boundaries: '切勿在未确认融券可得性与借券费率前，仅凭软件提示“Put-Call Parity 价差”盲目执行反向套利。',
      citations: ['[Doc02-Merton71, p.39, 111]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-parity-arb-direction',
      prompt:
        '某无分红股票现价 S = $100，半年期（T = 0.5）无风险利率 r = 5%，所以 $100 行权价的折现现值 PV(K) = 100 × e^(-0.025) ≈ $97.53。此时市场上同到期、K = $100 的欧式 Call 报价 $8.50，欧式 Put 报价 $4.00（假设零手续费可自由卖空）。你应该怎么无风险套利？',
      options: [
        '市场上 C − P = $4.50，而理论差值 S − PV(K) = $2.47，说明 Call 贵了 $2.03：卖出 Call + 买入 Put + 买入 1 股正股 + 借入 $97.53 现金',
        '市场上 C − P = $4.50 高于 $2.47，说明 Call 更受欢迎，应该顺势买入 Call + 卖出 Put 追涨',
        '必须先预测股票未来半年波动率是 20% 还是 35%，才能判断哪边便宜',
        '买入 Call + 买入 Put 组成跨式组合，等大波动来临',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '套利永远是“卖高估的一边、买低估的一边”，顺势买入高估的 Call 会成为接盘侠！',
        2: 'Put-Call Parity 是模型无关（Model-Free）的硬恒等式，根本不需要知道真实或隐含波动率！',
        3: '买入双腿跨式暴露了巨额方向与波动率风险，不是无风险平价套利。',
      },
      intuitionExplanation:
        '口诀是“拆开比价、卖贵买便宜”：理论平价要求 C − P = $100 − $97.53 = $2.47，但市场上 C − P = $8.50 − $4.00 = $4.50，整整高出 $2.03！于是卖出贵的“Call − Put”（即卖 Call 买 Put），同时买入便宜的“现货 − 现金负债”（买 1 股正股 + 借入 $97.53），到期所有分支完全抵消，期初白赚 +$2.03 无风险现金。',
    },
    {
      id: 'q2-negative-time-value',
      prompt:
        '无风险利率 r = 8% 时，一只无分红股票跌到 $55，一张还有 1 年才到期的 $100 行权价欧式看跌期权（European Put）市价却只有 $40.20（低于它的即期内在价值 $45.00）。为什么时间价值会变成负数 -$4.80？',
      options: [
        '一定是交易所报价软件出了 Bug，期权时间价值在数学上永远不可能小于 0',
        '因为欧式期权不能提前行权，持有人被迫白等 1 年才拿到 $100 现金，白白损失了 1 年的无风险利息',
        '因为市场认为股票未来 1 年内绝对不可能再波动了',
        '因为卖方强制要求买家额外缴纳了 $4.80 利息',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '对于美式期权时间价值确实不能为负（否则立刻行权套利）；但欧式期权不能提前行权，深度实值 Put 在正利率下时间价值完全可以为负！',
        2: '哪怕股票还有波动率，只要暴跌机会有限而利息损失太大，总价依然会低于 K − S。',
        3: '期权买家只需付市场价格，没有额外付息，根源在于交割资金的时间贴现。',
      },
      intuitionExplanation:
        '假设股票跌到彻底归零（S = 0），1 年后你能确定拿到 $100，今天这笔钱只值 100·e^(-0.08) ≈ $92.31，绝对卖不到 $100！所以哪怕股价低至 $55，等待到期收取 $100 的折现损耗也压倒了微弱的波动期权溢价，让“期权价 − (K − S)”呈现负数。',
    },
    {
      id: 'q3-hard-to-borrow',
      prompt:
        '你在某只热门逼空妖股的期权链上，突然发现同一个行权价的“Put 比平价公式算出来的贵了整整 $3”，即 C − P 明显低于 S − PV(K)。你兴冲冲准备“买 Call + 卖 Put + 卖空正股”无风险套利，现实中最可能栽在哪个坑里？',
      options: [
        '股票上涨速度太快导致 Call 到期作废',
        '买 Call 加上卖 Put 无法合成一股多头股票',
        '现实中很难借到这只妖股去卖空，且高达数十甚至上百百分比的年化借券费与资金冻结会彻底吃光这 $3 价差',
        '交易所规定平价公式只适用于标普 500 指数，不适用于个股',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '如果不考虑融券限制，买 Call + 卖 Put + 空正股对冲后，股价涨跌两头完全抵消，不怕单边上涨。',
        1: '“买同 K 欧式 Call + 卖同 K 欧式 Put”的到期收益精确等于 S_T − K，正是合成远期多头。',
        3: '个股一样适用平价逻辑，只是受到“美式提前行权”和“融券借券摩擦”的现实约束。',
      },
      intuitionExplanation:
        'Merton 早在 1971 年就指出，反向平价套利依赖“无摩擦卖空正股并全额拿去生息”。当股票极难借券（Hard-to-Borrow）时，极高的借券费本质上等价于股票空头必须支付的额外持仓成本，迫使市场上 Call 看似打折、Put 看似昂贵——那不是白捡的套利，而是借券费的定价反映！',
    },
    {
      id: 'q4-american-call-early',
      prompt:
        '你手里有一张无分红股票的美式看涨期权（American Call），行权价 $80，距到期还有 6 个月，目前股价涨到 $120（内在价值 $40），市场报价 $42.50。此时你想获利了结，哪种做法在数学上几乎总是更划算？',
      options: [
        '直接在交易所按 $42.50 卖出平仓，而不是提前行权去换 $40 的纸面差价',
        '立刻通知券商提前行权，因为早拿股票早落袋为安',
        '两种做法得到的钱完全一模一样，随便选哪个都行',
        '必须立刻提前行权，否则 6 个月后利率上升会让你亏钱',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '提前行权你只能拿回 $120 − $80 = $40，等于亲手撕掉了市场还愿意给你付的 $2.50 时间价值（包含利率省息与下跌保险）！',
        2: '差了整整 $2.50！美式 Call 只要无分红，市场价永远严格高于即时行权内在价值。',
        3: '恰好相反，利率越高，推迟拿出 $80 现金买股省下的利息越多，Call 越值钱，越不该提前行权。',
      },
      intuitionExplanation:
        '记住期权交易的黄金口诀：“无分红的美式 Call 活着永远比死掉值钱”。提前行权等于白白把 $80 提前交给对方损失利息，同时扔掉了“万一半年内股价暴跌回 $60 还能反悔不买”的保险权，所以直接按市场价卖出平仓永远比提前行权多赚一笔时间价值！',
    },
  ],
};
