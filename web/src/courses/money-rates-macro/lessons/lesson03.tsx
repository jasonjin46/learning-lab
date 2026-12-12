import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim03DiscountingGravity } from '../components/Sim03DiscountingGravity';

export const lesson03: LessonDefinition = {
  id: 'lesson-03-discounting-gravity',
  number: 3,
  shortTitle: '利率与折现万有引力',
  title: '第 3 课：利率——资产定价的折现引力',
  tagline:
    '无风险利率抬升 300 bps，为何短期现金牛仅回撤 5.6%，而后置成长股与长久期资产却遭遇深度折价？',
  estimatedMinutes: 16,
  visualMode: 'interactive',
  coreTakeaway:
    '利率是跨期资金的机会成本与共同折现分母；现金流兑现越靠后，(1+r)^t 的复利折现打击越重，但资产价格始终取决于盈利分子与折现分母的相对变化，加息并不机械对应资产普跌。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 利率的本质：时间价格与机会成本</h2>
        <p>
          今天的 100 元与十年后的 100 元并不等价，即便承诺者信用无懈可击——因为今天的资金投入无风险国债即可产生复利。<strong>利率本质上是时间的价格</strong>：当无风险利率抬升，所有在未来兑现现金流的资产（债券、股票、房产）在当下的合理现价都会受到向下拉力。
        </p>
        <p>
          在金融市场上，利率既是调节借贷供求的价格——OpenStax 以信用卡市场为例说明，法定利率上限（Usury Law）若低于市场均衡，会制造信贷短缺并挤出高风险借款人——同时也是<strong>自有资金的隐性机会成本</strong>。
        </p>

        <CalloutBox kind="intuition" title="零负债企业为何同样受加息约束？">
          <p>
            OpenStax（p.316, 384）指出，即便企业完全使用自有现金、不向银行借款，利率上升仍会直接提高新项目的投资门槛。
          </p>
          <p>
            当无风险国债收益率为 2% 时，预期年化回报 6% 的建厂项目具备显著吸引力；若无风险利率升至 5%，持有国债即可获得 5% 无风险回报，为多赚 1% 而承担建厂风险便失去性价比。利率抬升拉高了每一元资本的机会成本。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. 折现公式与久期分化：同等 +300 bps 的不对称冲击</h2>
        <p>
          金融市场以<strong>基点（bp / bps）</strong>计量利率变动，<code>1% = 100 bps</code>，加息 <code>+300 bps</code> 即上升 3 个百分点。已知复利终值 <code>FV = PV × (1 + r)^t</code>，求逆即得未来第 <code>t</code> 年现金流 <code>CF_t</code> 的现值与永续成长定价模型：
        </p>
        <p className="mono" style={{ fontWeight: 600, background: 'var(--bg-code)', padding: '0.65rem 0.9rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
          多期折现现值：PV = Σ [ CF_t / (1 + r)^t ]     其中折现率 r = 无风险利率 r_f + 风险溢价 RP{'\n'}
          永续成长模型（Gordon Growth，须严格满足 r &gt; g）：PV_∞ = CF_1 / (r_f + RP − g)
        </p>
        <p>
          其中<strong>风险溢价（RP）</strong>代表投资者相对无风险国债要求的额外风险补偿，股票市场常记为 <strong>ERP</strong>。理解估值分化的关键，在于分母中的时间指数 <code>t</code>：第 1 年到手的现金流仅被 <code>(1 + r)</code> 折现一次，而第 10 年才兑现的利润须连乘折现 10 次——利率上行 3 个百分点时，1 年后的折现因子仅小幅缩水，10 年后的现值却会被连续复利削去逾四分之一。
        </p>
        <p>
          金融学将收回全部现金流的现值加权平均年数定义为<strong>久期（Duration）</strong>，久期越长，资产对利率抬升越脆弱。在永续成长模型中，估值对利率的半弹性精确等于 <code>−1 / (r − g)</code>——分母 <code>(r − g)</code> 越薄，利率微小波动便会放大为剧烈重估。下表展示预期现金流一分不变、仅无风险利率 <code>r_f</code> 从 <strong>2.0% 升至 5.0%</strong> 时的精确估值分化：
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>资产类型与现金流节奏</th>
                <th className="num">基准现值 (r_f=2%)</th>
                <th className="num">加息后现值 (r_f=5%)</th>
                <th className="num">估值变动</th>
                <th>驱动机制</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>① 3 年期现金牛</strong>（每年 $100）</td>
                <td className="num">$288.39</td>
                <td className="num">$272.32</td>
                <td className="num" style={{ color: 'var(--accent-positive)', fontWeight: 600 }}>-5.57%</td>
                <td>回款快，平均久期仅约 2.0 年，抗加息能力最强</td>
              </tr>
              <tr>
                <td><strong>② 10 年期均匀资产</strong>（每年 $100）</td>
                <td className="num">$898.26</td>
                <td className="num">$772.17</td>
                <td className="num" style={{ color: 'var(--accent-warning)', fontWeight: 600 }}>-14.04%</td>
                <td>久期拉长至约 5.3 年，中后段现金流折现加重</td>
              </tr>
              <tr>
                <td><strong>③ 10 年期后置成长股</strong>（前 5 年 $0）</td>
                <td className="num">$368.93</td>
                <td className="num">$285.36</td>
                <td className="num" style={{ color: 'var(--accent-danger)', fontWeight: 600 }}>-22.65%</td>
                <td>利润集中于第 6–10 年（久期 ~8.9 年），复利折现放大</td>
              </tr>
              <tr>
                <td><strong>④ Gordon 永续</strong>（CF₁=$100, g=3%, ERP=4%）</td>
                <td className="num">$3,333.33</td>
                <td className="num">$1,666.67</td>
                <td className="num" style={{ color: 'var(--accent-danger)', fontWeight: 700 }}>-50.00%</td>
                <td>分母 (r−g) 从 3% 翻倍至 6%，理论估值精确腰斩</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="lesson-section">
        <h2>3. 互动模拟：无风险利率折现与房贷购买力模拟</h2>
        <p>
          调节无风险利率、盈利预期与永续增速，对比四类资产与 30 年按揭购买力的变动，并测试 <code>r ≤ g</code> 边界。
        </p>

        <Sim03DiscountingGravity />
      </section>

      <section className="lesson-section">
        <h2>4. 现实镜像、数学奇异点与两条定价边界</h2>

        <CalloutBox kind="case" title="2022 年美国加息周期的跨资产共振">
          <p>
            2022 年美联储快速加息，通过市场预期路径迅速传导至 10 年期国债收益率与 30 年按揭利率：在月供预算不变的约束下，房贷利率跃升直接压缩了购房者可负担的房价上限，房产资本化率同步抬升。
          </p>
          <p>
            美联储 2023 年硅谷银行审查报告亦记录了同一折现机制在权益与债市的同步显影：现金流高度后置的科技风投（VC）生态，与银行重仓的长久期国债及机构 MBS（加权久期 6.2 年），在 2022 年遭遇共振重估——背后驱动的是同一个折现分母。
          </p>
        </CalloutBox>

        <CalloutBox kind="pitfall" title="模型误用：将短期高增速代入 Gordon 永续公式">
          <p>
            若把企业过去三年的 25% 增速直接代入 <code>PV = CF₁ / (r − g)</code>，而折现率 <code>r = 10%</code>，分母变为 <code>-15%</code> 并给出无意义的负估值；即便 <code>g</code> 紧贴 <code>r</code>，估值也会趋于发散。
          </p>
          <p>
            无穷等比级数收敛的硬前提是 <code>r &gt; g</code>。现实中没有任何企业能永久以高于折现率的速度复利增长；高增长公司必须采用多阶段模型，永续项 <code>g</code> 只能设定为长期可持续的稳态增速。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="两条定价边界：为什么加息并不必然导致资产下跌">
          <ul>
            <li>
              <strong>边界一：估值是盈利分子与利率分母的合力。</strong>
              若加息源于经济强劲、企业盈利预期 <code>CF_t</code> 上修幅度超过折现率抬升，股市仍可稳步上涨。仅当紧缩速度快于盈利改善，或叠加衰退预期与风险溢价 <code>RP</code> 攀升时，估值才会出现深度回撤。
            </li>
            <li>
              <strong>边界二：资产定价锚定长期利率预期路径，而非单次隔夜利率。</strong>
              美联储手册（<em>The Fed Explained</em>, p.25, 28–29）指出，长端估值与按揭利率取决于市场对未来短期利率路径的预期外加期限溢价。若市场预期本次加息已临近终点，前瞻指引的变化往往比当次加息本身更具决定性。
            </li>
          </ul>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '多期现金流现值（PDV）与麦考利久期的折现恒等式',
      kind: '会计/数学恒等式与央行硬机制',
      formula:
        'PV = Σ_{t=1}^T  CF_t / (1 + r)^t\n麦考利久期（PV 加权平均回收年数）：D_mac = [ Σ t · PV(CF_t) ] / PV\n修正久期（一阶利率敏感度）：D_mod = D_mac / (1 + r) = −(1/PV) · (dPV / dr)',
      summary:
        '本组公式为标准金融数学演绎（由复利终值 FV = PV(1+r)^n 严格求逆导出，与二级市场贷款/债券价格随市场利率反向变动、股价折现未来股利及银行权益经济价值 EVE 完全同源；注：OpenStax《宏观经济学 3e》附录 C 为有限准备金 OMO 而非 PDV 附录，此处如实标注为标准金融数学恒等式）。现金流加权时间越靠后，修正久期越大，同等利率冲击下的估值跌幅越剧烈。',
      assumptions: '给定每期预期现金流序列 CF_t 及统一贴现率 r > -100%；一阶修正久期近似仅对小幅利率变动精确，大幅冲击须按精确现值重算。',
      boundaries:
        '若未来现金流本身随利率或通胀内生变化（例如浮动利率债、含提前还款权 MBS 或定价权极强的通胀受益企业），静态固定 CF_t 折现将高估或错估真实利率敏感度。',
      citations: [
        '[Doc03-OpenStax-Macro3e, p.189-190, 360]',
        '[Doc05-Fed-SVB2023, p.35, 75-76]',
        '[Doc06-EstrellaMishkin, p.2]',
      ],
    },
    {
      title: 'Gordon 永续增长模型、利率半弹性与 r > g 收敛奇异边界',
      kind: '会计/数学恒等式与央行硬机制',
      formula:
        'PV_∞ = CF_1 / (r_f + RP − g)    （收敛硬前提：r = r_f + RP > g）\n利率半弹性（隐含久期）：(1 / PV_∞) · (∂PV_∞ / ∂r_f) = −1 / (r_f + RP − g)\n房产资本化率等价形式：Cap Rate = r_f + RP_prop − g_rent ⇒ Fair Value = NOI_1 / Cap Rate',
      summary:
        '在固定永续增速 g 且 r > g 条件下，等比折现级数精确收敛至 CF_1/(r−g)。当无风险利率从 2% 升至 5%（RP=4%, g=3%），分母 (r−g) 从 3% 翻倍至 6%，估值由 $3,333.33 精确腰斩至 $1,666.67（-50.00%）。同理，房产与 30 年按揭购买力也随资本化率与房贷利率抬升显著收缩。',
      assumptions: '第 1 期后现金流以恒定比例 g 永续增长、贴现率 r 恒定且严格大于 g。',
      boundaries:
        '一旦 g ≥ r（或在数值计算中 r − g 趋近于 0），级数发散至无穷大或产生无意义负值，严禁将高速成长期企业的短期增速直接代入永续公式；本实验室在 r − g ≤ 0.50% 时强制触发奇异点保护。',
      citations: ['[Doc03-OpenStax-Macro3e, p.189-190, 360]', '[Doc06-EstrellaMishkin, p.2]'],
    },
    {
      title: '利率的双重身份（机会成本与信贷价格）及预期路径向长端传导机制',
      kind: '实证统计规律',
      formula: '长期折现利率 ≈ 市场对未来短期政策利率路径的预期均值 + 期限溢价（Term Premium）',
      summary:
        '金融资本市场中利率调节借贷供求，法定高利贷上限若低于均衡利率会造成信贷短缺。即使零负债企业也受利率抬升提高自有资金机会成本的约束。美联储官方框架证实，政策利率主要通过金融市场对未来整个利率路径的前瞻预期，而非仅靠当下隔夜利率，传导至长期国债、房贷与股票估值。',
      assumptions: '市场化金融资本定价与具备前瞻预期的债券及信贷市场。',
      boundaries:
        '短端隔夜利率与长端折现利率并非 1:1 刚性联动：若市场预期加息很快见顶反转，长端收益率甚至可能在加息后期持平或回落（收益率曲线走平或倒挂）。',
      citations: ['[Doc03-OpenStax-Macro3e, p.110-114, 316, 384]', '[Doc04-Fed-Explained, p.25, 28-29]'],
    },
    {
      title: '盈利分子 vs 利率分母的动态赛跑（打破“加息必然砸盘一切”的机械论）',
      kind: '学派争议/经验法则',
      formula: 'ΔPV / PV ≈ (ΔCF / CF) − D_mod · Δr_f − D_mod · ΔRP',
      summary:
        '资产估值变动同时取决于分子端现金流预期（ΔCF）、无风险利率（Δr_f）与风险溢价（ΔRP）三股力量的合力。经济强劲复苏伴随温和加息时，盈利上修常可抵消折现率抬升；但若通胀高企迫使央行激进加息同时经济增长转弱或风险溢价飙升（如 2022 年科技成长板块与长久期债市），则会引发分子分母共振杀估值。',
      assumptions: '用于跨周期拆解利率与股票/房产估值的启发式框架，具体主导力量随宏观阶段切换。',
      boundaries:
        '严禁把“央行加息 → 股市必跌”当成无条件铁律；必须结合加息原因（需求过热盈利强劲 vs 供给通胀滞胀紧缩）及市场是否已提前充分定价综合判断。',
      citations: ['[Doc04-Fed-Explained, p.28-31]', '[Doc05-Fed-SVB2023, p.35, 39]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-debt-free-opportunity-cost',
      prompt:
        '一家零负债企业持有 50 亿自有现金。央行加息 300 bps 后，管理层认为无银行贷款便不受加息影响。这一判断忽略了哪项核心机制？',
      options: [
        '没有遗漏，不向银行借款的企业投资决策与市场利率无关',
        '忽略了自有资金的机会成本：无风险国债收益率上升后，持有现金赚取无风险利息的回报提高，新项目必须达到更高门槛收益率才值得投入',
        '零负债企业因缺少利息抵税，加息时须向央行缴纳准备金附加费',
        '加息会导致企业历史固定资产折旧按复利大幅上升',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '只关注显性借贷利息属于会计视角；经济学强调机会成本，投入工厂即放弃购买高息国债。',
        2: '非金融企业不向央行缴纳准备金，也不存在针对零负债企业的附加费。',
        3: '固定资产折旧按历史入账成本计提，不随政策利率复利跳升。',
      },
      intuitionExplanation:
        '利率既是外部融资的显性成本，也是自有资本的隐性机会成本。无风险利率从 2% 升至 5%，意味着全社会投资项目的最低及格线同步上移 3 个百分点。',
    },
    {
      id: 'q2-asymmetric-duration-shock',
      prompt:
        '当无风险利率由 2% 升至 5%（+300 bps）且预期现金流不变时，为何前 5 年零利润、后 5 年释放盈利的成长股跌幅（-22.65%）远大于 3 年期现金牛（-5.57%）？',
      options: [
        '科技成长股天生更容易发生财务造假',
        '后置成长股的现金流集中于第 6–10 年，分母 (1 + r)^t 对远期现金流施加了多次复利折现，其加权平均久期显著更长',
        '加息仅对高成长行业征收额外折现税，不作用于短期现金流',
        '3 年期现金牛不受折现公式影响，利率变化时现值恒定不变',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '即便两类资产现金流确定性完全一致，纯折现数学仍会拉开逾四倍的跌幅差距。',
        2: '两类资产面对相同的无风险利率冲击，差异纯粹源于现金流的时间分布。',
        3: '3 年期现金牛同样受折现影响，仅因久期较短而跌幅较小（-5.57%）。',
      },
      intuitionExplanation:
        '分母 (1 + r)^t 是指数关系：利率上行 3 个百分点时，第 1 年现金流折现因子仅小幅缩水，而第 10 年现金流会被连乘削减逾四分之一。现金流越靠后，久期越长，对利率越敏感。',
    },
    {
      id: 'q3-gordon-singularity',
      prompt:
        '某分析师设定折现率 r = 8%，将初创公司近两年 12% 的高增速直接代入 Gordon 永续公式 PV = CF₁ / (r − g)，算得负估值。根本错误在于？',
      options: [
        '遗漏了在分子上乘以通胀率 π',
        '违背了永续级数收敛前提 r > g：企业无法永久以高于折现率的速度增长，强行代入 g ≥ r 会使公式进入发散奇异区',
        '折现率 r 不能低于 15%，否则无法估值',
        '初创企业只能使用银行法定准备金率进行折现',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '问题在于分母 0.08 − 0.12 = −0.04 为负，违反无穷等比级数的收敛条件。',
        2: '折现率完全可以低于 15%，核心要求是永续稳态增速 g 严格小于 r。',
        3: '股权估值以无风险利率加股权风险溢价折现，与准备金率无关。',
      },
      intuitionExplanation:
        'Gordon 永续公式成立的数学前提是公比 (1+g)/(1+r) < 1，即严格满足 r > g。短期高速成长须放入前几年的显性预测期，永续阶段仅能填写低于折现率的稳态增速。',
    },
    {
      id: 'q4-rate-hike-stocks-rise',
      prompt:
        '美联储宣布加息 25 bps 当日，美股反而收涨。哪项解释最符合折现估值与现代央行预期传导机制？',
      options: [
        '折现公式在现实市场中失效，利率与资产定价无关',
        '市场已提前消化本次 25 bps 加息，且同步公布的强劲盈利前景推升了分子，或偏温和的前瞻指引压低了未来长期利率路径预期',
        '加息后商业银行自动用免费 QE 利润入场买入股票',
        '仅降息影响股票折现分母，加息只作用于债券市场',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '折现机制依然有效，只是盈利分子上修或长期利率预期回落抵消了当次 25 bps 静态压力。',
        2: 'QE 不向商业银行提供免费利润，亦无银行自动买股机制。',
        3: '加息与降息均通过无风险利率及长期路径预期双向影响股债估值。',
      },
      intuitionExplanation:
        '金融市场前瞻定价且分子与分母同步博弈：若加息落地不及市场原先担忧的幅度，或盈利预期上修幅度大于折现压力，股市完全可能在加息日走高。',
    },
  ],
};
