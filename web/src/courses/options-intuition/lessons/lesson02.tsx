import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig02IntrinsicAndParity } from '../components/Fig02IntrinsicAndParity';

export const lesson02: LessonDefinition = {
  id: 'lesson-02-intrinsic-parity',
  number: 2,
  shortTitle: '内在价值与平价关系',
  title: '第 2 课：内在价值、时间价值与 Put-Call Parity',
  tagline: '期权价格由即时行权价值与剩余波动溢价构成；同行权价的欧式 Call 与 Put 之间，由无套利条件锁定了严格等式。',
  estimatedMinutes: 15,
  coreTakeaway:
    '欧式 Put-Call Parity（C − P = S·e^(−qT) − K·e^(−rT)）不依赖任何波动率模型；两腿偏离即可用现货与现金合成无风险套利，前提是市场不存在提前行权与高额融券摩擦。',
  visualMode: 'diagram',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 拆解期权报价：内在价值与时间价值</h2>
        <p>
          假设股票现价 <strong>$100</strong>，一张行权价 <strong>$90</strong> 的 Call 市场报价 <strong>$13</strong>。这笔报价由两部分构成：
        </p>
        <ul>
          <li>
            <strong>内在价值（Intrinsic Value）：</strong>假设此刻立即行权可得的现金差额——Call 为 <code>max(S − K, 0) = $10</code>，Put 为 <code>max(K − S, 0)</code>。
          </li>
          <li>
            <strong>时间价值（Time Value）：</strong>市价扣除内在价值后的余量，即 <code>$13 − $10 = $3</code>，为到期前潜在有利波动与下行弃权保护定价。
          </li>
        </ul>

        <div className="compare-card" style={{ marginBottom: '1.1rem' }}>
          <strong style={{ fontSize: '0.92rem' }}>核心术语速览</strong>
          <ul style={{ marginTop: '0.45rem', marginBottom: 0 }}>
            <li>
              <strong>实值 / 平值 / 虚值（ITM / ATM / OTM）：</strong>内在价值为正称<strong>实值</strong>，现价贴近行权价（<code>S ≈ K</code>）称<strong>平值</strong>，立即行权无收益称<strong>虚值</strong>。
            </li>
            <li>
              <strong>欧式与美式：</strong><strong>欧式（European）</strong>仅可在到期日行权；<strong>美式（American）</strong>允许在到期前任意交易日提前行权。
            </li>
          </ul>
        </div>

        <CalloutBox kind="intuition" title="平值峰值与欧式 Put 的负时间价值">
          <p>
            股价接近行权价（<code>S ≈ K</code>）时，到期是否行权的不确定性最高，时间价值达到峰值；深入实值或虚值后，胜负趋明，时间价值迅速收窄。
          </p>
          <p>
            正利率环境下存在一个反直觉现象：<strong>深度实值的欧式 Put 时间价值可以为负</strong>。例如 <code>S=$65, K=$100, r=8%, T=1 年, σ=15%</code> 时，内在价值为 <code>$35.00</code>，但欧式持有人必须等待 1 年才能拿到 <code>$100</code> 现金并损失利息，理论市价仅 <code>$27.35</code>，时间价值为 <code>-$7.65</code>。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. Put-Call Parity：无模型依赖的静态无套利恒等式</h2>
        <p>
          同标的、同到期日、同行权价的欧式 Call 与 Put 之间，存在一条完全不依赖波动率假设的价格约束。Robert Merton 用两个到期收益恒等的组合直接给出证明：
        </p>

        <div className="compare-grid">
          <div className="compare-card">
            <strong style={{ color: 'var(--accent-primary)' }}>组合 A：Call + 折现现金</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: 0, fontSize: '0.9rem' }}>
              买入 <strong>1 份欧式 Call</strong>，同时存入现金 <strong>K·e^(−rT)</strong>——按无风险利率 <code>r</code> 计息，到期恰为 <code>$K</code>。
              <br />
              • 若 <code>S_T &gt; K</code>：支付 <code>$K</code> 行权，终值为 <code>S_T</code>。<br />
              • 若 <code>S_T ≤ K</code>：放弃行权保留现金，终值为 <code>K</code>。<br />
              到期终值恒等于 <strong>max(S_T, K)</strong>。
            </p>
          </div>
          <div className="compare-card">
            <strong style={{ color: 'var(--accent-positive)' }}>组合 B：标的现货 + Put</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: 0, fontSize: '0.9rem' }}>
              买入 <strong>e^(−qT) 股标的</strong>与 <strong>1 份欧式 Put</strong>——连续股息率 <code>q</code> 再投资后到期恰成 1 股，无分红时直接买 1 股。
              <br />
              • 若 <code>S_T &gt; K</code>：Put 作废，终值为 <code>S_T</code>。<br />
              • 若 <code>S_T ≤ K</code>：行使 Put 按 <code>$K</code> 卖出，终值为 <code>K</code>。<br />
              到期终值同样恒等于 <strong>max(S_T, K)</strong>。
            </p>
          </div>
        </div>

        <p>
          到期现金流在任何价格下都完全一致，无套利原则要求两者今日建造成本相等：
          <code>C + K·e^(−rT) = S·e^(−qT) + P</code>，整理即得 <strong>Put-Call Parity</strong>：<code>C − P = S·e^(−qT) − K·e^(−rT)</code>。
        </p>
      </section>

      <section className="lesson-section">
        <h2>3. 图解：内在价值/时间价值分解与无套利平价天平</h2>
        <p>
          第一张图对比欧式 Call 的平值时间价值峰值与正利率下深实值欧式 Put 的负时间价值区；第二张图拆解看涨-看跌平价的合成复制天平。
        </p>

        <Fig02IntrinsicAndParity />
      </section>

      <section className="lesson-section">
        <h2>4. 现实摩擦：平价偏离为何有时无法套利？</h2>
        <CalloutBox kind="case" title="真实历史案例：2000 年 3Com/Palm 分拆与难借股平价偏离">
          <p>
            2000 年 3 月互联网泡沫顶峰，3Com 分拆子公司 Palm 上市，每股 3Com 隐含对应 1.5 股 Palm，但 Palm 市值一度高于母公司整体市值。市场未能迅速抹平价差，核心障碍在于 <strong>Palm 融券极度稀缺，年化借券费率飙升至数十个百分点</strong>，套利盘无法有效卖空。
          </p>
          <p>
            同类摩擦也反复出现在美股难借标的（Hard-to-Borrow）的期权链上：盘面看似 <code>C − P</code> 远低于理论平价，但执行“买 Call + 卖 Put + 卖空正股”的反向套利须承担高额借券费，且卖空所得现金常被冻结而无法全额生息。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="平价恒等式的三条现实边界">
          <ul>
            <li>
              <strong>美式提前行权：</strong>个股美式期权存在提前指派可能，等式退化为 Merton 不等式区间 <code>S − K ≤ C_amer − P_amer ≤ S − K·e^(−rT)</code>。
            </li>
            <li>
              <strong>卖空限制与借券费：</strong>Merton（1971）脚注 17–18 指出，反向套利若面临资金冻结或高借券费，相当于引入隐性负股息，表面价差往往无法转化为真实套利。
            </li>
            <li>
              <strong>期货贴水与负隐含利率：</strong>Deribit 熊市期货贴水时远期价 <code>F</code> 低于现货价 <code>S</code>，同 <code>K</code> 下 Put 相对现货偏贵，属于合理的远期锚定而非定价错误。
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
        '某无分红股票现价 S = $100，半年期（T = 0.5）无风险利率 r = 5%，行权价 $100 的现值 PV(K) = 100 × e^(-0.025) ≈ $97.53。市场上同到期、K = $100 的欧式 Call 报价 $8.50，欧式 Put 报价 $4.00（假设无摩擦可自由卖空）。应如何构建无风险套利？',
      options: [
        '市场上 C − P = $4.50，而理论差值 S − PV(K) = $2.47，说明 Call 相对高估 $2.03：卖出 Call + 买入 Put + 买入 1 股正股 + 借入 $97.53 现金',
        '市场上 C − P = $4.50 高于 $2.47，说明 Call 更受市场追捧，应买入 Call + 卖出 Put 顺势追涨',
        '必须先预测股票未来半年波动率，才能判断哪一腿被低估',
        '同时买入 Call 与买入 Put 组成跨式组合，等待大幅波动',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '套利原则是卖出高估端、买入低估端；追买高估的 Call 只会承受确定性溢价损失。',
        2: 'Put-Call Parity 是模型无关的无套利恒等式，无需估计波动率。',
        3: '买入跨式暴露于波动率与时间损耗风险，并非无风险平价套利。',
      },
      intuitionExplanation:
        '理论平价要求 C − P = $100 − $97.53 = $2.47，市场实际报价差为 $8.50 − $4.00 = $4.50，高出 $2.03。卖出高估的“Call − Put”（卖 Call 买 Put），同时买入低估的“现货 − 现值负债”（买 1 股 + 借入 $97.53），到期各分支完全抵消，期初锁定 +$2.03 确定收益。',
    },
    {
      id: 'q2-negative-time-value',
      prompt:
        '无风险利率 r = 8% 时，某无分红股票跌至 $55，一张 1 年后到期的 $100 行权价欧式看跌期权市价仅 $40.20（低于即期内在价值 $45.00）。为什么时间价值会出现 -$4.80 的负值？',
      options: [
        '行情系统报价错误，期权时间价值在数学上不可能小于 0',
        '因为欧式期权不能提前行权，持有人被迫等待 1 年才收到 $100 现金，损失了 1 年无风险利息',
        '因为市场认为股票未来 1 年内绝对不会再波动',
        '因为卖方要求买方额外缴纳了 $4.80 利息',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '美式期权时间价值确实不能为负（否则立即行权即可套利），但欧式期权无法提前行权，正利率下深度实值 Put 完全可能出现负时间价值。',
        2: '即便仍有波动率，只要继续下跌空间有限而资金贴现损失更大，总价仍会低于 K − S。',
        3: '买方只需支付市价，负时间价值源于延迟收取行权金的折现损耗。',
      },
      intuitionExplanation:
        '即便股价归零，1 年后确定到手的 $100 今日现值也只有 100·e^(-0.08) ≈ $92.31。当股价跌至 $55 时，延迟收款的利息折现损耗压过了微弱的波动价值，使市价低于 K − S。',
    },
    {
      id: 'q3-hard-to-borrow',
      prompt:
        '某热门股票期权链上，同行权价的 C − P 明显低于 S − PV(K)（Put 相对昂贵 $3）。若尝试通过“买 Call + 卖 Put + 卖空正股”执行无风险套利，现实中最常见的障碍是什么？',
      options: [
        '股票上涨过快导致 Call 到期作废',
        '买 Call 加卖 Put 无法合成 1 股正股多头',
        '该股票极难融券，高昂的年化借券费与卖空资金冻结会吞噬全部 $3 价差',
        '交易所规定平价公式只适用于标普 500 指数，不适用于个股',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '在无融券限制前提下，买 Call + 卖 Put + 空正股已完全抵消方向敞口，不惧单边上涨。',
        1: '买同 K 欧式 Call 加卖同 K 欧式 Put 的到期收益严格等于 S_T − K，即合成远期多头。',
        3: '平价逻辑同样适用于个股，只是会受到美式提前行权与融券成本的现实约束。',
      },
      intuitionExplanation:
        'Merton（1971）指出反向平价套利依赖无摩擦卖空及卖空资金全额计息。难借股票的高额借券费等价于空头持仓成本，迫使盘面表现为 Put 偏贵、Call 偏便宜，这是融券成本的定价反映而非免费套利。',
    },
    {
      id: 'q4-american-call-early',
      prompt:
        '你持有无分红股票的美式看涨期权（K = $80，剩余 6 个月），当前股价涨至 $120（内在价值 $40），期权市价 $42.50。此时若想了结头寸，哪种做法在数学上更优？',
      options: [
        '直接在二级市场按 $42.50 卖出平仓，而不是提前行权换取 $40 差价',
        '立即通知券商提前行权，提前拿到股票落袋为安',
        '两种做法得到的现金完全一致，没有区别',
        '必须立即提前行权，否则 6 个月后利率上升会造成亏损',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '提前行权只得 $120 − $80 = $40，等于主动放弃市场愿意支付的 $2.50 时间价值。',
        2: '两者相差 $2.50；无分红美式 Call 的市场继续持有价值严格高于即时行权价值。',
        3: '利率上升时，推迟支付 $80 行权款省下的利息更多，反而会推高 Call 价格。',
      },
      intuitionExplanation:
        '无分红美式 Call 提前行权等于同时放弃两项权益：一是推迟支付 $80 所节省的利息，二是未来 6 个月标的跌破 $80 时的弃权保护。因此直接按市价卖出平仓始终优于提前行权。',
    },
  ],
};
