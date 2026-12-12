import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig04CentralBankToolbox } from '../components/Fig04CentralBankToolbox';

export const lesson04: LessonDefinition = {
  id: 'lesson-04-central-bank-toolbox',
  number: 4,
  shortTitle: '央行工具箱与充裕准备金',
  title: '第 4 课：央行工具箱——充裕准备金走廊与政策时滞',
  tagline:
    '现代美联储不再靠逐日微调准备金数量挤出利率，而是依托双底板走廊、资产负债表恒等式与前瞻指引在 1–3 年时滞中调控宏观周期。',
  estimatedMinutes: 16,
  visualMode: 'diagram',
  coreTakeaway:
    '美联储已永久运行于充裕准备金框架，通过 IORB、ON RRP 与贴现窗围定利率走廊；但在联储资产负债表恒等式约束与 1–3 年漫长传导时滞下，货币政策始终面临流动性拐点与供给冲击考验。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 法定双重使命与 2020 年框架修订</h2>
        <p>
          美联储每年召开 <strong>8 次 FOMC 例会</strong>决定政策利率，但其决议传导至物价与就业往往需要 <strong>1 到 3 年</strong>，而实时宏观数据本身存在滞后与事后修订。
        </p>
        <p>
          1977 年《联邦储备法》修订案确立了美联储的<strong>双重使命</strong>：<strong>最大化就业</strong>与<strong>物价稳定</strong>。法条同时写有“温和的长期利率”，但联储官方明确指出，只要就业与物价目标长期锚定，温和的长期利率便会自然实现。
        </p>
        <p>
          2008 年后，受人口老龄化、生产率放缓与低通胀预期影响，<strong>中性实际利率 r*</strong> 持续下移。2015–2018 年加息周期终点仅停在 <code>2.25%–2.50%</code>，不及 2007 年 <code>5.25%</code> 的一半，常规降息空间大幅收窄。为此，美联储在 <strong>2020 年 8 月</strong>对政策框架作出三项调整：
        </p>
        <ul>
          <li>
            <strong>就业端转向单边“缺口（shortfalls）”：</strong>
            不再仅因失业率处于低位就提前加息，仅在就业低于最大就业水平时出手补足。
          </li>
          <li>
            <strong>通胀端采用灵活平均通胀目标制（FAIT）：</strong>
            长期锚定 <strong>2% PCE 物价指数</strong>；若通胀持续低于 2%，则在后续一段时期容忍其温和高于 2%，以防通缩预期固化。
          </li>
          <li>
            <strong>常规化非常规工具：</strong>
            明确将前瞻指引与大规模资产购买（QE）保留为触及 0% 有效下限（ELB）后的常备手段。
          </li>
        </ul>
      </section>

      <section className="lesson-section">
        <h2>2. 充裕准备金框架：两道地板与一道天花板</h2>
        <p>
          2008 年前，全美银行准备金长期低于 <strong>$20B</strong>（<code>B</code> 为十亿美元，<code>T</code> 为万亿美元），联储靠每日微调国债买卖即可沿陡峭需求曲线推高或压低有效联邦基金利率（<code>EFFR</code>）。
        </p>
        <p>
          多轮 QE 彻底改变了水位：银行准备金于 2014 年底升至 <strong>$2.7T（占 GDP 15%）</strong>，2020 年 6 月达 <strong>$2.9T</strong>，且 <strong>2020 年 3 月法定准备金率降至 0%</strong>。当准备金处于需求曲线平坦段时，小幅数量变动不再影响利率。2019 年 1 月，FOMC 正式确立永久采用<strong>充裕准备金框架</strong>，改由行政管理利率锚定走廊：
        </p>

        <CalloutBox kind="intuition" title="利率走廊恒等关系：ON RRP ≤ EFFR ≈ IORB ≤ 贴现窗">
          <p className="mono" style={{ fontWeight: 600, margin: '0.2rem 0 0.55rem' }}>
            ON RRP（非银底板） ≤ EFFR（市场成交价） ≈ IORB（银行主底） ≤ 贴现窗一级信贷利率（上限）
          </p>
          <p>
            <strong>主导底板 IORB：</strong>2021 年 7 月 29 日由旧版法定与超额准备金利率合并而成。由于商业银行将准备金存放在联储账户即可无风险赚取 IORB 利息，任何银行都不会以低于该利率的价格向同业拆出资金，从而直接锚定市场拆借下限。
          </p>
          <p>
            <strong>辅助硬底 ON RRP（隔夜逆回购）：</strong>联邦基金市场中还有一类无资格领取 IORB 的大型非银资金方，包括政府支持企业（如联邦住房贷款银行 FHLBs）与大型货币市场基金。若无 ON RRP，这些机构宁愿以低于 IORB 的利率将闲置资金拆借给银行套利，从而把有效联邦基金利率 EFFR 拉穿主底。ON RRP 允许合格非银将资金隔夜存放在联储计息，彻底封堵了这一套利缺口。
          </p>
          <p>
            <strong>走廊上限贴现窗：</strong>商业银行凭合格抵押品向美联储贴现窗借入一级信贷，其利率恒高于目标区间，因而封顶隔夜拆借波动。需注意部分旧版教材误将贴现率画在目标利率下方，属排印笔误。
          </p>
        </CalloutBox>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>现代常规工具</th>
                <th>走廊角色</th>
                <th>适用对象</th>
                <th>核心机制</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>IORB</strong></td>
                <td>主导底板</td>
                <td>商业银行 / 存款机构</td>
                <td>直接平移银行拆借与短期市场利率，无需每日大额买卖国债</td>
              </tr>
              <tr>
                <td><strong>ON RRP</strong></td>
                <td>辅助硬底</td>
                <td>FHLBs / 货币基金等非银</td>
                <td>补齐非银无法领取 IORB 的缺口，锁住货币市场绝对底部</td>
              </tr>
              <tr>
                <td><strong>贴现窗</strong></td>
                <td>利率上限</td>
                <td>存款机构（需抵押品）</td>
                <td>一级信贷利率恒高于目标区间，封顶波动并充当最后贷款人</td>
              </tr>
              <tr>
                <td><strong>公开市场操作</strong></td>
                <td>水位维护</td>
                <td>一级交易商</td>
                <td>定期补水对冲现钞增长与 TGA 变动，维持准备金充裕</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="lesson-section">
        <h2>3. 联储账本 Box 3.5：TGA 抽水与 2019 缩表拐点</h2>
        <p>
          即便进入充裕准备金时代，准备金存量仍受美联储资产负债表恒等式严格约束。以下是美联储指南 <code>Box 3.5</code> 披露的 <strong>2020 年 6 月 24 日</strong>资产负债表：
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>资产端</th>
                <th className="num">金额 ($B)</th>
                <th>负债与资本端</th>
                <th className="num">金额 ($B)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>美国国债</td>
                <td className="num">$4,197B</td>
                <td><strong>银行体系准备金（Reserves）</strong></td>
                <td className="num"><strong>$2,938B</strong></td>
              </tr>
              <tr>
                <td>机构债与机构 MBS</td>
                <td className="num">$1,946B</td>
                <td>流通中现金（Currency）</td>
                <td className="num">$1,915B</td>
              </tr>
              <tr>
                <td>其他资产（含紧急便利）</td>
                <td className="num">$939B</td>
                <td><strong>财政部一般账户（TGA）</strong></td>
                <td className="num"><strong>$1,587B</strong></td>
              </tr>
              <tr>
                <td>—</td>
                <td className="num">—</td>
                <td>资本及其他负债</td>
                <td className="num">$642B</td>
              </tr>
              <tr>
                <td><strong>总资产合计</strong></td>
                <td className="num"><strong>$7,082B</strong></td>
                <td><strong>负债与资本合计</strong></td>
                <td className="num"><strong>$7,082B</strong></td>
              </tr>
            </tbody>
          </table>
        </div>

        <p>
          移项可得会计恒等式：<strong>准备金 ≡ 联储总资产 − 流通现金 − 财政部 TGA − 其他负债</strong>。即便联储不卖出一分国债，只要财政部发债筹资并暂存于 <strong>TGA</strong> 账户，TGA 每增 $1，银行准备金便等额减少 $1。
        </p>
        <p>
          2019 年 9 月这一约束曾触发真实流动性紧张：2017 年底开启的缩表（QT）叠加现钞增长与企业缴税推高 TGA，使准备金滑落至约 <strong>$1.5T（~7% GDP）</strong>，踩穿充裕边界并引发隔夜回购利率骤升，迫使联储重启购债补水。
        </p>
        <p>
          利率触及 ELB 后，央行启用三项非常规工具：<strong>量化宽松（QE / LSAPs）</strong>向非银购入长债与 MBS，借资产组合再平衡压低长端收益率，2020 年春首要目标则是恢复国债市场运转；<strong>结果导向型前瞻指引</strong>自 2012 年 12 月起挂钩失业率与通胀阈值，以预期管理压平长端曲线；<strong>Section 13(3) 紧急信贷授权</strong>经 2010 年《多德-弗兰克法案》收紧，要求具备广泛普惠资格、保护纳税人并获财政部长批准，2020 年春联储依此设立去重后共 <strong>9 项</strong>独立紧急便利。
        </p>
      </section>

      <section className="lesson-section">
        <h2>4. 架构与数据图解：充裕准备金走廊、政策时滞与泰勒原则</h2>
        <p>
          以下两张图解分别刻画现代美联储双底板利率走廊的运行边界，以及加息传导的 1–3 年主效应窗口与泰勒原则斜率分叉。
        </p>

        <Fig04CentralBankToolbox />
      </section>

      <section className="lesson-section">
        <h2>5. 货币政策的三大现实边界与历史对照</h2>

        <CalloutBox kind="case" title="历史对照：1979–82 沃尔克硬着陆 vs 1993–95 预防性软着陆">
          <div className="compare-grid" style={{ margin: '0.3rem 0 0' }}>
            <div className="compare-card">
              <strong style={{ color: 'var(--accent-danger)', display: 'block', marginBottom: '0.35rem' }}>
                硬着陆紧缩（1979–1982）
              </strong>
              <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
                为遏制两位数通胀，沃尔克将联邦基金利率由 1977 年 <code>5.5%</code> 抬升至 1981 年 <strong>16.4%</strong>。通胀在 1983 年回落至 <code>3.2%</code>，代价是两次衰退及失业率由 <code>5.8%</code> 升至 <strong>9.7%</strong>。
              </p>
            </div>
            <div className="compare-card">
              <strong style={{ color: 'var(--accent-positive)', display: 'block', marginBottom: '0.35rem' }}>
                预防性软着陆（1993–1995）
              </strong>
              <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
                考虑到 <strong>1–3 年传导时滞</strong>，美联储在通胀失控前将利率由 <code>3.0%</code> 稳步上调至 <strong>5.8%</strong>，在未触发衰退的前提下锚定了通胀预期。
              </p>
            </div>
          </div>
        </CalloutBox>

        <CalloutBox kind="pitfall" title="三类历史失效场景：滞胀、推绳子与流通速度突变">
          <ul>
            <li>
              <strong>长期菲利普斯曲线垂直：</strong>
              1973–1975 与 1980–1982 年石油冲击引爆高通胀与高失业并存的滞胀，证实通胀与失业之间不存在永久政策权衡，放水无法长期压低自然失业率。
            </li>
            <li>
              <strong>深度衰退中的“推绳子”效应：</strong>
              紧缩易于遏制需求，恐慌期宽松却传导受阻。1999–2003 年日本 0% 利率叠加货币增长约 50% 仍难提振需求；美国 2008–2014 年扩表至 <code>$4.5T</code> 维持低通胀，直至 2020–2021 年叠加财政直发支票与供应链冲击才推高物价。
            </li>
            <li>
              <strong>固定货币增速规则失效：</strong>
              虽有交易恒等式 <code>MV ≡ PQ</code>，但 1980 年代金融创新及 2020 年 5 月 M1 统计口径调整令货币流通速度 <code>V</code> 剧烈波动，盯死货币增速反而放大经济震荡，促使央行普遍转向利率目标制。
            </li>
          </ul>
        </CalloutBox>

        <CalloutBox kind="boundary" title="来源说明与规则边界：泰勒规则仅作外部教学标尺">
          <p>
            <strong>来源说明：</strong>图 2 中的<strong>泰勒规则（i = r* + π + w_π(π − π*) + w_y(y − y*)）</strong>与<strong>泰勒原则（∂i/∂π &gt; 1）</strong>属于外部宏观教学参考标尺，<strong>未印载于本课 6 份底层 PDF 中</strong>；双重使命、2020 FAIT、1–3 年时滞及上述历史案例均直接出自 OpenStax 教材与美联储官方手册。
          </p>
          <p>
            现实中央行无法机械执行利率公式：中性实际利率 <code>r*</code> 与潜在产出 <code>y*</code> 均不可实时观测，公式算出负利率时会触及 <strong>0% ELB</strong>，且供给冲击下就业与物价目标往往彼此冲突。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '充裕准备金利率走廊与双底板硬机制（IORB + ON RRP + 贴现窗）',
      kind: '会计/数学恒等式与央行硬机制',
      formula:
        'ON RRP Rate  ≤  EFFR  ≈  IORB Rate  ≤  Discount Window (Primary Credit) Rate\n(充裕区 ∂EFFR / ∂R ≈ 0；稀缺区 ∂EFFR / ∂R ≪ 0)',
      summary:
        '2019 年 1 月 FOMC 正式确认长期运行充裕准备金框架，2020 年 3 月法定准备金率降至 0%，2021 年 7 月 29 日将 IORR/IOER 合并为单一 IORB。IORB 锚定存款机构出借下限，ON RRP 专门覆盖无资格领取 IORB 的 GSEs（如 FHLBs）与货币市场基金以防止 EFFR 击穿地板，贴现窗一级信贷利率恒高于目标区间充当走廊天花板（严防 OpenStax p.381 将贴现率误置于目标利率下方的排印笔误）。',
      assumptions:
        '银行体系总准备金维持在需求曲线平坦段之上（充裕区间）；美联储按既定条件向合格银行与非银交易对手开放管理利率工具。',
      boundaries:
        '若缩表或非准备金负债暴增令准备金滑落至充裕拐点以下（如 2019 年 9 月约 $1.5T / ~7% GDP），需求曲线骤然变陡，短期回购与拆借利率可能突发性跳离地板，须由 OMO 迅速补水。',
      citations: ['[Doc04-Fed-Explained, p.29, 39-46]'],
    },
    {
      title: '美联储资产负债表恒等式（Box 3.5）与 QE 非银资产置换机理',
      kind: '会计/数学恒等式与央行硬机制',
      formula:
        'Total Assets ($7,082B) ≡ Reserves ($2,938B) + Currency ($1,915B) + TGA ($1,587B) + Other ($642B)\n⇒  ΔReserves ≡ ΔTotal Assets − ΔCurrency − ΔTGA − ΔOther',
      summary:
        '2020 年 6 月 24 日美联储 Box 3.5 官方账目精确验证：银行体系准备金是联储资产负债表的会计余项。即使联储总资产不变，财政部一般账户（TGA）吸金或公众现金需求上升均会 1:1 等额抽走银行准备金。同时英格兰银行（2014）与美联储明确揭示，QE 主要是向养老基金等非银机构购入长债并经商业银行清算：非银减国债增存款，银行资产增准备金的同时负债增等额存款（净值为 0，并非免费资金），传导依赖投资组合再平衡与压低长端收益率而非“货币乘数放贷”。',
      assumptions:
        '复式记账恒等式无条件严格成立；QE 直接创造广义货币的前提是交易对手为非银私营部门（若直接向商业银行购债则不直接增加广义货币）。',
      boundaries:
        'QE 并非总能推升银行贷款总量——企业趁低息发债融资后可能反而偿还银行存量贷款；且在 2020 年春季，QE 首要目标为修复瘫痪的国债与 MBS 市场流动性运转（market functioning）。',
      citations: ['[Doc04-Fed-Explained, p.37-39, 42, 44-47]', '[Doc01-BoE-Creation, p.10-12]'],
    },
    {
      title: '货币政策 1–3 年传导时滞、长期垂直菲利普斯曲线与“推绳子”实证边界',
      kind: '实证统计规律',
      formula:
        '短期（粘性 + 预期锚定）：向下倾斜 SRPC（通胀—失业暂时权衡）\n长期（预期调整 / 供给冲击）：垂直 LRPC @ 自然失业率 u_n\n政策传导主效应窗口：1–3 年（Doc03）/ 数个季度或更长（Doc04）',
      summary:
        '货币政策对实体产出和通胀的全面效应存在漫长且多变的时滞（1–3 年）。历史上既有 1979–82 沃尔克式铁腕加息（5.5%→16.4% 压降通胀 >10%→3.2%，代价失业率 5.8%→9.7%），也有 1993–95 提前加息（3%→5.8%）实现无衰退软着陆。1973–75 与 1980–82 滞胀击碎了“永久菲利普斯菜单”；1999–2003 日本 0% 利率叠加 +50% 货币增发仍停滞、以及 2010s 美国资产扩至 $4.5T 仍低通胀（对比 2021 财政+供给共振高通胀）共同印证了“推绳子”非对称性与机械印钞通胀论的失效。',
      assumptions:
        '历史实证样本基于战后美国与日本等发达经济体制度环境，参数受通胀预期锚定度、劳动力市场制度及金融创新影响。',
      boundaries:
        '切忌因“推绳子”而滑向另一个极端断言宽松永远无效（OpenStax 提醒常规周期中宽松经 1–3 年依然有效）；亦切忌因长期垂直 LRPC 而误以为抗通胀零成本（短期粘性下紧缩往往伴随真实产出与就业阵痛）。',
      citations: ['[Doc03-OpenStax-Macro3e, p.324-325, 342, 386-394]', '[Doc04-Fed-Explained, p.30-31]'],
    },
    {
      title: '法定双重使命、2020 FAIT 框架升级与泰勒规则（外部教学参考标尺）',
      kind: '学派争议/经验法则',
      formula:
        '外部教学标尺（非 Doc01–Doc06 原载）：\ni_Taylor = max(ELB, r* + π + w_π(π − π*) + w_y(y − y*))\n泰勒原则：∂i/∂π = 1 + w_π > 1',
      summary:
        '美联储依据 1977 年《联邦储备法》执行最大就业与 2% PCE 物价稳定双重使命（每年召开 8 次 FOMC 例会），2020 年 8 月因应中性实际利率 r* 长期下行与 ELB 风险，将就业改为单边缺口（shortfalls）、通胀改为灵活平均目标（FAIT）。学界围绕“固定规则（如已因流通速度 V 剧变破产的 Friedman 3% 货币规则）vs 相机抉择”以及单一通胀目标 vs 双重使命长期争鸣；模拟器中的泰勒规则仅作为展示双重目标权衡与泰勒原则的外部标准宏观教学标尺。',
      assumptions:
        '泰勒规则假设中性利率 r* 与潜在产出缺口 (y − y*) 可准确估计且传导线性，而 2020 FAIT 假设低中性利率与通胀下行风险为主要威胁。',
      boundaries:
        '来源诚实边界：经全库 133 块检索确认，Doc01–Doc06 均未印出泰勒规则公式；现实中 2021 后高通胀与供给冲击同样对 2020 FAIT 构成反向考验，不存在放之四海而皆准的机械利率公式。',
      citations: ['[Doc04-Fed-Explained, p.20-21, 25-27, 31, 37, 43, 58]', '[Doc03-OpenStax-Macro3e, p.390-392]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-on-rrp-floor',
      prompt:
        '既然美联储已通过准备金余额利率（IORB）向商业银行支付无风险利息，为何在充裕准备金框架下还需设立隔夜逆回购工具（ON RRP）？',
      options: [
        '用于取代贴现窗，充当隔夜利率走廊上限',
        '商业银行无资格领取 IORB，只能使用 ON RRP 赚取央行利息',
        '联邦基金市场中的非银机构（如 FHLBs 与货币市场基金）无权领取 IORB，缺少 ON RRP 兜底时它们会以低于 IORB 的利率拆出资金，将 EFFR 拉穿主底',
        '美国法定准备金率高达 10%，ON RRP 用于替代日常法定准备金清算',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '贴现窗才是走廊上限，ON RRP 是辅助底板，满足 ON RRP ≤ EFFR ≈ IORB ≤ 贴现窗。',
        1: '对象正好相反。存款机构领取 IORB，无资格领取 IORB 的是 GSEs 与货币基金等非银机构。',
        3: '2020 年 3 月美国法定准备金率已降至 0%，ON RRP 的功能是为非银机构提供无风险利率下限。',
      },
      intuitionExplanation:
        '联邦基金市场不仅有商业银行，还有无权开立准备金账户的 FHLBs 与货币基金。缺少 ON RRP 时，它们愿以低于 IORB 的利率融出闲置资金，从而击穿主底；ON RRP 为非银主体补齐了第二道底板。',
    },
    {
      id: 'q2-tga-reserve-drain',
      prompt:
        '对照美联储 2020 年 6 月 24 日 Box 3.5 账目（总资产 $7,082B，准备金 $2,938B，TGA $1,587B）。若联储总资产与流通现金不变，财政部发债筹资并将 $400B 暂存于 TGA 账户，银行准备金将如何变化？',
      options: [
        '保持不变，因美联储未卖出任何国债，也未实施缩表',
        '精确减少 $400B（降至 $2,538B），因负债端 TGA 扩张会 1:1 挤占准备金；若逼近 $1.5T 甚至可能重演 2019 年 9 月回购紧张',
        '增加 $400B，因财政部发债通过 1/rr 乘数放大准备金',
        '取决于银行意愿，商业银行可拒绝向 TGA 划转资金',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '准备金不仅取决于资产端规模，也受负债端流通现金与 TGA 的 1:1 反向挤压。',
        2: '公众和机构购债缴款会将资金从商业银行准备金账户划入财政部 TGA 账户，使准备金等额减少。',
        3: '财政缴款与国债结算属强制清算，恒等式 Reserves ≡ Assets − Currency − TGA − Other 严格成立。',
      },
      intuitionExplanation:
        '在联储总资产不变的前提下，负债端内部此消彼长。财政部发债回笼 $400B 存入 TGA 而暂未支出，银行体系准备金必然精确减少 $400B。',
    },
    {
      id: 'q3-qe-myth-and-lags',
      prompt:
        '结合资产负债表机理与历史实证，以下哪项对量化宽松（QE）与通胀关系的判断最准确？',
      options: [
        'QE 通过货币乘数向商业银行赠送免费资金，资产翻倍必然在 1 年内引爆恶性通胀',
        '2008–2014 年美国联储资产增至 $4.5T、1999–2003 年日本货币增发 50% 均未立即引爆高通胀；QE 是向非银机构的资产置换，是否引发高通胀取决于资金滞留金融体系还是叠加财政支出与供给约束',
        'QE 只能压低隔夜利率，无法影响长期国债收益率与企业融资成本',
        '所有货币宽松在任何周期里都属于“推绳子”，完全无效',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '2010 年代美国与日本实证均证伪了 QE 必然迅速引发恶性通胀，且 QE 并非向银行赠送利润。',
        2: 'QE 恰恰是在隔夜利率触及 ELB 后，通过向非银购买长债压低长端收益率。',
        3: '“推绳子”主要发生在恐慌惜贷的深度衰退期；常规周期中宽松经 1–3 年传导依然有效。',
      },
      intuitionExplanation:
        'QE 本身是用银行存款置换养老基金手里的长期债券，并不直接向居民发放消费资金。2010 年代私人部门去杠杆使资金滞留金融体系，而 2020–2021 年叠加财政直发支票与供应链受阻才显著推升通胀。',
    },
    {
      id: 'q4-taylor-principle-and-lags',
      prompt:
        '若某经济体通胀由 2% 升至 6%（+4 个百分点），央行仅将名义利率上调 +2 个百分点，并计划逐月观察后再调整。结合泰勒原则与政策时滞，该操作的主要风险是？',
      options: [
        '只要名义利率上升，政策立场就必然在收紧经济',
        '名义加息幅度低于通胀涨幅，导致实际利率反降约 2 个百分点变相刺激需求；叠加 1–3 年政策时滞，后续失锚易迫使央行大幅紧缩引发硬着陆',
        '实际利率会立刻飙升 6 个百分点，导致下月陷入通缩',
        '应当立即恢复固定 3% 货币增速规则，因为现代 M1 流通速度高度稳定',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '借贷决策取决于扣除通胀后的实际利率 r ≈ i − π，名义涨幅跑输通胀反而压低实际借贷成本。',
        2: '方向相反：名义利率涨幅小于通胀涨幅时，实际利率是下行而非飙升。',
        3: '金融创新及 2020 年 M1 口径修订已使流通速度剧烈震荡，固定货币增速规则早已失效。',
      },
      intuitionExplanation:
        '泰勒原则要求 ∂i/∂π > 1：通胀上升 4 个百分点而名义利率仅加 2 个百分点，实际利率反降 2 个百分点。再叠加 1–3 年的传导时滞，拖延紧缩往往迫使后期采取更剧烈的加息。',
    },
  ],
};
