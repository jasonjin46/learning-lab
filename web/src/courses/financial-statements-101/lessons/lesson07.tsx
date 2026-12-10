import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim07TvmDcf } from '../components/Sim07TvmDcf';

export const lesson07: LessonDefinition = {
  id: 'lesson-07-tvm-and-dcf',
  number: 7,
  shortTitle: '货币时间价值与 DCF 估值',
  title: '第 7 课：今天的 1 块钱值多少钱？——DCF 折现与终值奇异点陷阱',
  tagline:
    '如果一张估值表里 85% 的价值都靠“10 年以后永远增长”撑着，那根本不是算公司值多少钱，而是给想象力套上电子表格外套。',
  estimatedMinutes: 18,
  coreTakeaway:
    '任何资产的内在价值都等于未来全部自由现金流按匹配风险成本（WACC 或 Ke）折现的现值之和；高增长必须消耗真金白银的再投资（Reinvestment = g / ROC），且永续增速 g 不得高于无风险利率并严格小于 WACC，否则模型在数学上会直接发散崩溃。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 先拆三个日常直觉：钱为什么会“随着时间缩水”？</h2>
        <p>
          如果有人问你：“今天给你 100 块，还是 10 年后再给你 100 块，选哪个？”所有人都会毫不犹豫选今天。
        </p>
        <p>
          原因很简单：今天的 100 块可以立刻存进银行或投资生息，还要躲开通胀偷走购买力。在金融学里，把未来的钱折算回今天值多少，叫做<strong>贴现（Discounting）</strong>。
        </p>
        <ul>
          <li>
            <strong>别被名义利率 APR 骗了（有效年利率 EAR）：</strong>信用卡写着年利率 18%（每月 1.5%），由于利滚利，真实一年成本是 <strong>19.56%</strong>；发薪日贷款周息 7% 更是高达名义年化 364%。
          </li>
          <li>
            <strong>扣除通胀才算真实赚到（精确费雪方程）：</strong>名义赚 10%、通胀 5% 时，真实购买力只涨了 <code>1.10 ÷ 1.05 − 1 = 4.76%</code>，不是粗算的 <code>5%</code>。
          </li>
          <li>
            <strong>筹钱的加权门票费（WACC）：</strong>企业同时向股东和债主筹钱——股东要求的回报叫 <code>Ke</code>；向银行借债的利息可以抵扣企业所得税，所以税后真实债务成本打个折，等于 <code>Kd(1 − t)</code>。
          </li>
          <li>
            <strong>按市场价值加权计算 WACC：</strong>把股权成本与税后债务成本按<strong>市场价值权重</strong>（股票当前总市值与债券当前市价比例，不用过时的账面历史价值）加权平均，就是项目必须跑赢的最低及格线 WACC。
          </li>
        </ul>
      </section>

      <section className="lesson-section">
        <h2>2. 动手实验：10 年 DCF 工作台 &amp; WACC × g 敏感性矩阵</h2>
        <p>
          下面这套实验室把复杂的华尔街 DCF 表格浓缩成几个直观旋钮。建议这样动手探索：
        </p>
        <ol>
          <li>
            <strong>观察终值暴政：</strong>默认停在「2021 故事股泡沫」上，注意最右边的橙色柱子——超过 80% 的估值全押在 10 年之后的终值里！
          </li>
          <li>
            <strong>触发一次奇异点与危机压测：</strong>点一下「触碰 WACC ≤ g 奇异点」看公式如何报错，再点「一键模拟 2008 3M 恐慌 (+219bp ERP)」，看<strong>股票风险溢价 ERP</strong>（买股票比买国债额外要求的“胆战心惊补贴”）飙升如何把同一家公司瞬间打折。
          </li>
          <li>
            <strong>完成闯关：</strong>调低不切实际的永续增速 <code>g_terminal</code>、调高安全的 <code>WACC</code>，让终值占比降回 ≤ 65% 且抗住 +100 bps 加息（注：<code>100 bps = 1%</code>，1 个基点等于 0.01%）。
          </li>
        </ol>

        <Sim07TvmDcf />
      </section>

      <section className="lesson-section">
        <h2>3. 内在估值 DCF 的四大铁律（违背一条就算错）</h2>
        <p>
          Damodaran 在讲义里反复强调：DCF 本质上极其朴素，但新手做表时经常悄悄犯下四个“无中生有”的致命错误：
        </p>
        <div className="compare-grid">
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-primary)' }}>铁律 1：口径严禁张冠李戴</h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              企业自由现金流 <code>FCFF</code> 必须配 <code>WACC</code>；股权现金流 <code>FCFE</code> 必须配 <code>Ke</code>。错把 FCFE 配 WACC 会在标准案例里凭空多算 <code>+$175</code> 幻觉价值。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-positive)' }}>铁律 2：增长必须花钱去买</h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              永续增速从 2% 调高到 4% 时，必须同步拉高再投资率 <code>g ÷ ROC</code>。不能假装公司不用建新厂、不加人手就能永久加速赚钱。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-warning)' }}>铁律 3：看清真实再投资黑洞</h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              思科（Cisco）财报净资本开支看似只有 <code>$98M</code>，加上研发资本化和并购后真实再投资高达 <code>$3,723M</code>——足足是表面数字的 <strong>38 倍</strong>！
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-danger)' }}>铁律 4：绝不能在 DCF 里套退出倍数</h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              用“第 10 年按 15 倍 EBITDA 卖出”算终值，等于把相对市场情绪塞进内在估值，彻底破坏了独立锚点。
            </p>
          </div>
        </div>

        <CalloutBox kind="case" title="真实历史冲击：2008 年 3M 暴跌与 2021–2022 故事股雪崩">
          <p>
            <strong>2008 年 9–10 月的 3M 公司：</strong>雷曼倒闭后短短几周，市场恐慌把隐含股票风险溢价（ERP）从 <code>4.20%</code> 猛推至 <code>6.39%</code>。
          </p>
          <p>
            3M 自己的胶带和工业生意并没在一夜之间腰斩，但仅仅因为 WACC 从 <code>7.88%</code> 跳升到 <code>10.27%</code>，Damodaran 测算的内在合理股价就从 <strong>$83.55</strong> 跌至 <strong>$60.53（-27.6%）</strong>！
          </p>
          <p>
            <strong>2021–2022 年零利率故事股崩盘：</strong>当美国 10 年期国债利率贴近 1% 时，Zoom、Peloton 等<strong>久期极长</strong>（绝大部分现金流回报都在遥远十年后）的成长股被捧上天。
          </p>
          <p>
            2022 年美联储加息拉高折现率 WACC 后，哪怕不少公司营收还在涨，股价照样暴跌 <strong>70%–85%</strong>——因为“分母重力”对越遥远的现金流杀伤越重。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="反洗脑边界：DCF 不是精准天平，困境公司更不能照抄">
          <p>
            <strong>边界一：永续增速死线 g ≤ r_f（无风险国债利率）。</strong>一家企业的长期名义增速不可能永远超过所在货币经济体的长期无风险利率。
          </p>
          <p>
            例如 2019 年负利率时代估值喜力（Heineken）时，Damodaran 在欧元无风险利率 <code>r_f = -0.50%</code> 的条件下严守 <code>g = -0.50%</code>。
          </p>
          <p>
            <strong>边界二：濒临破产企业须扣除违约概率。</strong>2009 年初拉斯维加斯金沙集团按持续经营 DCF 算出 <code>$8.12/股</code>，看似被低估。
          </p>
          <p>
            但计入其崩盘债券隐含的 <code>76.66%</code> 违约概率加权后，每股实际仅值 <strong>$1.92</strong>——忽视破产风险就会买在归零前夜。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '等价定理（FCFF/WACC vs FCFE/Ke）与精确费雪/EAR 公式',
      kind: '会计/数学恒等式与央行硬机制',
      formula:
        'EAR = (1 + APR/m)^m − 1 | Exact Fisher: r_real = (1 + i)/(1 + π) − 1\nFirm Value = Σ FCFF_t / (1 + WACC)^t,  Equity Value = Σ FCFE_t / (1 + Ke)^t = Firm Value − Market Debt',
      summary:
        '在无套利现金流折现框架下，对企业全部经营现金流（FCFF）按加权平均资本成本（WACC）折现减去债务市价，与直接对股权自由现金流（FCFE）按股权成本（Ke）折现得到的股权价值在无错配条件下严格相等。',
      assumptions:
        '现金流与折现率保持币种一致、通胀口径一致（名义对名义）、税前税后一致，且资本权重采用当前市场价值而非账面历史成本。',
      boundaries:
        '若在估值实操中误将含租赁利息、回购或股息加回错误匹配折现率，会产生巨额估值偏差；且新兴市场本币无风险利率须扣除主权违约利差（如 2026 年初巴西 13.86% 国债扣除 2.21%–2.98% 违约利差）。',
      citations: ['[OPF, p.227, p.253-256, p.518-520]', '[DCF1, p.8-12, p.30-38, p.98-112]'],
    },
    {
      title: '内生再投资终值闭环与 WACC > g 数学收敛边界',
      kind: '会计/数学恒等式与央行硬机制',
      formula:
        'Terminal Value_N = [EBIT_{N+1}(1 − t) × (1 − g_term / ROC_term)] / (WACC − g_term)\n约束条件：WACC > g_term，且宏观经济上限 g_term ≤ r_f',
      summary:
        '稳态永续期自由现金流不得脱离资本回报率自由设定，必须由内生再投资率 g / ROC_term 严格约束。分母要求 WACC 严格大于 g_term；当 g_term 趋近 WACC 时现值级数发散至无穷大。',
      assumptions: '第 N 年后企业进入稳态永续期，资本回报率 ROC_term > 0 且增长率与再投资率恒定。',
      boundaries:
        '当市场无风险利率偏低且模型人为给高 g_term 时，终值占比会轻松超过 80%，导致 DCF 对 WACC ±50 bps 变动极度脆弱；严禁用相对退出倍数替代内生永续终值。',
      citations: ['[DCF1, p.161-216]'],
    },
    {
      title: '隐含 ERP 危机跳升与历史 ERP 预测失效实证',
      kind: '实证统计规律',
      formula:
        '1960–2007 实证相关性：历史实现 ERP vs 未来10年超额回报 = −0.596；当前隐含 ERP vs 未来10年 = +0.376\n2008 年 3M 案例：ERP 4.20% → 6.39% (WACC 7.88% → 10.27%) ⇒ 每股价值 $83.55 → $60.53 (-27.6%)',
      summary:
        'Damodaran 实证检验表明，直接拿过去几十年“历史实现 ERP”作为折现率基准不仅标准误高达 2.2% 且在牛市顶点后呈现显著反向误导；基于当前市场价格与“股利 + 回购”现金流反推的前瞻隐含 ERP 则具有正向预测力且能实时捕捉危机恐慌冲击。',
      assumptions: '标普 500 指数历史数据（1928–2007 / 1960–2007）与 2008 年 9–10 月危机实时截面估值测算。',
      boundaries:
        '在流动性枯竭的恐慌期，市场隐含 ERP 会急剧拉高并压低内在估值，但对于濒临违约企业（如 2009 Las Vegas Sands），仅调高折现率仍不够，必须叠加重估违约清算概率。',
      citations: ['[ERP, p.18-30, p.59-70]', '[DCF1, p.274-288, p.310-322]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-terminal-value-illusion',
      prompt:
        '某分析师做了一张 10 年 DCF 模型，算出某科技股合理股价 $120，但你点开底稿发现：前 10 年自由现金流折现总和只有 $15，其余 $105（占比 87.5%）全部来自第 10 年后的“永续终值（WACC=6.5%, g=5.0%）”。以下哪种诊断最切中要害？',
      options: [
        '说明前 10 年根本不重要，可以直接删掉前 10 年只算终值',
        '该模型严重触犯了“终值暴政”陷阱：利差仅 1.5% 且 g=5.0% 突破了一般无风险利率经济上限，只要利率稍涨 100 bps 估值就会发生雪崩式塌缩',
        '占比 87.5% 说明这只股票安全边际极高，绝对不会跌',
        '应该把 g 再调高到 6.8%（超过 WACC 6.5%），这样估值会更高更准确',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '前 10 年是检验商业模式能否跑通和再投资消耗的基石，删掉前 10 年只会彻底沦为拍脑袋。',
        2: '恰恰相反！终值占比越高，估值对远期利率和增速假设就越脆弱，安全边际最薄。',
        3: '当 g > WACC 时分母变成负数，Gordon 永续公式在数学上直接崩溃失真！',
      },
      intuitionExplanation:
        '终值占比超过 70%–80% 的 DCF 模型就像倒立的金字塔：底下 15% 是可见的十年经营，上面 85% 全靠“10 年后直到宇宙尽头”的微调利差支撑。稍微加一点息，金字塔就会瞬间倾斜。',
    },
    {
      id: 'q2-free-growth-illusion',
      prompt:
        '一位同学在改自己的 DCF 表格时，想把永续期增长率 g 从 2% 提高到 4%，于是他只改了分母 (WACC - g) 里的 g，没有改分子里的再投资比例。他犯了什么数学与商业常识错误？',
      options: [
        '他犯了“无本生利幻觉”：假设公司不需要多建工厂、不增加营运资金（Reinvestment = g / ROC 保持不变），就能凭空把永续增速翻倍',
        '他应该把 WACC 也一起乘以 2',
        '只要是软件公司，永续增速提高不需要任何再投资或研发投入，所以完全没错',
        '他忘了把第 10 年的折旧从营业利润里加回来',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: 'WACC 取决于市场资本成本与风险，不随你调高增长假设自动翻倍。',
        2: '即便轻资产软件公司，要永久维持更高增速也必须持续投入研发和获客资本（ROC 有限），Reinvestment = g / ROC 依然成立，况且高增长若 ROC < WACC 还会毁灭价值！',
        3: '终值内生公式用 NOPAT × (1 − g / ROC) 已经把净资本开支（CapEx − 折旧 + ΔNWC）打包进了再投资率里。',
      },
      intuitionExplanation:
        '天下没有免费的增长午餐！公式里的 `1 − g / ROC` 就像一条物理守恒绳：你想让分子将来长得更快（g 变大），就必须从今天的可分配现金里切走更大一块去再投资。',
    },
    {
      id: 'q3-3m-erp-shock',
      prompt:
        '2008 年 9–10 月雷曼倒闭后，3M 公司自身主营业务并未瞬间破产，但其在 Damodaran 实盘估值中的内在价格却在几周内从 $83.55 暴跌至 $60.53（-27.6%）。最直接的触发引擎是什么？',
      options: [
        '因为 3M 把所有发明专利都在 10 月份以 1 美元贱卖了',
        '市场恐慌把隐含股票风险溢价（ERP）从 4.20% 飙升至 6.39%，直接推高 WACC（7.88% → 10.27%），分母大幅加重砸低了全部未来现金流的现值',
        '因为美国国债在 2008 年 10 月违约了',
        '因为会计准则突然禁止确认营业收入',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '3M 的胶带和工业护城河完好无损，变化发生在金融市场的风险定价端。',
        2: '2008 年危机期间美债反而是避险资金涌入的港湾（Rf 下降），真正飙升的是买股票要求额外补偿的风险溢价 ERP！',
        3: '会计准则没有改变，改变的是资本成本 WACC。',
      },
      intuitionExplanation:
        '估值公式有分子（公司赚多少钱）和分母（市场要多少风险回报）两头。2008 年秋天的暴跌生动演示了：哪怕公司明天业务还没变坏，只要市场集体恐慌、把要求的风险溢价 ERP 拉高 2 个百分点，分母就会像地心引力一样把所有股票现值狠狠往下拽。',
    },
    {
      id: 'q4-ear-and-fisher',
      prompt:
        '某信用卡账单写着“名义年利率 APR 18%，按月计息”；同时当年通胀率为 5%。如果你只做加减法粗算、忽略按月复利，会漏掉哪两项精确计算？',
      options: [
        '按月复利真实有效年利率 EAR 高达 19.56%（而非 18%）；且剔除 5% 通胀后，精确实际利率应为 (1+i)/(1+π) − 1，而非简单相减',
        '按月复利会让真实年利率降到 16.5%，而且通胀越高实际利率越高',
        'EAR 永远严格等于 APR 除以 12',
        '精确费雪方程规定实际利率等于名义利率乘以通胀率',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '复利是利滚利，只会让有效年利率 EAR 严格高于名义 APR（19.56% > 18%）；通胀只会侵蚀实际购买力，拉低实际利率。',
        2: 'APR ÷ 12 算出来的是单月利率（1.5%），不是全年有效年利率。',
        3: '费雪方程是乘法复利关系 `(1 + i) = (1 + r_real)(1 + π)`，解出来是除法而不是相乘。',
      },
      intuitionExplanation:
        '钱生钱是乘法不是加法！信用卡每月滚 1.5% 的利息，一年 12 次乘下来是 `1.015^12 - 1 = 19.56%`；同样地，名义收益里含着的通胀水分也要用除法 `(1+i)/(1+π)-1` 才能挤干净。',
    },
  ],
};
