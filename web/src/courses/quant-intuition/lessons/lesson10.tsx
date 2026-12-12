import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig10RiskCockpit } from '../components/Fig10RiskCockpit';

export const lesson10: LessonDefinition = {
  id: 'lesson-10-risk-guardrails',
  number: 10,
  shortTitle: '防线与生死线：风控护栏',
  title: '第 10 课：风控工程——极值理论、断网护栏与只减不加',
  tagline: '信号能力决定常态盈利速度，风控护栏决定遭遇极端黑天鹅后账户能否继续留在牌桌上。',
  estimatedMinutes: 18,
  coreTakeaway:
    '正态风控在 24/7 加密肥尾市场低估保证金逾 54%；实盘系统须将硬杠杆上限、单日熔断、回撤阶梯降仓与交易所侧只减仓（Reduce-Only）止损写进不可绕过的工程护栏。',
  visualMode: 'diagram',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 乘法世界的生存约束与正态 3σ 风控的失效</h2>
        <p>
          复利账户遵循乘法演化：只要有一次极端下跌触发强平归零，此前多年积累的 Alpha、半凯利仓位与低相关组合都会瞬间乘以 <code>0</code>。风控因此不是信号的附属品，而是凌驾于所有交易指令之上的最高否决权。
        </p>
        <p>
          传统教材常以钟形正态分布设定 3σ 风控门槛，然而 24/7 运转、无涨跌停的加密衍生品市场全频率服从尾部无界发散的<strong>厚尾 Fréchet 极值分布（GEV）</strong>，令正态模型系统性失灵：
        </p>

        <CalloutBox kind="case" title="真实历史案例：2020 年 3 月 12 日黑色星期四与 GEV 厚尾实证">
          <p>
            <strong>2020 年 3 月 12 日</strong>，BTC 单日暴跌 <strong>-50%</strong>，30 日年化波动率升至 <strong>167.24%</strong>——接近 2008 年标普 500 历史极值 <code>89.53%</code> 的两倍。当天仅 BitMEX 一家多头强平额即达 <strong>8.43 亿美元</strong>，达到当日存量未平仓合约（OI）的 <strong>169.39%</strong>。单日强平何以超过存量持仓？高杠杆（60x–100x）率先砸穿薄盘口，逐层引爆 30x、20x、10x 仓位，叠加日内抄底多头反复进场被清算，形成连环雪崩。
          </p>
          <p>
            Cheng 与 Deng 拟合 BitMEX 四年跨频率数据证明，BTC 5 分钟标准合约峰度高达 <strong>434.28</strong>。在日频抽样（10 天监测窗口）下，若将窗口强平概率压至 <strong>1%</strong>，反向永续须留足<strong>多头 32.56%（约 3x）、空头 21.01%（约 5x）</strong>保证金；若压至 <strong>0.1%</strong>，多头更需 <strong>72.10%（低于 1.4x）</strong>。即便将正态模型同样对齐至 10 天窗口（<code>14.85%</code>），相对 GEV <code>32.56%</code> 仍低估逾 <strong>54%</strong>；若按原表未对齐的单日正态 0.1%（<code>14.86%</code>）对比 GEV 0.1%（<code>72.10%</code>），则低估近 <strong>5 倍</strong>。
          </p>
        </CalloutBox>

        <p>
          币本位反向多头保证金要求显著高于空头（<code>32.56% vs 21.01%</code>），正源于第 3 课揭示的抵押品非线性：按 <code>MMR = 0.5%</code> 计，<strong>1x 反向做多</strong>强平价在 <code>0.5025 × 开仓价</code>（跌 49.75% 归零），而 <strong>1x 反向做空</strong>强平价为 <code>+∞</code>，永不爆仓。
        </p>
      </section>

      <section className="lesson-section">
        <h2>2. 实盘系统必须硬编码的四道工程护栏</h2>
        <p>
          极端行情中人脑判断与网络链路同时承压，成熟量化系统须将四道相互兜底的硬护栏分别固化在风控模块与交易所撮合层：
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>护栏层级</th>
                <th>规则示例</th>
                <th>核心防御对象</th>
                <th>理论与规则对应</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>① 硬杠杆上限</strong></td>
                <td>净敞口锁定 <strong>≤ 3x</strong>，远离 20x–100x 区域</td>
                <td>防跳空瞬间击穿强平线</td>
                <td>GEV 1% 反向多头 32.56%（~3x）与半凯利容错带</td>
              </tr>
              <tr>
                <td><strong>② 单日亏损熔断</strong></td>
                <td>滚动 24h 亏损触及 <strong>-5%</strong> 强制平仓停机</td>
                <td>防代码异常、体制突变与情绪化加码</td>
                <td>将单日深亏锁定在可修复区（-5% 仅需 +5.3% 回本）</td>
              </tr>
              <tr>
                <td><strong>③ 回撤阶梯降仓</strong></td>
                <td>回撤 -10% 仓位上限减半，-18% 降至 25%，严禁逆势加仓</td>
                <td>阻断逆势加倍补仓滑入 -50% 深渊</td>
                <td>呼应 Bybit 调参致 MMR ≥ 75% 触发 10 天只减仓缓冲</td>
              </tr>
              <tr>
                <td><strong>④ 交易所侧 Reduce-Only 止损</strong></td>
                <td>开仓同步向撮合引擎预挂 <code>Reduce-Only</code> 条件止损单</td>
                <td>防 API 断网脚本失灵，且防手动平仓撞车意外反手开裸仓</td>
                <td>Hyperliquid 原生链上条件单 vs 浏览器 Chase 断网即停</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p>
          四道护栏构成纵深防御：硬杠杆上限防范瞬时跳空穿仓，单日熔断与阶梯降仓切断情绪加码与连续深回撤，而交易所侧条件单则兜底最危急的网络与基础设施故障。第 4 道护栏尤其须盯紧两项工程细节：
        </p>
        <ul>
          <li>
            <strong>本地脚本在危机中率先失联：</strong>全网急跌常伴随 API 限流与网络断线，本地 Python 脚本或客户端追价单会在最需要砍仓的几分钟内失效——Hyperliquid 官方明确提醒 <strong>Chase 订单运行于浏览器标签页，关页或断网即停止</strong>——因此保命止损必须开仓同步托管至交易所撮合引擎。
          </li>
          <li>
            <strong>强制勾选 <code>Reduce-Only（只减仓）</code>：</strong>若手动平掉多仓却遗漏预挂卖出止损单，行情插针扫单时会直接反手开出致命裸空仓；勾选 <code>Reduce-Only</code> 可从撮合层锁死“最多平至零仓，绝不翻向开新仓”。
          </li>
        </ul>
      </section>

      <section className="lesson-section">
        <h2>3. 图解：三层风控工程架构与正态 vs 极值理论生存缺口</h2>
        <p>
          第一张图给出事前、事中、事后三层防线的闭环工程结构；第二张图基于 BitMEX 实证曲线对比正态 VaR 与极值理论保证金的肥尾缺口。
        </p>

        <Fig10RiskCockpit />
      </section>

      <section className="lesson-section">
        <h2>4. 交易所微结构暗礁与止损成本边界</h2>

        <CalloutBox kind="pitfall" title="三项极端微结构暗礁：ADL、30 秒冷却悬崖与危机退化">
          <p>
            <strong>自动减仓（ADL）赢家优先平仓：</strong>当穿仓击穿保险基金或 HLP 金库，Hyperliquid 与 Bybit 均按「<strong>盈利幅度 × 有效杠杆</strong>」排序，按上一标记价强制平掉最赚钱的高杠杆仓位。跨所中性套利盈利腿一旦被砍，另一所亏损腿即刻裸奔；且 Bybit 逐仓双向锁仓仍会被单独 ADL，仅<strong>全仓完全对冲</strong>豁免。
          </p>
          <p>
            <strong>冷却悬崖与危机退化：</strong>Hyperliquid 逾 10 万 USDC 大仓首次触线平 <strong>20%</strong>，但 <strong>30 秒冷却期</strong>内二次触线即 <strong>100% 全额市价强平</strong>，净值跌破 <strong>2/3 MM</strong> 后 HLP 接管并没收剩余押金。Bybit 则须警惕外部现货异常时 <strong>Mark Price 退化为本所 LTP</strong>，以及资金费触顶时未经公告静默切为 <strong>1 小时结算</strong>（失血提速 8 倍）。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="风控边界：止损的滑点代价与过度灵敏反噬">
          <p>
            风控护栏绝非零成本的免费保险，实盘须正视两项现实权衡：第一，<strong>流动性真空下的执行取舍</strong>——2020-03-12 危机日 BTC 永续有效价差扩逾 10 倍至 <code>5.95 bps</code>，叠加 Hyperliquid Mark Price 每 3 秒更新，极端跳空下<strong>市价止损单</strong>虽确保成交却会承受显著滑点，而<strong>限价止损单</strong>虽锁定成交价却极易被跳空直接越过导致完全踏空、直滑向强平。
          </p>
          <p>
            第二，<strong>阈值过窄的噪音损耗</strong>——在日波 4%–5% 的加密资产上设定 -0.8% 单日熔断，会被常态波动频繁洗出局并在 V 型反弹前把浮亏锁死为实亏；连交易所自身在调参风控时也为缓冲留出余地，如 Bybit 试算账户 MMR ≥ 75% 时启动 <strong>10 天只减仓缓冲期</strong>而非瞬间跳崖强平。科学风控的本质是以匹配波动率的小额磨损，从数学上彻底切断账户归零路径。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '极值理论（Coles Fréchet GEV）最优保证金与黑色星期四强平瀑布实证',
      kind: '实证统计规律',
      formula:
        'MD_GEV(p) = mu + (sigma / tau) * [ (-ln(1 - p))^(-tau) - 1 ],   tau > 0 (Fréchet 厚尾)\n1d 反向多头 (mu=3.8108, sigma=2.8165, tau=0.3102): p=0.01 -> 32.56% (~3.1x), p=0.001 -> 72.10%\n1d 反向空头 (mu=4.3345, sigma=2.5662, tau=0.1424): p=0.01 -> 21.01% (~4.8x), p=0.001 -> 34.50%',
      summary:
        '基于 2017–2021 年 BitMEX 跨频率数据证明，BTC 极值全频率服从厚尾 Fréchet 分布（5min 峰度高达 358–434）；1% 风险水平需将 100x (1%) 保证金收紧至多头 ~33% (3x) / 空头 ~20% (5x)，即使把正态模型对齐到 10 日监测块，依然低估最优保证金逾 54%。2020-03-12 BTC 暴跌 50% 当日 BitMEX 多头强平 $8.43 亿，占存量 OI 高达 169.39%。',
      assumptions:
        '分块极值（Block Maxima）假设各监测块极值近似独立同分布；文中反推日内爆仓最小杠杆 Eq.(4.3) 假设仓位于 0:00 UTC 建仓（对隔夜浮亏仓位会高估原始杠杆）。',
      boundaries:
        '【红队透明勘误】原文 p.5–6 Eqs.(2.3)–(2.6) 将 GEV 误印为 Jenkinson 负号形式，与实证“tau > 0 为厚尾 Fréchet”冲突；本课数学引擎严格采用经 Table 2–3 逐项数值验算确证的 Coles Fréchet 公式。另需注意高波动体制切换时历史拟合的 (mu, sigma, tau) 仍可能滞后。',
      citations: ['[Doc09-BTCLiq, p.1-10, 14-21, Tables 1-4]'],
    },
    {
      title: 'Hyperliquid 交易所侧 Reduce-Only、浏览器 Chase 断网风险、30 秒冷却强平与 ADL',
      kind: '数学定理/交易所硬规则',
      formula:
        'ADL_Index = (mark_price / entry_price) * (notional_position / account_value)  [多空方向须对称按盈利增序]\n强平瀑布: Equity < MM (>100k 首平 20%, 30s 冷却期内二次触发 -> 100% 全额) -> Equity < (2/3)MM (HLP 接管并没收剩余 MM) -> 负权益触发 ADL',
      summary:
        'Hyperliquid 链上原生支持 Reduce-Only、Stop/Take 条件单与基于 Mark Price 的 Trailing Stop，可在断网时独立触发并防止意外翻仓；而客户端 Chase 订单运行在浏览器标签页内，断网或关页立即失效。当穿仓损失发生时，系统按“盈利幅度 × 有效杠杆”对顶级赢家按上一标记价强制 ADL（连 HLP 兜底仓都无豁免），严守“无持仓用户不担损”不变量。',
      assumptions:
        'Mark Price 约每 3 秒随验证者共识更新一次（三元中位数含 5 大外所权重）；非 PURR/HYPE 主流币种为 USDC 保证金 + USDT 预言机 1:1 结算（隐性 Quanto 合约）。',
      boundaries:
        '剧烈插针期间 3 秒预言机延迟会导致条件单存在触发滑点；市价止损在薄盘口下可能承受显著冲击；跨所 Delta 中性策略的高杠杆盈利腿暴露在被单边 ADL 砍断的风险下。',
      citations: ['[Doc10-HL, L162-L195, L298-L324, L501-L556, L569-L571]'],
    },
    {
      title: 'Bybit UTA 只减不加（10 天缓冲）、阶梯强平、Hedge ADL 分化与 Mark Price 退化漏洞',
      kind: '数学定理/交易所硬规则',
      formula:
        '调参缓冲门禁: Post-Adjustment Account MMR >= 75% => 触发 10 天只减仓缓冲期 (仅允 Reduce-Only / 撤单)\n反向 1x 强平非对称: P_liq(1x Long, MMR=0.5%) = 0.5025 * P_entry,   P_liq(1x Short) = +Infinity',
      summary:
        'Bybit 将 Reduce-Only 与 Close on Trigger 排除在有效仓位风险限额外，并在平台调高 MMR 且账户试算 MMR ≥ 75% 时启动 10 天只减仓缓冲期。逐仓模式下双向锁仓仍会单边强平且可被单独 ADL（仅全仓完全对冲豁免 ADL）；极端行情触发资金费上限时无需公告即从 8h 切为 1h 结算。',
      assumptions:
        'UTA 全仓/PM 模式以 Account MMR = 100% 为强平触发线；逐仓与全仓受动态风险限额约束（PM 模式无单合约限额）。',
      boundaries:
        '重大危机退化边界：一旦任一现货指数异常导致无法计算 2.5 分钟基差均值，Bybit Mark Price 会直接退化为本所 LTP（恰在最需防插针时保护失效）；10 天只减仓缓冲期期间 Bot/TWAP 静默拒开新仓，到期若未补保将跳崖强平。',
      citations: ['[Doc11-Bybit, L36, L200-L281, L305-L366, L463-L471, L655-L682, L816-L865]'],
    },
    {
      title: '连续调仓假设在跳空股灾中的破产与分数凯利安全上限',
      kind: '数学定理/交易所硬规则',
      formula:
        'g_norm(c; alpha_m) = 2 * alpha_m * c - c^2,   alpha_m = m_true / m_est\n当高估优势一倍 (alpha_m = 0.5): 半凯利 c=0.5 命中真最优 (+0.25); 满凯利 c=1.0 零增长震荡 (0); 1.5x 凯利跌入必破产 (-0.75)',
      summary:
        'Thorp 以 1987 年 10 月美股单日 -23% 跳空暴跌警示：连续时间凯利依赖无跳空瞬时调仓，现实中连看似温和的 2.0x 杠杆都会在一夜之间被动飙升至 77/27 = 2.85x，而理论 6.22x 杠杆当场穿仓归零。叠加金融市场系统性高估真实漂移率，实盘必须用分数凯利（≤ 0.5 f*）叠加硬杠杆天花板防御过度下注与跳空毁灭。',
      assumptions:
        '标准连续凯利公式成立前提是连续无跳空扩散路径、无限可分、零滑点实时调仓与真实参数精确已知。',
      boundaries:
        '24/7 高杠杆加密市场同时打破“无跳空、低波动、零摩擦”全部假设，因此绝不可将连续理论凯利倍数直接照搬为加密永续实盘杠杆。',
      citations: ['[Doc04-Kelly, p.6, 22-31, Example 7.3]'],
    },
  ],
  quizzes: [
    {
      id: 'q10-1-gev-vs-normal',
      prompt:
        '某交易者拟用 BTC 币本位反向永续做多，套用正态分布算出 1% 风险仅需约 11% 保证金，遂计划开 9 倍杠杆。结合 Cheng & Deng 极值理论实证，其推算错在哪里？',
      options: [
        '估算过于保守，反向永续开 50 倍杠杆依然安全',
        'BTC 收益呈强厚尾 Fréchet 特征，且反向多头叠加抵押品同步贬值；GEV 实证表明 1% 风险需 32.56% 保证金（约 3x 杠杆），正态模型低估超 54%',
        '正态分布仅在做空时失灵，做多完全适用',
        '选全仓模式并把界面滑块从 9x 调至 3x，不减仓即可把强平价拉远三倍',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '2020-03-12 BTC 单日跌 50%，强平额达存量 OI 的 169.39%，50x 杠杆不足 2% 波动即归零。',
        2: '反向永续多头厚尾指数 τ = 0.3102 为空头（0.1424）的 2.18 倍，多头风险更严峻。',
        3: '全仓强平价只看账户总权益与持仓维持保证金，不减仓光改杠杆滑块无法拉远强平价。',
      },
      intuitionExplanation:
        '加密收益服从无界厚尾 Fréchet 分布，反向多头更叠加抵押品贬值（1x 做多跌 49.75% 即强平）。对齐 10 日窗口正态仍低估保证金超 54%，1% 安全线约对应 3x 杠杆。',
    },
    {
      id: 'q10-2-reduce-only-disconnect',
      prompt:
        '交易员在本地云服务器运行 Python 止损脚本（BTC 跌破 $55,000 发市价卖单平 1 BTC 多仓），未预挂交易所条件单且未加 Reduce-Only。暴跌时 API 断连 5 分钟，交易员同时在手机端手动平掉多仓。恢复连接后最可能触发哪两类事故？',
      options: [
        '不会发生事故，本地脚本逻辑正确即可靠',
        '① 断连 5 分钟内本地脚本失灵，多单全程裸奔；② 手动平仓后脚本重连发出的无 Reduce-Only 卖单会被撮合为新开 1 BTC 裸空单',
        '交易所自动识别意图并将卖单取消',
        '改用浏览器标签页运行 Chase 订单即可在断网时继续平仓',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: 'API 限流或断连时本地脚本无法将指令送达撮合引擎。',
        2: '撮合引擎只认订单参数，无 Reduce-Only 标记的卖单在原多仓已平时会直接开立新空单。',
        3: 'Hyperliquid 官方明示浏览器 Chase 订单在关页或断网时立即失效。',
      },
      intuitionExplanation:
        '交易所侧预挂条件单解决断网宕机问题，强制 Reduce-Only 确保平仓指令最多将仓位减至零而绝不翻向开出裸仓。',
    },
    {
      id: 'q10-3-adl-neutral-trap',
      prompt:
        '套利团队持有 10 BTC 现货并开 20x 永续空单构建 Delta 中性对冲。极端暴跌导致全网多头大面积穿仓击穿保险基金时，该团队盈利丰厚的空单面临何种隐患？',
      options: [
        '盈利账户受交易所保护，不会受穿仓事件波及',
        '空单因“盈利幅度 × 有效杠杆”排名靠前，极可能被 ADL 按上一标记价强制平仓，导致现货多头在暴跌中瞬间裸露',
        '改为同一账户内逐仓双向锁仓即可 100% 豁免 ADL',
        'ADL 坏账由无持仓现货用户分摊，不影响合约仓位',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '触发 ADL 时，盈利最丰厚、有效杠杆最高的对手方排在强制减仓队列最前列。',
        2: 'Bybit 规定逐仓双向锁仓依然可能被单边强平与单独 ADL，仅全仓完全对冲豁免。',
        3: 'Hyperliquid 明确规定无持仓用户永不分摊坏账，穿仓缺口最终由 ADL 强平盈利合约消化。',
      },
      intuitionExplanation:
        'ADL 按“盈利幅度 × 有效杠杆”优先砍掉顶级赢家，使中性套利单腿解体。控制单腿有效杠杆并监控 ADL 排队指示灯是中性策略的必备防线。',
    },
    {
      id: 'q10-4-stop-loss-boundary',
      prompt:
        '有人总结：“既然单日止损有效，把 BTC 合约单日熔断收紧到 -0.5% 就能零风险稳定盈利。”哪项最准确指出了这一想法的误区？',
      options: [
        '正确，止损越紧夏普比率与胜率越高',
        '止损并非免费保险：BTC 常态日波动远高于 0.5%，过窄阈值会被噪音频繁洗出局并在 V 型反弹前锁死实亏，且危机跳空下市价止损仍有滑点；护栏的价值是以可控磨损消灭归零风险',
        '只需改用限价止损即可在暴跌时 100% 按原价成交',
        '20x 杠杆配合 -0.5% 止损即可替代硬杠杆上限',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '设在常态日内噪音之内的止损会把正常波动切割成连续实亏与双边手续费。',
        2: '暴跌跳空时限价止损极易被直接越过而无法成交，导致仓位滑向强平。',
        3: '20x 杠杆遇 5% 瞬间插针直接穿仓，根本来不及按 -0.5% 权益成交。',
      },
      intuitionExplanation:
        '风控护栏本质是付费购买灾难保险：阈值须与标的真实波动率匹配，接受适度摩擦与偶尔误杀，换取数学上彻底杜绝爆仓归零。',
    },
  ],
};
