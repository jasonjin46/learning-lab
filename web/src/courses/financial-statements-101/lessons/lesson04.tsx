import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim04BalanceSheetHealth } from '../components/Sim04BalanceSheetHealth';

export const lesson04: LessonDefinition = {
  id: 'lesson-04-balance-sheet-health',
  number: 4,
  shortTitle: '资产负债表体检',
  title: '第 4 课：资产负债表体检——流动性陷阱、商誉地雷与偿债红线压力测试',
  tagline:
    '利润表决定公司能飞多高，资产负债表决定公司遇到黑天鹅时能不能活下来——尤其是藏在“流动资产”和“无形商誉”里的两颗定时炸弹。',
  estimatedMinutes: 16,
  coreTakeaway:
    '流动比率高不代表不缺钱（存货可能卖不掉）；真正致命的暗礁是“短债长投”流动性挤兑、银行债务契约（Covenant）技术性违约，以及并购留下的巨额商誉一旦减值，会按 1:1 比例直接穿透抹杀股东权益。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 别光看“总资产”有多大，先拆解它的“变现速度”与“水分含量”</h2>
        <p>
          拿到一张资产负债表，新手最容易赞叹“这家公司总资产高达 100 亿，好有钱！”但老练的信贷员和估值师会立刻做两件事：左边挤水分，右边看谁先到期催债。
        </p>
        <p>
          先分清基本口径：<strong>一年内能变成现金的叫流动资产</strong>，<strong>一年内必须还清的叫流动负债</strong>；把这两者对比，就能看清公司会不会明天断粮。
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>体检维度</th>
                <th>核心比率公式</th>
                <th>健康参考直觉</th>
                <th>最容易踩的盲区</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>短期流动性</strong></td>
                <td><code>流动比率 = 流动资产 / 流动负债</code><br /><code>速动比率 = (现金 + 证券 + 应收) / 流动负债</code></td>
                <td>速动通常希望 ≥ 1.0x</td>
                <td>如果流动资产里大半是卖不动的滞销存货，流动比率 2.0x 照样没钱还债！</td>
              </tr>
              <tr>
                <td><strong>利息覆盖力</strong></td>
                <td><code>TIE (利息保障倍数) = EBIT / 利息费用</code></td>
                <td>通常 ≥ 2.0x 较稳（&lt; 1.5x 危险红线）</td>
                <td>利率一涨或盈利滑坡，原本还算宽裕的覆盖倍数会瞬间跌破 1.0x</td>
              </tr>
              <tr>
                <td><strong>资本结构杠杆</strong></td>
                <td><code>D/E = 总负债 / 股东权益</code><br /><code>总债务 / EBITDA</code></td>
                <td>需结合行业与债务契约上限</td>
                <td>分母“股东权益”一旦被亏损或商誉减值吃掉，D/E 会呈非线性暴涨</td>
              </tr>
              <tr>
                <td><strong>商誉虚胖度</strong></td>
                <td><code>商誉 / 股东权益 (Goodwill / Equity)</code></td>
                <td>长期显著 &gt; 50%–100% 须高度警惕</td>
                <td>商誉无法单独拿去卖钱还债，一旦减值直接 1:1 削减权益</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="lesson-section">
        <h2>2. 两大隐形炸弹：243 天滞销存货假象 &amp; 商誉减值的 1:1 权益绞肉机</h2>
        <p>
          OpenStax 财务教材用 <strong>Clear Lake 体育用品公司</strong>演示了一个经典的流动性幻觉：Clear Lake 账面流动比率高达 <strong>2.0x</strong>、速动比率也高达 <strong>1.6x</strong>，表面上看短期偿债稳如泰山。
        </p>
        <p>
          但一旦拿存货周转率拆解，Clear Lake 的存货周转只有 <strong>1.6 次/年</strong>——按期末存货 <code>$40,000</code> 除以销货成本 <code>$60,000</code> 换算，平均货物要在仓库里躺整整 <strong>243.3 天</strong>！大量所谓的“流动资产”根本换不成现金。
        </p>

        <CalloutBox kind="case" title="微软 250 亿美元收购 LinkedIn：210 亿都是商誉，且减值永不可转回！">
          <p>
            当 A 公司溢价收购 B 公司时，出价超过 B 公司净资产公允价值（即按当前市场公道买卖价评估的净值）那部分溢价，会计上记为<strong>商誉（Goodwill）</strong>。
          </p>
          <p>
            2016 年<strong>微软以 250 亿美元（$25B）收购 LinkedIn</strong> 时，只拿到 <strong>40 亿美元（$4B）</strong> 可辨认净资产，其余高达 <strong>210 亿美元（$21B）</strong> 全记成了商誉！
          </p>
          <p>
            商誉在 US GAAP 与 IFRS 下都不用每年摊销，但每年必须做减值测试。一旦收购标的业绩崩盘计提商誉减值：虽然一分现金也没流出，<strong>资产与股东权益会严格 1:1 同步蒸发</strong>。
          </p>
          <p>
            更残酷的是，US GAAP 与 IFRS 均规定<strong>商誉减值一旦计提，日后哪怕业绩反弹也永不可转回</strong>！
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>3. 动手实验室：在 -25% 盈利暴跌与 30% 商誉减值风暴下抢救资产负债表</h2>
        <p>
          下方实验室内置了一家“看似账面平衡、实则商誉占权益超 230% 且短债压顶”的零售公司。请亲自体验资产负债表压力测试：
        </p>
        <ol>
          <li>
            <strong>先看默认危局：</strong>在全额冲击（EBIT -25%、利率 +150 bp，注：1 bp = 0.01%，即加息 1.50 个百分点、商誉减值 30%）下，商誉减记 <code>-135</code> 直接把权益从 <code>190</code> 砸穿到 <code>55</code>，<code>D/E</code> 瞬间飙升 3 倍以上！
          </li>
          <li>
            <strong>再试急救重组：</strong>调节「增发新股补充现金」「短债展期置换为长债」「动用现金提前偿还债务」，在不作弊调低压力冲击的前提下完成闯关！
          </li>
          <li>
            <strong>顺便测试银行契约红线：</strong>在右下角体验 OpenStax 教科书原例——为什么原本很健康的企业多借 <code>$400k</code>，<code>D/E</code> 从 <code>0.33</code> 跳到 <code>0.56</code> 就触发全额提前收贷！
          </li>
        </ol>

        <Sim04BalanceSheetHealth />
      </section>

      <section className="lesson-section">
        <h2>4. 真实世界的隐藏负债：表外租赁与折旧年限作弊</h2>

        <CalloutBox kind="case" title="The Gap（2003）租赁还原 &amp; Waste Management（2008）折旧造假案">
          <p>
            很多零售与航空公司为了把资产负债表“做轻”，过去会把几千家门店的长期刚性租约藏在表外附注里（经营租赁）。
          </p>
          <p>
            Damodaran 将 <strong>The Gap（2003）</strong>的表外租约折现还原成债务后，总债务骤增 <strong>43.97 亿美元（+$4,397M）</strong>，原本光鲜的投入资本回报率（ROC，第 9 课详拆）直接从 <strong>12.90% 被打回原型至 9.30%</strong>！
          </p>
          <p>
            另一个极端发生在固定资产寿命估计上：<strong>Waste Management（美国废物管理公司）</strong>曾恶意拉长垃圾车年限并抬高预计残值率，凭空压低年折旧，累计虚增净利润高达 <strong>17 亿美元（$1.7B）</strong>，2008 年被 SEC 胜诉重罚。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="跨准则对比边界：IFRS 强制组件折旧 &amp; 允许重估调增">
          <p>
            对比美股（US GAAP）与欧洲/港股（IFRS）重资产公司时要注意两条暗线：第一，<strong>IFRS 强制要求组件折旧</strong>（如西南航空机身按 25 年、发动机按 15 年、内饰按 10 年拆开折旧），而 US GAAP 允许整机打包折旧。
          </p>
          <p>
            第二，<strong>IFRS 允许固定资产按公允价值向上重估调增</strong>（如厂房地皮从 $800k 重估至 $875k 做厚净资产），而 US GAAP 严禁资产向上重估——直接比两者的市净率（<code>P/B = 股价 ÷ 每股净资产</code>，第 8 课详拆）会吃大亏！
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
        '某公司账上有 900 亿总资产（其中包含高溢价并购留下的 450 亿商誉）、710 亿总负债和 190 亿股东权益（D/E = 3.74）。如果今年被审计师要求计提 30%（135 亿）商誉减值，对公司资产负债表最直接的冲击是什么？',
      options: [
        '因为商誉减值不花现金，所以公司资产、负债和股东权益都不会受到任何实质伤害',
        '虽然不流出银行现金，但总资产减少 135 亿的同时股东权益也 1:1 惨跌至 55 亿，总负债 710 亿纹丝不动，导致 D/E 瞬间暴涨至 12.9x！',
        '商誉减值只影响今年利润，明年业绩好了还能再把这 135 亿商誉转回加上去',
        '总负债会跟着一起减少 135 亿，帮公司把债务负担减下来',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '不花现金 ≠ 不伤害资产负债表！权益垫被削薄了 71%，银行债主随时可能按契约条款抽贷！',
        2: '无论 US GAAP 还是 IFRS 都明文规定：商誉一旦计提减值损失，永不可转回！',
        3: '欠银行和债券人的钱一分不会少，资产跌多少，全由股东权益硬扛！',
      },
      intuitionExplanation:
        '记住“商誉是靠买贵了记出来的虚资产，减值是股东权益的绞肉机”。710 亿刚性债务一分没减，190 亿权益安全垫却瞬间被削掉 135 亿，杠杆率呈现恐怖的非线性跳涨！',
    },
    {
      id: 'q2-clear-lake-liquidity-trap',
      prompt:
        '小张筛选股票时看到一家零售公司流动比率高达 2.0x、速动比率高达 1.6x，觉得“短期偿债绝无风险”。再往后翻却发现这家公司存货周转率只有 1.6 次/年（存货周转天数高达 243 天）。这意味着什么隐患？',
      options: [
        '说明这家公司仓库管理世界一流，屯货半年稳赚涨价收益',
        '说明大量“流动资产”其实是一年大半时间都卖不出去的积压存货，一旦急需现金还短债，根本变不出钱',
        '只要流动比率 ≥ 2.0x，存货哪怕 500 天卖不出去也绝对安全',
        '应该用速动比率减去存货周转天数来判断盈利',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '消费品和体育用品放仓库 243 天只会过时贬值，绝不是什么涨价囤货优势。',
        2: '流动比率只是把现金、应收和存货“一锅炖”加在一起除以流动负债，完全不问这些存货到底能不能按账面价卖成现金！',
        3: '比率（无量纲倍数）和天数不能直接相减。',
      },
      intuitionExplanation:
        '这就是 OpenStax Clear Lake 案例的核心警示：流动比率 2.0x 只是静态快照，必须配合“应收账期（DSO）”和“存货天数（DIO）”做动态体检——卖不出去的库存和收不回来的烂账，不能算作救命现金！',
    },
    {
      id: 'q3-debt-covenant-breach',
      prompt:
        '某制造企业总资产 $240 万、总负债 $60 万、股东权益 $180 万（初始 D/E = 0.33），银行贷款合同规定 D/E 契约上限为 0.50。公司想再向新银行借 $40 万扩建厂房，且有充足现金按时付利息。最危险的后果是？',
      options: [
        '只要按时付利息，D/E 变成 0.56 没有任何关系',
        '新借 $40 万后 D/E 跃升至 0.56 超过 0.50 红线，立即触发“技术性违约”，原银行有权要求提前收回全部本金！',
        '因为厂房属于固定资产，借钱买厂房不计入总负债',
        '公司只要同时计提一笔商誉减值，就能把 D/E 降回 0.50 以下',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '太天真了！银行写进合同里的财务契约（Covenant）就是为了防止你借新债稀释老债主的安全垫，越线即违约！',
        2: '借的 $40 万真金白银增加负债，买的厂房增加资产，负债总额实打实变成了 $100 万。',
        3: '商誉减值会压低分母“股东权益”，反而让 D/E 变得更高、死得更快！',
      },
      intuitionExplanation:
        '企业破产往往不是“没钱付下一笔利息”，而是触发债务契约越线（Technical Default）导致所有长期借款一夜间变成“立刻到期必须归还”。读 10-K 附注一定要查公司离银行契约红线还有多远！',
    },
    {
      id: 'q4-lease-and-revaluation-boundary',
      prompt:
        '跨国对比两家同规模航空公司时，如果忽略“表外经营租赁”和“GAAP vs IFRS 资产重估”差异，最容易产生哪一种误判？',
      options: [
        '把大量租赁飞机而没买断的公司当成“几乎零负债、ROIC 极高”的轻资产神股；或把 IFRS 下把资产按市价调高的公司误以为更稳健',
        'US GAAP 下允许每年把固定资产按市价向上重估，导致美股公司净资产虚高',
        'IFRS 下允许跳过折旧，所以欧洲航空股利润更低',
        'The Gap 还原经营租赁债务后，资本回报率 ROC 从 9.3% 暴涨到了 12.9%',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '说反了！是 IFRS 允许固定资产按公允价值向上重估，US GAAP 严格禁止资产向上重估！',
        2: 'IFRS 不仅不能跳过折旧，还强制对飞机按发动机、内饰、机身拆分成组件加速折旧。',
        3: '方向搞反了！The Gap 还原 +$4,397M 租赁债务（投入资本分母变大）后，ROC 是从虚高的 12.90% 被打回原形至 9.30%！',
      },
      intuitionExplanation:
        '租飞机和贷款买飞机在经济上都是背负多年刚性付款义务；估值师必须把长期租约还原成债务（如 The Gap 案例），同时留意 IFRS 重估增值和组件折旧对净资产与 ROE 的拉扯！',
    },
  ],
};
