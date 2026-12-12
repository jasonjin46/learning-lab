import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim05BondDurationSvb } from '../components/Sim05BondDurationSvb';

export const lesson05: LessonDefinition = {
  id: 'lesson-05-bond-duration-svb',
  number: 5,
  shortTitle: '债券久期与硅谷银行复盘',
  title: '第 5 课：债券久期与硅谷银行复盘——零违约资产的利率风险',
  tagline:
    '即使发行人永不违约，利率上行也会令长债市价大幅折价；结合久期凸性与美联储 2023 官方报告，复盘硅谷银行 48 小时挤兑崩盘。',
  estimatedMinutes: 17,
  visualMode: 'interactive',
  coreTakeaway:
    '固定利率债券价格随收益率反向变动，幅度由修正久期主导；普通国债具备正凸性缓冲，而机构 MBS 承受负凸性展期风险。硅谷银行的倒闭表明，AOCI 豁免与 HTM 成本计价可维持 12.1% CET1 的表象，直至数字挤兑穿透流动防线。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 利率变动如何折价债券：久期与凸性</h2>
        <p>
          美国财政部发行的国债几乎不存在信用违约风险，但这只保证到期收回固定面值与票息，并不锁定中途的二级市场交易价。一旦市场利率上行，低息旧债必须折价，才能拉齐新老债券的收益率。
        </p>
        <p>
          假设两年前市场利率为 <code>2%</code>，你以面值 <code>$1,000</code> 买入一张 30 年期、每年付息 <code>$20</code> 的国债。今年新发同期限国债票息升至 <strong>5%（年息 $50）</strong>。为补偿未来 30 年每年少得的 <code>$30</code> 利息，二级市场按精确折现给出的价格仅为 <strong>$536.37</strong>——加息 <code>+300 bps</code> 即令市价回撤 <strong>-46.36%</strong>。
        </p>
        <p>
          固定收益定价以三个指标刻画债券价格与收益率之间的非线性关系：
        </p>
        <ul>
          <li>
            <strong>麦考利久期：</strong>收回全部本息的现值加权平均年数；期限越长、票息越低，现金流回笼越晚，久期越长。
          </li>
          <li>
            <strong>修正久期（D_mod）：</strong>衡量收益率每变动 1 个百分点时债价的一阶直线幅度——直线粗估约为 <code>−D_mod × Δy</code>。
          </li>
          <li>
            <strong>凸性（Convexity）：</strong>刻画价格-收益率曲线的二阶弯曲。不含权普通国债具有正凸性，真实曲线严格位于切线上方——大幅加息时实际跌幅小于直线预测，降息时涨幅则大于直线预测。
          </li>
        </ul>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>平价 2% 半年付息美债（面值 $1,000）</th>
                <th className="num">修正久期 D_mod</th>
                <th className="num">凸性 Conv</th>
                <th className="num">直线粗估 (+300bp)</th>
                <th className="num">精确跌幅 (+300bp)</th>
                <th className="num">正凸性缓冲</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>2 年期短债</strong>（2% → 5%）</td>
                <td className="num">1.95 年</td>
                <td className="num">4.81</td>
                <td className="num">-5.85%</td>
                <td className="num"><strong>-5.64%</strong> ($943.57)</td>
                <td className="num">+0.21 个百分点</td>
              </tr>
              <tr>
                <td><strong>10 年期中长债</strong>（2% → 5%）</td>
                <td className="num">9.02 年</td>
                <td className="num">90.85</td>
                <td className="num">-27.07%</td>
                <td className="num"><strong>-23.38%</strong> ($766.16)</td>
                <td className="num">+3.68 个百分点</td>
              </tr>
              <tr>
                <td><strong>30 年期超长债</strong>（2% → 5%）</td>
                <td className="num">22.48 年</td>
                <td className="num">612.75</td>
                <td className="num">-67.43%</td>
                <td className="num"><strong>-46.36%</strong> ($536.37)</td>
                <td className="num"><strong>+21.07 个百分点</strong></td>
              </tr>
            </tbody>
          </table>
        </div>

        <CalloutBox kind="intuition" title="机构 MBS 的隐蔽陷阱：负凸性与展期风险">
          <p>
            上述 <code>+21.07 个百分点</code> 的正凸性缓冲仅适用于不含权国债。美国银行大量配置的<strong>机构抵押贷款支持证券（Agency MBS）</strong>内嵌了房主随时提前还贷的期权，呈现<strong>负凸性（Negative Convexity）</strong>：
          </p>
          <p>
            利率下跌时，房主集中借新还旧，高息 MBS 按面值提前赎回，封顶上涨空间；利率飙升时，持有低息旧房贷的房主停止提前还贷，本金回收变慢，债券实际久期反而越跌越长——即<strong>展期风险（Extension Risk）</strong>。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. 互动模拟：债券久期凸性与硅谷银行爆雷沙盒</h2>
        <p>
          加息 300 基点时，正凸性究竟能替长债挡掉多少跌幅？切换至硅谷银行沙盒，测试多大挤兑规模会击穿账面防线。
        </p>

        <Sim05BondDurationSvb />
      </section>

      <section className="lesson-section">
        <h2>3. 2023 硅谷银行（SVB）官方尸检：会计遮蔽与 48 小时挤兑</h2>
        <p>
          2023 年 3 月 10 日，总资产 <strong>$211.8B</strong> 的硅谷银行金融集团（SVBFG）在 48 小时内倒闭。美联储同年 4 月 28 日发布的 118 页官方审查报告复盘了这一现代金融史上最快的挤兑过程。
        </p>
        <p>
          2018–2021 年风投大爆发期间，SVBFG 资产由 <code>$57B</code> 激增 <strong>271%</strong> 至 <code>$211B</code>，而同期全美银行业仅增 <code>29%</code>；2020 年 4 月至 2021 年底，其存款年化复合增速高达 <strong>89.3%</strong>。
        </p>
        <p>
          面对短时间内涌入的海量科技初创活期存款，传统商业贷款渠道无法消化，管理层选择将大量随时可撤的短期存款投入期限超过 10 年的美国国债与机构 MBS。到 2022 年底，SVB 的资产负债表结构已显著偏离同业大型银行，将利率久期错配与高度集中的未投保存款推向极端：
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>2022:Q4 核心指标（美联储官方 Table 1）</th>
                <th className="num">SVBFG 实际值</th>
                <th className="num">大型同业 (LBO) 均值</th>
                <th>结构隐患</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>证券投资 / 总资产</td>
                <td className="num"><strong>55%</strong> (~$116.5B)</td>
                <td className="num">25%</td>
                <td>同业 2.2 倍，高度集中于固定利率债券</td>
              </tr>
              <tr>
                <td><strong>持有至到期（HTM）/ 总证券</strong></td>
                <td className="num"><strong>78%</strong> (~$90.9B)</td>
                <td className="num">42%</td>
                <td>重仓 ≥10Y 机构 MBS，<strong>加权久期 6.2 年</strong></td>
              </tr>
              <tr>
                <td><strong>未投保存款 / 总存款</strong></td>
                <td className="num"><strong>94%</strong></td>
                <td className="num">41%</td>
                <td>逾 50% 集中于高度互联的 VC 与科技企业</td>
              </tr>
              <tr>
                <td><strong>账面报告 CET1 资本率</strong></td>
                <td className="num"><strong>12.1%</strong> ($13.70B)</td>
                <td className="num">10.0%</td>
                <td>核心一级资本率显著高于 7.0% 监管红线</td>
              </tr>
              <tr>
                <td>70% 缩减版 LCR（30 天变现率）</td>
                <td className="num"><strong>101.8%–103.1%</strong></td>
                <td className="num">≥100% 达标</td>
                <td>2022.03–2023.02 全年合格，净稳定资金率 NSFR 与杠杆率 SLR 亦达标</td>
              </tr>
              <tr>
                <td><strong>反事实：100% 全额 LCR</strong></td>
                <td className="num"><strong>73.2%–99.3%</strong></td>
                <td className="num">≥100% 达标</td>
                <td>连续 12 个月不达标，2022.09 最低 73.2%，2023.02 缺口 $14B</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p>
          实质资不抵债却维持 <code>12.1%</code> 账面核心一级资本充足率（CET1），源于两层会计机制：
        </p>
        <ul>
          <li>
            <strong>可供出售证券（AFS）的 AOCI 选择性豁免：</strong>
            AFS 浮亏本应计入“其他综合收益累计额（AOCI）”并扣减监管资本。SVB 的 AFS 账面成本 <code>$28,602M</code>，2022:Q4 公允价值 <code>$26,069M</code>，税前浮亏 <code>-$2,533M</code>；但依 2019 年分层规则，第四档银行可选择豁免这项扣减。官方 Table 15 测算，即便取消豁免，CET1 也仅由 <code>$13,697M (12.1%)</code> 扣减 <code>$1,880M</code> 至 <strong>$11,817M (10.4%)</strong>，仍高于 <code>7.0%</code> 红线。
          </li>
          <li>
            <strong>持有至到期证券（HTM）的历史成本计价与污染锁：</strong>
            占比 78%、约 <strong>$90.9B</strong>（久期 <strong>6.2 年</strong>）的 HTM 浮亏仅披露于附注，不扣减账面资本。+300 bps 冲击下，单 HTM 一阶浮亏即达 <code>-$16.90B</code>，穿透逾 123% 的 CET1。而按准则，一旦被迫出售任一小份 HTM，整个组合将触发会计<strong>污染（Tainting）</strong>并强制全额按市价重估。
          </li>
        </ul>

        <CalloutBox kind="pitfall" title="内部风控失灵的四重记录">
          <ul>
            <li>
              <strong>考核缺失长期经济净值：</strong>董事会风险偏好声明仅考核 12 个月短期净利息收入（NII），排除<strong>权益经济价值（EVE = PV 资产 − PV 负债）</strong>，导致 EVE 自 2017 年起反复超标却未获纠正。
            </li>
            <li>
              <strong>误判倒挂并主动解除对冲：</strong>管理层押注美债收益率曲线倒挂后很快降息，于 <strong>2022 年 3 月与 7 月清仓全部防加息对冲头寸</strong>以锁定短期利润，将 6.2 年久期敞口完全裸露于后续加息中。
            </li>
            <li>
              <strong>修改模型美化压力测试：</strong>2022 年 4 月在缺乏数据支撑下人为拉长存款久期假设；2022 年 8–9 月内部流动性压力测试（ILST）测出 30 天 <code>$18B</code>、90 天 <code>$23B</code> 缺口后，管理层于 <strong>10 月修改模型假设抹去 $13B 缺口</strong>。
            </li>
            <li>
              <strong>治理缺位：</strong>自 2022 年 4 月至 12 月，首席风险官（CRO）空缺长达 <strong>8 个月</strong>，倒闭时积压 <strong>31 项未结监管整改令（MRA/MRIA）</strong>，约为同业 3 倍。
            </li>
          </ul>
        </CalloutBox>

        <p>
          <strong>为何静态流动性指标全线合格仍无法阻挡倒闭？</strong>监管指标的假设建立在传统分散储户缓慢提款的经验之上。当负债端高度集中于同一创投圈且 94% 未受保险保护时，只要市场读懂财报附注中的 HTM 浮亏已实质击穿净资产，“先撤离拿回 100%、晚撤离承担损失”的博弈瞬间瓦解了所有静态比率防线。
        </p>

        <CalloutBox kind="case" title="48 小时数字挤兑时间线（2023 年 3 月 8–10 日）">
          <p>
            <strong>3 月 1 日（市场纪律滞后）：</strong>彭博覆盖分析师对 SVB 仍给出 <strong>12 买入 / 11 持有 / 1 卖出</strong>；穆迪自 2007 年起连续 16 年未下调其信用评级。
          </p>
          <p>
            <strong>3 月 8 日（导火索触发）：</strong>在存款持续外流压力下，SVB 公告亏本出售 <strong>$21B AFS 证券</strong>，确认 <strong>$1.8B 税后亏损</strong>并拟紧急增发 <strong>$2.25B</strong> 股权。高度互联的硅谷创投圈迅速穿透财报附注识别出 HTM 偿付缺口——94% 的存款超过 FDIC 单户 25 万美元保险上限，理性博弈立刻转向同步抢跑。
          </p>
          <p>
            <strong>3 月 9 日（突破历史极限）：</strong>手机银行单日外流超 <strong>$40B</strong>，远超 2008 年危机最极端纪录——当年 Wachovia 8 天流失 $10B、WaMu 16 天流失 $19B——一天即耗尽全部现金与 AFS 变现防线。
          </p>
          <p>
            <strong>3 月 10 日（接管落幕）：</strong>当日预计再外流逾 <strong>$100B</strong>，两天合计流失约 85% 存款。因 SVB 整个 2022 年从未实测美联储贴现窗，亦未加入常备回购便利（SRF），抵押品来不及划转，上午即由加州监管部门关闭并交由 FDIC 接管。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>4. 因果谦卑与期限匹配边界</h2>
        <CalloutBox kind="boundary" title="拒绝单一归因：区分资产属性与期限错配">
          <p>
            <strong>一、N=1 案例的复合归因：</strong>
            事后舆论常倾向于单一归因，或全怪美联储快速加息，或全怪 2018 年放松分层监管。美联储审查报告直言，SVB 崩盘源于极端久期错配、94% 集中未投保存款、管理层自毁式治理、社交媒体极速挤兑与监管滞后的五重共振。
          </p>
          <p>
            此外，第四档银行 70% 缩减版 LCR 受子公司超额高质量流动性资产（HQLA）转移上限约束，不可按 <code>全额 LCR ÷ 0.70</code> 机械换算；即便沿用更严 LCR 规则，也未必能单独阻挡 48 小时 <code>$140B</code> 的极端挤兑，其核心价值在于倒逼管理层更早修复资产负债表。
          </p>
          <p>
            <strong>二、风险核心在于期限错配而非国债本身：</strong>
            以确定十年不用的长期资金买入国债并持有到期，中途市价波动不会改变到期收回本息的确定性——前提是通胀未侵蚀真实购买力。真正致命的结构，是<strong>借入随时可撤的短期活期存款，去配置无对冲的长期固定利率债券</strong>：一旦流动性枯竭被迫在低谷变现，原本藏在附注里的账面浮亏便瞬间转化为永久资本损失。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '离散固定息票债券现值、麦考利/修正久期与二阶凸性展开',
      kind: '会计/数学恒等式与央行硬机制',
      formula:
        'P(y) = Σ_{t=1}^{N} CF_t / (1 + y/k)^t\nD_mac = (1/P) · Σ (t/k) · PV(CF_t),    D_mod = D_mac / (1 + y/k)\nΔP / P ≈ −D_mod · Δy + ½ · Conv · (Δy)²\n(30Y 2% 平价债 +300bp：直线 −67.43% vs 精确 −46.36%，正凸性保护垫 +21.07 pp)',
      summary:
        '固定利率债权二级市场现值与当前市场收益率呈严格反向单调关系，其局部一阶弹性由修正久期决定，二阶向上曲率由凸性决定。普通不含权国债恒具正凸性（实际曲线严格位于切线上方），在大额加息时提供显著保护垫；但机构 MBS 内嵌房主提前还款期权，加息时提前还贷骤减引发久期自动拉长（负凸性展期风险）。',
      assumptions:
        '精确公式基于固定已知现金流、无违约、收益率曲线平行移动与离散复利付息（美债 k = 2）；上述折现与微积分恒等式为标准金融数学严格演绎（诚实声明：未引用未入库的 Fabozzi 版权书）。',
      boundaries:
        '仅用一阶修正久期估测大额利率冲击（如 +300 bps）会产生巨大高估误差（30Y 债误差逾 21 个百分点）；对含提前还款/赎回期权的 MBS 与可赎回债，普通正凸性结论直接反转失效。',
      citations: ['[Doc03-OpenStax-Macro3e, p.360]', '[Doc05-Fed-SVB2023, p.35, 75-77]'],
    },
    {
      title: 'AFS AOCI 选择性豁免、HTM 污染（Tainting）硬锁与 EVE vs NII 盲区',
      kind: '会计/数学恒等式与央行硬机制',
      formula:
        'EVE = PV(Assets) − PV(Liabilities)\nTable 15 (2022:Q4)：CET1 = $13,697M (12.1%) − $1,880M (AFS AOCI) = $11,817M (10.4%)\nHTM 污染触发：出售任一小份 HTM ⇒ 整个 HTM 组合重分类为 AFS 全面盯市',
      summary:
        '美国 2019 年定制化规则允许 Category IV 银行（$100B–$250B）选择 AOCI opt-out，将 AFS 浮亏排除在监管 CET1 之外；而 HTM 证券按摊余成本计价，浮亏仅附注披露、不扣账面资本，但触发“污染”即强制全盘按市价重估。SVB 董事会 RAS 仅考核 12 个月短期 NII 而彻底缺失长期 EVE 指标，致使长达数年的 EVE 违约被遮蔽。',
      assumptions:
        '现行 US GAAP 证券分类准则与美国巴塞尔 III 分层监管资本口径（Category IV 规则）。',
      boundaries:
        '关键辨析：取消 AOCI 豁免仅扣减 AFS 税后浮亏（$1.88B），并不自动计入 HTM 组合浮亏；HTM 的约 $90.9B（6.2 年久期）在 +300 bps 冲击下单独一阶浮亏即达 -$16.90B（吞噬 123.4% CET1），说明仅靠修补 AOCI 豁免无法消除 HTM 隐性偿付黑洞。',
      citations: ['[Doc05-Fed-SVB2023, p.3, 35-37, 75-76, 103]'],
    },
    {
      title: '2023 硅谷银行官方财务基线、LCR 反事实回测与 48 小时数字挤兑实证',
      kind: '实证统计规律',
      formula:
        '2022:Q4 基线：总资产 $211.8B | 证券 55% | HTM/证券 78% (~$90.9B, 6.2Y) | 未投保存款 94%\nLCR 对照：70% 缩减版 101.8%–103.1% (全达标) vs 100% 全额版 73.2%–99.3% (全不达标)\n挤兑速度：3/9 >$40B + 3/10 >$100B（vs 2008 Wachovia $10B/8天、WaMu $19B/16天）',
      summary:
        '美联储官方审查报告系统复盘了 SVB 从 2018–2021 资产暴增 +271% 到 2023 年 3 月 8–10 日 48 小时崩盘的全程：管理层在 2022.03/07 主动拆光防加息对冲、2022.04/10 篡改 EVE 与 ILST 模型假设、CRO 空缺 8 个月、积压 31 项未结 MRA/MRIA；3 月 8 日抛售 $21B AFS 录得 $1.8B 税后亏损后，高度互联的未投保存款圈瞬间发动史无前例的社交媒体极速挤兑。',
      assumptions:
        '全部数据严格引自美联储 2023 年 4 月 28 日官方公开审查报告（含 Table 1、Tables 11–15 与 Figure 9–10）。',
      boundaries:
        '严禁把 Category IV 70% 缩减版 LCR 当成全额 LCR ÷ 0.70 的简单算术缩放（合并报表受子公司超额 HQLA 转移上限约束，如 2022.03 全额 99.3% 对应缩减版 102.1% 而非 141.9% [p.97 fn.143]）；同时外部市场纪律亦严重滞后（3 月 1 日分析师 12 买/11 持/1 卖）。',
      citations: ['[Doc05-Fed-SVB2023, p.18, 20, 30-39, 42, 62-63, 71-78, 97-104]'],
    },
    {
      title: 'N=1 单案例复合归因谦卑与静态审慎指标的制度边界',
      kind: '学派争议/经验法则',
      summary:
        '美联储报告直言存在 N=1 因果拆解边界：SVB 倒闭是久期错配、集中未投保存款、内部治理失灵、极速数字挤兑与监管分层滞后五重复合共振的结果。即使倒闭前全额适用更严 LCR、NSFR 与 SLR，也无法保证单靠静态规则就能抗住 48 小时流失 85% 存款的极端挤兑，且须警惕机构围绕资产门槛的“监管套利”。同时 SVB 打破了“中型非系统直连银行不具传染性”的旧认知。',
      assumptions:
        '审慎监管理念与制度改革权衡（监管强度 vs 合规成本 vs 卢卡斯批判式行为规避）。',
      boundaries:
        '报告附带复盘了 2009–2011 年三份 GFC 内部报告，证实“重流程轻固有风险、繁荣期迁就、缺乏硬性利率风险资本规则”等病灶早在十余年前即被点明——制度升级若不配合一线监管文化与激励改革，仍可能在下一轮周期重演。',
      citations: ['[Doc05-Fed-SVB2023, p.1-2, 9, 25-29, 73-74, 101, 107-111]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-duration-convexity-math',
      prompt:
        '一张票息 2%、平价 $1,000 的 30 年期美债（修正久期 22.48 年）遭遇 +300 bps 加息。直线久期预测跌幅 -67.43%，而精确跌幅为 -46.36%。哪项解释最准确？',
      options: [
        '因美国财政部不违约，法律规定长期国债跌幅不得超过 50%',
        '普通不含权国债的价格-收益率曲线呈正凸性，大幅加息时提供 +21.07 个百分点缓冲；而机构 MBS 在加息时房主停止提前还贷导致久期拉长，面临负凸性展期风险',
        '修正久期公式符号错误，加息时债价理应上涨',
        '说明 30 年期国债与 2 年期国债利率风险相近，无需关注久期',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '不存在此类法律跌幅上限；-46.36% 来自离散折现与正凸性曲率。',
        2: '债价与收益率严格反向变动，修正久期一阶项本就为负，只是直线近似忽略了二阶凸性。',
        3: '同等 +300 bps 冲击下，2 年期 2% 国债仅跌 -5.64%，30 年期跌 -46.36%，相差逾 8 倍。',
      },
      intuitionExplanation:
        '普通国债的价格-收益率曲线向上弯曲，位于切线上方，在大额加息时提供正凸性保护垫。但机构 MBS 内含提前还款期权，加息时房主放缓还贷导致久期拉长，形成负凸性展期风险。',
    },
    {
      id: 'q2-aoci-vs-htm',
      prompt:
        '2022 年底硅谷银行账面 CET1 为 12.1%。按美联储报告 Table 15 测算，若当时仅取消其 Category IV 的 AOCI 选择性豁免，结果如何？',
      options: [
        'CET1 跌穿 0%，直接暴露全部 $90.9B HTM 债券浮亏',
        'CET1 由 12.1%（$13.70B）降至 10.4%（$11.82B，扣减 -$1.88B AFS 税后浮亏），仍高于 7.0% 监管红线——因取消豁免并不触及 HTM 组合浮亏',
        'CET1 反而上升至 15%，因取消豁免带来税收补贴',
        '毫无变化，因 AFS 证券按历史成本计价且不计入 AOCI',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: 'AOCI 豁免仅针对 AFS 证券，取消豁免并不会自动将 HTM 浮亏计入监管资本。',
        2: '扣减未实现亏损只会拉低而非推高监管资本。',
        3: 'AFS 按公允价值计入 AOCI，只是第四档银行可选择将其剔除出 CET1；按摊余成本计价的是 HTM。',
      },
      intuitionExplanation:
        'Table 15 揭示了双层会计遮蔽：取消 AOCI 豁免仅扣减 AFS 税后浮亏 $1.88B，CET1 仍高达 10.4%；真正击穿资本的是占总证券 78% 且藏于 HTM 附注中的巨额未实现亏损。',
    },
    {
      id: 'q3-lcr-blindspot-and-run',
      prompt:
        '倒闭前一年，SVB 的 70% 缩减版 LCR（101.8%–103.1%）、NSFR 与 SLR 全部达标，却在 2023 年 3 月 9–10 日两天遭遇超 $40B 与预计超 $100B 挤兑而倒闭。核心原因组合是？',
      options: [
        'SVB 发放大量次级房贷，借款人一夜集中违约',
        '94% 集中未投保创投存款引发史无前例的 48 小时数字挤兑，迅速打穿现金与 AFS 变现防线并威胁触发 HTM 污染；缩减版静态 LCR 严重低估此类极端外流（仅 100% 全额 LCR 曾跌至 73.2%）',
        '美联储拒绝向 SVB 支付准备金利息 IORB',
        '70% 缩减版 LCR 应等于全额 LCR 除以 0.70，原报告数据有误',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: 'SVB 并非死于贷款违约，其致命敞口是占资产 55% 的长久期国债与机构 MBS。',
        2: '美联储照常支付 IORB，症结在于 SVB 将短期存款锁死在低息长债中。',
        3: '合并口径受子公司超额 HQLA 转移上限约束，缩减版 LCR 不能按全额 LCR ÷ 0.70 换算。',
      },
      intuitionExplanation:
        '缩减版静态流动性指标基于传统分散储户假设；当 94% 存款无保险且集中于高度互联的创投圈时，对 HTM 偿付能力的质疑会迅速触发极速线上挤兑。',
    },
    {
      id: 'q4-svb-governance-inversion',
      prompt:
        '2022 年初，SVB 管理层因美债收益率曲线倒挂而于 3 月和 7 月清仓全部防加息对冲。事后看，该决策同时踩中哪两项错误？',
      options: [
        '将收益率曲线倒挂误判为央行即将降息，且仅考核 12 个月短期 NII 而忽视长期经济净值（EVE），令 6.2 年久期债券完全暴露于持续加息中',
        '利率对冲衍生品违法，监管要求银行强制清仓',
        '曲线倒挂时持有长债不会亏损，倒闭纯粹源于黑客攻击',
        '未将 HTM 全部重分类为 AFS，否则即可消除利率风险',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '美联储监管报告明确批评 SVB 在 EVE 持续超标时反向清仓对冲。',
        2: '曲线倒挂后短端利率常继续走高数个季度，SVB 倒闭源于真实资产负债表错配与挤兑。',
        3: '会计分类只改变浮亏呈现方式，无法消除债券久期对应的真实经济损失。',
      },
      intuitionExplanation:
        '收益率曲线倒挂往往领先衰退与降息数个季度。SVB 为增厚短期 NII 主动拆除对冲，并修改压力测试假设、令 CRO 空缺 8 个月，将原本可控的利率周期演变为全面崩盘。',
    },
  ],
};
