import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig07CreditCycle } from '../components/Fig07CreditCycle';
import { FED_STABILITY_VULNERABILITIES } from '../math/creditCycle';

export const lesson07: LessonDefinition = {
  id: 'lesson-07-credit-cycle',
  number: 7,
  shortTitle: '信用周期与去杠杆',
  title: '第 7 课：信用周期——顺周期扩张与债务通缩陷阱',
  tagline:
    '个体缩减支出偿还债务是理性自救，但当全社会同步缩表还债时，广义货币与名义收入同步萎缩，反而令杠杆率难以回落。',
  estimatedMinutes: 17,
  visualMode: 'diagram',
  coreTakeaway:
    '商业银行放贷创造广义货币、还贷销毁广义货币；繁荣期全体同步扩张使单行准备金约束失灵，而在加息引爆偿债负担率（DSR）后，全社会集体还债会令收入与债务同步塌缩，形成通缩去杠杆死锁。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 内生信贷扩张与繁荣期的“风险错觉”</h2>
        <p>
          如第 1 课复式记账所示，商业银行发放贷款会即时创造等额新存款（广义货币）。当低利率推动家庭与企业扩大借贷，新增货币转化为实体支出与资产买盘，推升收入和抵押品估值，进而形成顺周期自我强化。
        </p>
        <p>
          英国央行与美联储文献将繁荣末期的集体盲区称为<strong>风险错觉（Risk Illusion）</strong>，由两项机制叠加驱动：
        </p>
        <ul>
          <li>
            <strong>全体同步扩张令单行准备金约束失灵：</strong>
            单家银行激进放贷会因跨行支付流失央行准备金；但若全体银行在乐观预期下同步扩张，各行流出的存款恰被同行新贷款带来的流入抵消，个体账面流动性毫无警报。
          </li>
          <li>
            <strong>抵押品升值掩盖真实违约率：</strong>
            资产价格持续上涨时，借款人即便现金流不足仍可借再融资滚续，账面违约率维持极低，诱使机构继续放宽风控、放大杠杆。
          </li>
        </ul>

        <CalloutBox kind="case" title="OpenStax 历史档案：2003–2008 美国次贷杠杆周期">
          <p>
            低利率与宽松审核下，2003–2005 年美国房价连续以约 <strong>12%/年</strong> 上涨（历史常态约 <strong>6%</strong>）。金融机构将次级房贷——包括未核实收入与资产的 NINJA 贷款——打包为分层 MBS，切出底层 <strong>25%–30%</strong> 承担首亏，以为顶层资产安全无虞。
          </p>
          <p>
            该设计隐含了“全国房价不会同步下跌”的脆弱假设。2008 年全美房价整体逆转后，2008–2011 年间共有 <strong>318 家</strong>美国银行倒闭。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. 偿债负担率（DSR）：高杠杆如何放大加息冲击？</h2>
        <p>
          若债务连续 5 年以 <code>+15%</code> 增长而名义收入仅增 <code>+4%</code>，债务/收入比 <code>D/Y</code> 将由 <code>80%</code> 攀升至 <code>132.26%</code>。低利率期这一隐患不易察觉，但衡量现金流压力的<strong>偿债负担率（DSR）</strong>揭示了乘数脆弱性：
        </p>

        <CalloutBox kind="intuition" title="DSR 恒等式：利率变动与存量杠杆率相乘放大">
          <p className="mono" style={{ fontWeight: 600, margin: '0.2rem 0 0.55rem' }}>
            DSR = 每年还本付息总额 ÷ 年度名义收入 = (利率 i + 年度还本比例 α) × (债务 / 收入)
          </p>
          <p>
            设年度本金摊还率 <code>α = 5%</code>、存量杠杆率 <code>D/Y = 132.26%</code>：在 <code>3%</code> 低利率下，借款人每年仅需拿出 <code>(3% + 5%) × 132.26% = 10.58%</code> 的收入偿债，现金流压力尚可承受。
          </p>
          <p>
            可一旦通胀抬头迫使央行将利率推升至 <code>7%</code>，哪怕一分新债未借，DSR 也会随存量杠杆按 <code>ΔDSR = Δi × (D/Y)</code> 瞬间跃升至 <code>15.87%</code>——直接从可支配收入中多抽走 <strong>5.29%</strong>。存量债务越厚，同等加息带来的现金流挤压越剧烈。
          </p>
        </CalloutBox>
        <p>
          利率骤升与月供挤压之后，居民与企业的理性反应是削减消费与投资、变现资产偿还债务。但从宏观视角看，个体支出恰恰构成他人的收入，而还贷本身又会按复式记账直接销毁广义货币。当全社会同步紧缩还债时，债务分子与名义收入分母往往同步下挫——甚至收入跌速超过还债速度，导致杠杆率原地锁死乃至越还越高。
        </p>
      </section>

      <section className="lesson-section">
        <h2>3. 机制与路径图解：信用双闭环与三种去杠杆分叉</h2>
        <p>
          全社会同步缩减支出还债会销毁广义货币并压低名义收入。以下两张图解依次拆解顺周期扩张与债务通缩双闭环，以及三种去杠杆路径的十年演化分叉。
        </p>

        <Fig07CreditCycle />
      </section>

      <section className="lesson-section">
        <h2>4. 美联储金融稳定框架：四大结构性脆弱性</h2>
        <p>
          外生冲击难以提前预测，美联储《The Fed Explained》第 4 章因此将监测重心放在金融体系内部积聚的<strong>四类脆弱性放大器</strong>：
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>脆弱性维度（美联储 Ch.4 框架）</th>
                <th>系统性风险放大机制</th>
                <th>来源锚点</th>
              </tr>
            </thead>
            <tbody>
              {FED_STABILITY_VULNERABILITIES.map((v) => (
                <tr key={v.id}>
                  <td>
                    <strong>{v.title}</strong>
                  </td>
                  <td>{v.mechanism}</td>
                  <td className="mono" style={{ fontSize: '0.75rem' }}>
                    {v.citation}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <CalloutBox kind="pitfall" title="融资风险与先跑优势：2023 硅谷银行的微观映照">
          <p>
            2020 年 4 月至 2021 年 12 月创投热潮中，SVB 存款年化复合增速达 <strong>+89.3%</strong>，2022 年融资退潮即转为 <strong>-8.5%</strong>。2022 年底其 <strong>94%</strong> 存款超出保险上限（同业均值 41%），形成极强的<strong>先跑优势（First-Mover Advantage）</strong>。一旦偿付能力遭质疑，2023 年 3 月 9 日单日流出逾 <strong>$40B</strong>，次日预计再外流逾 <strong>$100B</strong>，48 小时击穿 $212B 资产大行。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>5. 宏观审慎边界与“戳泡沫”两难</h2>
        <CalloutBox kind="boundary" title="周期无法根除，但资本缓冲与制度边界决定代价">
          <ul>
            <li>
              <strong>宏观审慎防线的角色：</strong>微观审慎监管只盯单家银行账本，无法阻挡繁荣期全体同步扩张。2008 年后监管引入<strong>逆周期资本缓冲（CCyB）</strong>与年度压力测试，要求机构在信贷过热期多存资本、衰退期释放支持放贷；极端挤兑发生时，央行则启用贴现窗与 <code>Section 13(3)</code> 紧急信贷便利，阻断<strong>资产贱卖（fire sales）</strong>——即被迫折价抛售引发同行连环爆仓的踩踏螺旋。
            </li>
            <li>
              <strong>“主动戳泡沫” vs “事后清理”两难：</strong>OpenStax 指出，在实时数据环境里，央行极难百分百辨别资产涨价究竟源于生产率跃升还是非理性泡沫；过早激进加息既可能误伤正常增长，又会在就业良好期面临巨大政治与社会阻力。
            </li>
            <li>
              <strong>分析框架的边界定位：</strong>信用周期机制建立在英格兰银行造币账本、OpenStax 杠杆史实与美联储金融稳定框架之上，用于识别“高债务率 + 利率抬升 + 短期脆弱融资”的危险共振，绝不提供机械抄底逃顶的周期时间表。
            </li>
          </ul>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '内生信贷创造与“全体银行同步扩张”下的单行约束失效',
      kind: '会计/数学恒等式与央行硬机制',
      formula:
        '放贷扩表：ΔLoans = +L, ΔDeposits = +L  ⇒  ΔM_broad = +L\n还贷缩表：ΔLoans = -L, ΔDeposits = -L  ⇒  ΔM_broad = -L\n全体同步扩张时：银行 A 跨行流出的准备金 ≈ 银行 B 新放贷流入的准备金（单行流失刹车失效）',
      summary:
        '商业银行放贷直接创造存款，还贷直接销毁广义货币。单家银行单独扩表会遭遇行际准备金流失和利差挤压，但当全体银行受繁荣期“风险错觉（risk illusion, Tucker 2009 / Haldane 2009）”驱动同步激进放贷时，行际资金流出入相互抵消，导致信贷与广义货币集体顺周期失控。',
      assumptions: '复式记账银行体系，银行在繁荣期基于顺周期抵押品估值与低违约表象同步放松放贷标准。',
      boundaries:
        '单行风险定价与微观审慎无法阻止集体顺周期共振，这是建立宏观审慎机构（如英国 FPC、美国 FSOC）及逆周期资本缓冲（CCyB）的制度根源。',
      citations: ['[Doc01-BoE-Creation, p.3-7]', '[Doc04-Fed-Explained, p.52-55, 60]'],
    },
    {
      title: '偿债负担率（DSR）乘数脆弱性与债务通缩零去杠杆陷阱',
      kind: '会计/数学恒等式与央行硬机制',
      formula:
        'DSR_t = ((i_t + α_amort) · D_t) / Y_t = (i_t + α_amort) · (D_t / Y_t)\n若去杠杆期满足 g_Y ≤ g_D < 0，则 (D_{t+1}/Y_{t+1}) = (D_t/Y_t) · (1 + g_D)/(1 + g_Y) ≥ D_t/Y_t',
      summary:
        'DSR 将利率冲击与存量杠杆率相乘放大：在 D/Y = 132.26%、α = 5% 时，利率由 3% 升至 7% 会令 DSR 瞬时从 10.58% 跃升至 15.87%（+5.29 pp）。若全社会同时缩表还债销毁广义货币、引发名义收入同幅甚至更快萎缩（如债务与收入均 -5%/年），债务/收入比将死锁在 132.26% 纹丝不动，形成通缩反馈环。',
      assumptions: '浮动利率或到期再融资债务面临市场利率重定价；实体支出收缩同步压缩名义总收入。',
      boundaries:
        '若债务以长期固定低利率锁定（如 30 年期固定利率房贷）且未发生再融资，当期加息对存量借款人现金流 DSR 的直接冲击会显著滞后；反之浮动利率与短期展期债务冲击立竿见影。',
      citations: ['[Doc04-Fed-Explained, p.55]', '[Doc01-BoE-Creation, p.3-4]', '[Doc03-OpenStax-Macro3e, p.389]'],
    },
    {
      title: '美联储金融稳定四大结构性脆弱性与系统性传染实证',
      kind: '实证统计规律',
      summary:
        '美联储 Ch.4 将系统性风险放大器归结为四类：资产估值压力、家庭与企业高举债、金融部门高杠杆（触发资产贱卖 fire sales）、融资风险与期限错配（制造“先跑优势”挤兑）。历史实证包括 2003–2005 房价年涨 ~12% 引发 2008–2011 年 318 家美国银行倒闭，以及 2023 年 SVB 94% 未投保存款 48 小时挤兑（3 月 9 日流出超 $40B、3 月 10 日预计再流出超 $100B）。',
      assumptions: '系统性冲击往往经由高度互联的短期融资市场（回购、商业票据、未投保存款）与共同资产抛售跨机构传染。',
      boundaries:
        '四大脆弱性可提前监测但难以精确预判触发挤兑的具体催化剂与确切爆发时点（如 SVB 在倒闭前 8 天仍获 12 位彭博分析师买入评级）。',
      citations: ['[Doc04-Fed-Explained, p.53-56]', '[Doc03-OpenStax-Macro3e, p.362-363, 392-393]', '[Doc05-Fed-SVB2023, p.2, 18, 30, 35-39]'],
    },
    {
      title: '宏观审慎逆周期调节 vs 货币政策“戳泡沫”困境',
      kind: '学派争议/经验法则',
      summary:
        '美联储通过逆周期资本缓冲（CCyB）、年度压力测试与最后贷款人工具（贴现窗 + Section 13(3)）缓解顺周期波动；但在常规货币政策是否应主动加息“戳破资产泡沫”（lean vs clean）上，学界与决策层始终存在深刻分歧。',
      assumptions: '宏观审慎工具能有效提升金融部门损失吸收与流动性缓冲能力。',
      boundaries:
        '事前难以可靠识别资产泡沫且政治阻力巨大；同时杠杆与期限错配容易向监管较松的非银影子银行部门迁移（监管套利）。',
      citations: ['[Doc04-Fed-Explained, p.57-61]', '[Doc03-OpenStax-Macro3e, p.392-393]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-collective-bank-expansion',
      prompt:
        '既然单家银行激进放贷会因跨行转账流失准备金而被迫收手，为何 2008 年危机前银行业仍能集体吹大房地产信贷泡沫？',
      options: [
        '繁荣期商业银行不再遵守复式记账，可将存款直接记为股东利润',
        '全体银行在乐观预期与风险错觉下同步加速放贷，各行跨行存款流失与新贷款流入相互抵消，单行准备金流失约束失灵',
        '繁荣期央行将所有商业银行法定准备金率强制提高至 100%',
        '借款人获贷后将存款永久冻结在账户中不再支出',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '任何阶段复式记账恒等式都严格成立，放贷同步增加资产与负债，股东净值不变。',
        2: '提高准备金要求或加息会抑制而非助长放贷泡沫；英国早已取消操作性准备金率。',
        3: '借款人将新存款投入购房与消费并推高抵押品估值，恰恰强化了风险错觉。',
      },
      intuitionExplanation:
        '单家银行独行会流失准备金，全行业同步扩张则流出与流入彼此抵平；叠加抵押品上涨掩盖违约率，单行市场约束随之失灵。',
    },
    {
      id: 'q2-debt-deflation-paradox',
      prompt:
        '某经济体债务/收入比（D/Y）升至 132.26%。危机后全社会同步紧缩支出，一年内净偿还 5% 债务，但因支出萎缩与还贷销毁货币，同期名义收入亦下降 5%。一年后 D/Y 为多少？',
      options: [
        '下降 5 个百分点至 127.26%',
        '维持在 132.26% 不变（若收入跌幅超过 5%，杠杆率还会反升）',
        '迅速回落至危机前的 80.0%',
        '因还贷创造新存款，收入会自动反弹转正',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '只看了分子债务减少 5%，忽略了分母名义收入同幅下降 5%：(0.95 D)/(0.95 Y) = D/Y。',
        2: '通缩式缩表下分母同步收缩，去杠杆过程漫长且难以迅速清零。',
        3: '因果相反。放贷创造存款，还贷会直接销毁广义货币。',
      },
      intuitionExplanation:
        '个体还债不影响自身工资，但全社会同步削减开支还债会直接压缩彼此的收入并销毁广义货币；分子与分母同打九五折，杠杆率原地锁死。',
    },
    {
      id: 'q3-dsr-leverage-amplifier',
      prompt:
        '两户年收入均为 10 万元、本金摊还率均为 5%/年的家庭，A 负债 6 万元（D/Y = 60%），B 负债 14 万元（D/Y = 140%）。利率统一由 3% 升至 7%（+4 个百分点）时，两家 DSR 各增多少？',
      options: [
        '均增加 4.0 个百分点，因加息幅度相同',
        'A 仅增 2.4 个百分点（4.8%→7.2%），B 增 5.6 个百分点（11.2%→16.8%），高杠杆将同等加息冲击放大逾两倍',
        'B 因负债更高获得银行免息，DSR 下降',
        '加息仅影响新增贷款，不影响浮动利率或需展期的存量债务',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '由 DSR = (i + α)·(D/Y) 可知，利率变动带来的增量 ΔDSR = Δi·(D/Y)，与存量杠杆率成正比。',
        2: '紧缩期高杠杆借款人面临更高信用风险溢价，不可能获得免息。',
        3: '浮动利率及短期展期债务会随市场加息迅速重定价并冲击当期现金流。',
      },
      intuitionExplanation:
        '公式 ΔDSR = Δi × (D/Y) 表明存量杠杆率是利率冲击的直接乘数：同等 +4 个百分点加息下，140% 杠杆家庭的现金流负担增幅远大于 60% 杠杆家庭。',
    },
    {
      id: 'q4-fed-vulnerabilities-and-svb',
      prompt:
        '对照美联储金融稳定四大脆弱性，2023 年 3 月硅谷银行在 48 小时内遭遇超 $140B（实流加预计）存款外流，最直接击中哪一项放大机制？',
      options: [
        '普通居民信用卡消费透支导致的零售坏账潮',
        '融资风险与期限错配：94% 集中未投保存款形成强烈先跑优势，一旦清偿能力遭质疑即经社交媒体引发极速挤兑',
        '美联储将法定存款准备金率突然上调至 50%',
        'SVB 发放了大量零首付次级房贷（NINJA 贷款）',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: 'SVB 资产的 55% 为美国国债与机构 MBS，倒闭并非源于零售信用卡坏账。',
        2: '2020 年 3 月起美国法定准备金率已降至 0%。',
        3: 'NINJA 次级房贷是 2008 年次贷危机的特征，并非 SVB 的核心资产结构。',
      },
      intuitionExplanation:
        '负债端为 94% 未投保同质化活期存款、资产端锁定于 6.2 年久期债券，属于典型的期限错配与融资风险；市场一旦质疑偿付能力，先跑优势即迅速引爆挤兑。',
    },
  ],
};
