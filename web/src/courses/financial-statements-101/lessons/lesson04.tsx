import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig04BalanceSheetHealth } from '../components/Fig04BalanceSheetHealth';

export const lesson04: LessonDefinition = {
  id: 'lesson-04-balance-sheet-health',
  number: 4,
  shortTitle: '资产负债表体检',
  title: '第 4 课：资产负债表体检——流动性陷阱、商誉减值与偿债契约红线',
  tagline:
    '资产负债表决定企业在行业下行周期能否存活——核心风险往往隐藏在低效流动资产、高溢价并购商誉与刚性债务契约之中。',
  estimatedMinutes: 16,
  coreTakeaway:
    '高流动比率并不等同于偿债安全，积压存货难以即时变现；更致命的风险在于债务契约（Covenant）技术性违约，以及并购商誉一旦减值便按 1:1 直接扣减股东权益且永不可转回。',
  visualMode: 'diagram',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 衡量偿债能力的四个核心维度</h2>
        <p>
          评估资产负债表不能只看资产总额，关键在于左侧资产的变现质量与右侧债务的到期期限。一年内可变现的为<strong>流动资产</strong>，一年内须清偿的为<strong>流动负债</strong>，二者共同界定企业的短期安全垫：
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>体检维度</th>
                <th>核心公式</th>
                <th>参考区间</th>
                <th>常见失效盲区</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>短期流动性</strong></td>
                <td><code>流动比率 = 流动资产 / 流动负债</code><br /><code>速动比率 = (现金 + 证券 + 应收) / 流动负债</code></td>
                <td>速动通常 ≥ 1.0x</td>
                <td>流动资产若积压大量滞销存货，流动比率 2.0x 仍可能断流</td>
              </tr>
              <tr>
                <td><strong>利息覆盖力</strong></td>
                <td><code>TIE = EBIT / 利息费用</code></td>
                <td>通常 ≥ 2.0x（&lt; 1.5x 预警）</td>
                <td>盈利下滑与加息共振时，覆盖倍数会迅速跌破 1.0x</td>
              </tr>
              <tr>
                <td><strong>财务杠杆</strong></td>
                <td><code>D/E = 总负债 / 股东权益</code><br /><code>总债务 / EBITDA</code></td>
                <td>受行业与银行契约上限约束</td>
                <td>分母权益被亏损或减值侵蚀后，D/E 会非线性跳升</td>
              </tr>
              <tr>
                <td><strong>商誉占比</strong></td>
                <td><code>商誉 / 股东权益</code></td>
                <td>持续高于 50%–100% 须警惕</td>
                <td>商誉无法独立变现偿债，减值时按 1:1 穿透扣减权益</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="lesson-section">
        <h2>2. 滞销存货、商誉减值与债务契约的非线性传导</h2>
        <p>
          静态流动性比率极易掩盖资产质量问题。教材 <strong>Clear Lake 体育用品</strong>的流动比率达 <strong>2.0x</strong>、速动比率达 <strong>1.6x</strong>，但存货周转率仅 <strong>1.6 次/年</strong>——按期末存货 <code>$40,000</code> 除以销货成本 <code>$60,000</code> 折算，货物平均滞留仓库长达 <strong>243.3 天</strong>，远非随时可变现的救命资金。
        </p>
        <p>
          另一项结构性风险来自并购产生的<strong>商誉（Goodwill）</strong>，即收购对价超过被收购方净资产公允价值的溢价。商誉虽无须逐年摊销，但每年必须接受减值测试；一旦标的业绩恶化，减值虽不流出银行现金，却按 <strong>1:1 比例同步削减总资产与股东权益</strong>，且 US GAAP 与 IFRS 均规定<strong>商誉减值永不可转回</strong>。
        </p>
        <p>
          当权益分母萎缩或新增举债推高杠杆时，企业即使按期付息也可能触发贷款协议的<strong>债务契约（Covenant）</strong>红线。在教材契约算例中，负债 <code>$600k</code>、权益 <code>$1,800k</code>（<code>D/E = 0.33</code>）的公司若增借 <code>$400k</code>，<code>D/E</code> 会升至 <code>0.56</code> 并越过 <code>0.50</code> 上限，触发技术性违约与提前收贷条款。
        </p>
      </section>

      <section className="lesson-section">
        <h2>3. 图解期限错配、商誉红线与债务契约传导链</h2>
        <p>
          对照资产负债表期限结构与压力测试传导链，观察商誉减值如何按 1:1 比例削薄权益并触发银行契约警报。
        </p>

        <Fig04BalanceSheetHealth />
      </section>

      <section className="lesson-section">
        <h2>4. 表外负债与跨准则资产计量边界</h2>

        <CalloutBox kind="case" title="真实案例：The Gap（2003）表外经营租赁还原">
          <p>
            零售与航空企业常通过长期经营租赁获取门店与机队使用权，早期准则允许将此类刚性租金承诺留在表外附注，使账面负债显得极轻。
          </p>
          <p>
            Damodaran 将服装零售商 <strong>The Gap（2003）</strong>的表外租约折现还原为表内债务后，总债务骤增 <strong>43.97 亿美元（+$4,397M）</strong>，原本亮眼的投入资本回报率（ROC，第 9 课详拆）随即从 <strong>12.90% 下修至 9.30%</strong>。
          </p>
          <p>
            尽管现行 ASC 842 与 IFRS 16 已要求大多数长期租约入表，分析历史数据或短期、可变租约时仍须逐项核对附注承诺。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="跨准则计量边界：IFRS 组件折旧与公允价值向上重估">
          <p>
            横向对比美股（US GAAP）与欧/港股（IFRS）重资产公司时，须留意两项制度分歧：第一，<strong>IFRS 强制要求组件折旧</strong>，例如将飞机拆分为机身、发动机与内饰分别设定折旧年限，而 US GAAP 允许整机合并折旧。
          </p>
          <p>
            第二，<strong>IFRS 允许固定资产按公允价值向上重估</strong>以做厚净资产，而 US GAAP 严禁资产向上重估。直接对比两者的市净率 <code>P/B</code>（第 8 课详拆）会产生系统性口径偏差。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '流动性比率、利息保障倍数（TIE）与商誉减值 1:1 守恒律',
      kind: '会计/数学恒等式与央行硬机制',
      formula:
        'Quick Ratio = (Cash + Marketable Securities + AR) / Current Liabilities\nTIE = EBIT / Interest Expense\n商誉减值冲击：ΔAssets = −WriteDown  ≡  ΔEquity = −WriteDown（负债刚性不变，D/E 非线性跳升）',
      summary:
        '在复式记账恒等式下，无形资产与商誉的减值损失直接计入当期损益并缩减留存收益，因此资产减少多少，股东权益便严格等额减少多少，而有息债务刚性不变，导致负债权益比急剧恶化。',
      assumptions: '企业不存在债务豁免条款；减值后无对应递延所得税资产全额抵消。',
      boundaries: 'Quick Ratio 依然包含应收账款（AR）；若应收账款存在大量逾期坏账，哪怕 Quick Ratio ≥ 1.0x 仍可能遭遇现金流断裂。',
      citations: ['[OFA, p.669-672]', '[OPF, p.176-186]'],
    },
    {
      title: '银行债务契约（Debt Covenant）与技术性违约触发机制',
      kind: '数学定理/交易所硬规则',
      formula: 'OpenStax 契约算例：初始负债 $600k / 权益 $1,800k (D/E = 0.33)；增借 $400k 后 D/E = 0.56 > 上限 0.50 ⇒ 触发违约加速条款',
      summary:
        '贷款协议常设定最高 D/E 或最低 TIE 红线（Covenants）。一旦企业新借债务或因商誉减值缩水权益导致比率越线，即便按期付息也会触发技术性违约（Technical Default），债权人有权要求立即提前偿还全部本金。',
      assumptions: '银行授信合同含有财务比率维持契约及加速到期条款（Acceleration Clause）。',
      boundaries: '实务中债权人有时会收取豁免费（Waiver Fee）或提高利率重签契约，未必每次违约都直接申请破产，但股权价值会遭受重创。',
      citations: ['[OPF, p.182-184]'],
    },
    {
      title: 'Clear Lake 243 天存货陷阱 &amp; The Gap 表外租赁资本化实证',
      kind: '实证统计规律',
      formula: 'Clear Lake：Current 2.0x / Quick 1.6x vs 期末存货天数 ($40k / $60k) × 365 = 243.3 天\nThe Gap (2003)：资本化租赁债务 +$4,397M ⇒ WACC 7.31% → 6.25%，ROC 12.90% → 9.30%',
      summary:
        '静态流动性比率常掩盖营运低效（滞销存货）与表外长期刚性租金义务；将经营租赁折现还原入表后，资本密集度显著上升，虚高的资本回报率随之下修。',
      assumptions: 'Clear Lake 为零售存货结构；The Gap 按折现率将未来最低租赁承诺折现为债务等价物。',
      boundaries: '现行 ASC 842 与 IFRS 16 已要求大多数长期经营租赁资产与负债上表，但读早期历史数据或短期/可变租约时仍须手工核查附注。',
      citations: ['[OPF, p.177-186]', '[DCF1, p.124-127]'],
    },
    {
      title: 'US GAAP vs IFRS 长期资产计量分歧与折旧操纵边界',
      kind: '学派争议/经验法则',
      formula: 'Waste Management (2008 SEC 胜诉)：拉长折旧年限 + 虚高残值 ⇒ 累计虚增净利润 $1.7B',
      summary:
        'US GAAP 严禁固定资产向上重估并允许整机折旧；IFRS 强制组件折旧且允许按公允价值重估调增（Revaluation Model），但二者均严禁转回已计提的商誉减值。',
      assumptions: '长期有形及无形资产存在经济使用寿命与残值估计区间。',
      boundaries: '企业突然变更折旧年限、残值率或将固定资产切换折旧方法，属于高优先级财报排雷红旗。',
      citations: ['[OFA, p.658-672]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-goodwill-impairment-math',
      prompt:
        '某公司账上有 900 亿总资产（含 450 亿商誉）、710 亿总负债与 190 亿股东权益（D/E = 3.74）。若本年计提 30%（135 亿）商誉减值，对资产负债表的直接影响是什么？',
      options: [
        '商誉减值不消耗现金，不会对资产负债表构成实质影响',
        '虽然不流出银行现金，但总资产与股东权益同步减少 135 亿（权益降至 55 亿），总负债 710 亿不变，D/E 跳升至 12.9x',
        '仅影响当年利润，未来业绩回暖后可将 135 亿商誉转回',
        '总负债同步减少 135 亿，从而减轻债务负担',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '非现金减值虽不减少银行存款，却直接削薄 71% 的股东权益缓冲垫，极易触发债权人契约预警。',
        2: 'US GAAP 与 IFRS 均明文规定，商誉减值一经计提永不可转回。',
        3: '有息债务属于刚性合同义务，资产减值损失全额由股东权益承担。',
      },
      intuitionExplanation:
        '在复式记账恒等式下，负债刚性不变，资产端计提多少商誉减值，股东权益就等额萎缩多少，导致财务杠杆非线性跃升。',
    },
    {
      id: 'q2-clear-lake-liquidity-trap',
      prompt:
        '某零售公司流动比率 2.0x、速动比率 1.6x，但存货周转率仅 1.6 次/年（存货周转天数 243 天）。这暴露了什么隐患？',
      options: [
        '库存管理出色，能够靠长期囤货赚取涨价收益',
        '大量流动资产实为长期积压的滞销存货，急需偿债时难以按账面价值及时变现',
        '只要流动比率 ≥ 2.0x，存货周转天数长短不影响偿债安全',
        '应将速动比率减去存货天数来衡量盈利能力',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '零售商品滞留仓库 243 天面临过季贬值与减值风险，并非经营优势。',
        2: '流动比率将现金、应收与存货等权汇总，并未区分不同资产的真实变现速度。',
        3: '无量纲比率与天数单位不同，不能直接相减。',
      },
      intuitionExplanation:
        'Clear Lake 案例表明，静态流动比率必须结合存货天数（DIO）与应收账期（DSO）共同诊断，积压存货无法充当即时偿债现金。',
    },
    {
      id: 'q3-debt-covenant-breach',
      prompt:
        '某制造企业总资产 $240 万、总负债 $60 万、股东权益 $180 万（初始 D/E = 0.33），贷款合同限定 D/E 上限为 0.50。公司计划另借 $40 万扩建厂房，且现金足以按期付息。最直接的风险是什么？',
      options: [
        '只要按期支付利息，D/E 升至 0.56 没有任何后果',
        '新增借款使 D/E 升至 0.56 并越过 0.50 红线，触发技术性违约，原贷款行有权要求提前归还全部本金',
        '借款用于购建固定资产，不计入总负债',
        '同时计提一笔商誉减值即可把 D/E 压回 0.50 以下',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '财务比率契约旨在保护债权人安全垫，即便正常付息，比率越线同样构成违约。',
        2: '新增银行借款等额增加总负债，总负债由 $60 万升至 $100 万。',
        3: '商誉减值会缩减分母股东权益，反而进一步推高 D/E。',
      },
      intuitionExplanation:
        '许多企业陷入危机并非源于付不起当期利息，而是触碰债务契约红线导致长期借款加速到期。核查 10-K 附注时须确认距契约上限的安全缓冲。',
    },
    {
      id: 'q4-lease-and-revaluation-boundary',
      prompt:
        '跨国对比同规模航空公司时，若忽略表外经营租赁与 GAAP / IFRS 资产重估差异，最容易出现哪种误判？',
      options: [
        '将大量租用飞机的公司误判为低负债高 ROIC 标的，或把 IFRS 下向上重估资产的公司误以为净资产更扎实',
        'US GAAP 允许每年向上重估固定资产，导致美股公司净资产虚高',
        'IFRS 允许跳过固定资产折旧，使欧洲航企利润偏低',
        'The Gap 还原经营租赁债务后，资本回报率 ROC 从 9.30% 升至 12.90%',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '方向相反：IFRS 允许固定资产按公允价值向上重估，US GAAP 严禁向上重估。',
        2: 'IFRS 不仅不可跳过折旧，还强制对飞机按机身、发动机与内饰实施组件折旧。',
        3: '方向相反：还原 +$4,397M 租赁债务扩大了投入资本分母，使 The Gap 的 ROC 从 12.90% 降至 9.30%。',
      },
      intuitionExplanation:
        '长期租约与举债购置在经济上同样承担刚性付款义务；估值对比前须还原表外租赁并拉平 GAAP 与 IFRS 的资产重估及折旧口径。',
    },
  ],
};
