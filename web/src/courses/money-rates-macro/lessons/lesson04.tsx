import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim04CentralBankToolbox } from '../components/Sim04CentralBankToolbox';

export const lesson04: LessonDefinition = {
  id: 'lesson-04-central-bank-toolbox',
  number: 4,
  shortTitle: '央行工具箱与充裕准备金',
  title: '第 4 课：央行工具箱——美联储到底是怎么“拧紧”全球利率水龙头的？',
  tagline:
    '旧课本里“靠少印准备金把利率挤上去”的时代早已落幕——亲手坐上美联储操作台，看懂充裕准备金双底板、Box 3.5 账本、扩表(QE)/缩表(QT)与 1–3 年政策时滞。',
  estimatedMinutes: 16,
  coreTakeaway:
    '现代美联储已永久转入“充裕准备金框架”，不再靠每日买卖国债微调准备金数量，而是直接用 IORB（银行主底）+ ON RRP（非银辅底）+ 贴现窗（天花板）围出利率走廊；同时由于联储资产负债表硬恒等式（TGA 吸金可 1:1 抽干准备金）以及 1–3 年的漫长传导时滞，任何货币操作都像在浓雾里驾驶万吨巨轮。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 驾驶浓雾里的万吨巨轮：法定双重使命与 2020 框架大修</h2>
        <p>
          新闻里常把美联储主席形容成“全球经济的遥控器”，仿佛他在每年 <strong>8 次 FOMC 例会</strong>（联邦公开市场委员会，决定加息降息的最高决策会议）上按一下按钮，明天的物价和就业就会乖乖听话。
        </p>
        <p>
          真实的央行操作恰恰相反——它更像在浓雾里驾驶数十万吨巨轮：今天把舵往左打死，船头要等 <strong>1 到 3 年</strong>才会彻底转过来，而仪表盘上的经济数据还延迟数月且常事后大修。
        </p>
        <p>
          美国国会通过 1977 年《联邦储备法》修订案，给美联储立下了俗称<strong>“双重使命（Dual Mandate）”</strong>
          的法定航标：<strong>最大化就业（maximum employment）</strong>与<strong>物价稳定（stable prices）</strong>
          （法律条文还写着第三项“温和的长期利率”，但官方明确指出只要前两项达标，长期利率自然温和）。
        </p>
        <p>
          不过，2008 年危机后的十多年里出现了一个新麻烦：由于通胀预期钉在低位、人口老龄化、全球化、生产率放缓与全球安全资产渴求，<strong>中性实际利率 r*</strong> 一路下行。
        </p>
        <p>
          2015–2018 年美联储辛苦加息三年，终点也才停在 <code>2.25%–2.50%</code>（不到 2007 年 <code>5.25%</code> 的一半），危机一来动辄撞上 <strong>0% 有效利率下限（ELB）</strong>。于是，美联储在 <strong>2020 年 8 月</strong>对政策框架做了三次大改：
        </p>
        <ul>
          <li>
            <strong>就业端改看单边“缺口（shortfalls）”：</strong>
            不再因为失业率很低就提前加息踩刹车，只在就业<strong>低于</strong>最大就业水平时出手补缺口。
          </li>
          <li>
            <strong>通胀端升级为“灵活平均通胀目标制（FAIT）”：</strong>
            长期锚定 <strong>2% PCE 物价指数</strong>（不是 CPI！PCE 覆盖更广、权重动态更新，替代偏差更小）；如果通胀长期趴在 2%
            以下，就容忍它在之后一段时间里<strong>温和高于 2%</strong>，防止全社会滑向通缩预期。
          </li>
          <li>
            <strong>直面常规降息空间腰斩的现实：</strong>
            确认将前瞻指引与大规模资产购买（QE）保留为触及 ELB 后的常备非常规武器。
          </li>
        </ul>
      </section>

      <section className="lesson-section">
        <h2>2. 颠覆旧课本：为什么现代美联储靠“两道地板 + 一道天花板”控利率？</h2>
        <p>
          如果你读过十年前的教材，大概记得这套老剧情：2008 年前全美银行准备金非常稀缺（长期不到 <strong>$20B</strong>；后文 <code>B</code> 代表十亿美元、<code>T</code> 代表万亿美元），联储每天微调买卖国债就能把隔夜利率（<code>EFFR</code>）挤上陡坡。
        </p>
        <p>
          但几轮量化宽松（QE）把水池彻底灌满：全美银行准备金在 2014 年底飙至 <strong>$2.7 万亿（占 GDP 15%）</strong>，2020 年 6 月达 <strong>$2.9 万亿</strong>，且联储在 <strong>2020 年 3 月将法定准备金率降至 0%</strong>！
        </p>
        <p>
          当泳池水位淹过屋顶时，多倒一桶或舀走一桶水根本撼动不了利率。于是 FOMC 在 <strong>2019 年 1 月官宣永久采用“充裕准备金框架（Ample-Reserves Regime）”</strong>，改用行政管理利率直接焊死走廊：
        </p>

        <CalloutBox kind="intuition" title="大白话利率走廊：ON RRP ≤ EFFR ≈ IORB ≤ 贴现窗（为什么非得有两道地板？）">
          <p>
            想象一场每天进行的银行间资金拍卖会，美联储不再靠减少筹码数量来抬价，而是直接站在台边公布三个“官方挂牌价”：
          </p>
          <p className="mono" style={{ fontWeight: 600, margin: '0.45rem 0 0.65rem' }}>
            ON RRP（非银硬底） ≤ EFFR（市场实际成交价） ≈ IORB（银行主底） ≤ 贴现窗一级信贷利率（天花板）
          </p>
          <p>
            <strong>第一道地板（IORB，2021 年 7 月 29 日由旧版法定与超额准备金利率合并而来）：</strong>
            美联储直接给商业银行存放在联储的准备金发利息。银行又不傻——躺在联储躺赚 5.40% 无风险利息，怎么可能以 5.10% 借给同行？所以 IORB 焊死了商业银行的出借底价。
          </p>
          <p>
            <strong>那为什么还要大费周章造第二道地板（ON RRP，隔夜逆回购）？</strong>
            因为联邦基金市场上还有一大批<strong>没资格领 IORB 的非银大金主</strong>——如政府支持企业（GSEs，例如<strong>联邦住房贷款银行 FHLBs</strong>）与大型货币市场基金（类似“美元版余额宝”）。
          </p>
          <p>
            如果没有 ON RRP，这些非银机构宁愿以远低于 IORB 的利息把钱借给银行套利，硬生生把市场利率 EFFR 拽穿地板。ON RRP 允许合格非银把闲钱隔夜存进美联储领息，彻底堵死了非银套利漏洞！
          </p>
          <p>
            <strong>头顶天花板（贴现窗 Discount Window）：</strong>
            任何银行实在借不到钱，可以拿抵押品找美联储贴现窗借一级信贷，因此市场拆借利率永远高不过贴现窗利率（切记：贴现率<strong>永远高于</strong>目标利率区间，千万别被某些旧版教材把贴现率画在目标利率下方的笔误带偏！）。
          </p>
        </CalloutBox>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>现代常规工具</th>
                <th>走廊角色</th>
                <th>适用对象</th>
                <th>核心作用机理（充裕准备金框架）</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>IORB（准备金余额利率）</strong></td>
                <td>主导地板</td>
                <td>商业银行 / 存款机构</td>
                <td>一调 IORB，银行拆借与短期市场利率立刻同步平移，无需每天大举买卖国债</td>
              </tr>
              <tr>
                <td><strong>ON RRP（隔夜逆回购）</strong></td>
                <td>辅助硬底</td>
                <td>GSEs (FHLBs) / 货币基金等非银</td>
                <td>补齐非银无法领取 IORB 的制度盲区，焊死货币市场绝对底部</td>
              </tr>
              <tr>
                <td><strong>贴现窗（Discount Window）</strong></td>
                <td>利率天花板</td>
                <td>存款机构（需抵押品）</td>
                <td>一级信贷利率恒高于目标区间，封顶隔夜利率波动并充当最后贷款人</td>
              </tr>
              <tr>
                <td><strong>公开市场操作（OMOs）</strong></td>
                <td>水位维护器</td>
                <td>一级交易商（获联储授权直接交易的大型投行/银行）</td>
                <td>不再逐日挤利率，而是定期补水对冲现金增长与财政部 TGA 抽水，守住“充裕线”</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="lesson-section">
        <h2>3. 联储账本的隐藏抽水机：Box 3.5 恒等式、TGA 与 2019 缩表暗礁</h2>
        <p>
          哪怕进入充裕准备金时代，美联储也绝不是对准备金数量撒手不管——因为有一条铁打的复式记账恒等式永远管着银行体系的水位。打开美联储官方指南{' '}
          <code>Box 3.5</code> 公布的 <strong>2020 年 6 月 24 日</strong>真实账本（单位：十亿美元）：
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>资产端（钱放哪去了）</th>
                <th className="num">金额 ($B)</th>
                <th>负债与资本端（钱是谁的）</th>
                <th className="num">金额 ($B)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>美国国债（U.S. Treasuries）</td>
                <td className="num">$4,197B</td>
                <td><strong>银行体系准备金（Reserves）</strong></td>
                <td className="num"><strong>$2,938B</strong></td>
              </tr>
              <tr>
                <td>机构债与机构 MBS（政府背景房贷打包债）</td>
                <td className="num">$1,946B</td>
                <td>流通中现金（纸币 Currency）</td>
                <td className="num">$1,915B</td>
              </tr>
              <tr>
                <td>其他资产（含紧急流动性工具）</td>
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
                <td><strong>负债与资本合计（精确相等）</strong></td>
                <td className="num"><strong>$7,082B</strong></td>
              </tr>
            </tbody>
          </table>
        </div>

        <p>
          盯着这张表看 3 秒钟，你会发现一个隐藏极深的抽水秘密：移项可得
          <strong> 银行准备金 ≡ 联储总资产 − 流通中现金 − 财政部 TGA − 其他负债</strong>。
        </p>
        <p>
          把<strong>财政部一般账户（TGA）</strong>想成美国政府开在联储的“国家总活期存折”就秒懂了：<strong>哪怕美联储一分钱国债都不卖，只要财政部发债筹钱并把资金存进 TGA 还没花出去，TGA 每涨 $1，银行准备金就被 1:1 抽走 $1！</strong>
        </p>
        <p>
          2019 年 9 月就爆发过真实惊险一幕：联储自 2017 年底开启被动缩表（QT，到期不续投），叠加现金增长与 9 月中旬企业缴税推高 TGA，银行准备金跌至约 <strong>$1.5 万亿（~7% GDP）</strong>。水池一脚踩穿“充裕水面”，隔夜回购市场利率骤然飙升，逼得联储立刻重启购债补水！
        </p>
        <p>
          至于利率撞上 0% 下限（ELB）后的三大非常规武器，也要把真实机理记牢：
        </p>
        <ul>
          <li>
            <strong>量化宽松（QE，官方全称“大规模资产购买计划 LSAPs”）：</strong>
            央行向<strong>养老基金等非银机构</strong>买入长债与 MBS，靠资产组合再平衡压低长端利率（2020 春首要目标是救回瘫痪的国债市场运转）。它既不是给民众发消费现金，也不是给银行白送免费利润，更不靠准备金乘数放贷。
          </li>
          <li>
            <strong>前瞻指引（Forward Guidance）：</strong>
            长端房贷和 10 年期国债利率取决于市场对<em>未来一整条短期利率路径</em>的预期。2012 年 12 月起美联储从模糊的“长期维持低利率”升级为挂钩失业率与通胀阈值的<strong>结果导向型前瞻指引</strong>，直接靠“说话的信用”压平长端曲线。
          </li>
          <li>
            <strong>Section 13(3) 紧急救助授权：</strong>
            2010 年《多德-弗兰克法案》收紧后，必须满足“异常且紧迫情况”、<strong>普惠广泛资格（严禁定向救单一破产公司）</strong>、保护纳税人且须<strong>财政部长批准</strong>；2020 年春美联储依此设立了去重后共 <strong>9 项</strong>独立紧急信贷便利。
          </li>
        </ul>
      </section>

      <section className="lesson-section">
        <h2>4. 动手实验：坐上美联储操作台，亲手测试利率走廊与政策滞后</h2>
        <p>
          下面这个双面板控制台完全由纯 TypeScript 数学引擎驱动。建议按这 3 步把两个页签都玩透：
        </p>
        <ol>
          <li>
            <strong>第一步（体验“平坦地板 vs 稀缺陡坡”）：</strong>
            在页签 1 默认的充裕状态（<code>1.70x</code>）下，直接拉动 <strong>IORB / ON RRP</strong> 观察 EFFR 丝滑跟着走；然后把<strong>准备金供给充裕度</strong>往左拉进 <code>0.60x</code> 稀缺区，亲眼看 EFFR 脱离地板急蹿向贴现窗天花板！
          </li>
          <li>
            <strong>第二步（验证 Box 3.5 暗礁）：</strong>
            点击下方预设「财政部发债吸金 TGA +$500B」看联储总资产不变而准备金精确减少 <code>-$500B</code>；再点「深度 QT -$1,500B（穿破 $1.5T 线）」触发 2019.09 <code>$1.5T</code> 压力警报，并点击「将当前准备金同步至上方走廊图」观察两套系统的物理联动。
          </li>
          <li>
            <strong>第三步（感受 1–3 年滞后与泰勒原则）：</strong>
            切到页签 2「滞后传导 &amp; Taylor 标尺」，先对比「沃尔克式铁腕紧缩 (+450 bps)」与「预防性软着陆风格化剧本 (+125 bps)」，再试着把<strong>通胀缺口权重 w_π</strong> 往左拉到 <code>≤ 0</code>，看看加息跑输通胀会怎么让实际利率反降！
          </li>
        </ol>

        <Sim04CentralBankToolbox />
      </section>

      <section className="lesson-section">
        <h2>5. 为什么货币政策常翻车？——长时滞、滞胀破产与“推绳子”</h2>
        <p>
          就算拥有全世界最精密的利率走廊，央行的工作依然如履薄冰。横跨 1970–2020 年十轮美国重大周期，三道现实硬墙反复教训过过度自信的决策者：
        </p>

        <CalloutBox kind="case" title="历史双面镜：1979–82 沃尔克重锤 vs 1993–95 罕见软着陆">
          <div className="compare-grid" style={{ margin: '0.3rem 0 0' }}>
            <div className="compare-card">
              <strong style={{ color: 'var(--accent-danger)', display: 'block', marginBottom: '0.35rem' }}>
                铁腕硬着陆（1979–1982）
              </strong>
              <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
                面对两位数通胀，沃尔克把联邦基金利率从 1977 年 <code>5.5%</code> 砸到 1981 年 <strong>16.4%</strong>。通胀从 <code>&gt;10%</code> 压回 1983 年 <code>3.2%</code>，但代价是背靠背两次衰退、失业率从 <code>5.8%</code> 飙至 <strong>9.7%</strong>。
              </p>
            </div>
            <div className="compare-card">
              <strong style={{ color: 'var(--accent-positive)', display: 'block', marginBottom: '0.35rem' }}>
                教科书级软着陆（1993–1995）
              </strong>
              <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
                因深知 <strong>1–3 年传导时滞</strong>，美联储在通胀起火前提前行动，将利率从 <code>3.0%</code> 稳步抬升至 <strong>5.8%</strong>，在未触发衰退的前提下平抑了通胀预期，成为战后屈指可数的成功软着陆范例。
              </p>
            </div>
          </div>
        </CalloutBox>

        <CalloutBox kind="pitfall" title="三大历史翻车现场：菲利普斯菜单崩塌、“推绳子”失效与流通速度失控">
          <p>
            <strong>坑一：把短期通胀-失业权衡当成永久“政策菜单”。</strong>
            1960 年代人们以为多忍受通胀就能永久换来低失业。结果 <strong>1973–1975</strong> 与 <strong>1980–1982</strong> 两次石油冲击引爆高通胀与高失业并存的<strong>滞胀</strong>——<strong>长期菲利普斯曲线（LRPC）在自然失业率处是垂直的</strong>，放水只会收获更高通胀。
          </p>
          <p>
            <strong>坑二：深度衰退中的“推绳子（Pushing on a String）”。</strong>
            加息像“拉绳子”一拉就紧，降息宽松在恐慌期像“推绳子”：<strong>1999–2003 年日本</strong>把利率压到 <strong>0%</strong> 并两年猛增货币约 <strong>50%</strong> 仍未能拉动需求。
          </p>
          <p>
            美国 2008–2014 年 QE1–QE3 把资产翻 5 倍至 <code>$4.5T</code> 仍低通胀，直到 2020–2021 年叠加<strong>财政直发支票 + 供应链受阻</strong>才点燃高通胀。
          </p>
          <p>
            <strong>坑三：迷信固定印钞速度（Friedman 3% 规则的实证破产）。</strong>
            交易方程 <code>MV ≡ PQ</code> 虽恒成立，但 1980 年代金融创新令货币流通速度 <code>V</code> 剧烈无规律震荡（2020 年 5 月储蓄存款并入 M1 更令其断崖暴跌），盯死货币增速反而放大波动，迫使全球央行转向利率目标制。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="防洗脑边界与来源诚实声明：泰勒规则不是央行自动驾驶仪（且非底层 6 PDF 原载）">
          <p>
            <strong>透明来源声明（铁律 2）：</strong>
            页签 2 中的<strong>泰勒规则（i = r* + π + w_π(π − π*) + w_y(y − y*)）</strong>与<strong>泰勒原则（∂i/∂π &gt; 1）</strong>属于<strong><code>[学派争议/经验法则]</code></strong> 外部教学参考标尺，<strong>并未印在本课 6 份底层 PDF 中</strong>。
          </p>
          <p>
            而双重使命、2020 FAIT、1–3 年时滞、沃尔克与日本实证均直接出自 <code>[Doc03]</code> 与 <code>[Doc04]</code>。
          </p>
          <p>
            <strong>为何现实央行绝不机械照搬公式？</strong>
            第一，中性实际利率 <code>r*</code> 与潜在产出 <code>y*</code> 只能事后估算；第二，算出负利率时会撞上 <strong>0% 有效下限（ELB）</strong>；第三，面对供给冲击与非对称目标，决策本质上是艰难的风险权衡。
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
        '既然美联储已经通过准备金余额利率（IORB）向商业银行支付高额无风险利息，为什么在现代“充裕准备金框架”下还必须额外设立隔夜逆回购工具（ON RRP）？',
      options: [
        '因为美联储打算用 ON RRP 取代贴现窗，充当隔夜利率走廊的天花板上限',
        '因为商业银行不能领取 IORB，只能把钱放进 ON RRP 才能赚取央行利息',
        '因为联邦基金市场上的非银大金主（如联邦住房贷款银行 FHLBs 与货币基金）无资格领取 IORB，若无 ON RRP 兜底，它们会以低于 IORB 的利率融出资金导致 EFFR 击穿地板',
        '因为美国法定准备金率高达 10%，ON RRP 专门用来替代法定准备金的日常清算',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '方向反了！贴现窗才是天花板（上限），ON RRP 是辅助地板（下限），严格满足 ON RRP ≤ EFFR ≈ IORB ≤ 贴现窗。',
        1: '刚好说反！商业银行/存款机构领取的是 IORB；拿不到 IORB 的是 GSEs（FHLBs）与货币市场基金等非银机构。',
        3: '美联储已在 2020 年 3 月将法定准备金率降至 0%，ON RRP 的使命是给非银机构提供无风险隔夜利率底板。',
      },
      intuitionExplanation:
        '如果全市场只有商业银行，IORB 一道地板就够了。但现实中像 FHLBs 和大型货币基金手里握着海量闲钱却没资格开准备金账户领 IORB——没有 ON RRP，它们宁可贴着更低利率借给银行赚套利差，把市场成交价 EFFR 拉到 IORB 底下。ON RRP 正是给非银机构补上的“第二道硬底板”。',
    },
    {
      id: 'q2-tga-reserve-drain',
      prompt:
        '对照美联储 2020 年 6 月 24 日官方 Box 3.5 账目（总资产 $7,082B，银行准备金 $2,938B，TGA $1,587B）。假设美联储总资产纹丝不动、公众现金不变，但美国财政部大规模发债筹资并把 $400B 现金暂存在 TGA 账户里还没花出去。银行体系准备金会如何变化？',
      options: [
        '纹丝不动，因为美联储根本没有卖出一分钱国债，也没有实施缩表（QT）',
        '精确减少 $400B（降至 $2,538B），因为联储负债端内部 TGA 扩张会 1:1 挤占银行准备金；若准备金被抽至 ~$1.5T 附近甚至可能重演 2019.09 回购压力',
        '反而增加 $400B，因为财政部发债会通过传统 1/rr 货币乘数自动放大银行准备金',
        '取决于商业银行的心情，银行可以拒绝把钱划入财政部 TGA 账户',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '这是最常见的直觉盲区！准备金不仅受联储资产端（QE/QT）影响，也受负债端其他科目（现金、TGA）1:1 反向挤压。',
        2: '恰恰相反，公众与机构买国债缴款时，资金从商业银行准备金账户划进了财政部在联储的 TGA 账户，准备金等额减少。',
        3: '买国债缴税/缴款属于跨账户强制清算，复式记账恒等式 Reserves ≡ Assets − Currency − TGA − Other 必然精确成立。',
      },
      intuitionExplanation:
        '把美联储负债端想象成一个固定容积的水箱（总资产不变）：里面装的钱要么在银行的“准备金”格子里，要么在财政部的“TGA”格子里。财政部发债收钱不花，相当于把 $400B 从银行格子抽进 TGA 格子——哪怕联储没搞 QT，银行体系照样少了 $400B 准备金！',
    },
    {
      id: 'q3-qe-myth-and-lags',
      prompt:
        '关于量化宽松（QE）与通胀的关系，以下哪项结合历史实证与资产负债表机理的判断最准确？',
      options: [
        'QE 本质是央行按货币乘数给商业银行免费送钱放贷，所以只要央行资产翻倍，1 年内必然爆发恶性通胀',
        '2008–2014 年美国 QE 让联储资产飙升 5 倍至 $4.5T、1999–2003 日本货币增发 50% 均未立即引爆高通胀；QE 是向非银机构做资产置换，是否引发高通胀高度取决于资金是否停留在金融体系/还债回流，还是叠加财政直达消费与供给受限',
        'QE 只能压低隔夜利率，对长期国债收益率和企业市场融资成本完全没有任何影响',
        '历史证明所有货币宽松永远都是“推绳子”，在任何经济周期里降息和 QE 都彻底无效',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '2010 年代美国（核心通胀 1.5%–2%）与日本实证直接证伪了“QE 必然立刻恶性通胀”；且 QE 并非给银行白送免费钱。',
        2: '说反了！QE 恰恰是在隔夜利率触及 ELB 后，通过向非银买入长期国债/MBS 的资产组合再平衡直接压低长端利率。',
        3: '过度极端了！OpenStax 明确指出“推绳子”主要发生在恐慌惜贷的深度衰退期，常规周期中宽松经 1–3 年时滞依然有效。',
      },
      intuitionExplanation:
        '同是万亿美元级扩表，为什么 2010s 低通胀而 2021 年高通胀？因为 QE 本身只是“用存款把养老基金手里的长债换出来”，并不直接往居民钱包塞钱；2010s 银行囤积准备金、居民企业去杠杆还债（回流），而 2020–2021 年叠加了财政直接发支票刺激消费与疫情供应链受阻（商品供给收缩），才共同点燃高通胀。',
    },
    {
      id: 'q4-taylor-principle-and-lags',
      prompt:
        '假设某经济体通胀率突然从 2% 飙升至 6%（+4 个百分点），一位害怕得罪市场的央行行长只敢把名义政策利率上调 +2 个百分点，而且心想“下个月看通胀没跌再加也不迟”。结合泰勒原则（教学标尺）与货币传导时滞，这种操作最危险的问题是什么？',
      options: [
        '只要名义利率往上涨了，就一定在给经济踩刹车，完全不会刺激通胀',
        '名义加息幅度（+2 个百分点）跑输通胀涨幅（+4 个百分点），导致实际利率反而下降约 2 个百分点变相刺激经济；且由于货币政策存在 1–3 年长时滞，等通胀彻底失锚再猛加息极易被迫演变成沃尔克式硬着陆过冲',
        '实际利率会瞬间暴涨 6 个百分点，导致经济下个月立刻跌入深度通缩',
        '说明该国必须立刻恢复 1970 年代弗里德曼固定 3% 货币增速规则，因为现代 M1 流通速度绝对恒定不变',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '错把名义当实际！借款人看的是扣除通胀后的实际利率 r ≈ i − π，通胀涨 4% 而名义利率只涨 2%，实际借钱成本反而变便宜了！',
        2: '算反方向了：名义利率涨得比通胀慢，实际利率是下降而不是暴涨。',
        3: '1980 年代以来金融创新（及 2020 年 5 月 M1 定义修订）已令 M1 流通速度剧烈不稳定，正是导致固定货币增速规则破产的原因。',
      },
      intuitionExplanation:
        '这就是“泰勒原则（∂i/∂π > 1）”最核心的直觉：物价涨了 4 块钱，你的名义利率只涨 2 块钱，等于实际利率反降 2 块钱，不仅没踩刹车还在偷偷踩油门！更麻烦的是，货币政策主效应要 1–3 年后才全面显现，拖到后面失控再猛拉手刹，就会把船头甩进衰退沟里。',
    },
  ],
};
