import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig05StrategyDiagnostics } from '../components/Fig05StrategyDiagnostics';

export const lesson05: LessonDefinition = {
  id: 'lesson-05-strategy-diagnostics',
  number: 5,
  shortTitle: '给策略做体检与肥尾陷阱',
  title: '第 5 课：策略体检——夏普比率、肥尾陷阱与概率夏普（PSR）',
  tagline: '两个年化夏普同为 1.5 的策略，为何一个稳步穿越周期，另一个却在某个凌晨直接腰斩？',
  estimatedMinutes: 18,
  coreTakeaway:
    '夏普比率只度量均值与标准差之比，对负偏崩盘与肥尾跳跃完全盲视；严谨评估必须联合使用计入高阶矩的概率夏普比率（PSR）与最短业绩记录长度（MinTRL）。',
  visualMode: 'diagram',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 夏普比率的两项结构盲区</h2>
        <p>
          <strong>年化夏普比率（Sharpe Ratio, SR）</strong>衡量每承担一单位波动率换取的超额收益，常被误当作“安全评分”。但作为分母的标准差存在两项固有缺陷：
        </p>
        <ul>
          <li>
            <strong>上下波动一视同仁：</strong>某月暴赚 +25% 与暴亏 -25% 在标准差中被同等惩罚，右尾大涨反而拉低夏普。
          </li>
          <li>
            <strong>对崩盘尾部失明：</strong>标准差无法区分平稳对称分布与“平时窄幅盈利、偶发极端深跌”的左尾机制。同时夏普对杠杆不敏感——收益 15%/波动 10% 与收益 45%/波动 30% 夏普同为 1.50，后者的最大回撤却深得多。
          </li>
        </ul>

        <CalloutBox kind="intuition" title="非唯一性证明：96,551 种截然不同的分布共享 SR = 1.0">
          <p>
            Bailey 与 López de Prado 在 160,000 组两高斯混合分布网格中证明：共有 <strong>96,551 种分布精确共享 SR = 1.0</strong>，其偏度横跨 <code>-11</code> 至 <code>+28</code>，原始峰度甚至突破 <code>1,000</code>。
          </p>
          <p>
            其中包括一对对照分布：一个双峰皆在盈利区间，另一个却暗藏 <strong>1.5% 概率坠入均值 -5、标准差 5 的深渊</strong>（典型如裸卖期权或高杠杆吃息）。仅看点估计夏普，无法分辨两者。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. 补齐三阶与四阶矩：偏度、原始峰度与 PSR / MinTRL</h2>
        <p>
          识别潜藏的崩盘风险，需要同时检查分布的<strong>偏度（γ₃）</strong>与<strong>原始峰度（γ₄）</strong>——注意正态分布的原始峰度为 <strong>3.0</strong>，而非超额峰度 0：
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>高阶矩指标</th>
                <th>正态基准</th>
                <th>分布形态</th>
                <th>典型策略与风险含义</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>负偏度（γ₃ &lt; 0）</strong></td>
                <td className="num">0.0</td>
                <td>常态小赢、偶发深亏</td>
                <td>卖波动率、马丁格尔加仓、高杠杆吃息，一次左尾即可抹平多年积累</td>
              </tr>
              <tr>
                <td><strong>正偏度（γ₃ &gt; 0）</strong></td>
                <td className="num">0.0</td>
                <td>常态小亏、偶发大赚</td>
                <td>中长期趋势跟踪（CTA），截断左尾并保留肥厚右尾</td>
              </tr>
              <tr>
                <td><strong>高原始峰度（γ₄ &gt; 3）</strong></td>
                <td className="num"><strong>3.0</strong></td>
                <td>双侧极端值频发</td>
                <td>常态平静麻痹风控，极端事件频繁击穿正态历史区间</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p>
          在此基础上，Bailey 与 López de Prado 将样本长度、偏度与原始峰度统一纳入两项诊断工具，其核心标准误分子为 <code>1 − γ₃·SR + ((γ₄ − 1)/4)·SR²</code>：
        </p>
        <ul>
          <li>
            <strong>概率夏普比率（PSR）：</strong>估算扣除样本短小与非正态误差后，真实夏普超越门槛 <code>SR*</code> 的置信度（通常要求 <strong>PSR ≥ 95%</strong>）。当策略负偏（<code>γ₃ &lt; 0</code>）且肥尾（<code>γ₄ &gt; 3</code>）时，标准误急剧放大并压低 PSR；相反，正偏度（<code>γ₃ &gt; 0</code>）令 <code>−γ₃·SR &lt; 0</code>，反而压缩误差棒并提升真实置信度。
          </li>
          <li>
            <strong>最短业绩记录长度（MinTRL）：</strong>计算在当前分布形态下以 95% 置信度证明策略有效所需的最短运行年限。原论文剖析了一只真实对冲基金：运行 <strong>2 年（24 个月）</strong>，月度夏普 <code>0.458</code>，折合<strong>年化夏普 1.59</strong>，按正态分布测算置信度高达 <code>98.2%</code>。但检验高阶矩后其偏度深达 <strong>-2.45</strong>、原始峰度高达 <strong>10.16</strong>，真实 PSR 立即跌至 <strong>91.3%（淘汰）</strong>，须维持同等业绩硬扛满 <strong>36 个月</strong>才勉强回升至 <code>95.3%</code>。
          </li>
        </ul>
      </section>

      <section className="lesson-section">
        <h2>3. 图解：等夏普异尾分布与 HFR 实证逆转</h2>
        <p>
          第一张图对照两条夏普同为 1.00 却尾部截然相反的混合分布，第二张图还原 HFR 31 个对冲基金指数在高阶矩约束下的排名逆转。
        </p>

        <Fig05StrategyDiagnostics />
      </section>

      <section className="lesson-section">
        <h2>4. 真实机构实证与高频采样边界</h2>

        <CalloutBox kind="case" title="真实实证案例：31 个 HFR 对冲基金风格指数的排名逆转">
          <p>
            检验 2000–2011 年（134 个月）全部 <strong>31 个 HFR 对冲基金风格指数</strong>，仅有 <strong>9 个</strong>以 95% 置信度通过 <code>SR* = 0.5</code> 门槛。最典型的逆转发生在两类主流风格之间：
          </p>
          <ul>
            <li>
              <strong>Multi-Strategy（多策略）：</strong>表观年化夏普高达 <strong>1.252</strong>，但负偏肥尾使标准误扩至 <code>0.138</code>，<strong>PSR(0.5) = 94.3%（淘汰）</strong>，验明正身需 <strong>12.12 年</strong>。
            </li>
            <li>
              <strong>Systematic Diversified（系统化趋势）：</strong>表观年化夏普仅 <strong>1.094</strong>，但分布干净（标准误 <code>0.085</code>），<strong>PSR(0.5) = 97.8%（通过）</strong>，仅需 <strong>7.43 年</strong>。
            </li>
          </ul>
          <p>
            在 43,758 个备选组合中，最大化表观夏普（Max SR）会将 <strong>50% 权重</strong>集中押注单一负偏风格，带来 <code>γ₃ = -1.45, γ₄ = 7.05</code> 与 <strong>17.4% 崩盘状态概率</strong>；改用 Max PSR 优化无需设置单品种上限，即自动分散至 5 个风格（最大 30%），收益分布近乎正态（<code>γ₃ = -0.23, γ₄ = 2.96</code>）。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="三条工程红线：切碎 K 线无效、高频峰度爆炸与火鸡问题">
          <ol>
            <li>
              <strong>零技能下的采样频率不变性：</strong>在 <code>SR = 0</code> 假设下，年化夏普方差恒等于 <code>1 / y</code>，公式不含年采样频次 <code>q</code>。把 1 年切碎为 10 万根 5 分钟 K 线无法压缩零技能误判误差，核心始终是拉长日历年数 <code>y</code>。
            </li>
            <li>
              <strong>加密高频峰度爆炸：</strong>BTC 期货由日频加密至 5 分钟后，标准合约峰度由 <code>14.10</code> 飙升 30 倍至 <strong>434.28</strong>，反向永续由 <code>65.36</code> 飙至 <strong>358.63</strong>，破坏独立性假设并急剧放大分母惩罚。
            </li>
            <li>
              <strong>火鸡问题与口径雷区：</strong>若黑天鹅在短样本内尚未出现，样本偏度与峰度本身会被严重低估，PSR 同样盲视未发生灾难。此外公式需满足 <code>n &gt; 30</code>，且代码必须传入<strong>单期非年化夏普</strong>与<strong>原始峰度（正态 = 3）</strong>——原论文附录 A.3 示例代码曾误补为 <code>0</code> 导致计算错误。
            </li>
          </ol>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '非正态夏普比率标准误、PSR 与 MinTRL 闭式定理',
      kind: '数学定理/交易所硬规则',
      formula:
        'σ_SR = sqrt((1 - γ₃·SR + ((γ₄ - 1) / 4)·SR²) / (n - 1))\nPSR(SR*) = Φ((SR - SR*) / σ_SR)\nMinTRL = 1 + [1 - γ₃·SR + ((γ₄ - 1) / 4)·SR²] · (Z_{1-α} / (SR - SR*))²',
      summary:
        '在 Mertens (2002) 与 Opdyke (2007) 框架下，将偏度 γ₃ 与原始峰度 γ₄ 引入夏普估计量的贝塞尔校正标准误，统一导出概率夏普比率 PSR(SR*) 与达到 1-α 置信度所需的最短观测数 MinTRL。正态分布（γ₃=0, γ₄=3）时系数 (γ₄-1)/4 = 0.5，精确退化为 Lo (2002) 公式。',
      assumptions:
        '收益序列平稳且遍历（stationary & ergodic）、四阶矩有限、不存在显著序列自相关；所有 SR 与 SR* 均处于非年化单期采样尺度；γ₄ 严格为原始峰度（正态=3，非超额峰度=0）；且满足大样本 CLT 下限 n > 30 与皮尔逊分布可行界 γ₄ ≥ γ₃² + 1。',
      boundaries:
        '（1）存在强正一阶自相关（如估值平滑私募/高频微结构）时会低估标准误；（2）短样本下高阶矩自身估计偏差极大（“火鸡问题”），真实峰度 400–1,000 时样本峰度大面积低估，建议在短样本取偏度置信下界与峰度置信上界做压力检验；（3）原论文附录 A.3 Python 代码在 moments=2,3 时将 γ₄ 错补为 0，工程严禁照抄。',
      citations: ['[Doc05-PSR, p.7-12, 20, Eqs. 9, 11, 13]'],
    },
    {
      title: '两高斯混合分布的非唯一性（96,551 组分布共享 SR = 1.0）',
      kind: '数学定理/交易所硬规则',
      formula: 'X ~ p·N(μ₁, σ₁²) + (1 - p)·N(μ₂, σ₂²),  γ₄ ≥ γ₃² + 1',
      summary:
        '在 20⁴ = 160,000 组两高斯混合参数网格中，精确有 96,551 组截然不同的分布同享 SR = 1.0（偏度 -11 至 +28，峰度 >1,000）。典型黑天鹅分布 (-5, 1.05, 5, 0.05, p=0.015) 与温和双正峰分布 (0.3237, 1.8816, 0.05, 0.05, p=0.8706) 拥有完全一致的点估计夏普比率。',
      assumptions:
        '由两个独立高斯机制按概率权重 p 与 1-p 混合生成，通过一至四阶中心矩闭式方程推导精确偏度、原始峰度与夏普比率。',
      boundaries:
        '该反例直接证明：点估计夏普比率对左尾崩盘机制完全盲视；同时在 n = 1,000 蒙特卡洛中，样本标准差向下有偏（p=0.0134），样本峰度误差回归 adj-R² 高达 0.3937。',
      citations: ['[Doc05-PSR, p.6-7, 17-19, 29-35, Eqs. 21-31]'],
    },
    {
      title: 'HFR 真实对冲基金实证与 Max SR vs Max PSR 有效前沿（SEF）',
      kind: '实证统计规律',
      formula: 'SEF: 上凸包络 (σ_SR(rw), SR(rw))；Max PSR 组合 = 从 (0, SR*) 引向 SEF 的切点',
      summary:
        '（1）单只 2 年 SR=1.585 负偏基金（γ₃=-2.448, γ₄=10.164）PSR(0) 由正态 98.2% 跌至真实 91.3%，熬至 3 年（n=36）方达 95.3%；（2）2000–2011 年 31 个 HFR 风格仅 9 个通过 PSR(0.5)>95%，Multi-Strategy (SR 1.252, PSR 94.3%) 落败而 Systematic Diversified (SR 1.094, PSR 97.8%) 胜出；（3）43,758 个组合中 Max SR 重仓单风格 50% 酿成 17.4% 崩盘状态，Max PSR 自动分散至 5 风格（最大 30%），收益近乎正态（γ₃=-0.225, γ₄=2.957）。',
      assumptions:
        '样本期为 2000–2011 年月度 HFR 对冲基金风格指数（n = 134），多头权重和为 1。',
      boundaries:
        '红队勘误：原论文附录 A.4.1（p.21）误称 Max PSR 最优权重 ω* 对基准 SR* 不变；实则由切线一阶条件可知 ω* 随 SR* 移动（如同无风险利率移动马科维茨切点），真正不改变 ω* 的是样本长度 n。',
      citations: ['[Doc05-PSR, p.9-15, 21-22, 36-44]'],
    },
    {
      title: '零技能采样频率不变性与比特币高频峰度爆炸边界',
      kind: '数学定理/交易所硬规则',
      formula: 'Var(SR_ann) = (1 + SR_ann² / (2q)) / y  ⇒  当 SR = 0 时 Var(SR_ann) ≡ 1 / y',
      summary:
        '在零技能原假设 SR = 0 下，年化夏普估计方差严格等于 1/y，与每年采样频次 q 完全无关；虽然在检验高夏普（如 SR=2 vs SR*=1）且严格保持 IID 正态时提频可略微缩减 MinTRL（月频 3.24 年 → 日频 2.73 年，HFR 非正态月频 4.99 年），但在加密实盘中强行提频反而触发极端厚尾。',
      assumptions:
        '频率不变性基于 Lo (2002) 渐近正态分布；高频峰度数据源自 BitMEX 2017–2021 年 BTC 期货全周期实证统计（Table 1）。',
      boundaries:
        '当比特币抽样频率从 1 天加密至 5 分钟时，标准期货峰度从 14.10 暴增 30.8 倍至 434.28，反向永续峰度从 65.36 暴增至 358.63（日频反向永续偏度深达 -3.665、单日极小值 -82.67%），企图靠“切碎 K 线”绕开日历年限验证会适得其反。',
      citations: ['[Doc03-Pseudo, p.7-9]', '[Doc05-PSR, p.11-12, 37-38]', '[Doc09-BTCLiq, p.7, 18 Table 1]'],
    },
  ],
  quizzes: [
    {
      id: 'q5-1',
      prompt:
        '两只基金过去 3 年（36 个月）的数据如下：基金甲年化夏普 1.56、月胜率 92%、偏度 -2.4、原始峰度 10.5；基金乙年化夏普 1.48、月胜率 53%、偏度 +1.1、原始峰度 4.2。以 95% 置信度检验真实夏普是否大于 0.5，哪项判断最准确？',
      options: [
        '基金甲表观夏普更高且胜率达 92%，统计可信度必然高于基金乙',
        '基金甲虽表观夏普略高，但严重负偏与高峰度拉宽了标准误，真实 PSR 很可能反被正偏的基金乙反超',
        '两只基金表观夏普相近，统计置信度与所需验证年限基本相同',
        '基金乙月胜率刚过 50%，真实夏普必然低于 0.5',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '高胜率配平滑小赢常见于负偏卖波动率策略，负偏度会急剧拉大夏普估计标准误。',
        2: '96,551 种不同分布可共享同一夏普，偏度与峰度会显著改写真实 PSR 与 MinTRL。',
        3: '正偏趋势策略依靠小亏截断、大赚右尾维持高夏普，且正偏度会缩小估计不确定性。',
      },
      intuitionExplanation:
        '标准误分子含 -γ₃·SR + ((γ₄-1)/4)·SR²。基金甲 γ₃ < 0 且 γ₄ 高，双重放大误差压低 PSR；基金乙 γ₃ > 0 压缩误差棒，正对应 HFR 实证中 SR=1.094 的系统化趋势胜过 SR=1.252 的多策略指数。',
    },
    {
      id: 'q5-2',
      prompt:
        '某比特币策略月频测得需要 4.5 年实盘（MinTRL）才能达标。同事提议改用 5 分钟 K 线使年样本扩至 10 万条，试图一周内通过检验。你应如何反驳？',
      options: [
        '同意，分母除以 n-1 使采样越密验证年限越短',
        '反对，需切至 1 秒级 Tick 数据才足够大样本',
        '反对：零技能下年化夏普方差仅取决于日历年数 y 而与采样频率 q 无关，且 BTC 5 分钟线峰度飙至 400+，反而加剧肥尾与微观噪声',
        '反对，5 分钟 K 线在数学上无法计算夏普比率',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '单期夏普年化时乘以 √q，与分母 √n = √(yq) 中的 √q 精确抵消。',
        1: '提高至秒级只会放大盘口反弹与肥尾效应，不能替代真实日历跨度。',
        3: '高频数据可以计算单期夏普，但无法凭空制造跨周期统计证据。',
      },
      intuitionExplanation:
        '在 SR = 0 原假设下年化夏普方差严格等于 1/y，与采样频率 q 无关；叠加 BTC 5 分钟线峰度由日频 14 飙至 434，强行提频反而适得其反。',
    },
    {
      id: 'q5-3',
      prompt:
        '实习生编写 PSR 代码时，直接把年化夏普 2.0 与统计库默认输出的超额峰度（正态 = 0）代入 sqrt((1 - γ₃·SR + ((γ₄ - 1)/4)·SR²) / (n - 1))，导致正态策略根号下出现负数报错。根源是什么？',
      options: [
        '正态分布不能计算 PSR，须先取对数收益',
        '同时犯了两项口径错误：γ₄ 须为原始峰度（正态 = 3 而非超额峰度 0），且 SR 须为单期非年化尺度',
        '样本量 n 过大，调小至 10 即可解决',
        '公式中的 -γ₃·SR 符号写反，应为 +γ₃·SR',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '正态分布下 γ₃=0, γ₄=3，精确退化为 Lo（2002）的 sqrt((1 + 0.5·SR²)/(n-1))。',
        2: '缩小 n 会放大误差并跌破 n > 30 大样本前提，无法修正口径错误。',
        3: '负号正确：负偏（γ₃ < 0）乘以正夏普为正项，合理加大标准误惩罚。',
      },
      intuitionExplanation:
        '把超额峰度 0 误作原始峰度代入 (γ₄-1)/4 会得出错误的 -0.25（原论文附录 A.3 示例代码曾犯同错），叠加误代年化 SR 放大平方项，令根号下直接为负。',
    },
    {
      id: 'q5-4',
      prompt:
        '一个高频卖期权策略在平静市场中运行 18 个月，测得年化夏普 2.4、偏度 +0.1、原始峰度 2.8、PSR(0) = 99.6%。最理性的评估是什么？',
      options: [
        'PSR 达 99.6% 且偏度为正、峰度小于 3，已彻底排除肥尾风险，可加满杠杆',
        '切成小时线重算 PSR，若仍超 99% 则确认安全',
        '保持警惕：18 个月既低于 n > 30 经验线，又落入“火鸡问题”——黑天鹅未发生前样本高阶矩会严重低估真实左尾风险',
        '最大回撤未超 5% 即可证明策略本身非负偏',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '卖期权机制在结构上天然存在左尾截断敞口，18 个月平静期无法证伪尾部风险。',
        1: '未经历危机的时间段切成秒线也测不出尚未发生的黑天鹅。',
        3: '历史最大回撤只反映已实现路径，不能代表潜在左尾结构。',
      },
      intuitionExplanation:
        'PSR 依赖样本估计的偏度与峰度；在极端下跌尚未出现的 18 个月里，统计指标会系统性低估卖方策略的真实左尾敞口，须结合底层收益结构做压力测试。',
    },
  ],
};
