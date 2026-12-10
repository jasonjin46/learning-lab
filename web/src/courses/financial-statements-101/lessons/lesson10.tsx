import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim10FraudMScore } from '../components/Sim10FraudMScore';

export const lesson10: LessonDefinition = {
  id: 'lesson-10-fraud-detection',
  number: 10,
  shortTitle: '财报排雷与 10-K 实战',
  title: '第 10 课：财报排雷实战——识别合法化妆术、M-Score 与 10-K 读表清单',
  tagline:
    '审计师和 SEC 年审绝不替你保证财报没有欺诈；学会用 8 因子法务雷达和 20 分钟 10-K 核验清单，把暴雷公司挡在门外。',
  estimatedMinutes: 19,
  coreTakeaway:
    '财务欺诈大多通过“提前确认收入（DSRI 暴涨）”、“利润与现金背离（TATA 飙升）”或“把日常费用塞进资本化资产（AQI/DEPI 异动）”留下蛛丝马迹。Beneish M-Score 是高效的初筛雷达，但它对“现金+费用同步全链条伪造（如瑞幸）”存在盲区，必须结合自由现金流与 SEC 10-K 附注（Item 1B、Item 9、Item 8）综合体检。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 先分清两条线：哪些是“合法化妆术”，哪些已经越界造假？</h2>
        <p>
          很多人以为财报上的每个数字都像身高体重一样客观唯一。其实在会计准则允许的灰区里，同一盘生意换个算法就能变出完全不同的利润曲线：
        </p>
        <div className="compare-grid">
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-primary)' }}>合规化妆（改利润节奏，不改现金）</h4>
            <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.86rem' }}>
              <li><strong>存货计价：</strong>通胀下 <code>FIFO</code> 比 <code>LIFO</code> 账面毛利高一大截（IFRS 禁用 LIFO）。</li>
              <li><strong>折旧与坏账：</strong>直线法 vs 加速折旧法；好年景多提坏账“存余粮”留待明年释放。</li>
              <li><strong>准则分类差异：</strong><code>World-Wide Co.</code> 案例按 IFRS 挪动利息归类，一分钱没多赚，表面 FCF 却跳涨 <strong>14%</strong>。</li>
            </ul>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-danger)' }}>越界造假（篡改事实，进监狱）</h4>
            <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.86rem' }}>
              <li><strong>WorldCom（2002）：</strong>把日常网络线路租金强行塞进固定资产，引发史上巨型破产案。</li>
              <li><strong>Waste Management（2008 SEC 胜诉）：</strong>恶意拉长设备折旧年限并抬高残值，累计虚增净利 <strong>$1.7B</strong>。</li>
              <li><strong>SBC 魔术：</strong>把股票期权工资加回 <code>Adjusted EBITDA</code>，假装发股票不用花钱。</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="lesson-section">
        <h2>2. 动手实验：Beneish M-Score 法务体检 &amp; 8 因子雷达探针</h2>
        <p>
          下面你将担任法务审计师：先在「1. 三家公司法务体检」里解剖 3 家匿名公司（Alpha、Beta、Gamma）并校准你的预警红线；
        </p>
        <p>
          再到「2. 8 因子雷达与安然/瑞幸复盘」亲手拨动 <code>DSRI</code>（应收膨胀指数）、<code>TATA</code>（利润现金背离度）、<code>AQI</code>（软资产膨胀指数）等 8 项探针指标，一键复盘<strong>安然</strong>与<strong>瑞幸咖啡</strong>。
        </p>

        <Sim10FraudMScore />
      </section>

      <section className="lesson-section">
        <h2>3. 历史大案复盘：M-Score 抓到了安然，为什么却看漏了瑞幸？</h2>

        <CalloutBox kind="case" title="真实历史正反例：安然（2001）预警成功 vs 瑞幸咖啡（2020）模型盲区">
          <p>
            <strong>安然公司（Enron, 2000–2001）：</strong>三大信用评级机构直到 <strong>2001 年 11 月 28 日</strong>才把安然降至垃圾级——<strong>4 天后（12 月 2 日）安然即申请破产保护</strong>！
          </p>
          <p>
            但在暴雷一年多前，安然的营收翻倍飙升（<code>SGI</code>）、软资产与表外实体膨胀（<code>AQI</code>）叠加应收与应计利润背离（<code>DSRI</code>、<code>TATA</code>），已将其 M-Score 推远超 <code>-1.78</code> 警戒线。
          </p>
          <p>
            <strong>瑞幸咖啡（Luckin Coffee, 2020 年披露约 $310M 虚构交易）：</strong>如果造假团伙不只往应收账款里塞白条，而是伪造银行收据同时虚构巨额广告与原料采购支出——
          </p>
          <p>
            此时利润表和现金流量表表面上看竟然“完美闭环”，<code>DSRI</code> 和 <code>TATA</code> 完全正常（<code>M &lt; -2.22</code>）。这铁证如山地说明：<strong>量化评分只是辅助扫描仪，绝不能替代银行函证与商业常识！</strong>
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>4. 毕业实战武器：SEC 10-K 20 分钟防踩雷读表工作流</h2>
        <p>
          美国证监会（SEC）明确警告投资者：<strong>SEC 至少每三年审查每家上市公司一次，但审查绝不代表背书，更不保证财报无欺诈</strong>。
        </p>
        <p>
          下次拿到一份上百页的年报（Form 10-K），按以下四步 20 分钟走完，就能过滤掉 90% 的地雷：
        </p>
        <ol>
          <li>
            <strong>第 1 步（前 3 分钟直奔红旗区）：</strong>先翻 <code>Item 1B</code>（有无未解决的 SEC 监管质疑）和 <code>Item 9 / 9A</code>（是否突然更换审计师、存在内控重大缺陷），再扫 <code>Item 1A</code> 独有风险。
          </li>
          <li>
            <strong>第 2 步（5 分钟摸清经营叙事）：</strong>读 <code>Item 1</code> 商业模式和 <code>Item 7 MD&amp;A</code>（管理层讨论与分析），核查 <code>Non-GAAP</code> 对账表里是不是年年都有“所谓一次性重组费”或剔除真实 SBC 工资。
          </li>
          <li>
            <strong>第 3 步（7 分钟三表勾稽 + 必读附注）：</strong>SEC 官方入门指南曾幽默借用 2004 年一匹真名叫 <em>“Read The Footnotes”</em> 的肯塔基德比赛马提醒大家——秘密全藏在附注里！
            <ul style={{ marginTop: '0.35rem' }}>
              <li>去 <code>Item 8</code> 核对 <code>CFO vs 净利</code>、应收与存货增速、商誉占比及表外租约承诺；</li>
              <li>去 <code>Part IV Exhibits 31/32</code> 核查 <strong>SOX 302/906</strong>（萨班斯法案要求 CEO 与 CFO 个人签字并对财报真实性承担法律责任）。</li>
            </ul>
          </li>
          <li>
            <strong>第 4 步（5 分钟估值防呆自检）：</strong>确认 DCF 里 <code>FCFF</code> 配 <code>WACC</code>、<code>g ≤ r_f</code>、再投资率匹配 <code>g/ROC</code>，相对估值用行业中位数并盯紧伴生变量（<code>ROIC</code>、净利率、维护性 CapEx）。
          </li>
        </ol>

        <CalloutBox kind="boundary" title="来源诚实与模型边界声明（谨守铁律 2）">
          <p>
            本课展示的 <strong>Beneish M-Score（1999）</strong> 8 因子公式与 <code>-2.22 / -1.78</code> 阈值，属于<strong>外部学界通用排雷模型定义</strong>。
          </p>
          <p>
            因 Messod D. Beneish (1999) 原期刊论文受付费墙与反爬拦截未能落盘精读，已如实登记于 <code>sources/financial-statements-101/MISSING_SOURCES.md</code>。
          </p>
          <p>
            本课程绝不伪造未读原论文页码，亦将其严格定位为“线索筛查器”而非终审判决书。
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
        '某公司今年营收暴涨 +28%，净利润高达 $160M，但经营现金流 CFO 却是 -$55M，同时应收账款在一年内从 $120M 翻倍飙升至 $256M（DSRI = 1.67, TATA = +0.139）。Beneish M-Score 会如何发出警报，原因是什么？',
      options: [
        'M-Score 会认为完全安全，因为营收和净利润都在高速增长',
        'M-Score 会远超 -1.78 亮起最高红灯：因为 DSRI（系数 +0.920）反映出大量“只挂白条没收回现金的渠道压货”，而权重最高的 TATA（系数 +4.679）直接揪出了账面净利与 CFO 的巨额背离',
        'M-Score 会建议投资人全仓买入，因为应收账款越多公司越有钱',
        '因为 CFO 为负，Beneish M-Score 在数学上无法计算',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '高营收高净利配上暴涨的应收与负现金流，正是 Alpha 型应计操纵最经典的画像！',
        2: '应收账款是客户还没付给你的白条，赊销越多越可能发生坏账甚至根本是虚构客户。',
        3: 'TATA = (持续经营净利 − CFO) ÷ 总资产，CFO 为负时分子正值更大，恰恰会把 M-Score 大幅推向操纵区间！',
      },
      intuitionExplanation:
        'M-Score 抓“纸面富贵”造假最狠的两个探针就是 DSRI 和 TATA：如果一家公司东西卖出去了却收不回钱（应收增速远超营收），利润表大赚而现金流大亏（Net Income − CFO 巨大），十有八九是在往渠道里硬塞库存或提前确认虚假收入。',
    },
    {
      id: 'q2-capex-and-luckin-blindspot',
      prompt:
        '关于 Beneish M-Score 的实战局限性，以下哪两类情况最容易让“只看单一 M-Score 阈值”的投资者看走眼？',
      options: [
        '1) 像瑞幸案那样“同时伪造现金收据和虚构广告/原料费用”的全链条闭环造假（DSRI 与 TATA 表面正常）；2) 像 Beta/WorldCom 那样把日常费用塞进固定资产、导致 M-Score 刚踩警戒边缘但 CapEx 远超折旧、自由现金流严重失血的公司',
        '只要是上市公司，M-Score 准确率是 100.0%，没有任何盲区',
        'M-Score 只看公司 CEO 的年龄，不看财务数据',
        '只有当公司总资产超过 1 万亿美元时 M-Score 才会漏报',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '没有任何量化排雷模型能做到 100% 零漏报零误报！',
        2: 'M-Score 完全由 8 个财务报表比率构成，不涉及高管个人年龄。',
        3: '模型盲区取决于造假手法（应计造假 vs 现金造假）和行业结构（非金融 vs 金融），与总资产是否到 1 万亿无关。',
      },
      intuitionExplanation:
        '把 M-Score 想象成机场安检仪：它对金属刀具（应收膨胀、应计利润背离）一扫一个准；但如果是纯液体炸药（瑞幸式伪造银行流水+虚构支出），金属探测器就不会响。因此必须叠加“自由现金流 = CFO − CapEx”和银行独立函证/10-K 附注核查！',
    },
    {
      id: 'q3-sec-10k-items',
      prompt:
        '当你打开一家美股上市公司的 Form 10-K 年报，想在头 5 分钟内最快抓出“SEC 监管有没有正在追问它的问题”以及“公司是不是刚炒掉了外部审计师”，应该直奔哪两个条款？',
      options: [
        '封面页的公司 Logo 和员工福利介绍',
        'Part I 的 Item 1B（未解决的 SEC 工作人员问询意见）与 Part II 的 Item 9（更换或与独立审计师的会计分歧）及 Item 9A（内控有效性）',
        '只看新闻稿里管理层自己算的 Adjusted EBITDA 标题',
        '只看过去 5 年股价走势图，不用看 10-K',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '封面页没有任何实质风险预警价值。',
        2: '新闻稿里的 Non-GAAP 往往只报喜不报忧，SEC 甚至强制要求必须在 10-K 里附带对账表，不能只看公关口径。',
        3: '安然破产前 4 天才被评级机构降级、股价暴跌前几年早已埋雷——不读 10-K 红旗条款就会在暴雷前夜毫无防备。',
      },
      intuitionExplanation:
        '真正想暴雷前躲开暗礁，别从第一页按顺序傻读！先直奔 Item 1B（监管有没有卡住它的问询）、Item 9/9A（审计师是不是突然辞职或内控出了重大漏洞），再去看 Item 7 MD&A 和 Item 8 附注——这是效率最高的专业读表路径。',
    },
    {
      id: 'q4-sec-review-and-non-gaap',
      prompt:
        '某网红科技公司在财报新闻稿中大肆宣传“Adjusted EBITDA 同比增长 80%”（剔除了全部员工股权激励 SBC），还声称“我们的 10-K 每年都经过 SEC 审查，绝对安全可靠”。以下哪项反驳完全符合 SEC 官方规则与估值常识？',
      options: [
        'SEC 定期审查至少每 3 年一次，既不代表批准也不保证财报无欺诈；Non-GAAP 指标必须与最可比 GAAP 指标同屏列示并对账，且 SBC 是用股权代替现金发工资的真实经济成本，绝不可加回充当自由现金流',
        '只要 SEC 审过了 10-K，就说明 SEC 替这家公司做了政府担保',
        '因为发股票不需要动用银行存款，所以员工股权激励 SBC 确实永远零成本',
        'Non-GAAP 指标可以自由编造，SEC 从来不要求和 GAAP 对账',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: 'SEC 官网指南白纸黑字写明：SEC review is NOT an endorsement and does NOT guarantee accuracy！',
        2: 'Damodaran 痛批此乃“会计幻术”：如果用发股票当工资不算成本，那把房租水电全用股票付，利润率岂不瞬间变 100%？它实实在在稀释了老股东权益。',
        3: 'SEC Regulation G / Item 10(e) 明确规定 Non-GAAP 必须与最直接可比 GAAP 并列披露并给出逐项定量对账表。',
      },
      intuitionExplanation:
        '永远别把监管机构当“保姆”、别把发股票当“不要钱”！SEC 审查只管信息披露是否符合格式规范，不管商业上是否真假；而公司把股票激励当工资发出去，本质上是拿全体股东的股权去抵现金支出，必须老老实实扣在真实盈利里。',
    },
  ],
};
