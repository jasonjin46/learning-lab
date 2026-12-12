import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim08MultiLegBuilder } from '../components/Sim08MultiLegBuilder';

export const lesson08: LessonDefinition = {
  id: 'lesson-08-multileg-iron-condor',
  number: 8,
  shortTitle: '多腿组合与铁鹰策略',
  title: '第 8 课：多腿组合设计——价差、跨式与铁鹰（Iron Condor）',
  tagline: '单腿期权同时绑定方向、时间与波动率敞口；通过线性叠加多条合约腿，可以精确剥离不需要的风险维度并封死尾部亏损。',
  estimatedMinutes: 16,
  coreTakeaway:
    '多腿组合的净价值与希腊字母严格满足线性可加性；铁鹰（Iron Condor）通过卖出中间区间收取 Theta、同时买入外侧虚值翼封顶尾部，将原本无上限亏损的裸卖跨式改造为风险可控的区间结构。',
  visualMode: 'interactive',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 线性叠加原理：拆分方向、时间与尾部敞口</h2>
        <p>
          单腿期权往往强迫交易者打包承担多重风险：买入单腿 Call 同时背负负 Theta 与 Vega 下行风险，卖出单腿 Put 则在收取有限权利金的同时暴露于深跌尾部。
        </p>
        <p>
          由于同一到期日组合的总价值与全部希腊字母严格等于<strong>各条腿的代数加减</strong>，添加一条反向保护腿即可精准剥离不愿承担的敞口维度。
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>组合结构</th>
                <th>合约配方（K1 &lt; K2 &lt; K3 &lt; K4）</th>
                <th>核心观点</th>
                <th>风险与希腊字母特征</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>牛市看涨价差</strong><br />Bull Call Spread</td>
                <td>+1 Call(K1) &amp; −1 Call(K2)</td>
                <td>温和看涨，抵御 IV Crush</td>
                <td>最大盈亏均封顶，大幅抵消净 Vega 与 Theta</td>
              </tr>
              <tr>
                <td><strong>牛市看跌价差</strong><br />Bull Put Spread</td>
                <td>+1 Put(K1) &amp; −1 Put(K2)</td>
                <td>看不跌，高胜率收取时间价值</td>
                <td>净收权利金；最大亏损锁定为 (K2 − K1) 减净权利金</td>
              </tr>
              <tr>
                <td><strong>跨式组合</strong><br />Long / Short Straddle</td>
                <td>同买或同卖 Call(K) + Put(K)</td>
                <td>押注剧烈变盘 vs 押注窄幅横盘</td>
                <td>Long 怕横盘损耗；<strong>Short 双侧尾部亏损极大或无上限</strong></td>
              </tr>
              <tr>
                <td><strong>卖出铁鹰</strong><br />Short Iron Condor</td>
                <td>+Put(K1) −Put(K2) −Call(K3) +Call(K4)</td>
                <td>标的留守温和震荡区间</td>
                <td>常见胜率 60%–75%，正 Theta、中性 Delta，<strong>双翼封死尾部</strong></td>
              </tr>
            </tbody>
          </table>
        </div>

        <p>
          开仓净收取权利金的结构称为<strong>贷方（Credit）</strong>策略（如牛市看跌价差、卖出铁鹰），开仓净支出权利金则称<strong>借方（Debit）</strong>策略（如牛市看涨价差）。牛市看跌价差之所以属多头立场，在于其核心是卖出较高行权价 Put 收租、买入更低行权价 Put 托底。
        </p>
      </section>

      <section className="lesson-section">
        <h2>2. 从裸卖跨式到铁鹰：为卖方加上尾部封顶</h2>
        <p>
          卖出 1 份平值跨式（同卖 <code>100 Call</code> 与 <code>100 Put</code>）在区间震荡时收取可观时间价值，但标的向上突破后裸空 Call 面临<strong>理论上无上限的亏损</strong>，保证金需求随之剧增。
        </p>
        <p>
          将两条卖出腿外移至 <code>94 Put</code> 与 <code>106 Call</code>，同时在外侧买入廉价虚值保护翼 <code>88 Put</code> 与 <code>112 Call</code>，即构成标准<strong>卖出铁鹰（Short Iron Condor）</strong>——中间区间稳收租金，向任一侧突破后外侧保护翼立即封顶亏损。
        </p>

        <CalloutBox kind="case" title="市场实证案例：2017 年低波区间与 2018 年破位分化">
          <p>
            <strong>2017 年</strong>美股处于罕见低波环境，Cboe VIX 全年日收盘均值仅约 <strong>11.1</strong>，定期滚动卖出宽区间铁鹰的策略依托正 Theta 与高胜率录得极为平滑的净值曲线。
          </p>
          <p>
            到了 <strong>2018 年 2 月</strong>波动飙升与 <strong>2020 年 3 月</strong>破位暴跌中，无保护翼的裸卖跨式遭遇保证金倍增甚至强平；反观同到期四腿铁鹰，Cboe 规则认可左右破位严格互斥、仅按单侧最大翅宽计提保证金，最坏亏损自建仓之初即已完全锁死。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>3. 互动模拟：将裸卖跨式改造为风险封顶的铁鹰</h2>
        <p>
          默认头寸为亏损无上限的裸卖跨式。添加外侧保护翼或切换铁鹰预设，对比 T+0 曲线、最大亏损与盈利概率。
        </p>

        <Sim08MultiLegBuilder />
      </section>

      <section className="lesson-section">
        <h2>4. 交易所规则中的三类价差失效陷阱</h2>
        <CalloutBox kind="boundary" title="Cboe 保证金手册点名的三类隐蔽死角">
          <p>
            <strong>陷阱一：买近卖远（反向日历价差）丧失价差资格。</strong>
            Cboe 规定价差多头到期日必须 <strong>≥</strong> 空头到期日；一旦买近卖远，近月到期后远月即成裸空头，交易所自首日起即按全额裸卖空收取数倍保证金。
          </p>
          <p>
            <strong>陷阱二：不对称蝶式（Broken-Wing Butterfly）暗藏净亏损。</strong>
            若三档蝶式的左右翼宽不等（例如左宽 $5、右宽 $15），即便建仓净收权利金，在宽翼一侧突破后仍存在真实净亏损。
          </p>
          <p>
            <strong>陷阱三：混用早盘 A.M. 与收盘 P.M. 结算腿的 2 天拆腿规则。</strong>
            即便两腿同日到期，若一腿按周五早盘 SOQ 结算、另一腿按收盘结算，到期前 2 个交易日会被系统拆为裸卖单腿，触发高额追保。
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
        '某同到期日 3 腿组合包含：买入 1 张 K=90 Put、卖出 2 张 K=100 Call、买入 1 张 K=110 Call。该组合的上行（股价大涨）风险是否封顶？',
      options: [
        '最高行权价 K=110 买入了 Call 保护，上行亏损完全封顶',
        '卖出 2 张 Call 而仅买入 1 张 Call（净 Call 张数 = -1），股价突破 $110 后每涨 $1 净亏 $1，上行亏损无上限',
        '买入的 K=90 Put 可以抵消上方 Call 空头亏损',
        '只要建仓净收权利金，组合便不会有无限亏损',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '头寸数量不匹配：卖出 2 张而仅买回 1 张，净余 1 张裸空 Call。',
        2: '股价大涨时 K=90 Put 归零，对上行暴涨毫无对冲作用。',
        3: '裸卖 Call 开仓同样收取权利金，却面临无上限上行亏损。',
      },
      intuitionExplanation:
        '判断上行亏损是否封顶，只需统计全部 Call 腿的带符号净张数 Q_call,net。本题中 -2 + 1 = -1 < 0，等价于净裸空 1 张 Call，突破 $110 后亏损无上界。',
    },
    {
      id: 'q2-iron-condor-margin',
      prompt:
        '构建同到期日卖出铁鹰：买 85P / 卖 90P（左翅宽 $5），卖 110C / 买 115C（右翅宽 $5），净收权利金 $1.80。不计手续费，到期最大亏损是多少？',
      options: [
        '两侧叠加亏损 ($5 + $5) − $1.80 = $8.20',
        '到期标的只可能落在一侧，最大亏损封顶于单侧翅宽 $5 − 净权利金 $1.80 = $3.20',
        '若标的跌至 $0，最大亏损为 $90 − $1.80 = $88.20',
        '若波动率飙升，最大理论亏损没有上限',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '到期结算价 S_T 不可能同时低于 85 又高于 115，两侧亏损严格互斥。',
        2: '跌至 $0 时 85P 与 90P 差价严格锁定在 $5 封顶，不会亏至 $88.20。',
        3: '到期日时间价值归零，最大亏损仅取决于到期分段折线与建仓权利金。',
      },
      intuitionExplanation:
        '标的资产在到期日只有一个结算价，铁鹰左右两翼的极端亏损互斥。因此最大亏损锁定在单侧最大翅宽减去净收权利金，这也是 Cboe 按单侧计提保证金的依据。',
    },
    {
      id: 'q3-calendar-trap',
      prompt:
        '根据 Cboe 保证金规则，交易员买入 1 张下周到期的平值 Call，同时卖出 1 张 3 个月后到期的同行权价 Call（买近卖远）。交易所将如何核算该组合保证金？',
      options: [
        '认定为完全对冲价差，几乎免收保证金',
        '剥夺价差保护资格：要求全额支付近月买权，并对远月空头按裸卖空收取高额保证金',
        '因行权价相同，仅按 10% 象征性计提押金',
        '自动将近月买权到期日顺延至 3 个月后',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '买近卖远在近月到期后会遗留两个多月的裸空头，不符合价差保护定义。',
        2: 'Cboe 明确要求 T_long ≥ T_short，反向日历无法享受价差保证金减免。',
        3: '交易所不会擅自变更合约到期日。',
      },
      intuitionExplanation:
        '价差合规的核心前提是多头保护腿期限不短于空头腿（T_long ≥ T_short）。保护腿先到期消失后组合即沦为裸空，交易所因此自始按裸卖空计提保证金。',
    },
    {
      id: 'q4-t0-vs-expiration',
      prompt:
        '刚开仓 30 天到期的卖出铁鹰时，为什么 T+0 实时盈亏曲线比到期折线平滑得多，即便标的略微跌破卖出价也未触及最大亏损？',
      options: [
        '到期前内外各腿均保留未衰减完的时间价值，未来价格波动的概率期望将尖锐拐角平滑化',
        '开仓首日交易所暂不计算实时浮亏',
        '卖出铁鹰在到期前 15 天必定处于盈利状态',
        'T+0 曲线采用 r=0 计算而到期折线采用 r=5%',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '市场实时盯市估值，开仓后浮盈浮亏即时反映。',
        2: '若标的剧烈跳空或 IV 飙升，到期前铁鹰同样会出现显著账面浮亏。',
        3: '两条曲线基于同一套市场利率参数计算。',
      },
      intuitionExplanation:
        '到期折线的尖角是时间耗尽后的终局形态；开仓初期仍有 30 天不确定窗口，时间价值将拐角抹平，盈利须伴随正 Theta 流逝逐步兑现。',
    },
  ],
};
