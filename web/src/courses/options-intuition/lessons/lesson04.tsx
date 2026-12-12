import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim04BsmFiveKnobs } from '../components/Sim04BsmFiveKnobs';

export const lesson04: LessonDefinition = {
  id: 'lesson-04-bsm-five-knobs',
  number: 4,
  shortTitle: 'BSM 五大旋钮全景',
  title: '第 4 课：Black-Scholes 模型全景——五个参数如何共同决定期权价格',
  tagline: '把二叉树步长切分至连续极限，即得到五个参数的闭式定价公式；随着剩余时间归零，平滑现价曲线逐步塌缩为到期折线。',
  estimatedMinutes: 15,
  coreTakeaway:
    'Black-Scholes-Merton 公式消去了标的真实预期收益率 μ，仅依赖现价 S、行权价 K、剩余时间 T、波动率 σ 与无风险利率 r；时间归零时，包含时间价值的 T+0 曲线先慢后快地收敛至到期折线。',
  visualMode: 'interactive',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 从离散二叉树到 Black-Scholes 连续解</h2>
        <p>
          当二叉树的步数切分至连续极限（<code>N → ∞</code>），离散折梯平滑收敛为连续价格曲线。1973 年，Fischer Black、Myron Scholes 与 Robert Merton 推导出仅依赖 <strong>5 个输入参数</strong>（含股息率为 6 个）的闭合解——与二叉树相同，标的真实预期收益率 <code>μ</code> 在动态对冲中被彻底消元。
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>输入参数</th>
                <th className="num">增大时 Call 价</th>
                <th className="num">增大时 Put 价</th>
                <th>经济机制</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>① 标的现价 S ↑</strong></td>
                <td className="num" style={{ color: 'var(--accent-positive)', fontWeight: 600 }}>上升 ↑</td>
                <td className="num" style={{ color: 'var(--accent-danger)', fontWeight: 600 }}>下降 ↓</td>
                <td>现价抬升使 Call 趋近实值、Put 趋近虚值</td>
              </tr>
              <tr>
                <td><strong>② 行权价 K ↑</strong></td>
                <td className="num" style={{ color: 'var(--accent-danger)', fontWeight: 600 }}>下降 ↓</td>
                <td className="num" style={{ color: 'var(--accent-positive)', fontWeight: 600 }}>上升 ↑</td>
                <td>行权门槛提高，Call 盈利难度增加，Put 保护范围扩大</td>
              </tr>
              <tr>
                <td><strong>③ 剩余时间 T ↑</strong></td>
                <td className="num" style={{ color: 'var(--accent-positive)', fontWeight: 600 }}>上升 ↑</td>
                <td className="num">通常上升（深实值高利率例外）</td>
                <td>波动窗口拉长，有利尾部实现概率上升</td>
              </tr>
              <tr>
                <td><strong>④ 波动率 σ ↑</strong></td>
                <td className="num" style={{ color: 'var(--accent-positive)', fontWeight: 600 }}>上升 ↑</td>
                <td className="num" style={{ color: 'var(--accent-positive)', fontWeight: 600 }}>上升 ↑</td>
                <td>亏损封顶于权利金，分布展宽同时抬高 Call 与 Put 期望值</td>
              </tr>
              <tr>
                <td><strong>⑤ 无风险利率 r ↑（Rho）</strong></td>
                <td className="num" style={{ color: 'var(--accent-positive)', fontWeight: 600 }}>上升 ↑</td>
                <td className="num" style={{ color: 'var(--accent-danger)', fontWeight: 600 }}>下降 ↓</td>
                <td>Call 推迟支付 K 节省利息；Put 延迟收回 K 损失利息</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="lesson-section">
        <h2>2. 互动模拟：观察时间收敛与五参数联动</h2>
        <p>
          初始合约为 180 天远期期权。点击「播放时间收敛」并调节五个参数，观察 T+0 蓝线如何向到期折线塌缩。
        </p>

        <Sim04BsmFiveKnobs />
      </section>

      <section className="lesson-section">
        <h2>3. 公式中的两项概率：N(d1) 与 N(d2) 的经济含义</h2>
        <p>
          无分红欧式看涨期权的闭式解为 <code>C = S·N(d1) − K·e^(−rT)·N(d2)</code>，其中 <code>N(·)</code> 是标准正态累积分布函数，两项分别对应资产收入与行权支出的风险中性现值：
        </p>
        <ul>
          <li>
            <strong>N(d2) 是风险中性行权概率：</strong>即到期 <code>S_T &gt; K</code> 的概率，因此 <code>K·e^(−rT)·N(d2)</code> 代表行权时预期支付现金的折现值。
          </li>
          <li>
            <strong>N(d1) 是瞬时对冲比率 Delta：</strong>条件于行权发生时标的股价必然高于 <code>K</code>，预期收回股票的条件现值为 <code>S·N(d1)</code>，且 <code>N(d1)</code> 恰好等于动态复制所需的持股数 <strong>Δ</strong>。
          </li>
        </ul>

        <CalloutBox kind="case" title="真实历史案例：1973 年 CBOE 开业与纸质 BSM 速查表">
          <p>
            1973 年 4 月 26 日，芝加哥期权交易所（CBOE）正式开业并推出标准化期权合约，Black 与 Scholes 的论文几乎在同期刊发。当时场内尚无便携电脑，Fischer Black 亲自按月印制<strong>纸质 BSM 定价速查表</strong>出售给做市商。
          </p>
          <p>
            几年之内，这套五参数定价表成为场内共同语言：做市商不再凭直觉估价，而是通过反查隐含波动率在同一尺度下对不同行权价合约统一报价。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="BSM 模型的四项理想前提">
          <p>
            Merton（1971, p.53, 75）明确界定了该公式的成立边界：① 未来波动率 <code>σ</code> 已知且为常数；② 允许零摩擦连续对冲；③ 标的价格连续扩散且无隔夜跳空；④ 资金借贷无限制无成本。后续第 7、9、10 课将逐一检验这些前提在真实市场中如何失效。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: 'Black-Scholes-Merton 偏微分方程与含股息欧式闭式解',
      kind: '数学定理/算法定义',
      formula:
        'PDE: ∂V/∂t + (1/2)σ²S²·(∂²V/∂S²) + (r − q)S·(∂V/∂S) − rV = 0\nC = S·e^(−qT)·N(d_1) − K·e^(−rT)·N(d_2)\nP = K·e^(−rT)·N(−d_2) − S·e^(−qT)·N(−d_1)\nd_1 = [ln(S/K) + (r − q + σ²/2)T] / (σ√T),   d_2 = d_1 − σ√T',
      summary:
        '若标的资产价格 S_t 服从连续几何布朗运动且可无摩擦连续动态复制，期权价格必须满足 BSM 偏微分方程。由此解得的闭式公式彻底消除了标的真实漂移率 α/μ，仅保留可观测参数与波动率 σ。',
      assumptions: '恒定无风险利率 r、恒定连续股息率 q、恒定已知波动率 σ、连续对数正态路径无跳跃、连续无成本自由再平衡。',
      boundaries:
        '仅精确适用于欧式香草期权；若标的波动率随时间/价格随机跳变，或存在隔夜跳空与宽买卖价差，单一常数 σ 的 BSM 价格与实际市价将产生系统性偏差（表现为波动率微笑与偏斜）。',
      citations: ['[Doc01-MIT-BS, p.10-12]', '[Doc02-Merton71, p.49-77]', '[Doc03-CRR79, p.23-26]'],
    },
    {
      title: '从 CRR 离散极限到 Girsanov 测度改写的数学桥梁',
      kind: '数学定理/算法定义',
      formula:
        'lim_(N→∞) E^(P_RN)[e^(−rT)·Payoff(S_T)] = V_BSM\n在风险中性测度下: ln(S_T/S_0) ~ Normal( (r − q − σ²/2)T,  σ²T )',
      summary:
        'Cox-Ross-Rubinstein (1979) 脚注 11 揭示了真实世界与风险中性世界的关键数学联系：当步长切分趋近无穷时，真实概率与风险中性概率下的对数收益率方差同为 σ²T，唯独均值漂移从 (μ − q − σ²/2)T 被替换为 (r − q − σ²/2)T。',
      assumptions: '中心极限定理成立的有限二阶矩连续扩散过程。',
      boundaries:
        '若真实资产价格受无穷方差稳定分布或泊松大跳跃主导（Merton 脚注 24），连续时间局部无风险对冲不再成立。',
      citations: ['[Doc03-CRR79, p.25-26]', '[Doc02-Merton71, p.111-113]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-missing-mu',
      prompt:
        '在 Black-Scholes-Merton 定价公式中，输入参数包括 S、K、T、σ 与 r。即便市场普遍预期某股票未来一年平均上涨 30%（高漂移率 μ），为什么 μ 不出现在公式里？',
      options: [
        '因为公式简化省略了 μ，实盘应手工把 r 替换成 μ = 30%',
        '因为 BSM 基于标的与无风险债券动态复制定价，股票的预期涨幅 μ 已由当前现价 S_0 吸收并在对冲中抵消',
        '因为所有股票在真实世界里的平均收益率都等于无风险利率',
        '因为股票涨跌 30% 只影响 Put 价格，不影响 Call 价格',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '不可将 r 替换为 μ，否则会破坏无套利复制条件并得出错误定价。',
        2: '股票在真实世界存在风险溢价，只是期权相对标的的相对定价消除了 μ。',
        3: 'Call 与 Put 的定价公式中都不含真实漂移率 μ。',
      },
      intuitionExplanation:
        '高预期收益已反映在今日股票现价 S_0 中；动态复制组合通过持有标的头寸吸收方向敞口，因此期权相对股票的定价仅取决于波动幅度 σ 与资金贴现率 r。',
    },
    {
      id: 'q2-vol-both-up',
      prompt:
        '某生物科技公司下周公布临床试验结果，市场认为方向未知但股价要么大涨 40% 要么大跌 40%（波动率 σ 翻倍）。同一行权价的 Call 与 Put 价格会如何变化？',
      options: [
        'Call 涨价，Put 跌价，因为波动率上升仅利好看涨期权',
        'Call 与 Put 价格同时大幅上涨，因为双方买方均享有亏损封顶、尾部放大的凸性结构',
        'Call 与 Put 价格均不变，因为预期涨跌幅均值仍为 0%',
        '只有实值期权会涨价，虚值期权会跌价',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '方向不确定时，暴跌与暴涨概率同步放大，Put 价值同样上升。',
        2: '标的均值不变不代表期权期望值不变；由于亏损在 0 处截断，分布拉宽必然抬高截断后的期望收益。',
        3: '对波动率敏感度最高、百分比涨幅最明显的往往是平值与轻度虚值期权。',
      },
      intuitionExplanation:
        'Call 与 Put 买方的最大亏损都封顶于权利金。波动率 σ 上升意味着极端行情概率增加，无论向哪一侧突破，买方权利的期望价值都会同步抬升。',
    },
    {
      id: 'q3-time-convergence',
      prompt:
        '平值 Call（S = K = $100, σ = 25%, r = 5%）在剩余 180 天时报价 $8.20，剩余 60 天时仍值 $4.45，最后数日则迅速跌向 $0。平值期权时间价值的衰减大致服从什么数学规律？',
      options: [
        '每天按固定金额（如每日 $0.04）匀速流逝',
        '大致与剩余时间的平方根 √T 成正比，导致最后 30 天尤其是最后 7 天加速收敛归零',
        '越临近到期衰减越慢，最后一周几乎停滞',
        '仅在周末和节假日衰减，交易日不衰减',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '时间价值并非线性缩放；若每日匀速衰减，180 天期权的纯时间价值会是 60 天的 3 倍而非约 √3 倍。',
        2: '规律相反：远期合约每日时间衰减缓慢，临近到期的平值合约衰减最快。',
        3: '时间价值反映剩余不确定窗口，随时间推移持续消耗。',
      },
      intuitionExplanation:
        '扩散过程的标准差正比于 √T，平值期权的时间价值亦近似正比于 √T。从 180 天到 60 天流逝了 120 天仅消耗不到一半价值，而最后数日必须消化全部剩余溢价，因此呈现先慢后快的加速衰减。',
    },
    {
      id: 'q4-rate-effect',
      prompt:
        '央行加息使无风险利率 r 从 1% 升至 6%（其余参数与现价 S 不变）。仅从 BSM 折现机制看，长期欧式 Call 与 Put 的理论价格分别朝什么方向变化？',
      options: [
        'Call 价格上升（Rho > 0），Put 价格下降（Rho < 0）',
        'Call 与 Put 价格同时下降，因为加息压低所有资产现值',
        'Call 价格下降，Put 价格上升',
        '无风险利率只影响债券，对期权价格影响为 0',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '行权价 K 对买 Call 而言是未来支出，对买 Put 而言是未来收入，加息对双方影响方向相反。',
        2: '收付款方向相反：买 Call 推迟支付 K 可赚取更多利息，因此加息利好 Call。',
        3: 'Put-Call Parity（C − P = S − K·e^(-rT)）直接包含利率项 r，对长期期权影响尤为显著。',
      },
      intuitionExplanation:
        '买 Call 相当于锁定买价 K 并把资金留在账户生息，利率上升使推迟付款节省的利息增加（Rho > 0）；买 Put 则须等到期才收回 K 现金，利率上升降低了这笔未来收款的现值（Rho < 0）。',
    },
  ],
};
