import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim03PerpLeverageLiq } from '../components/Sim03PerpLeverageLiq';

export const lesson03: LessonDefinition = {
  id: 'lesson-03-leverage-liquidation',
  number: 3,
  shortTitle: '杠杆与爆仓线',
  title: '第 3 课：杠杆与爆仓机制——全仓、逐仓、标记价格与结构盲区',
  tagline: '10 倍杠杆绝非跌满 10% 才强平，全仓界面调低杠杆无法移动强平价，而币本位 1 倍做多在下跌 49.75% 时即会归零。',
  estimatedMinutes: 18,
  coreTakeaway:
    '强平价远非简单的 1/L：维持保证金、预估平仓费、阶梯风险限额、币本位反向非线性加速以及标记价格在故障时的退化，共同决定了真实市场中的强平距离。',
  visualMode: 'interactive',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 为什么 10 倍杠杆跌不到 10% 即被强平？</h2>
        <p>
          <strong>永续合约</strong>是没有到期日的杠杆期货：缴纳一笔<strong>保证金</strong>即可撬动更大<strong>名义仓位</strong>做多或做空，例如用 <code>$1,000</code> 保证金开 <code>10x</code> 杠杆控制价值 <code>$10,000</code> 的 BTC 仓位。但在 BTC <code>$60,000</code> 处以 10x 逐仓做多，即便处于最低费率与最低风险档位，强平价也常位于 <strong>$54,271（仅 -9.55%）</strong>，而非直觉估算的 -10%。
        </p>
        <p>
          如果等到账户净值跌到最后一分钱才市价平仓，轻微盘口滑点就会导致卖款不足以偿还借款，形成<strong>穿仓坏账</strong>。为压缩坏账风险，交易所提前在初始保证金内划定两道硬底线：
        </p>
        <ul>
          <li>
            <strong>维持保证金（Maintenance Margin, MM）：</strong>账户净值触及此线时，剩余押金仅够覆盖市价强平的盘口冲击，清算引擎随即接管仓位。
          </li>
          <li>
            <strong>预估平仓手续费：</strong>例如 Bybit 按非 VIP 市价吃单费率 <code>0.055%</code> 预冻强平费用。由于空单破产价高于多单、冻结平仓费更高，且标的上涨时名义仓位与维持保证金同步膨胀，空头安全垫在同等杠杆下天生更窄。
          </li>
        </ul>
      </section>

      <section className="lesson-section">
        <h2>2. 全仓杠杆幻觉：为什么调低全仓倍数救不了已有仓位？</h2>
        <p>
          剧烈下跌时，许多交易者在<strong>全仓（Cross）</strong>模式下把杠杆从 20x 调低至 5x，试图拉远强平价。这一操作对强平价的影响精确为零，根源在于两类保证金架构的差异：
        </p>
        <ul>
          <li>
            <strong>逐仓（Isolated）：</strong>每笔仓位拥有独立核算的保证金池（<code>初始保证金 = 名义仓位 ÷ 杠杆</code>）。调低杠杆需要向该仓位追加资金，因此强平价随之拉远；强平损失也严格隔离在该仓位内。
          </li>
          <li>
            <strong>全仓（Cross）：</strong>整个账户的全部权益已自动为仓位兜底。界面上将 20x 改为 5x，仅放大“初始保证金占用”的账面切分，<strong>既未增加账户总权益，也未缩减名义仓位</strong>，因此强平价分毫不差。
          </li>
        </ul>

        <CalloutBox kind="intuition" title="全仓强平的唯一决定量">
          <p>
            全仓强平价只取决于<strong>账户总权益</strong>与<strong>名义仓位规模</strong>之比，即<strong>实际有效杠杆（名义仓位 ÷ 总权益）</strong>。拉远全仓强平价只有两条途径：向账户补充资金，或直接减仓。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>3. 阶梯维持保证金与空头被动升档</h2>
        <p>
          大额仓位强平会击穿订单簿流动性，因此主流交易所实行<strong>阶梯维持保证金</strong>：名义仓位越大，允许的最高杠杆越低，<strong>维持保证金率（MMR）</strong>越高。为防止跨过档位边界时维持保证金骤然跳变引发悬崖强平，交易所引入连续的<strong>速算扣除数（MD）</strong>：
        </p>
        <p style={{ textAlign: 'center' }}>
          <code>MM(V) = 名义仓位 V × 当前档位 MMR − 速算扣除数 MD</code>
        </p>
        <p>
          该函数在各档边界严格连续。但须警惕<strong>空头被动升档</strong>：在 Bybit 等动态风险限额平台中，名义价值按 <code>数量 Q × 标记价格</code> 实时重算；标的大涨时，空单即便未加仓也会因名义价值膨胀跨入更高 MMR 档位，叠加浮亏同时收窄强平缓冲。
        </p>
      </section>

      <section className="lesson-section">
        <h2>4. 互动模拟：检验全仓强平、币本位反转与插针防卫</h2>
        <p>
          切换「全仓杠杆幻觉」「1x 币本位反转」与下方插针模拟，对比强平价随杠杆与合约形态的真实响应。
        </p>

        <Sim03PerpLeverageLiq />
      </section>

      <section className="lesson-section">
        <h2>5. 标记价格防插针机制及其退化边界</h2>
        <p>
          交易所将撮合与清算严格解耦为两套价格体系：<strong>最新成交价（LTP）</strong>决定实际成交与已实现盈亏；<strong>标记价格（Mark Price）</strong>专门核算未实现盈亏并作为强平裁判价，通常取三价中位数 <code>Median(Price1, Price2, LTP)</code>。
        </p>
        <p>
          以 Bybit 为例，<code>Price1</code> 由多家外部现货指数叠加剩余资金费折算得出，<code>Price2</code> 为现货指数加上最近 2.5 分钟买卖中价的移动平均基差；Hyperliquid 则结合预言机与 5 家外部大所加权中位数。只要外部现货未暴跌，单一交易所盘口即便瞬间被大单砸出 -12% 孤立插针，异常的本所 LTP 也会被中位数机制自动踢出，从而保护多空账户免遭定点爆破。
        </p>

        <CalloutBox kind="boundary" title="标记价格的两大失效边界与延迟约束">
          <p>
            <strong>全市场同步暴跌：</strong>若主流现货交易所齐跌 -15%，三价同步下行，中位数照常击穿强平线——Mark Price 仅拦截单所假针，不防范系统性崩盘。
          </p>
          <p>
            <strong>故障退化与共识延迟：</strong>Bybit 规则明确指出，若外部现货源异常导致无法计算 2.5 分钟基差均值，<strong>Mark Price 直接退化为本所 LTP</strong>，防插针护盾恰在全网闪崩时消失；Hyperliquid 的 Mark Price 依赖验证者约每 <strong>3 秒</strong>共识更新，急跌中条件止损单将面临窗口滑点。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>6. 永续合约结构盲区与主流平台硬规则</h2>
        <p>
          除常规线性杠杆外，三类制度设计常令跨市场交易者措手不及：
        </p>
        <ul>
          <li>
            <strong>币本位反向（Inverse）1x 不对称：</strong>合约以 BTC 本身作抵押品。在 <code>$60,000</code> 押入 1 BTC 开 1x 做多，币价跌至 <code>$30,000</code> 时合约亏损 1 BTC 正好耗尽全部押金，且押金单价同步腰斩。按 Bybit 反向公式（<code>MMR = 0.5%</code>），<strong>1x 反向做多</strong>强平价精确为 <code>0.5025 × 开仓价</code>——跌 <strong>49.75%</strong> 即爆仓归零；反之，<strong>1x 反向做空</strong>上涨时抵押 BTC 同步升值、美元总值恒定，强平价为 <code>+∞</code>，永不爆仓，常用于构建合成美元套保。
          </li>
          <li>
            <strong>隐性 Quanto 稳定币错配：</strong>除 <code>PURR-USD</code> 与 <code>HYPE-USD</code> 外，Hyperliquid 多数永续以 <strong>USDC 结算却 1:1 锚定 USDT 预言机</strong>。一旦重演 2023 年硅谷银行危机中 USDC 脱锚至 $0.88，看似中性的“现货 + 永续”套利组合会瞬间暴露于未对冲的汇率与协方差风险。
          </li>
          <li>
            <strong>自动减仓（ADL）赢家优先平仓：</strong>穿仓击穿保险基金或 HLP 金库时，系统按<strong>「盈利幅度 × 有效杠杆」</strong>排名，优先按上一标记价强制平掉最赚钱的高杠杆对手方——Hyperliquid 甚至不豁免平台自营 HLP 兜底仓。跨所中性套利若盈利腿被单边砍断，另一所亏损腿将直接裸露于暴跌中；此外 Bybit <strong>逐仓双向锁仓</strong>仍会单边爆仓及单独 ADL，仅全仓完全对冲豁免。
          </li>
        </ul>

        <CalloutBox kind="case" title="真实历史案例：2020 年 3 月 12 日黑色星期四强平瀑布">
          <p>
            2020 年 3 月 12 日 BTC 单日暴跌 <strong>50%</strong>，BitMEX 单日多头强平金额高达 <strong>8.43 亿美元</strong>，相当于当日全市场存量未平仓合约（OI）的 <strong>169.39%</strong>——60x–100x 高杠杆率先砸穿盘口，依次引爆 30x、20x、10x 仓位并叠加抄底盘连环强平。
          </p>
          <p>
            Cheng 与 Deng 基于极值理论（GEV / Fréchet）测算表明，正态模型至少低估最优保证金 <strong>54%</strong> 以上：将单日强平概率压至 1% 以下，BTC 反向合约真实安全杠杆仅为<strong>多头约 3x（32.56% 保证金）、空头约 5x（21.01% 保证金）</strong>。
          </p>
        </CalloutBox>

        <h3>主流永续平台硬规则速查</h3>
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>规则维度</th>
                <th>Hyperliquid 官方规范</th>
                <th>Bybit 统一账户（UTA）官方规范</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>强平瀑布与冷却</strong></td>
                <td>
                  ① 0 清算费市价平仓——超 $100k 大仓首次仅平 20%，但 <strong>30 秒冷却期</strong>内二次触线立即 100% 全平；② 净值 &lt; 2/3 MM 由 HLP 接管没收剩余押金；③ ADL
                </td>
                <td>
                  ① 撤增仓挂单；② 高档发 IOC 单部分强平降档；③ 按破产价接管动用保险基金；④ ADL（全仓账户 MMR 达 100% 触发）
                </td>
              </tr>
              <tr>
                <td><strong>浮盈提现约束</strong></td>
                <td>
                  全仓可提浮盈，须留足 <code>max(IM, 10% × 总名义仓位)</code>（隐含 10x 提现锁）
                </td>
                <td>
                  逐仓浮盈禁开仓禁提现；全仓浮盈可开新仓，但<strong>全模式未实现浮盈一律禁提</strong>
                </td>
              </tr>
              <tr>
                <td><strong>大仓位风控限额</strong></td>
                <td>
                  分段线性连续阶梯（如 BTC 0–$150M 上限 40x / MMR 1.25%；超 $150M 20x / MMR 2.5%，MD $1.875M）
                </td>
                <td>
                  动态风险限额随持仓加挂单实时升降档；平台调参致账户 MMR ≥ 75% 触发 10 天只减仓缓冲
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
        '账户余额 $10,000，以全仓（Cross）模式开了名义价值 $50,000 的 BTC 多单（界面杠杆 25x）。急跌逼近强平线时，你将全仓杠杆从 25x 下调至 5x，但不充值也不减仓。强平价会如何变化？',
      options: [
        '大幅下移，因为杠杆降低 5 倍使安全垫同步扩大',
        '小幅下移，但需支付杠杆调整手续费',
        '完全不变：全仓强平价只取决于总权益（$10k）与名义仓位（$50k），与界面杠杆滑块无关',
        '反而上移，因为调低杠杆锁定更多初始保证金导致可用余额归零',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '这是将逐仓逻辑套用于全仓模式的典型错误：全仓已将全部 $10,000 纳入担保，调滑块未增加任何权益。',
        1: '调杠杆不收手续费，也不会移动全仓强平价。',
        3: '可用余额减少仅限制开新仓，总权益仍为 $10,000，强平价不变。',
      },
      intuitionExplanation:
        '全仓模式下账户总权益 $10,000 整体为 $50,000 仓位担保，实际有效杠杆恒为 5x。更改杠杆滑块仅调整账面初始保证金切分，拉远强平价唯有补充保证金或主动减仓。',
    },
    {
      id: 'q3-2-inverse-1x-asymmetry',
      prompt:
        '在币本位反向永续（Inverse BTCUSD）中以 1 倍杠杆建仓，不追加额外保证金（MMR = 0.5%）。以下关于 1x 做多与 1x 做空强平线的判断哪项正确？',
      options: [
        '均为 1 倍杠杆无借贷，因此 1x 做多与 1x 做空永不爆仓',
        '1x 做空永不爆仓（强平价 = ∞）；1x 做多在 BTC 下跌约 49.75% 时即爆仓归零',
        '1x 做多永不爆仓（强平价 = $0）；1x 做空在 BTC 翻倍时爆仓',
        '1x 做多与 1x 做空均在反向波动 99.5% 时强平',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '线性 USDT 合约 1x 做多才跌至 $0 归零；币本位反向合约以 BTC 作抵押，下跌时合约亏币与抵押贬值叠加。',
        2: '多空方向相反，这是把线性 USDT 合约直觉误套到币本位反向合约上。',
        3: '1x 反向做多跌至开仓价约 50.25%（跌 49.75%）时已耗尽全部 BTC 押金。',
      },
      intuitionExplanation:
        '币本位反向合约呈非线性双曲线结构：1x 做空时抵押 BTC 随币价同步升值，美元价值恒定故永不爆仓；1x 做多时币价腰斩会同时亏光押金币数并折损单价，跌 49.75% 即触发强平。',
    },
    {
      id: 'q3-3-mark-price-boundary',
      prompt:
        '在 Bybit 持有 10x BTC 多单，平台采用 Mark Price = Median(Price1, Price2, LTP) 机制。以下哪种情形下强平仍会发生？',
      options: [
        '仅 Bybit 单一盘口被砸出 -12% 孤立插针，而外部大所现货稳定',
        '全市场主流现货同步暴跌 -15%，或外部现货源异常导致 Bybit Mark Price 退化为本所 LTP',
        '本所最新成交价（LTP）短暂跌破强平价 1%，而 Mark Price 高于强平价 3%',
        '改用逐仓模式并增加账户闲置余额（未转入该逐仓）',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '孤立插针正是三价中位数最擅长过滤的场景，两项外部现货分量会踢出异常 LTP。',
        2: '强平严格由 Mark Price 触发，LTP 短暂刺破不会导致强平。',
        3: '闲置余额不自动补给逐仓，但与 Mark Price 机制失效无关。',
      },
      intuitionExplanation:
        'Mark Price 可拦截单一交易所假针，但无法抵御全网同步暴跌；且按 Bybit 官方规则，一旦外部现货源故障致无法计算 2.5 分钟基差均值，Mark Price 会退化为本所 LTP。',
    },
    {
      id: 'q3-4-adl-winner-risk',
      prompt:
        '你在交易所 A 开 10x BTC 空单、交易所 B 持等值现货构建跨所 Delta 中性对冲。市场暴跌 -40%，交易所 A 大量多头穿仓击穿保险基金并触发自动减仓（ADL）。你的核心隐患是什么？',
      options: [
        '无隐患，ADL 仅针对亏损高杠杆账户，盈利仓位受保护',
        '你的空单因“高盈利 × 高有效杠杆”排在 ADL 队列前列被强制平仓，导致交易所 B 现货多头瞬间裸露于暴跌中',
        '交易所 A 仅从盈利中扣除 0.5% 清算费，仓位保持不变',
        '在交易所 A 开立逐仓双向锁仓即可 100% 豁免 ADL',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '穿仓方已无保证金，系统只能强制平掉对手方盈利最丰厚的高杠杆账户以对敲出清。',
        2: 'ADL 并非扣费，而是按上一标记价直接强制平掉你的盈利仓位。',
        3: 'Bybit 规则表明逐仓双向锁仓依然会被单边爆仓与单独 ADL，仅全仓完全对冲豁免，且交易所 A 无法识别你在交易所 B 的现货。',
      },
      intuitionExplanation:
        'ADL 按“盈利幅度 × 有效杠杆”排序，专挑高杠杆顶级赢家强制平仓（Hyperliquid 连 HLP 兜底仓亦不豁免）。跨所套利中盈利腿被单边砍断会使对冲瞬间瓦解。',
    },
  ],
};
