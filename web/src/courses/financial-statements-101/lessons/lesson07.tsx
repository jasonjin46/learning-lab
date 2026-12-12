import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim07TvmDcf } from '../components/Sim07TvmDcf';

export const lesson07: LessonDefinition = {
  id: 'lesson-07-tvm-and-dcf',
  number: 7,
  shortTitle: '货币时间价值与 DCF 估值',
  title: '第 7 课：货币时间价值与 DCF 估值——折现率引力与终值边界',
  tagline:
    '任何资产的内在价值都来自未来现金流的现值之和；若估值模型把逾八成权重押在十年后的永续终值上，微小的利率变动便足以改写结论。',
  estimatedMinutes: 18,
  coreTakeaway:
    '现金流与折现率必须严格匹配（FCFF 配 WACC，FCFE 配 Ke）；长期增长受内生再投资率（g / ROC）约束，且永续增速 g 不得高于无风险利率并须严格小于 WACC，否则折现级数发散失效。',
  visualMode: 'interactive',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 折现率与货币时间价值的三个基准公式</h2>
        <p>
          今天的 100 元比十年后的 100 元更有价值，因为资金可以再投资生息且面临通胀侵蚀。将未来现金流换算为今日等价金额的过程称为<strong>贴现（Discounting）</strong>，其精确计算依赖三项基础换算：
        </p>
        <ul>
          <li>
            <strong>有效年利率（EAR）：</strong>名义年利率（APR）忽略年内复利频次。例如信用卡名义年率 18%、按月计息 1.5%，真实年成本为 <code>(1 + 0.015)¹² − 1 = 19.56%</code>；周息 7% 的发薪日贷款名义年化更达 364%。
          </li>
          <li>
            <strong>精确费雪方程：</strong>名义收益 10%、通胀 5% 时，真实购买力增速为 <code>1.10 ÷ 1.05 − 1 = 4.76%</code>，而非简单相减的 5%。
          </li>
          <li>
            <strong>加权平均资本成本（WACC）：</strong>企业向股东融资的成本为 <code>Ke</code>（含无风险利率与股票风险溢价 <strong>ERP</strong>），向债权人借款的利息可抵税，税后债务成本为 <code>Kd(1 − t)</code>。二者必须按股票总市值与债券当前市价的<strong>市场价值权重</strong>加权，而非过时的账面历史价值。
          </li>
        </ul>
      </section>

      <section className="lesson-section">
        <h2>2. 互动模拟：10 年 DCF 工作台与 WACC × g 敏感性矩阵</h2>
        <p>
          调整折现率与永续增速，观察终值占比如何随利差放大，并测试风险溢价跃升对内在价值的冲击。
        </p>

        <Sim07TvmDcf />
      </section>

      <section className="lesson-section">
        <h2>3. 内在估值 DCF 的四条核心约束</h2>
        <p>
          DCF 框架在形式上简洁，但在实务建模中极易因假设自相矛盾而失真，须严守以下四项约束：
        </p>
        <div className="compare-grid">
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-primary)' }}>约束 1：现金流与折现率口径一致</h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              企业自由现金流 <code>FCFF</code> 配 <code>WACC</code>，股权现金流 <code>FCFE</code> 配 <code>Ke</code>。错把 FCFE 配 WACC 会在标准算例中凭空虚增 <code>+$175</code> 估值偏差。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-positive)' }}>约束 2：永续增长须匹配内生再投资</h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              将永续增速从 2% 提至 4% 时，分子必须同步提高再投资率 <code>g ÷ ROC</code>，增长无法脱离资本投入凭空产生。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-warning)' }}>约束 3：还原广义再投资全口径</h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              <strong>思科（Cisco）</strong>报表净 CapEx 仅 <code>$98M</code>，计入研发资本化与并购支出后，真实净再投资高达 <code>$3,723M</code>——为表面数字的 <strong>38 倍</strong>。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-danger)' }}>约束 4：不在 DCF 终值中混入退出倍数</h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              用“第 10 年按 15 倍 EBITDA 出售”估算终值，实质是将相对市场情绪混入内在估值，丧失了独立锚定意义。
            </p>
          </div>
        </div>

        <CalloutBox kind="case" title="真实案例：2008 年 3M 估值受 ERP 飙升冲击">
          <p>
            2008 年 9 至 10 月雷曼倒闭后，市场恐慌在数周内将隐含股票风险溢价（<strong>ERP</strong>）从 <code>4.20%</code> 推升至 <code>6.39%</code>（上行 219 个基点，100 bps = 1%）。
          </p>
          <p>
            工业巨头 <strong>3M</strong> 的胶带与核心制造业务并未在一夜之间瓦解，但仅仅因为折现率 WACC 从 <code>7.88%</code> 跳升至 <code>10.27%</code>，Damodaran 测算的内在合理股价便从 <strong>$83.55</strong> 跌至 <strong>$60.53（-27.6%）</strong>。
          </p>
          <p>
            分母折现率对远期现金流的杀伤力随久期呈指数放大——这也是 2022 年加息周期中，现金流高度集中于远期的成长股大幅回撤的同一机制。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="模型边界：永续增速上限与违约概率加权">
          <p>
            <strong>永续增速上限 g ≤ r_f：</strong>单一企业的长期名义增速无法持续超越所在货币经济体的无风险利率。2019 年负利率环境下估值喜力（Heineken）时，Damodaran 在欧元无风险利率 <code>r_f = -0.50%</code> 下将永续增速严格限定于 <code>g = -0.50%</code>。
          </p>
          <p>
            <strong>困境企业须叠加违约概率：</strong>2009 年初拉斯维加斯金沙集团按持续经营 DCF 估值 <code>$8.12/股</code>，但纳入其债券市场隐含的 <code>76.66%</code> 违约概率加权后，每股实际价值仅余 <strong>$1.92</strong>。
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
        '一份 10 年 DCF 模型测算某科技股内在价值为 $120，但前 10 年自由现金流现值仅占 $15，其余 $105（87.5%）全来自第 10 年后的永续终值（WACC=6.5%, g=5.0%）。最切中要害的诊断是什么？',
      options: [
        '前 10 年权重过小，可直接略去只算永续终值',
        '模型高度依赖脆弱的终值假设：利差仅 1.5% 且 g=5.0% 偏高，利率稍升 100 bps 便会导致估值大幅塌缩',
        '终值占比 87.5% 表明安全边际极高',
        '应将 g 提高至 6.8%（超过 WACC 6.5%）以提升估值精度',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '前 10 年预测是检验商业模式与再投资约束的基础，删去前 10 年会使估值沦为纯粹猜测。',
        2: '恰恰相反：终值占比越高，模型对远期利率与增速假设越敏感，安全边际越薄。',
        3: '当 g ≥ WACC 时分母为零或负，Gordon 永续增长级数发散失效。',
      },
      intuitionExplanation:
        '当逾八成估值悬于窄利差（WACC − g）支撑的远期终值之上，折现率微调便会剧烈改变估值结果。',
    },
    {
      id: 'q2-free-growth-illusion',
      prompt:
        '修改 DCF 模型时，有人将永续增速 g 从 2% 调高至 4%，却只改动分母 (WACC − g) 而未调整分子的再投资比例。这违背了什么约束？',
      options: [
        '违背了内生再投资守恒：假定企业无需增加资本投入（Reinvestment = g / ROC 不变）即可将永续增速翻倍',
        '漏掉了将 WACC 同步乘以 2 的步骤',
        '对轻资产软件公司而言，提高永续增速无需额外投入，该改法完全成立',
        '漏掉了在第 10 年加回折旧的步骤',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: 'WACC 反映市场资本成本与风险，不随增长假设翻倍。',
        2: '即便软件企业也需持续投入研发与获客资本，资本回报 ROC 有限，Reinvestment = g / ROC 依然成立。',
        3: '内生终值公式 NOPAT × (1 − g / ROC) 已将净资本开支与营运资本变动计入再投资率。',
      },
      intuitionExplanation:
        '公式中的 (1 − g / ROC) 锁定了增长与投入的守恒关系：提高长期增速必须从当期可分配现金中划出更高比例用于再投资。',
    },
    {
      id: 'q3-3m-erp-shock',
      prompt:
        '2008 年 9–10 月雷曼倒闭后，3M 公司主营业务并未瞬间瓦解，但其在 Damodaran 估值中的内在股价数周内由 $83.55 跌至 $60.53（-27.6%）。直接诱因是什么？',
      options: [
        '3M 在 10 月低价抛售了全部专利资产',
        '市场恐慌将隐含股票风险溢价（ERP）从 4.20% 推升至 6.39%，使 WACC 由 7.88% 升至 10.27%，显著压低全部未来现金流现值',
        '美国国债在 2008 年 10 月发生主权违约',
        '会计准则突然暂停了营业收入确认',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '3M 的工业基本面并未在数周内崩塌，变动集中在市场风险定价端。',
        2: '危机期间美债受益于避险需求收益率反而下行，飙升的是股票风险溢价 ERP。',
        3: '会计准则未发生变化，变化的是折现率 WACC。',
      },
      intuitionExplanation:
        '估值由分子现金流与分母折现率共同决定。市场恐慌推高 ERP 逾两个百分点时，即便企业短期经营不变，折现现值仍会显著下修。',
    },
    {
      id: 'q4-ear-and-fisher',
      prompt:
        '某信用卡标明名义年利率 APR 18%、按月计息，同期通胀率为 5%。忽略月度复利与精确换算会漏掉哪两项结果？',
      options: [
        '按月复利的有效年利率 EAR 为 19.56%（高于 18%）；剔除通胀后的精确实际利率应按 (1+i)/(1+π) − 1 计算，而非简单相减',
        '按月复利会将真实年利率降至 16.5%，且通胀越高实际利率越高',
        'EAR 严格等于 APR 除以 12',
        '精确费雪方程规定实际利率等于名义利率乘以通胀率',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '按月复利使 EAR 严格高于名义 APR（19.56% > 18%），而通胀会侵蚀实际购买力。',
        2: 'APR ÷ 12 是单月利率（1.5%），并非全年有效年利率。',
        3: '费雪方程遵循乘法关系 (1 + i) = (1 + r_real)(1 + π)，求解实际利率须做除法而非乘法。',
      },
      intuitionExplanation:
        '复利与通胀扣除均遵循乘法关系：月息 1.5% 复利一年得 1.015^12 − 1 = 19.56%，扣除通胀须采用 (1+i)/(1+π) − 1。',
    },
  ],
};
