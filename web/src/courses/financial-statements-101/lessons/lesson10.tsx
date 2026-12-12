import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig10FraudMScore } from '../components/Fig10FraudMScore';

export const lesson10: LessonDefinition = {
  id: 'lesson-10-fraud-detection',
  number: 10,
  shortTitle: '财报排雷与 10-K 实战',
  title: '第 10 课：财报排雷实战——准则弹性、M-Score 与 10-K 核验清单',
  tagline:
    '审计报告与 SEC 定期审查都不保证财报无欺诈；结合八因子量化筛查与结构化 10-K 核验，才能系统性识别盈余操纵。',
  estimatedMinutes: 19,
  coreTakeaway:
    '财务欺诈多在应收膨胀（DSRI）、利润与现金背离（TATA）及软资产异动（AQI/DEPI）上留下量化痕迹；但 Beneish M-Score 对同步伪造现金流水与成本票据的全链条造假存在盲区，必须联动自由现金流与 Form 10-K 关键附注综合核验。',
  visualMode: 'diagram',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 会计准则弹性与财务造假的界线</h2>
        <p>
          财务数字并非绝对唯一。在会计准则允许的估计区间内，不同会计政策会改变利润释放节奏而不触碰法律红线；一旦篡改交易事实或虚构现金流，便构成违法欺诈：
        </p>
        <div className="compare-grid">
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-primary)' }}>准则弹性（改节奏，不改总现金）</h4>
            <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.86rem' }}>
              <li><strong>存货计价：</strong>通胀期 <code>FIFO</code> 毛利高于 <code>LIFO</code>（IFRS 禁用 LIFO）。</li>
              <li><strong>折旧与坏账：</strong>直线法与加速折旧选择；景气年多提坏账准备留待逆境释放。</li>
              <li><strong>现金流分类：</strong><code>World-Wide Co.</code> 按 IFRS 将利息移出 CFO，实际现金未变，表观 FCF 却高出 <strong>14%</strong>。</li>
            </ul>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-danger)' }}>越界造假与经济扭曲</h4>
            <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.86rem' }}>
              <li><strong>WorldCom（2002）：</strong>将日常网络线路租金违规资本化为固定资产。</li>
              <li><strong>Waste Management（2008 SEC 胜诉）：</strong>人为拉长折旧年限并虚高残值，累计虚增净利 <strong>$1.7B</strong>。</li>
              <li><strong>SBC 指标美化：</strong>在 <code>Adjusted EBITDA</code> 中加回股权激励，掩盖股权稀释成本。</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="lesson-section">
        <h2>2. 图解 Beneish M-Score 八因子结构与 10-K 排雷流程</h2>
        <p>
          以下两张图解拆解八大盈余操纵因子相对中性基线的推力与 -1.78 警戒阈值，并梳理 Form 10-K 四步核验流程。
        </p>

        <Fig10FraudMScore />
      </section>

      <section className="lesson-section">
        <h2>3. 模型能力与盲区：安然预警与瑞幸漏报</h2>

        <CalloutBox kind="case" title="真实历史对照：安然（2001）提前预警 vs 瑞幸咖啡（2020）模型盲区">
          <p>
            <strong>安然公司（Enron, 2000–2001）：</strong>三大信用评级机构直到 <strong>2001 年 11 月 28 日</strong>才将安然降至垃圾级——仅 <strong>4 天后（12 月 2 日）</strong>安然便申请破产保护。但在破产逾一年前，营收翻倍膨胀（<code>SGI</code>）、表外软资产激增（<code>AQI</code>）叠加应收与应计背离（<code>DSRI</code>、<code>TATA</code>），已将其 M-Score 推远超 <code>-1.78</code> 警戒线。
          </p>
          <p>
            <strong>瑞幸咖啡（Luckin Coffee）：</strong>2020 年披露约 <strong>$310M</strong> 虚构交易。若造假方不仅虚挂应收，而是同步伪造银行流水并虚构同等规模的广告与采购支出，利润表与现金流量表表面上会形成闭环，<code>DSRI</code> 与 <code>TATA</code> 均未异常（<code>M &lt; -2.22</code>）。
          </p>
          <p>
            这一正反对照证明：量化评分只是高效的初筛扫描器，无法替代银行函证、商业逻辑交叉验证与自由现金流核查。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>4. Form 10-K 四步核验清单</h2>
        <p>
          美国证监会（SEC）明确提示：<strong>SEC 至少每三年审查每家上市公司一次，但审查不构成批准背书，也不保证财报无欺诈</strong>。审阅年报 Form 10-K 时可按以下四步在 20 分钟内完成首轮排雷：
        </p>
        <ol>
          <li>
            <strong>直奔红旗条款（3 分钟）：</strong>优先查阅 <code>Item 1B</code>（是否存在未解决的 SEC 监管问询）、<code>Item 9 / 9A</code>（是否突发更换审计师或存在内控重大缺陷），再读 <code>Item 1A</code> 特有风险。
          </li>
          <li>
            <strong>核验经营叙事（5 分钟）：</strong>阅读 <code>Item 1</code> 与 <code>Item 7 MD&amp;A</code>，检查 <code>Non-GAAP</code> 对账表是否连年出现“一次性重组费”或剔除真实 SBC 薪酬。
          </li>
          <li>
            <strong>三表勾稽与核心附注（7 分钟）：</strong>在 <code>Item 8</code> 核对 <code>CFO vs 净利润</code>、应收与存货增速、商誉占比及表外租约；在 <code>Part IV Exhibits 31/32</code> 核查 <strong>SOX 302/906</strong> 高管签字——萨班斯法案要求 CEO 与 CFO 对财报真实性承担个人法律责任。
          </li>
          <li>
            <strong>估值口径复核（5 分钟）：</strong>确认 DCF 满足 <code>FCFF / WACC</code> 口径一致、<code>g ≤ r_f</code> 与内生再投资 <code>g / ROC</code>；相对估值采用行业中位数并核对 ROIC、净利率与维护性 CapEx 等伴生变量。
          </li>
        </ol>

        <CalloutBox kind="boundary" title="来源诚实与模型边界声明">
          <p>
            本课引用的 <strong>Beneish M-Score（1999）</strong> 八因子公式及 <code>-2.22 / -1.78</code> 阈值属于学界通用外部筛查模型定义。
          </p>
          <p>
            由于 Messod D. Beneish (1999) 期刊原文受付费墙限制未能落盘精读，已如实登记于 <code>sources/financial-statements-101/MISSING_SOURCES.md</code>；本课不虚构未读原论文页码，亦仅将该模型定位为线索筛查工具。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: 'SEC Form 10-K 法定披露框架、SOX 宣誓与 Non-GAAP 对账硬规则',
      kind: '会计/数学恒等式与央行硬机制',
      formula:
        'Part I: Item 1/1A/1B(SEC未决问询) | Part II: Item 7(MD&A)/Item 8(经审计报表与附注)/Item 9(审计师变更)/Item 9A(内控)\nPart IV: Exhibits 31 & 32 (SOX 302/906 CEO/CFO 个人刑民事担保签字)',
      summary:
        'SEC 官方指南确立了年报四大结构及核心防线：管理层若披露 Adjusted EBITDA 等 Non-GAAP 指标，必须同屏列示最直接可比的 GAAP 指标并给出逐项定量对账表；SEC 定期抽查本身不构成对财报真实性的保证，最终法律责任由签字高管与独立审计师承担。',
      assumptions: '适用于美国 SEC 注册上市公司的年度 Form 10-K 与季度 10-Q 披露体制。',
      boundaries:
        '正如安然（2001）与世通（2002）所示，SOX 法案颁布前及即使颁布后，面对管理层蓄意串通隐瞒的表外交易或伪造第三方回单，仅靠形式合规签字仍可能延迟暴露。',
      citations: ['[SEC-10K, p.1-6]', '[SEC-BG, L125-170]', '[OPF, p.64-66, p.311-312]'],
    },
    {
      title: 'GAAP 合规会计弹性 vs 违法造假红线（折旧、存货、资本化与 SBC）',
      kind: '学派争议/经验法则',
      formula:
        'World-Wide Co. 案例：IFRS 利息/股利重分类使表面 FCF 从 $1.50M → $1.71M (+14%)\nWaste Management (2008 SEC 胜诉)：拉长折旧与抬高残值累计虚增净利 $1.7B',
      summary:
        '存货计价（FIFO/LIFO/WA）、坏账估计三法（Furniture Direct 得出 $67.5k / $59.6k / $58.25k）、折旧曲线与现金流利息归类属于准则弹性，只改变利润节奏或表观口径不改变总现金；而篡改折旧事实、将日常租赁塞入固定资产（WorldCom 2002）或剔除股权激励 SBC 充当真实自由现金流均构成对经济实质的严重扭曲或违法造假。',
      assumptions: '对照 US GAAP 与 IFRS 现行准则条款及 SEC 历史执法案例。',
      boundaries:
        '反向盈余管理（景气年多提准备金洗大澡留作来年释放）同样不触发传统的“虚增利润警报”，但会平滑并误导投资者对真实盈利波动的判断。',
      citations: ['[OFA, p.545-578, p.608-617, p.656-667, p.902-903]', '[DCF1, p.241-252]'],
    },
    {
      title: 'Beneish M-Score 8 因子排雷公式（外部学界模型 — 原论文未落盘精读）',
      kind: '实证统计规律',
      formula:
        'M = −4.84 + 0.920·DSRI + 0.528·GMI + 0.404·AQI + 0.892·SGI + 0.115·DEPI − 0.172·SGAI + 4.679·TATA − 0.327·LVGI\n警戒区间：M > −2.22（严格观察） | M > −1.78（高盈余操纵风险）',
      summary:
        '该模型为学界与实务界广泛引用的外部盈余操纵筛查工具，聚焦应收膨胀（DSRI）、毛利恶化（GMI）、软资产膨胀（AQI）、高增长压力（SGI）、折旧放缓（DEPI）及应计利润与现金流背离（TATA）。诚实声明：Beneish (1999) 原期刊论文因付费墙/403 阻断未能下载精读，已登记于 MISSING_SOURCES.md。',
      assumptions: '连续两年可比财务报表数据，主要针对通过应收账款、应计项目与折旧政策调节利润的非金融类企业。',
      boundaries:
        '存在显著两类盲区：① 不适用于银行、保险等金融企业；② 当造假方像瑞幸咖啡案（2020 年披露 $310M 虚构交易）一样同时伪造现金回款与成本票据时，DSRI 与 TATA 均不异常，M-Score 会漏报；③ 对纯资本化巨额 CapEx 的公司需叠加 FCF 联合判定。',
      citations: ['[SEC-10K, p.2-6]', '[CONTROVERSIES_AND_BOUNDARIES.md §6]', '[MISSING_SOURCES.md]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-beneish-tata-dsri',
      prompt:
        '某公司今年营收增长 +28%、净利润 $160M，但经营现金流 CFO 为 -$55M，同时应收账款一年内从 $120M 翻倍至 $256M（DSRI = 1.67, TATA = +0.139）。Beneish M-Score 会如何发出信号？',
      options: [
        '判定为安全，因为营收与净利润同步高速增长',
        '远超 -1.78 触发高危警报：DSRI（系数 +0.920）捕捉到应收异常膨胀，权重最高的 TATA（系数 +4.679）直指净利润与 CFO 的大幅背离',
        '判定为优质标的，因为应收账款越高代表收入越多',
        'CFO 为负会导致 M-Score 在数学上无定义',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '高盈利叠加应收激增与负经营现金流，正是典型的应计项操纵特征。',
        2: '应收账款是尚未收回的赊销货款，增速远超营收往往伴随渠道压货或虚构收入风险。',
        3: 'TATA = (持续经营净利 − CFO) ÷ 总资产，CFO 为负只会使分子更大，从而强烈推高 M-Score。',
      },
      intuitionExplanation:
        'DSRI 与 TATA 专门捕捉应收账款异常扩张以及账面利润与经营现金流之间的背离，是识别应计操纵最敏感的两项权重因子。',
    },
    {
      id: 'q2-capex-and-luckin-blindspot',
      prompt:
        '关于 Beneish M-Score 的实战盲区，哪两类情形最容易令仅依赖单一阈值的分析师漏检？',
      options: [
        '1) 如瑞幸案同步伪造收款流水与成本票据的全链条闭环造假（DSRI 与 TATA 表面正常）；2) 如 WorldCom 将日常费用资本化进固定资产、M-Score 处于边缘但 CapEx 远超折旧且 FCF 失血的公司',
        '只要是上市公司，M-Score 准确率达 100%，不存在盲区',
        'M-Score 仅依据高管履历打分，不涉及财务数据',
        '仅当公司总资产超过 1 万亿美元时才会漏报',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '任何统计筛查模型都存在漏报与误报边界，无法取代全面尽调。',
        2: 'M-Score 完全由连续两年财务报表比率构建，不涉及个人履历指标。',
        3: '模型盲区取决于造假手法与行业属性（非金融 vs 金融），与总资产规模无关。',
      },
      intuitionExplanation:
        'M-Score 擅长捕捉应收膨胀与应计背离，但对同步造假的现金流水与违规资本化敏感度有限，须联动自由现金流与 10-K 附注交叉检验。',
    },
    {
      id: 'q3-sec-10k-items',
      prompt:
        '查阅美股上市公司 Form 10-K 年报时，想在数分钟内最快核实“是否存在未决 SEC 监管问询”及“是否突发更换审计师或内控失效”，应优先查看哪两处？',
      options: [
        '封面页与公司简介',
        'Part I 的 Item 1B（未解决的 SEC 问询意见）与 Part II 的 Item 9（审计师变更与分歧）及 Item 9A（内部控制有效性）',
        '财报新闻稿标题里的 Adjusted EBITDA',
        '过去五年的历史股价走势图',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '封面页与简介不包含实质监管或审计预警信息。',
        2: '新闻稿里的 Non-GAAP 口径常报喜不报忧，必须回到 10-K 核查 GAAP 对账表与风险条款。',
        3: '安然在破产前 4 天才被降至垃圾级，仅看股价和评级往往滞后于附注信号。',
      },
      intuitionExplanation:
        '高效读年报应直奔 Item 1B、Item 9/9A 等高信号红旗区，再进入 Item 7 MD&A 与 Item 8 附注核对三表勾稽。',
    },
    {
      id: 'q4-sec-review-and-non-gaap',
      prompt:
        '某科技公司新闻稿高调宣称“Adjusted EBITDA 增长 80%”（剔除了全部员工股权激励 SBC），并称“10-K 每年经 SEC 审查，真实可靠”。哪项反驳完全符合 SEC 规则与估值原则？',
      options: [
        'SEC 定期审查至少每三年一次，既不代表背书也不保证无欺诈；Non-GAAP 指标须与最可比 GAAP 指标同屏列示并对账，且 SBC 属于稀释股权的真实薪酬成本，不应加回',
        '经过 SEC 审查即代表监管机构为财报真实性提供背书',
        '发股票不消耗银行存款，因此 SBC 永远属于零成本项目',
        'SEC 从未要求 Non-GAAP 指标与 GAAP 进行定量对账',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: 'SEC 官方指南明确声明，定期审查不构成批准背书，亦不保证财报准确无误。',
        2: '以股权替代现金付薪实实在在稀释老股东权益，属于必须计入的经济成本。',
        3: 'SEC Regulation G 与 Item 10(e) 强制要求同屏列示最可比 GAAP 指标并附逐项对账表。',
      },
      intuitionExplanation:
        'SEC 审查侧重信息披露合规而非经营真伪担保；员工股权激励是真实人力代价，评估可持续盈利时必须将其还原为成本。',
    },
  ],
};
