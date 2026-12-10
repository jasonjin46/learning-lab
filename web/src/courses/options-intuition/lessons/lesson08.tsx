import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim08MultiLegBuilder } from '../components/Sim08MultiLegBuilder';

export const lesson08: LessonDefinition = {
  id: 'lesson-08-multileg-iron-condor',
  number: 8,
  shortTitle: '期权积木与铁鹰组合',
  title: '第 8 课：期权积木拼装术——价差（Spread）、跨式（Straddle）与铁鹰（Iron Condor）',
  tagline: '单腿期权只有四种粗糙形状，但把 Call 和 Put 像乐高积木一样拼在一起，你可以像雕塑家一样定制任意收益曲面。',
  estimatedMinutes: 16,
  coreTakeaway:
    '多腿组合的净希腊字母与到期损益严格满足线性可加性；通过“卖出高概率区间赚 Theta + 买入外侧便宜虚值翼封死尾部亏损”，铁鹰（Iron Condor）把原本无上限爆仓的裸卖跨式改造成风险可控的区间收租引擎。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 为什么高手很少只交易“单腿期权”？</h2>
        <p>
          只买单腿 Call，你不仅押方向，还被迫同时押注“不能横盘太久（Theta）”和“波动率不能大跌（Vega）”；只卖单腿 Put，你赚着稳健的权利金，背后却悬着一把极端暴跌亏穿本金的达摩克利斯之剑。
        </p>
        <p>
          高手之所以把期权称为“金融乐高”，是因为<strong>组合的总价值和所有希腊字母，精确等于每一条腿的简单相加减</strong>！只要加一条保护腿，就能精准切掉你最不想承担的那部分风险。
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>积木结构</th>
                <th>拼装配方（K1 &lt; K2 &lt; K3 &lt; K4）</th>
                <th>核心押注</th>
                <th>风险与希腊字母体检</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>牛市看涨价差</strong><br />Bull Call Spread</td>
                <td>+1 Call(K1) &amp; −1 Call(K2)</td>
                <td>温和看涨（成本低、抗 IV Crush）</td>
                <td>最大收益与亏损均封顶；大幅抵消净 Vega 与 Theta</td>
              </tr>
              <tr>
                <td><strong>牛市看跌价差</strong><br />Bull Put Spread</td>
                <td>+1 Put(K1) &amp; −1 Put(K2)</td>
                <td>不暴跌就赚（高胜率收租）</td>
                <td>净收权利金；最大亏损锁定为翅宽 (K2 − K1) 减净权利金</td>
              </tr>
              <tr>
                <td><strong>跨式组合</strong><br />Long / Short Straddle</td>
                <td>同买或同卖 Call(K) + Put(K)</td>
                <td>纯押注大变盘 vs 纯押注纹丝不动</td>
                <td>Long 惧怕横盘失血；<strong>Short 双边尾部亏损无上限/极大</strong></td>
              </tr>
              <tr>
                <td><strong>卖出铁鹰</strong><br />Short Iron Condor</td>
                <td>+Put(K1) −Put(K2) −Call(K3) +Call(K4)</td>
                <td>股价留守温和震荡区间</td>
                <td>高胜率（常见 60%–75%）、正 Theta、中性 Delta、<strong>双翼封死尾部</strong></td>
              </tr>
            </tbody>
          </table>
        </div>

        <p>
          <strong>小贴士：为什么两个 Put 拼起来叫“牛市”看跌价差？</strong>
          因为核心是卖出更高行权价的 Put 稳收权利金、同时买入更低行权价的 Put 当保险，只要股价不暴跌就能赚钱。
        </p>
        <p>
          另外记住一对行业行话：开仓净收钱的策略叫<strong>贷方（Credit）</strong>策略（如牛市看跌价差、卖出铁鹰）；开仓净掏钱的策略叫<strong>借方（Debit）</strong>策略（如牛市看涨价差）。
        </p>
      </section>

      <section className="lesson-section">
        <h2>2. 把“裸卖跨式”改造成“铁鹰”：一刀切掉压路机</h2>
        <p>
          想象你卖出了 1 份平值跨式（同时卖出 <code>100 Call</code> 和 <code>100 Put</code>）。表面上看，只要股价停在中间你就能稳稳收租；可一旦遭遇突发黑天鹅暴涨，你的裸空 Call 面临<strong>理论上无上限的亏损</strong>，交易所保证金也会瞬间爆炸。
        </p>
        <p>
          改造方法出奇地简单：在左右两侧分别花一点小钱买两张更虚值的“保险翼”——买入 <code>88 Put</code> 和买入 <code>112 Call</code>，再把中间卖出腿外移到 <code>94 Put</code> 与 <code>106 Call</code>。
          你就得到了一只标准的<strong>铁鹰（Iron Condor）</strong>：中间像平顶山一样稳收租金，左右跌破或涨破后两只翅膀立刻兜底，亏损彻底封顶！
        </p>

        <CalloutBox kind="case" title="市场实证案例：2017 年低波区间年份的“铁鹰收租” vs 2018 年破位考验">
          <p>
            在市场风格极度温和的 <strong>2017 年</strong>（全年 Cboe VIX 日收盘均值仅约 <strong>11.1</strong>，标普 500 几乎没有像样的单日回撤），定期滚动卖出宽区间铁鹰（Iron Condor）的策略凭借高胜率与正 Theta 租金收获了极度平滑的盈利曲线。
          </p>
          <p>
            然而到了 <strong>2018 年 2 月</strong> 与 <strong>2020 年 3 月</strong> 突发行情破位时，没有买保护翼的裸卖跨式/宽跨式遭遇保证金成倍暴涨甚至爆仓。
          </p>
          <p>
            反观严格构建同到期日四腿铁鹰的账户：Cboe 保证金规则明确认可“左右两侧破位互斥，保证金仅按单侧最大翅宽计提”（<code>[Doc06-CboeMargin, p.58]</code>），建仓之初就已经 100% 锁死了最坏亏损，绝不会被中途追保爆仓。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>3. 动手拼装台：亲手搭出高胜率、正 Theta、风险封顶的铁鹰</h2>
        <p>
          下面拼装台默认停在危险的「裸卖跨式（Short Straddle）」困境上——注意看红色警报：最大亏损显示为<strong>无上限</strong>！请动手试着改造它：
        </p>
        <ol>
          <li>
            <strong>第一步（观察时间曲线）：</strong>盯着图表里的三条线——蓝色是到期折线，黄色是走过一半时间（50% T），绿色是今天刚开仓（T+0）。注意 T+0 绿色曲线比到期折线平滑得多，因为还有时间价值撑着。
          </li>
          <li>
            <strong>第二步（手动或一键加翼）：</strong>试着点右上角「添加一条腿」自己外挂虚值保护翼，或直接切换「铁鹰 Iron Condor (88/94/106/112)」预设，观察最大亏损如何从“无上限”立刻收敛成有限数值，且盈利概率跃升至 <strong>62%+</strong>。
          </li>
          <li>
            <strong>第三步（测试极值规律）：</strong>试着拖动「当前标的现价 S」和某条腿的张数，体会“为什么净 Call 张数等于 0 时，最坏情况必然出现在行权价拐点上”。
          </li>
        </ol>

        <Sim08MultiLegBuilder />
      </section>

      <section className="lesson-section">
        <h2>4. 真实交易室里的三大“价差结构翻车陷阱”</h2>
        <CalloutBox kind="boundary" title="Cboe 保证金手册点名的 3 个致命隐蔽死角（不可不知）">
          <p>
            <strong>陷阱一：买近月卖远月（反向日历价差），直接被剥夺价差保护！</strong>
            很多人以为“我有买入腿就一定算有限风险”。Cboe 硬规则明确规定：价差多头的到期日必须 <strong>≥</strong> 空头到期日；一旦你买入近月、卖出远月，近月一到期你就彻底裸露，交易所会从第一天起就按“完全裸卖空”收取高出数倍的保证金（<code>[Doc06-CboeMargin, p.42-44]</code>）。
          </p>
          <p>
            <strong>陷阱二：不对称蝶式（Broken-Wing Butterfly，即左右两翼宽度不等的 3 档组合）隐藏贷方硬亏损。</strong>
            如果蝴蝶的左翼宽 $5、右翼宽 $15，即使建仓时净收权利金（贷方），在宽翼一侧突破后依然存在真实净亏损，绝不是“零风险白拿权利金”（<code>[Doc06-CboeMargin, p.53-54]</code>）。
          </p>
          <p>
            <strong>陷阱三：混用早盘 A.M. 与收盘 P.M. 结算腿的“2 天拆腿规则”。</strong>
            即便两腿同一天到期，如果一腿按周五早盘 SOQ 结算、另一腿按周五收盘结算，到期前 2 个交易日就会被系统拆成裸卖单腿，瞬间触发天价保证金追缴（<code>[Doc06-CboeMargin, p.22-23]</code>）。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '多腿期权希腊字母可加性与分段线性极值顶点定理',
      kind: '数学定理/交易所硬规则',
      formula:
        'Δ_net = Σ s_i·q_i·Δ_i,   Θ_net = Σ s_i·q_i·Θ_i,   Q_call,net = Σ_(Call) s_i·q_i\n若 Q_call,net = 0，则全局 MaxProfit 与 MaxLoss 必落于有限顶点集 {0} ∪ {K_1, ..., K_m}',
      summary:
        '只要所有期权腿处于同一到期日，到期总损益曲线在标的价格轴上是一条连续分段线性折线，且斜率仅在各行权价 K_i 处发生跳变。当净 Call 多空张数 Q_call,net = 0 时，S_T > max(K_i) 后损益完全持平，因此无需扫描无穷远区间即可在行权价集合内求得精确全局最大盈利与最大亏损。',
      assumptions: '各腿同一标的且同期到期结算（跨到期日多腿组合的“到期损益”仅在近月到期日具有分段近似意义，远月腿仍留存时间价值）。',
      boundaries:
        '若不同腿分别挂靠不同到期日（日历/对角价差）或不同结算机制（A.M. vs P.M.），近月到期后组合会瓦解为剩余单腿暴露。',
      citations: ['[Doc06-CboeMargin, p.37-38, 53-54]'],
    },
    {
      title: 'Cboe Iron Condor 单侧翅宽保证金与日历价差合规硬规则',
      kind: '数学定理/交易所硬规则',
      formula:
        'Iron Condor 维持保证金 = max(K2 − K1, K4 − K3) × 合约乘数 − 建仓净贷方权利金\n日历价差合规条件：T_long ≥ T_short',
      summary:
        '由于标的价格在到期瞬间不可能同时跌穿 Put 翼又涨破 Call 翼（两侧极值互斥），Cboe 保证金引擎只按左右两翼较宽一侧的最大亏损收取保证金；但若出现买近卖远（T_long < T_short）或混用 A.M./P.M. 结算，价差对冲资格直接作废。',
      assumptions: '标准美股/指数同标的欧式或美式合规价差账户，同一结算时间与足够账户合规权限。',
      boundaries:
        '在流动性匮乏的深虚值翼上，虽然理论最大亏损封顶，但如果只平掉保护翼而忘记平空头腿（或反手拆腿时触发 IM > 100% 拒单），账户风控状态会瞬间恶化。',
      citations: ['[Doc06-CboeMargin, p.9-10, 22-23, 38-44, 58]'],
    },
    {
      title: 'Deribit 组合保证金（PM）与标准保证金（SM）下的价差处理差异',
      kind: '数学定理/交易所硬规则',
      formula: 'MM_PM = 0.80 × IM_PM  (Risk Matrix 扫描价格与波动率双维极值情景)',
      summary:
        '不同于传统 Cboe 按固定公式识别经典价差名称，Deribit 组合保证金（PM）直接将全部腿放入全市场价格波动（±15% 至极端 ±66%/+500%）与隐含波动率上下移的二维网格中取最坏情景（Worst Case）计收初始保证金 IM。',
      assumptions: '账户净资产达到 PM 开通门槛且通过官方风险矩阵压力测试。',
      boundaries:
        'PM 模式下 MM = 0.80 × IM，缓冲空间仅 20%；且当账户已触发 IM > 100% 预警时，引擎会拒绝任何“升高组合保证金”的拆腿平仓单（如先平掉保护翼）。',
      citations: ['[Doc05-Deribit, L659-L718, L1361]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-uncapped-loss-check',
      prompt:
        '一个 3 腿期权组合包含：买入 1 张 K=90 Put、卖出 2 张 K=100 Call、买入 1 张 K=110 Call（同一到期日）。这个组合的上行（股价暴涨）风险是封顶的还是无上限的？',
      options: [
        '因为最高行权价 K=110 上买了一张 Call 保护，所以上行亏损完全封顶',
        '因为卖出了 2 张 Call 只买了 1 张 Call（净 Call 张数 = -1），股价涨破 $110 后每涨 $1 仍净亏 $1，上行亏损无上限',
        '因为买入了 K=90 Put，可以完美抵消上方所有 Call 空头的亏损',
        '只要建仓时收到了净权利金，任何组合都不会有无限亏损',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '数量不匹配！卖出 2 张 Call 却只买回 1 张 Call 保护，多出来的那 1 张 Call 依然是裸空头。',
        2: '股价大涨时 K=90 Put 价值归零，只能白白损失权利金，对上行暴涨毫无保护力。',
        3: '卖裸 Call 建仓时也收权利金，恰恰收权利金的裸空头才最容易遭遇无限亏损。',
      },
      intuitionExplanation:
        '判断上行亏损是否封顶有一个一秒钟铁律：把所有 Call 腿的数量带正负号加起来（Q_call,net）。这里 -2 + 1 = -1 < 0，说明净头寸等价于多裸空了 1 张 Call，股价涨破 110 之后亏损毫无天花板！',
    },
    {
      id: 'q2-iron-condor-margin',
      prompt:
        '构建标准同到期日卖出铁鹰（Iron Condor）：买 85P / 卖 90P（左翅宽 $5），卖 110C / 买 115C（右翅宽 $5），净收权利金 $1.80。不计手续费，这个组合在到期时最大可能亏损多少？',
      options: [
        '两侧加起来总共亏 ($5 + $5) − $1.80 = $8.20',
        '因为到期时标的只能落在一边，最大亏损封顶于单侧翅宽 $5 − 净权利金 $1.80 = $3.20',
        '如果标的大跌到 $0，最大亏损是 $90 − $1.80 = $88.20',
        '只要波动率暴涨，最大理论亏损没有上限',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '这是最常见的直觉错误！到期结算价 S_T 不可能既低于 85 又高于 115，所以两侧亏损永远不可能同时发生。',
        2: '跌到 $0 时，85P 会和 90P 一起大赚特赚，两腿差价严格锁死在 $5 封顶，绝不会亏到 $88.20。',
        3: '到期日波动率溢价归零，最终最大亏损只取决于到期分段折线的翅宽减去净权利金。',
      },
      intuitionExplanation:
        '标的资产在到期日只有一个结算价，不可能同时往左暴跌又往右暴涨。因此 Iron Condor 左右两翼的极端亏损严格互斥，这正是 Cboe 只按单侧最大翅宽（减去已收净权利金）收取保证金的数学依据。',
    },
    {
      id: 'q3-calendar-trap',
      prompt:
        '根据 Cboe 保证金规则，某新手想省钱做一个“日历结构”：买入 1 张下周到期的平值 Call，同时卖出 1 张 3 个月后到期的同价位 Call。交易所保证金引擎会怎么看待这个组合？',
      options: [
        '视为完美对冲的价差组合，几乎不收任何额外保证金',
        '直接剥夺价差保护资格：要求全额支付近月买方，同时对远月卖空腿按完全裸卖空收取高额保证金',
        '只收取 10% 的象征性押金，因为行权价相同',
        '自动把近月买入腿的到期日延长到 3 个月后',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '恰恰相反！买近卖远（反向日历）下周近月到期后，你就剩下两个多月的裸空头，风险极大。',
        2: 'Cboe 明确规定买近卖远不满足价差时间覆盖要求（T_long ≥ T_short），绝不按 10% 价差计提。',
        3: '交易所绝不会擅自延长合约到期日。',
      },
      intuitionExplanation:
        '一条死记硬背的实盘铁律：价差的“保护盾牌（多头腿）”寿命必须大于等于“风险矛头（空头腿）”（T_long ≥ T_short）。一旦盾牌先到期消失，后面就变成了裸奔。',
    },
    {
      id: 'q4-t0-vs-expiration',
      prompt:
        '刚刚开仓一个 30 天到期的 Iron Condor 时，为什么绿色 T+0 实时曲线比蓝色到期折线平缓得多，甚至标的价格稍微跌破卖出价时浮亏还没达到最大亏损？',
      options: [
        '因为只要没到到期日，外侧买入的保护腿和内侧卖出腿还包含未衰减完的时间价值，且曲线被未来波动平滑了',
        '因为 T+0 当天交易所免除了所有浮亏计算',
        '因为铁鹰在到期前 15 天永远只能赚钱不会亏钱',
        '因为绿色曲线是用固定利率 r=0 画的，而蓝色曲线用了 r=5%',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '市场每秒按实时挂单盯市，不存在免除浮亏计算。',
        2: '如果标的大幅跳空或 IV 飙升，Iron Condor 在到期前照样会出现明显账面浮亏。',
        3: '两条曲线使用的是完全相同的无风险利率参数。',
      },
      intuitionExplanation:
        '到期折线的尖锐拐角是“时间耗尽、只剩非赢即输内在价值”后的终局形态；而在开仓初期（T+0），价格还有 30 天可能摇摆回来，这种概率期望把所有尖锐折角平滑成了温和曲线，且需要时间流逝（正 Theta）才能把山顶利润慢慢兑现出来。',
    },
  ],
};
