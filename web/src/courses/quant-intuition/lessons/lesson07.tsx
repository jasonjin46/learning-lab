import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig07ValidationWalkForward } from '../components/Fig07ValidationWalkForward';

export const lesson07: LessonDefinition = {
  id: 'lesson-07-validation-walkforward',
  number: 7,
  shortTitle: '科学考试与防盲考污染',
  title: '第 7 课：策略验证框架——盲考污染、滚动 Walk-Forward 与 CSCV',
  tagline:
    '留出测试集一旦被拿来反复调参，就会丧失样本外效力；严谨验证须联合盲考隔离、因果滚动与 CSCV 对称审计。',
  estimatedMinutes: 14,
  coreTakeaway:
    '留出测试集（Holdout）仅在首次单次评估时无偏，反复试探约 20 次即被污染；科学验证不仅要排查代码级未来函数，还要警惕研究员的大脑记忆泄露，且严禁将 CSCV / PBO 作为寻参优化目标。',
  visualMode: 'diagram',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 单次留出法（Holdout）为何会在实盘失效？</h2>
        <p>
          面对过拟合风险，最常见的直觉方案是将历史切分为两段：前 70% 作为<strong>训练集（IS）</strong>调参，后 30% 作为<strong>留出测试集（OOS / Holdout）</strong>检验。然而这一做法在实盘中屡屡翻车，根源在于测试集很少真正保持“只看一次”。
        </p>
        <p>
          常规研发流程中，策略在测试集表现欠佳时，研究员会回到训练集修改止损或增添过滤条件，再重新跑测试集。在 95% 置信度下，只要围绕同一份测试集（或 AIC 准则）反复筛选约 <strong>20 次</strong>，纯随机噪声撞出“样本内外双双亮眼”的假信号便会成为期望必然事件。从第二次偷看起，测试集实质上已沦为训练集——即<strong>盲考污染（Holdout Contamination）</strong>。
        </p>

        <CalloutBox kind="pitfall" title="比代码更隐蔽的泄露源：研究员的大脑记忆污染">
          <p>
            即便程序严格只读取 2015–2019 年数据，2020–2024 年字节未动，留出集依然可能早已失真。Schorfheide 与 Wolpin 指出，经验越丰富的研究员，大脑中记住的重大历史行情越多。
          </p>
          <p>
            当你早已熟知 2020-03-12 闪崩、2021 年牛市与 2022 年 LUNA/FTX 加息熊市，并据此设计“高波减仓、急跌等待反弹”的规则时，人类先验记忆本身已将未来考题提前编码进了模型结构。
          </p>
        </CalloutBox>

        <CalloutBox kind="intuition" title="传统单次留出法的五重结构缺陷">
          <ul>
            <li>
              <strong>多次偷看污染：</strong>仅能防范单次同集拟合的第三类错误，无法抵御反复筛选。
            </li>
            <li>
              <strong>大脑记忆泄露：</strong>公开历史人人皆知，提出假设之时即携带后视偏见。
            </li>
            <li>
              <strong>小样本失真：</strong>学术研究警示总观测点低于 <strong>1,000 个</strong>时不宜采用简单留出法——按周频计约需 20 年数据。
            </li>
            <li>
              <strong>切分运气方差大：</strong>截点设在 2021 年底或 2022 年底可能得出相反结论，单次切分只是孤立快照。
            </li>
            <li>
              <strong>样本消耗两难：</strong>将近两年划为测试集意味着上线模型未学过最新体制；将远古数据划为测试集则评估结果早已过时。
            </li>
          </ul>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. 因果滚动 Walk-Forward 与模型隔离</h2>
        <p>
          为贴合真实时间流向，机构常采用<strong>滚动推进检验（Rolling Walk-Forward）</strong>：
        </p>
        <ol>
          <li>用第 1–6 个月作为训练窗口，锁定该段最优参数；</li>
          <li>冻结参数不做修改，直接评估紧随其后的第 7–9 个月样本外盈亏；</li>
          <li>将窗口前推至第 4–9 个月重新寻优，再冻结评估第 10–12 个月；</li>
          <li>拼接全部严格无前视的样本外片段，汇总为完整业绩曲线。</li>
        </ol>
        <p>
          Walk-Forward 强迫模型跨越多个市场体制，但仍有两项硬约束：第一，<strong>预热损耗与过度换参</strong>——在加密永续套利实证中，以过去 6 个月在 351 组阈值中滚动寻优，5 个主流币中有 <strong>4 个输给零参数理论基准</strong>；第二，<strong>二阶偷看污染</strong>——若跑完后嫌曲线欠佳又回头反复调整训练窗长、步长与搜索边界，整个 Walk-Forward 同样退化为巨型训练集。
        </p>
        <p>
          最无懈可击的黄金标准是 Leinweber 与 Sisk 提出的<strong>模型隔离（Model Sequestration）</strong>：将锁定后的完整策略与参数打上时间戳封印，静待未来 6 个月尚未诞生的真实行情验证——任何人都无法将未发生的历史写入代码或记忆。
        </p>
      </section>

      <section className="lesson-section">
        <h2>3. 组合对称交叉验证（CSCV）与过拟合概率（PBO）</h2>
        <p>
          在实盘等待半年之前，若仅有一份有限历史数据，Bailey、Borwein、López de Prado 与 Zhu 提出了非参数、不依赖正态假设的通用审计框架——<strong>组合对称交叉验证（CSCV）</strong>，用以直接度量<strong>回测过拟合概率（PBO）</strong>：
        </p>
        <ol>
          <li>
            <strong>构建完整成绩矩阵：</strong>将试过的<strong>全部 N 组候选策略</strong>（含失败方案）按时间对齐排成 <code>T × N</code> 矩阵。
          </li>
          <li>
            <strong>均匀切块与对称组卷：</strong>把历史均分为偶数 <code>S</code> 块（论文标准为 <strong>16 块</strong>），每次任选 <code>S/2</code> 块拼作训练集、余下拼作样本外，共生成 <code>C(S, S/2)</code> 场等长对称切分。<code>S=8</code> 对应 70 场，<code>S=10</code> 对应 252 场，<code>S=16</code> 精确对应 <strong>12,870 场</strong>——原论文两处误印为 12,780，本课引擎已修正。
          </li>
          <li>
            <strong>追踪冠军的样本外对数几率：</strong>在每场切分中选出训练集第 1 名，查看其样本外相对排名并转换为以 0 为界的<strong>对数几率 Logit（λ）</strong>；若它在样本外跌出前 50%（<code>λ &lt; 0</code>），即判定该场发生过拟合。
          </li>
          <li>
            <strong>四维联合诊断：</strong>所有切分中 <code>λ &lt; 0</code> 的比例即为 <strong>PBO（φ）</strong>，需与<strong>样本外亏损率</strong>、<strong>衰减斜率 β</strong> 及<strong>二阶随机占优 SD2</strong>（检验择优是否胜过等权盲选）联合解读。
          </li>
        </ol>
      </section>

      <section className="lesson-section">
        <h2>4. 图解：四类验证协议时间轴与 8,800 组实证分离</h2>
        <p>
          第一张图对比留出法、滚动推进、CSCV 与模型隔离的切分逻辑；第二张图展示 Bailey 等人在 8,800 组网格搜索中用 CSCV 分离噪声与真信号的实证结果。
        </p>

        <Fig07ValidationWalkForward />
      </section>

      <section className="lesson-section">
        <h2>5. 实证对照：8,800 组参数网格的真伪分离</h2>
        <CalloutBox kind="case" title="原论文硬核对照：SR = 1.27 纯随机游走 vs SR = 1.54 真实信号">
          <p>
            Bailey 等人在 <strong>1,000 个交易日（约 4 年）</strong>数据上，对入场日期、持有天数、止损幅度与多空方向执行 <strong>8,800 组网格搜索</strong>：
          </p>
          <ul>
            <li>
              <strong>实验一（纯随机游走，零信号）：</strong>暴力寻优后最优配置录得 <strong>SR = 1.27</strong>、<strong>PSR z = 2.83（p &lt; 1%）</strong>，传统评审极易放行；经 CSCV 审计后立即暴露为 <strong>PBO = 55%</strong>、<strong>样本外亏损率 53%</strong>、<strong>衰减斜率 −0.61</strong>，<code>SD2 = −0.085</code>（劣于随机等权）。
            </li>
            <li>
              <strong>实验二（真实信号对照）：</strong>在序列中植入月初 5 日 <code>+0.25σ</code> 真实信号，表观夏普 <strong>SR = 1.54、PSR z = 3.30</strong>，与实验一肉眼相近；CSCV 则清晰将其区分开来——PBO 降至 <strong>13%</strong>、样本外亏损率降至 <strong>13%</strong>，<code>SD2 = +0.60</code> 显著转正。
            </li>
          </ul>
          <p>
            实验二同时揭示了一项深刻教训：即便底层确有稳定 Alpha，在 8,800 组宽网格中过度微调止损与日期仍会叠加局部过拟合——残留 <strong>13%（高于 5% 红线）</strong>的 PBO 与 <strong>−0.41</strong> 的负衰减斜率，说明好逻辑配过度寻优仍会在实盘缩水。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>6. 审计边界：CSCV / PBO 的五大硬约束</h2>
        <CalloutBox kind="boundary" title="原论文划定的五大使用边界与 Strathern 定律">
          <ol>
            <li>
              <strong>全员高手池的高 PBO 误报：</strong>若 24 个候选全是夏普 2.5 的真策略，训练集险胜者在样本外掉出前 50% 的概率仍近 50%，但样本外亏损率近乎 0%——此时应改做等权分散而非弃用。反之全池亏损时“亏得最少者”也可能呈现低 PBO，故必须联合查验 PBO、OOS 亏损率与 SD2。
            </li>
            <li>
              <strong>Strathern 定律红线——严禁以最小化 PBO 为优化目标：</strong><em>“当一个度量指标变成优化目标时，它就不再是一个好指标。”</em>将 PBO 塞入遗传或网格搜索会制造更隐蔽的元过拟合，PBO 只能用于事后验收与否决。
            </li>
            <li>
              <strong>矩阵录入诚实性：</strong>删匿失败配置会虚降 PBO；反向往矩阵塞入大量必亏垃圾策略，或把遗传/梯度算法未收敛的早期劣质步骤录入矩阵，同样会人为抬高主角排名。引导式优化仅允许收录每次搜索收敛后的终态配置。
            </li>
            <li>
              <strong>无法查出代码级硬伤：</strong>若回测本身含有未来函数、漏计摩擦成本或幸存者偏差，CSCV 面对已被污染的成绩单同样无法识别。
            </li>
            <li>
              <strong>无法预判历史窗口外的全新体制断点：</strong>CSCV 仅在已有窗口 <code>T</code> 内对称重组；若未来爆发过去数年从未出现过的交易所倒闭、稳定币脱锚或宏观结构巨变，历史样本本身缺乏相应信息。
            </li>
          </ol>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: 'Holdout 留出法五重结构缺陷与 20 次多重试错击穿定律',
      kind: '数学定理/交易所硬规则',
      formula: 'P(至少 1 次假阳性 | N 次独立 α=0.05 检验) = 1 - (1 - 0.05)^N\nN = 1 -> 5.0% | N = 20 -> 64.2% (期望假阳性次数 E = N·α = 1.0)',
      summary:
        '传统 Holdout 留出法仅能防范在同一组数据上既提出假设又检验假设的第三类错误（Type III Error）；一旦研究团队围绕同一留出集或 AIC 正则化准则反复修改筛选约 20 次，假阳性即成为期望必然事件，纯噪声亦能刷出年化 SR > 2.0。同时还面临研究者大脑记忆泄露（Schorfheide & Wolpin 2012）、观测点 < 1,000 禁用（Weiss & Kulikowski 1990）、高切分方差及样本消耗两难。',
      assumptions: '原假设下候选策略无真实 Alpha，单次检验显著性水平 α = 5%，留出测试集被重复查询决策。',
      boundaries:
        '仅当测试集被严格封印、仅执行唯一一次评估且未受研究者先验历史记忆污染时，单次 Holdout 才无偏；最高标准是发布并锁定策略后等待纯未来数据的「模型隔离」（Leinweber & Sisk 2011）。',
      citations: ['[Doc01-DSR, p.4, 6]', '[Doc02-PBO, p.3–7]', '[Doc03-Pseudo, p.4–5]'],
    },
    {
      title: '组合对称交叉验证（CSCV, Algorithm 2.3）与四维过拟合诊断仪表盘',
      kind: '数学定理/交易所硬规则',
      formula:
        'M ∈ R^{T×N} 按时序均分偶数 S 块 -> 枚举 K = C(S, S/2) 组对称切分 (J, J̄)\n' +
        '相对排名 ω̄_c = r̄_{n*}^c / (N + 1) ∈ (0, 1)，对数几率 λ_c = ln[ω̄_c / (1 - ω̄_c)]\n' +
        'PBO: φ = Prob[λ_c < 0]；退化回归: R̄_{n*}^c = α + β·R_{n*}^c + ε^c\n' +
        '二阶随机占优: SD2[x] = ∫_{-∞}^x (Prob[Mean(R̄) ≤ u] - Prob[R̄_{n*} ≤ u]) du ≥ 0',
      summary:
        'CSCV 是非参数、无模型假设的策略选择过拟合审计框架：通过对时间对齐矩阵 M 枚举全部 K = C(S, S/2) 组等长 IS/OOS 对称切分，在零样本浪费前提下联合估计 PBO、样本外亏损概率、IS→OOS 衰减斜率以及一/二阶随机占优。论文推荐 S = 16，精确组合数为 C(16, 8) = 12,870（修正原文 p.11, 22 两处 12,780 笔误），在无信息噪声池下 λ_c 服从方差 π²/3 ≈ 3.29 的标准逻辑斯蒂分布，使 φ ≈ 0.5。',
      assumptions: '输入矩阵 M 如实包含全部 N 组完整候选策略且按时间对齐；S 为偶数且单块长度足以保留核心序列相关结构；路径依赖指标须保持子块原有时间顺序。',
      boundaries:
        'S 过大将切碎强自相关结构；非连续块拼接处可能对最大回撤等路径依赖指标造成人为断点；12,870 个组合共享底层 16 块数据并非严格独立，故二项抽样误差 √(1/4K) ≈ 0.0044 仅为误差下界。',
      citations: ['[Doc02-PBO, p.5–6, 9–23]'],
    },
    {
      title: '8,800 组月度季节性网格对照实验：假圣杯现形与真信号残留过拟合',
      kind: '实证统计规律',
      formula:
        '实验一 (纯随机游走, T=1000): SR=1.27, PSR 统计量(z)=2.83 -> PBO=55%, 亏损率=53%, β=-0.61, SD2=-0.085\n' +
        '实验二 (月初5日 +0.25σ 信号): SR=1.54, PSR 统计量(z)=3.30 -> PBO=13%, 亏损率=13%, β=-0.41, SD2=+0.60',
      summary:
        '在 1,000 日历史序列上遍历 8,800 组月历交易参数，纯随机游走与真实信号策略在传统全样本 SR 与 PSR 上高度接近，难以肉眼分辨；CSCV 则一举将两者清晰区分，同时揭示即便底层确有真 Alpha，过度庞大的参数网格搜索仍会残留 13%（超过 5% 门槛）的过拟合概率与 −0.41 的负衰减斜率。',
      assumptions: '4 年日频合成收益序列，8,800 组固定参数组合同时记录于矩阵 M，以夏普比率为绩效目标。',
      boundaries: '实验为合成随机游走与合成月初效应基准；真实市场中的结构性变化、滑点冲击与非正态尾部会进一步加大样本外衰减风险。',
      citations: ['[Doc02-PBO, §6, p.25–33]', '[Doc03-Pseudo, p.25–27]'],
    },
    {
      title: 'CSCV 五大工程应用边界、Walk-Forward 实证局限与 Strathern 定律',
      kind: '实战经验法则',
      summary:
        'CSCV 无法替代工程代码审查（查不出未来函数、滑点低估或幸存者偏差），也无法预测历史窗口外的全新体制断点；面对「全员高手池」会出现高 PBO 但近零亏损率的假警报，必须联查 OOS 亏损率；引导式优化仅能收录最终收敛配置；最关键的是严守 Strathern 定律——绝不可将最小化 PBO 作为优化目标。此外，Doc07 实证显示 6 个月滚动 351 组阈值的 Walk-Forward 需消耗预热样本，且在 5 个主流币中 4 个未能战胜零参数理论基准。',
      assumptions: '面向真实策略研发、机构尽调与上线前评审流程。',
      boundaries: '任何事后统计检验都只能作为「证伪与否决机制」，不能替代经济学机制解释、稳健低参数设计与小资金真盘模型隔离验证。',
      citations: ['[Doc02-PBO, §5.2, p.23–25]', '[Doc07-PerpFund, App. C.1, p.67–70]'],
    },
  ],
  quizzes: [
    {
      id: 'q7-1-holdout-contamination',
      prompt:
        '某团队留出 2022–2024 年作为样本外测试集，但每当表现不佳就回到训练集微调参数，累计重测 25 轮，最终选出训练集与测试集夏普均达 1.9 的配置。上线前最合理的判断是？',
      options: [
        '策略已通过训练集与测试集双重验证，高度稳健',
        '测试集已被反复试探污染为变相训练集，25 轮筛选足以靠运气刷出虚高分数，实盘面临高过拟合风险',
        '把训练集与测试集比例改为 50%/50% 重跑即可消除过拟合',
        '换用 5 分钟 K 线放大样本量即可修复污染问题',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '留出集只在严格单次盲考时无偏，据其反馈修改 25 轮参数已令测试集信息泄露进选参过程。',
        2: '在同一段已被看透的历史上重新切分仍属二次筛选，无法消除多重检验偏差。',
        3: '加密采样频率不能抵消反复试探污染，反而会放大高频峰度与噪音。',
      },
      intuitionExplanation:
        '95% 置信度下对同一留出集反复筛选约 20 次即可使纯噪声撞出假阳性，测试集分数飙升只是筛选假象，真实未见实盘仍会原形毕露。',
    },
    {
      id: 'q7-2-researcher-memory',
      prompt:
        '某交易员的程序严格只读取 2016–2019 年数据调参，完全未读 2020–2024 年。但他构思规则时特意加入“单日暴跌超 15% 暂停开多、加息周期缩减高风险敞口”，并在 2020–2024 年一次盲考通过。该测试集是否绝对干净？',
      options: [
        '完全干净，代码未读取 2020 年后数据，不存在未来函数',
        '不干净：代码虽未越界，但研究员大脑早已熟知 2020-03-12 闪崩与 2022 加息熊市，形成了隐性的大脑记忆污染',
        '改用滚动 Walk-Forward 切分即可彻底消除此类偏误',
        '只要规则逻辑合乎常识，就不存在样本外污染',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '代码无未来函数只是工程底线，挡不住人类先验记忆把未来大事件编码进规则设计。',
        2: 'Walk-Forward 同样运行在研究员早已熟知的历史区间上，无法洗掉建模构思阶段带入的偏误。',
        3: '事后用已知大行情编织合理解释（由后验捏造先验），正是最隐蔽的过拟合来源。',
      },
      intuitionExplanation:
        'Schorfheide 与 Wolpin 警示的研究员记忆污染源于“人知道过去数年的所有危机”。彻底脱离记忆泄露的唯一路径是冻结参数并用未来尚未诞生的实盘行情执行模型隔离。',
    },
    {
      id: 'q7-3-all-good-paradox',
      prompt:
        '对 24 个同类趋势变体执行 CSCV 审计后得到：过拟合概率 PBO 高达 48%，但样本外亏损概率仅 0.8%，全部候选样本外平均年化夏普均超过 1.8。最合理的结论是？',
      options: [
        'PBO 高达 48% 远超 5% 红线，整套策略家族纯属噪音应全部报废',
        '属于典型的全员高手池现象：候选普遍具备真实盈利能力，彼此实力接近导致硬挑第 1 名易掉出前 50%，更适合等权分散而非盲目弃用',
        'CSCV 程序计算有误，赚钱策略池的 PBO 必然低于 5%',
        '往矩阵手动塞入 100 个必亏垃圾策略，将 PBO 压低至 5% 以下后上线',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '脱离样本外亏损率单看 PBO 会误杀一整组真 Alpha 策略。',
        2: 'PBO 度量的是相对排名是否跌破池内中位数，而非绝对收益是否为正。',
        3: '掺入垃圾陪跑策略是审计作弊，人为抬高主角排名毫无统计效力。',
      },
      intuitionExplanation:
        '池内策略实力伯仲之间时，谁拿训练集第 1 名由微小噪声决定，样本外跌出中位数十分正常（PBO ≈ 50%），但亏损率接近 0%。因此须联合查看 PBO、OOS 亏损率与 SD2，并采用等权分散。',
    },
    {
      id: 'q7-4-strathern-law',
      prompt:
        '某研究员提议将遗传算法的目标函数设为“最小化 PBO”，自动进化出 PBO 最低的参数用于实盘。应如何评价？',
      options: [
        '可行，相当于给策略内置防过拟合免疫机制',
        '严重违背 Strathern 定律：将审计指标设为优化目标后，优化器会对 PBO 本身发生元过拟合，使其丧失审计效力',
        '只要切片数 S 提高到 16（12,870 种组合），拿 PBO 当目标函数即绝对安全',
        '仅在合成随机游走上失效，在真实加密货币数据上有效',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '优化器围绕 PBO 反复挑选策略组合，会专门钻指标空子而丧失真实样本外效力。',
        2: '增大 S 仅减小给定矩阵的抽样误差，挡不住外层优化器反复更换策略池迎合最低 PBO。',
        3: '真实市场非平稳性更强，将 PBO 当目标函数只会制造更危险的虚假安全感。',
      },
      intuitionExplanation:
        'Strathern 定律指出：“当一个度量指标变成优化目标时，它就不再是一个好指标。”PBO 必须保持独立事后审计角色，仅可用于验收与否决。',
    },
  ],
};
