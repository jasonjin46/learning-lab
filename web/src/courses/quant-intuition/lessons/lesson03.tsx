import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim03PerpLeverageLiq } from '../components/Sim03PerpLeverageLiq';

export const lesson03: LessonDefinition = {
  id: 'lesson-03-leverage-liquidation',
  number: 3,
  shortTitle: '杠杆与爆仓线',
  title: '第 3 课：杠杆与爆仓线——全仓、逐仓、标记价格与插针',
  tagline: '为什么 10 倍杠杆绝不是跌 10% 才爆仓？全仓调杠杆为什么救不了命？币本位 1 倍做多又为何会在腰斩时归零？',
  estimatedMinutes: 18,
  coreTakeaway:
    '强平线从来不是简单的 1/L：维持保证金、平仓费、阶梯档位、币本位“跌价叠加亏币”的非线性加速，以及标记价格在故障时的退化，共同决定了你在真实市场里离爆仓到底还有多远。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 为什么 10 倍杠杆，跌不到 10% 就已经被强平？</h2>
        <p>
          先用一句话看懂什么是<strong>永续合约</strong>：它是一种没有到期日的期货合约，允许你交一小笔押金（<strong>保证金</strong>），去撬动更大金额（<strong>名义仓位</strong>）来买涨（<strong>做多</strong>）或买跌（<strong>做空</strong>）。比如拿 <code>$1,000</code> 保证金开 <code>10x</code> 杠杆，就是用 1 千块去控制价值 <code>$10,000</code> 的比特币仓位。
        </p>
        <p>
          很多新手第一次打开界面，看到 <code>10x</code> 杠杆，下意识心算：“本金放大 10 倍，那只要币价不跌够{' '}
          <strong>10%</strong>，我就安全！”
        </p>
        <p>
          现实会立刻给你上一课：在 BTC <code>$60,000</code> 开一张 10 倍逐仓多单，哪怕处在手续费和门槛最低的第一档，
          你往往在跌到 <strong>$54,271（仅 -9.55%）</strong> 时就被系统一键强平了；如果你仓位更大或者做的是空单，强平线甚至会贴得更近。
        </p>
        <p>
          用大白话讲，<strong>交易所不是慈善机构</strong>。如果你亏光最后 1 分钱才去市价平仓，行情稍微滑点 0.5%，
          卖出来的钱就不够还借款了——这叫<strong>穿仓坏账</strong>。为了把坏账概率压到最低，交易所会提前在你的本金里划出两条硬底线：
        </p>
        <ul>
          <li>
            <strong>维持保证金（Maintenance Margin, MM）</strong>：相当于“生命维持线”。一旦你的账户净值跌到这条线，
            说明剩下的押金只够应付强制平仓的流动性缓冲，引擎必须立刻接管平仓。
          </li>
          <li>
            <strong>预估平仓手续费缓冲</strong>：像 Bybit 会按普通用户 <code>0.055%</code> 市价 Taker 费率预估强平平仓费。
            <ul>
              <li>
                <strong>做空安全垫天生更窄</strong>：<strong>空单破产价高于多单</strong>，冻结平仓费更贵；且涨价时名义仓位和维持保证金同步膨胀！
              </li>
            </ul>
          </li>
        </ul>
      </section>

      <section className="lesson-section">
        <h2>2. 新手最大心理陷阱：全仓模式下，调低杠杆救不了你！</h2>
        <p>
          爆仓前的暴跌夜里，无数交易员干过同一件毫无用处的事：<strong>在全仓（Cross）模式下，手忙脚乱地把界面上的杠杆倍数从 20x 调低到 5x</strong>，
          以为这样就能把爆仓线拉远。
        </p>
        <p>
          先分清两种保证金架构的本质区别：
        </p>
        <ul>
          <li>
            <strong>逐仓（Isolated）= 独立保险箱</strong>：你给这笔仓位单独拨出一笔固定押金（初始保证金 = 名义仓位 ÷ 杠杆）。
            调低杠杆时，你需要往这个小箱子里多塞钱，强平价因此被拉远；万一爆仓，最多只亏掉这个箱子里的钱，不动账户其余余额。
          </li>
          <li>
            <strong>全仓（Cross）= 整个账户一口大锅</strong>：你账户里的<strong>全部余额</strong>都已经在给这笔仓位兜底了。
            你在界面上把 20x 改成 5x，只是让系统把“已占用初始保证金”的展示数字改大了 4 倍——<strong>锅里的总水（账户总权益）一滴没多，锅里的石头（名义仓位大小）一克没轻</strong>，
            所以强平价<strong>分毫不差、纹丝不动</strong>！
          </li>
        </ul>

        <CalloutBox kind="intuition" title="一句话记住全仓强平的真相">
          <p>
            在全仓模式下，<strong>真正决定你爆仓线的，只有「账户总权益」和「名义仓位大小」这两个数字</strong>（也就是你的<strong>实际有效杠杆 = 名义仓位 ÷ 总权益</strong>）。
            界面上的“全仓杠杆滑块”只决定你开新仓时的最高上限，改它绝不会拯救已有仓位——想拉远全仓强平价，只有两条真路：<strong>往账户里充真金白银，或者平掉一部分仓位</strong>。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>3. 阶梯维持保证金：为什么买得越多，强平线越近？</h2>
        <p>
          小散户拿 1 万美元爆仓，买卖挂单队列（订单簿）瞬间就能吃掉；但如果巨鲸拿 2 亿美元爆仓，一脚油门能把整个交易所砸穿。
          因此主流永续交易所都实行<strong>阶梯维持保证金（按仓位大小分档）</strong>：名义仓位越大，允许的最高杠杆越低，维持保证金占仓位的比例（<strong>维持保证金率，MMR</strong>）越高。
        </p>
        <p>
          如果设计得很粗糙（跨过门槛整笔仓位突然按高费率算），就会出现“多买 1 美元，维持保证金突然暴涨几千美元导致当场爆仓”的荒诞悬崖。
          交易所怎么解决的？答案就像<strong>个人所得税的超额累进税率</strong>——引入一个<strong>速算扣除数（Maintenance Deduction, MD）</strong>：
        </p>
        <p style={{ textAlign: 'center' }}>
          <code>维持保证金 MM(V) = 名义仓位 V × 当前档位 MMR − 速算扣除数 MD</code>
        </p>
        <p>
          这样每跨过一档边界，维持保证金曲线都是平滑折弯、严格连续的。但请注意一个极其隐蔽的<strong>「被动升档夹杀」</strong>：
          在 Bybit 等动态风险限额平台上，仓位名义价值按 <code>数量 Q × 标记价格</code> 实时重算。
        </p>
        <p>
          <strong>如果你拿着空单遇到标的暴涨，即便一分钱没加仓，名义价值也会被迫膨胀、跳进更高一档 MMR</strong>——一边浮亏扩大，一边强平门槛抬高，形成双重绞杀！
        </p>
      </section>

      <section className="lesson-section">
        <h2>4. 动手实验：亲手戳破「全仓杠杆」与「1x 币本位」幻觉</h2>
        <p>
          下方沙盘由真实交易所公式引擎驱动（零造假曲线）。强烈建议按顺序完成这 3 个动手测试：
        </p>
        <ol>
          <li>
            点击右上角<strong>「全仓杠杆幻觉」</strong>，然后把「名义杠杆倍数」滑块从 <code>5x</code> 一路拖到 <code>50x</code>——盯住<strong>精确强平价</strong>看它是不是一动不动！
          </li>
          <li>
            点击<strong>「1x 币本位反转」</strong>，先看 <code>1x 做多</code> 跌多少就爆仓，再点一下切换到<code>做空 Short</code>，见证永不爆仓的数学奇迹。
          </li>
          <li>
            滑到沙盘下半区的<strong>「插针防卫模拟」</strong>，依次切换三种市场危机，观察标记价格如何拦截假插针、又在什么时刻彻底失效。
          </li>
        </ol>

        <Sim03PerpLeverageLiq />
      </section>

      <section className="lesson-section">
        <h2>5. 标记价格（Mark Price）防插针：保护盾的真相与退化暗门</h2>
        <p>
          很多人纳闷：“明明 K 线最低只跌到 <code>$54,800</code>，我的强平价在 <code>$54,300</code>，为什么突然爆仓了？”或者反过来：“K 线瞬间插针跌到 <code>$52,800</code>，为什么我的仓位居然活下来了？”
        </p>
        <p>
          秘密在于交易所同时维护着两套价格：
        </p>
        <ul>
          <li>
            <strong>最新成交价（Last Traded Price, LTP）</strong>：你平时看 K 线默认显示的价格，也是你市价开平仓实际成交的价格。单个交易所流动性薄时，一笔大单就能把它砸出 -12% 的“针”。
          </li>
          <li>
            <strong>标记价格（Mark Price）</strong>：专门用来<strong>计算未实现盈亏和触发强平</strong>的裁判价。为了防止恶意砸盘定点爆破，
            交易所取三个价格的中位数：<code>Mark = Median(Price1, Price2, LastPrice)</code>。
            <ul>
              <li>
                其中前两个价格锚定多家外部大所的<strong>现货指数</strong>：只要外所现货没暴跌，本所哪怕瞬间砸出 -12% 假针，异常低价也会被中位数踢出！
              </li>
            </ul>
          </li>
        </ul>

        <CalloutBox kind="boundary" title="防洗脑边界：Mark Price 不是免死金牌，存在两大失效暗门！">
          <p>
            <strong>失效边界 1（全市场真暴跌）</strong>：如果所有现货交易所同时暴跌 -15%，那现货指数、Price 1、Price 2 和本所成交价会<strong>一起暴跌</strong>，三者中位数同样直线击穿强平线——Mark Price 只防“单所假针”，绝不防“全网真崩”。
          </p>
          <p>
            <strong>失效边界 2（现货源故障退化暗门）</strong>：根据 Bybit 官方规则，一旦任一外部现货交易所指数异常或数据缺失导致 2.5 分钟平均价差无法计算，
            <strong>Bybit 的 Mark Price 将直接退化为本所最新成交价（LTP）</strong>！恰恰在全网闪崩、API 集体卡顿的最危急时刻，防插针护盾可能瞬间消失。
          </p>
          <p>
            而在 Hyperliquid 上，Mark Price 依赖链上验证者节点共识约每 <strong>3 秒</strong>更新一次，在极速插针行情下，基于 Mark Price 触发的止损单也会面临 3 秒窗口的延迟滑点。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>6. 四个用真金白银换来的真实踩坑案例</h2>

        <CalloutBox kind="pitfall" title="踩坑 1：币本位反向合约 1 倍做多，跌 49.75% 照样爆仓归零！">
          <p>
            很多人觉得：“我只开 1 倍杠杆，这不就跟买现货一样吗，怎么可能爆仓？”——<strong>在 USDT 线性合约里确实如此，但在币本位反向（Inverse）合约里，这会要了你的命！</strong>
          </p>
          <p>
            币本位合约用 BTC 本身做抵押品。当你以 <code>$60,000</code> 押入 1 BTC 开 1x 做多，如果 BTC 腰斩到 <code>$30,000</code>：
            你的合约产生 1 BTC 的币本位亏损（正好亏光你的 1 BTC 押金），而此时那 1 BTC 的美元价值也缩水了一半。
          </p>
          <p>
            代入 Bybit 官方反向强平公式（<code>MMR = 0.5%</code>）：1x 反向多单强平价精确等于 <code>0.5025 × 开仓价</code>——<strong>跌 49.75% 即彻底爆仓归零！</strong>
            反过来，<strong>1x 币本位做空</strong>强平价为 <strong>+∞（永不爆仓）</strong>，是机构最常用的“零爆仓合成美元”套保工具。
          </p>
        </CalloutBox>

        <CalloutBox kind="case" title="踩坑 2：2020-03-12 黑色星期四——单日强平竟高达全网持仓的 169%！">
          <p>
            2020 年 3 月 12 日，BTC 单日暴跌 <strong>50%</strong>。学术论文对 BitMEX 逐笔清算数据的复盘令人背脊发凉：
            仅仅这一天，多头强平金额就高达 <strong>8.43 亿美元</strong>，竟然相当于当日全市场未平仓合约总额（OI）的 <strong>169.39%</strong>！
          </p>
          <p>
            为什么爆掉的仓位能比全市场原有持仓还多？因为 60x–100x 高杠杆强平砸穿了变薄的订单簿，触发 30x → 20x → 10x 连环踩踏瀑布，叠加日内抄底多头反复进场被爆。
          </p>
          <p>
            研究者用刻画极端暴跌的“极值理论”（GEV / 厚尾 Fréchet 分布，第 10 课详拆）测算后发出铁血裁决：<strong>教科书正态模型至少低估最优保证金 54% 以上</strong>。
          </p>
          <p>
            想把单日强平概率压到 1% 以下，BTC 币本位反向合约的真实安全边界远不是 100x，而是<strong>多头约 3 倍杠杆（32.56% 保证金）、空头约 5 倍杠杆（21.01% 保证金）</strong>！
          </p>
        </CalloutBox>

        <CalloutBox kind="pitfall" title="踩坑 3：你以为的无风险稳定币中性对冲，暗藏跨币种错配（Quanto）脱锚炸弹">
          <p>
            在 Hyperliquid 交易 BTC/ETH 永续时，很多人顺手在另一家所买现货做“价格中性对冲”（Delta 中性套利：买现货同时开等额永续空单，只赚资金费），却漏看了官方规格书里的一行关键小字：
          </p>
          <p>
            除 <code>PURR-USD</code> 与 <code>HYPE-USD</code> 外，Hyperliquid 绝大多数永续合约采用 <strong>USDC 缴纳保证金和结算盈亏，但锚定的却是外部 USDT 报价源（直接 1:1 不做汇率换算）</strong>！
          </p>
          <p>
            这在金融工程上属于隐性<strong>跨币种计价错配合约（Quanto）</strong>。平时 USDC ≈ USDT 毫无察觉，一旦重演 2023 年硅谷银行危机导致 USDC 脱锚至 $0.88，
            你看似完美的“现货 + 永续”对冲组合会瞬间暴露在赤裸裸的 USDC/USDT 汇率风险与汇率币价联动冲击（协方差风险）下。
          </p>
        </CalloutBox>

        <CalloutBox kind="pitfall" title="踩坑 4：赢麻了却第一个被强制平仓——自动减仓（ADL）与强平瀑布">
          <p>
            当极端暴跌击穿了对手方的保证金、连交易所的官方兜底流动性金库（如 Hyperliquid 的 HLP）或保险基金都扛不住穿仓坏账时，交易所会启动终极核按钮——<strong>自动减仓（Auto-Deleveraging, ADL）</strong>。
          </p>
          <p>
            系统不会找亏钱的人，而是按<strong>「盈利幅度 × 有效杠杆」</strong>排名，<strong>优先把全市场赚最多钱的高杠杆顶级赢家按上一时刻标记价强制撮合平仓</strong>（去填穿仓窟窿，在 Hyperliquid 上连平台兜底的 HLP 仓位都不豁免！）。
          </p>
          <p>
            如果你在做跨所对冲，盈利腿因为杠杆太高被 ADL 强行砍掉，另一家交易所的亏损腿瞬间裸奔在单边暴跌中！同时别迷信「逐仓双向锁仓」：在 Bybit 逐仓下多空 100% 锁仓依然会单边爆仓且可被单独 ADL，只有<strong>全仓完全对冲</strong>才享 ADL 豁免。
          </p>
        </CalloutBox>

        <h3>主流永续平台硬规则速查（实盘跨所必看差异）</h3>
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>规则维度</th>
                <th>Hyperliquid 官方规范</th>
                <th>Bybit 统一账户 (UTA) 官方规范</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>强平瀑布与冷却悬崖</strong></td>
                <td>
                  ① 0 清算费市价平仓（超 $100k 大仓首次仅平 20%，但 <strong>30 秒冷却期</strong>内二次触发立刻 100% 全砸）；② 净值 &lt; 2/3 维持保证金 (MM) 由 HLP 金库接管没收剩余押金；③ ADL
                </td>
                <td>
                  ① 撤增仓活动单；② 高于最低档发立即成交否则取消（IOC）单部分强平降档；③ 仍不足按破产价接管动用保险基金；④ ADL（全仓账户维持保证金率达 100% 触发）
                </td>
              </tr>
              <tr>
                <td><strong>未实现浮盈提现权</strong></td>
                <td>
                  全仓允许提现浮盈，但须留足 <code>max(开仓押金 IM, 10% × 总名义仓位)</code>（隐含最高 10x 提现杠杆锁）
                </td>
                <td>
                  逐仓浮盈既不可开新仓也不可提现；全仓浮盈可开新仓，但<strong>所有模式未平仓浮盈一律禁提</strong>
                </td>
              </tr>
              <tr>
                <td><strong>大仓位风控限额</strong></td>
                <td>
                  连续分段线性阶梯（如主网 BTC 0–$150M 最高 40x / 维持保证金率 MMR 1.25%；超 $150M 20x / MMR 2.5%，速算扣除 MD $1.875M）
                </td>
                <td>
                  动态风险限额（Risk Limit）自动随持仓+活动单升降档（注意空头涨价被动升档）；平台调参致账户维持保证金率 ≥ 75% 触发 10 天只减仓缓冲
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: 'Hyperliquid 连续分段线性阶梯维持保证金与全仓杠杆无关性',
      kind: '数学定理/交易所硬规则',
      formula:
        'MM(V) = V · MMR(n) − MD(n),   MMR(n) = 1 / (2 · L_max(n))\nMD(0) = 0,   MD(n) = MD(n−1) + B_n · (MMR(n) − MMR(n−1))\nP_liq = P − side · margin_available / [Q · (1 − l · side)]',
      summary:
        '通过递推速算扣除数 MD(n)，维持保证金函数 MM(V) 在全部档位边界 B_n 处严格连续，消除跨档强平悬崖。在全仓模式下，margin_available = account_value − MM(P) 严格不依赖界面设定的名义杠杆 L，改变全仓杠杆不会移动强平价；多空分母 (1 − l·side) 导致空头随价格上涨安全垫被额外压缩。',
      assumptions:
        '单向净持仓架构，忽略开仓后资金费持续扣款与全仓其余仓位联动盈亏；未实现浮盈提现受剩余保证金 ≥ max(IM, 0.1 × Total Notional) 硬锁约束。',
      boundaries:
        '名义价值超 100k USDC 的大仓位首次强平仅平 20%，但触发 30 秒冷却期后若再触线立即 100% 全额市价砸盘；净值跌破 2/3 MM 后由 HLP 接管并没收全部剩余维持保证金。另注：本地网络代理下 binance.com 官方 FAQ 返回 HTTP 503，本课交易所硬规则均严格核验自已完整通读的 Hyperliquid 与 Bybit 官方规范，绝不猜测或外推未读条文。',
      citations: ['[Doc10-HL, L14–L49, L56–L120, L162–L221]'],
    },
    {
      title: 'Bybit UTA 线性与币本位反向（Inverse）永续精确强平公式',
      kind: '数学定理/交易所硬规则',
      formula:
        '线性逐仓 Long:  P_liq = [P_entry·Q − (P_entry·Q)/L − M_extra/(1−f_taker) − MD] / [Q·(1 − MMR)]\n反向逐仓 Long:  P_liq = Q·(1 + MMR) / [Q/P_entry + Q/(P_entry·L) + M_extra/(1+f_taker) + MD]\n反向逐仓 Short: P_liq = Q·(1 − MMR) / [Q/P_entry − Q/(P_entry·L) − M_extra/(1−f_taker) − MD]',
      summary:
        '当 L = 1、无追加保证金与 MD = 0 时，币本位反向 1x 做空分母精确归零导致 P_liq = +∞（永不爆仓）；而币本位反向 1x 做多（MMR = 0.5%）得出 P_liq = 0.5025 · P_entry，下跌仅 49.75% 即彻底强平。线性合约开仓预冻非 VIP 0.055% 破产价平仓费，空头冻结成本高于多头。',
      assumptions:
        '逐仓单仓独立核算；默认非 VIP Taker 费率 0.055%；不考虑资金费率耗尽可用余额后倒扣逐仓初始保证金造成的强平价漂移。',
      boundaries:
        'Bybit 动态 Risk Limit 随标的涨价实时重算 V_pos = Q · P_mark，空头在标的暴涨时即使不加仓也会被动升档提高 MMR；且逐仓双向对冲（Hedge）锁仓仍会单边爆仓并可单独触发 ADL（仅全仓完全对冲豁免 ADL）。另勘误：原文 USDC 周期结算示例 [L427–L443] 误用重置后保证金 990 替代 1,000，本课引擎严守资金守恒未照抄该笔误。',
      citations: ['[Doc11-Bybit, L200–L281, L335–L443, L655–L699]'],
    },
    {
      title: '三元中位数抗插针 Mark Price 架构及其官方退化边界',
      kind: '数学定理/交易所硬规则',
      formula:
        'Bybit:       Mark = Median(Price1, Price2, LTP)\n             Price1 = Index·[1 + LastFR·(T_rem/8)],  Price2 = Index + MA_2.5m(Mid − Index)\nHyperliquid: Mark = Median(Oracle + EMA_150s(Mid−Oracle), Median(Bid1,Ask1,Last), WeightedMedian_5CEX)',
      summary:
        '所有主流永续交易所严格以 Mark Price 触发强平与计算未实现盈亏，以 LTP 撮合实际成交与结算已实现盈亏。两项锚定多所现货指数的分量能在单一交易所盘口突发极端插针时将本所异常 LTP 踢出中位数，保护交易者免遭定点爆破。',
      assumptions:
        '外部现货交易所价格源持续可用、API 正常更新，且多所盘口未同时出现流动性枯竭。',
      boundaries:
        '三大实盘边界：① 全市场现货同步暴跌时三价齐跌照常强平；② Bybit 官方明示若任一现货源异常或数据不足无法计算 2.5 分钟基差均值，Mark Price 直接退化为本所 LTP，护盾瞬间失效；③ Hyperliquid 验证者共识约每 3 秒更新一次，急跌中基于 Mark Price 的 TP/SL 面临延迟滑点。',
      citations: ['[Doc10-HL, L298–L324]', '[Doc11-Bybit, L455–L474]'],
    },
    {
      title: '2020-03-12 强平瀑布与极值理论（GEV / Fréchet）最优保证金实证',
      kind: '实证统计规律',
      formula:
        'MD_GEV(p) = μ + (σ / τ) · [ (−ln(1 − p))^(−τ) − 1 ]   (Coles / Fréchet 参数化, τ > 0)',
      summary:
        '2020-03-12 BTC 单日暴跌 50% 致 BitMEX 单日多头强平 8.4339 亿美元（占当日 OI 的 169.39%）。全频率（5min 至 1d）收益极值均严格服从厚尾 Fréchet 分布（1d 反向左尾 τ = 0.3102 为右尾 0.1424 的 2.18 倍；5min 峰度高达 358–434）。将 1d 区块强平概率压至 1% 需反向多头 32.56%（~3x）、空头 21.01%（~5x）保证金；千分之一安全线需多头 72.10%（<1.4x）。',
      assumptions:
        '高频价格样本覆盖 BitMEX 2017-01 至 2021-02（431,346 条 5 分钟观测），日度强平数据覆盖 Coinalyze 2020-01 至 2021-02 共 372 天；区块极值独立同分布拟合 GEV；已修正原文 Eqs.(2.3)–(2.6) Jenkinson 负号笔误并按 Table 2/3 反演确证为 Coles 正号形式。',
      boundaries:
        '即便手动将原文 Table 3 的 10 天区块与正态单日口径严格对齐（10d p=0.01 ≈ 1d p=0.001），正态模型（14.86%）相对 GEV（32.56%）依然低估最优保证金逾 54%；同时线性标准期货多空对称（1d p=0.01 多 24.78% vs 空 26.29%），反向合约若套用对称池化保证金将对空头过苛、对多头严重保护不足。',
      citations: ['[Doc09-BTCLiq, p.1–9, 15, 18–21]'],
    },
    {
      title: 'Hyperliquid 隐性 Quanto 稳定币错配与自动减仓（ADL）排序法则',
      kind: '数学定理/交易所硬规则',
      formula:
        'ADL_Score (多头盈利单调增) = (mark_price / entry_price) × (notional / account_value)',
      summary:
        '除 PURR-USD 与 HYPE-USD 外，Hyperliquid 线性永续以 USDC 作保证金却直接锚定 USDT 预言机 1:1 结算（Quanto 结构），稳定币脱锚时会暴露未对冲汇率与协方差风险。当穿仓突破 HLP / 保险基金触发 ADL 时，按“盈利幅度 × 有效杠杆”排队强行平掉盈利最多的对手方（按上一标记价对敲，连 HLP 兜底仓亦不豁免），确保无持仓用户永不分摊坏账。',
      assumptions:
        'ADL 仅在负权益穿仓无法被订单簿与保险基金/HLP 消化时激活；空头排名需对盈利因子取方向对称修正（非直接套用 mark/entry 字面比值）。',
      boundaries:
        '跨所 Delta 中性对冲组合极易在极端单边行情中遭遇“高杠杆盈利腿被 ADL 强制止盈、另一所亏损腿裸奔爆仓”的毁灭性解耦风险；且 Bybit 禁止未平仓浮盈提现而 Hyperliquid 设 10x 提现锁，跨所补仓调度可能中途资金链断裂。',
      citations: ['[Doc10-HL, L40–L43, L547–L571]', '[Doc11-Bybit, L655–L682, L780–L785]'],
    },
  ],
  quizzes: [
    {
      id: 'q3-1-cross-leverage-trap',
      prompt:
        '你在某主流永续交易所账户里有 $10,000，用「全仓 Cross」模式开了名义价值 $50,000 的 BTC 多单（此时界面杠杆设为 25x）。BTC 突然急跌接近强平线，你立刻在界面上把全仓杠杆从 25x 调低到 5x，但不充值也不减仓。请问你的强平价会怎么变化？',
      options: [
        '大幅向下拉远，因为杠杆降低 5 倍，安全垫同步扩大 5 倍',
        '小幅向下拉远，但会被扣除一笔改杠杆手续费',
        '完全不变！全仓强平价只取决于总权益 ($10k) 与仓位 ($50k)，与界面杠杆滑块无关',
        '反而向上逼近，因为调低杠杆锁定了更多初始保证金导致可用余额归零',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '这是最致命的直觉错觉！把“逐仓规则”套到了“全仓模式”上。全仓本来就把全部 $10,000 都压上了，改滑块并没有往账户里凭空多加钱。',
        1: '调杠杆本身不收手续费，也不会拉远哪怕 1 美分的全仓强平价。',
        3: '可用余额减少只影响你能否再开新仓，总权益（已用保证金 + 可用余额）仍严格等于 $10,000，所以强平价既不会变远也不会变近。',
      },
      intuitionExplanation:
        '全仓模式下整口大锅（账户总权益 $10,000）共同给 $50,000 仓位兜底，实际有效杠杆恒定为 5x。调动界面杠杆只改“初始保证金冻结额”的账面切分，不改变总权益与仓位规模，因此强平价分毫不差。想救命只有两条路：充钱或减仓。',
    },
    {
      id: 'q3-2-inverse-1x-asymmetry',
      prompt:
        '你想用币本位反向永续（Inverse BTCUSD）以「1 倍杠杆（1x）」建仓，且不追加额外保证金（MMR = 0.5%）。以下哪项关于 1x 做多 vs 1x 做空爆仓线的判断是完全正确的？',
      options: [
        '都是 1 倍杠杆无借贷，所以 1x 做多和 1x 做空都永远不会爆仓',
        '1x 做空永不爆仓（强平价 = ∞）；但 1x 做多只要 BTC 下跌约 49.75% 就会爆仓归零',
        '1x 做多永不爆仓（强平价 = $0）；但 1x 做空只要 BTC 翻倍（+100%）就会爆仓',
        '1x 做多和 1x 做空都在反向波动约 99.5% 时触发强平',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '在线性 USDT 合约里 1x 做多确实跌到 $0 才归零，但币本位反向合约是用 BTC 本身做押金的，下跌时“合约亏币 + 押金贬值”会双重共振！',
        2: '正好说反了！这是把 USDT 线性合约的直觉搬到了币本位反向合约上。',
        3: '1x 反向做多在跌到原价约 50.25%（跌 49.75%）时就已经把 100% 币本位押金亏光，远远撑不到跌 99.5%。',
      },
      intuitionExplanation:
        '币本位反向合约的盈亏和价格不是直线关系（而是双曲线凹函数）：1x 做空时，币价哪怕涨到天上去，你质押的 BTC 自身也在同步升值，美元总价值恒定，分母归零故永不爆仓；而 1x 做多时，币价腰斩不仅亏光全部 BTC 押金，押金单价也腰斩，仅跌 49.75% 即触发强平。',
    },
    {
      id: 'q3-3-mark-price-boundary',
      prompt:
        '你在 Bybit 开了 10x BTC 多单，听说有「标记价格 Mark Price = Median(Price1, Price2, LTP)」防插针护盾，便放心睡大觉。以下哪种极端情形下，这个护盾依然无法阻止你被强平？',
      options: [
        '仅 Bybit 单一盘口被大户失误砸出 -12% 假针，而 Binance/OKX/Coinbase 现货纹丝不动',
        '全市场主流现货交易所同步暴跌 -15%，或者外部现货源异常导致 Bybit Mark Price 触发规则退化为本所 LTP',
        'K 线图上本所最新成交价（LTP）短暂跌破强平价 1%，但 Mark Price 始终高于强平价 3%',
        '你改用逐仓模式并调高账户内闲置余额（但不追加到该逐仓）',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '这恰好是 Mark Price 最擅长防住的场景——两项锚定外部现货的分量会把本所孤立的 -12% 假针踢出中位数！',
        2: '强平严格由 Mark Price 触发，只要 Mark Price 没碰到强平线，LTP 短暂刺破不会导致强平。',
        3: '闲置余额是否安全与 Mark Price 护盾机制无关；逐仓不自动动用闲置余额，但本身不是 Mark Price 失效原因。',
      },
      intuitionExplanation:
        'Mark Price 的本质是“跨所中位数过滤器”：它能挡住单一交易所的孤立插针，但挡不住全网同步的真实暴跌；更关键的是，根据 Bybit 官方规范，一旦现货指数异常或无法算出 2.5 分钟基差均值，Mark Price 会直接退化为本所 LTP，在全网闪崩最危急的时刻失去防插针保护。',
    },
    {
      id: 'q3-4-adl-winner-risk',
      prompt:
        '你在交易所 A 开 10x BTC 空单、在交易所 B 买等值 BTC 现货做“跨所价格中性对冲”（Delta 中性套利）。突遇史诗级暴跌 -40%，交易所 A 你的空单狂赚，但大量多头穿仓击穿了保险基金，交易所 A 触发了自动减仓（ADL）。你面临的最大隐患是什么？',
      options: [
        '完全没隐患，ADL 只会惩罚亏钱的高杠杆散户，盈利账户绝对受保护',
        '你的空单因为“高盈利 × 高有效杠杆”可能排在 ADL 队列最前面被强行平仓，导致交易所 B 的现货多头瞬间失去对冲裸奔暴亏',
        '交易所 A 会从你的盈利里扣掉一笔固定 0.5% 的清算费，但仓位原封不动',
        '只要你在交易所 A 同时开了逐仓反向锁仓，就能 100% 豁免 ADL',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '恰恰相反！穿仓多头已经破产没钱了，系统唯一能抓来配对平仓的对象就是全市场赚得最猛的对手方赢家。',
        2: 'ADL 不是收一点手续费那么简单，而是直接按上一时刻标记价把你的盈利头寸强制撮合平仓砍掉！',
        3: 'Bybit 规则明确指出：逐仓双向锁仓照样单边爆仓且可被单独 ADL，只有全仓完全对冲才享 ADL 豁免；且跨所对冲交易所 A 根本看不见你在交易所 B 的现货。',
      },
      intuitionExplanation:
        'ADL 按“盈利幅度 × 有效杠杆”排序，专挑最赚钱的高杠杆赢家优先强制平仓（甚至连 Hyperliquid 官方兜底的 HLP 仓位都不豁免）。对跨所套利者而言，盈利腿被单边强平意味着对冲瞬间解体，另一边的亏损腿直接暴露在极端行情刀口下。',
    },
  ],
};
