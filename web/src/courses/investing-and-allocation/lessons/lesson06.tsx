import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig06Rebalancing } from '../components/Fig06Rebalancing';

export const lesson06: LessonDefinition = {
  id: 'lesson-06-rebalancing',
  number: 6,
  shortTitle: '资产再平衡与漂移控制',
  title: '第 6 课：资产再平衡——控制权重漂移的纪律机制',
  tagline:
    '再平衡的首要使命不是在牛市中博取更高收益，而是阻止高波动股票悄悄膨胀，把组合风险锁回既定承受区间。',
  estimatedMinutes: 15,
  visualMode: 'diagram',
  coreTakeaway:
    '长期中股票增速通常高于债券，放任不管会使组合风险敞口持续向上漂移；定期或按 ±5% 阈值再平衡可将回撤锁定于预设区间，而优先用新增储蓄与分红补买低配资产可大幅削减卖出税费摩擦。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 权重漂移与再平衡机制</h2>
        <p>
          假设年初构建了一个 <strong>60% 股票 + 40% 国债</strong>的 10 万元平衡组合。若牛市中股票翻倍至 12 万元而债券仅涨 10% 至 4.4 万元，总资产虽增至 16.4 万元，股票占比也已在零操作中悄然膨胀至 <strong>73%</strong>。
        </p>
        <p>
          这一现象称为<strong>权重漂移（Weight Drift）</strong>：只要长期里股票期望回报高于债券，放任不管便会使高波动资产持续挤占组合比重，令投资者在牛市末期不知不觉扛着远超原计划的下行风险进入下一轮熊市。
        </p>
        <p>
          <strong>再平衡（Rebalancing）</strong>即按固定日历周期或偏离阈值（如 ±5%）减持超配资产、增补低配资产，将仓位拉回目标配比。在狂热上涨期它按规则兑现部分涨幅，在恐慌下跌期则将稳健债券置换为低位筹码——如果市场呈大幅震荡并围绕中枢均值回归，这种纪律还会额外贡献正向的<strong>再平衡红利</strong>。
        </p>
      </section>

      <section className="lesson-section">
        <h2>2. 轨迹与成本图解：20 年权重漂移与再平衡策略对比</h2>
        <p>
          以下两张图解展示 60/40 组合在长期牛市中的权重上漂路径，并量化比较定期再平衡、±5% 阈值带宽与新增现金流补低配在风险控制与换手摩擦上的差异。
        </p>

        <Fig06Rebalancing />
      </section>

      <section className="lesson-section">
        <h2>3. 再平衡的三项实证原则与适用边界</h2>
        <div className="compare-grid">
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-primary)' }}>
              原则 1：首要目标是控风险而非增收益
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              在单边长牛中，卖股补债反而略微压低终值；再平衡的核心价值在于把最大回撤锁在心理承受线内。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-positive)' }}>
              原则 2：年度或 ±5% 阈值已足够
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              日频与年频调仓的风险控制几乎无差异，但高频交易会显著推高佣金、滑点与资本利得税负。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-warning)' }}>
              原则 3：用新增现金流替代卖出旧仓
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              在应税账户中，将每月新储蓄与分红直接投入当下低配资产，可在接近零税费摩擦下恢复目标权重。
            </p>
          </div>
        </div>

        <CalloutBox kind="case" title="历史对照：2002–2022 放任漂移的代价与教育储蓄缺口">
          <p>
            Vanguard 追踪了 <strong>2002 年</strong>起步、放任不平衡的 60/40 组合：至 <strong>2006 年</strong>危机前夜已漂移为 <strong>71/29</strong>，导致 <strong>2008 年</strong>最大回撤加深至 <strong>-30%</strong>；继续放任至 <strong>2022 年</strong>更异化为 <strong>76/24</strong> 的激进偏股组合。
          </p>
          <p>
            同时，过度保守亦带来通胀缺口风险：Vanguard 生命周期模型测算显示，教育储蓄若机械降至 <strong>25% 股票</strong>，资金缺口风险高达 <strong>62%</strong>；坚持再平衡并维持 <strong>53% 股票</strong>，缺口风险可压降至 <strong>25%</strong>。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="适用边界：趋势拖累与单只个股禁区">
          <p>
            再平衡并非必然提高绝对收益率。在数年单边强势行情中（如 2010 年代美股科技长牛），机械卖出领涨资产、补入低息债券会产生持续的<strong>趋势拖累（Trend Drag）</strong>。更重要的是，再平衡<strong>仅适用于不会永久归零的宽基大类指数</strong>——如全市场股指与主权国债——严禁借再平衡之名对基本面持续恶化的单只个股摊平成本。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '组合权重的非平稳漂移方程',
      kind: '数学定理/交易所硬规则',
      formula: 'w_s(t+1) = [w_s(t)(1 + r_s)] / [w_s(t)(1 + r_s) + (1 - w_s(t))(1 + r_b)]',
      summary:
        '当股票期望收益长期高于债券（r_s > r_b）时，不干预组合的股票权重呈严格单调上漂趋势，导致组合事后方差 σ_p² 与尾部回撤风险逐步偏离初始风险预算。',
      assumptions: '无外部现金流介入或新现金流按初始固定比例投入，且不主动卖出超配资产。',
      boundaries:
        '当市场出现单边持久趋势（r_s 持续多年显著大于 r_b）时，再平衡相对于不平衡组合会出现正的跟踪偏差负收益（Trend Drag），其核心收益体现在波动抑制而非收益最大化。',
      citations: ['[Vanguard-Principles, p.26-27]'],
    },
    {
      title: '2002–2022 躺平漂移实证与低摩擦再平衡框架',
      kind: '实证统计规律',
      formula: '阈值/日历策略：Annual 或 ±5% Band + Cash-Flow Redirection（优先分红/新储蓄补低配）',
      summary:
        '2002 年初始 60/40 放任至 2006 年漂移为 71/29（2008 年最大回撤达 -30%），至 2022 年漂移为 76/24；采用年度或 ±5% 阈值并用新增现金流定向补低配可在锁住风险的同时显著降低应税卖单摩擦。',
      assumptions: '美股与美债大类指数配置，投资者处于持续工作储蓄期或有稳定基金分红流。',
      boundaries:
        '对于单只基本面恶化个股禁止套用“再平衡补仓”（存在永久归零风险）；对教育储蓄等中期目标亦不可机械清零股票（VLCM 显示 25% 股票缺口风险 62% vs 53% 股票 25%）。',
      citations: ['[Vanguard-Principles, p.26-28]', '[Vanguard-VLCM-2025, p.15-16]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-rebalancing-purpose',
      prompt: '关于资产再平衡的核心使命，以下哪项理解最准确？',
      options: [
        '保证在任何牛市均比不平衡组合多赚 3% 以上超额收益',
        '将组合股债风险暴露锁定于预设承受区间内，避免牛市末期在不知不觉中扛着过高股票仓位进入熊市',
        '必须每日调仓一次，否则完全失去分散效果',
        '用于对基本面恶化的腰斩个股持续补仓摊薄成本',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '单边长牛中卖股补债可能出现趋势拖累，再平衡的首要使命是风险控制。',
        2: '高频调仓徒增交易摩擦与税单，年度或 ±5% 阈值已能有效锁住风险。',
        3: '再平衡仅适用于不会永久归零的宽基大类指数，不可用于摊平基本面恶化的单只个股。',
      },
      intuitionExplanation:
        '再平衡的核心价值在于防止风险暴露随市场单边上涨而暗中失控，把组合波动与回撤维持在目标范围内。',
    },
    {
      id: 'q2-2002-2022-drift',
      prompt: '在 Vanguard 追踪的 2002–2022 年样本中，初始 60/40 组合若二十年不作再平衡，发生了什么变化？',
      options: [
        '股票占比始终稳定在 60%',
        '股票占比先于 2006 年漂移至 71/29（加深 2008 年危机回撤至 -30%），至 2022 年进一步异化为 76/24',
        '债券跑赢股票，组合自动变为 20/80',
        '组合自动转化为 100% 现金',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '只要股票长期累计涨幅高于债券，其权重占比必然向上漂移。',
        2: '2002–2022 年间股票累计涨幅显著高于债券，因此膨胀的是股票比重。',
        3: '放任不交易不会变成现金，只会逐渐演变为高风险偏股组合。',
      },
      intuitionExplanation:
        '持续牛市会不断放大股票权重：2003–2006 年四年上涨便将 60/40 推至 71/29，令 2008 年股灾时的回撤显著加深。',
    },
    {
      id: 'q3-cashflow-rebalance',
      prompt: '小李使用应税普通证券账户，60/40 组合因股市上涨漂移至 68/32，本月恰好新增 1 万元待投资金。摩擦最低的再平衡做法是？',
      options: [
        '先卖出 8% 股票并缴纳资本利得税，再将 1 万元按 60/40 买入',
        '不卖出超配股票，直接将 1 万元新资金全部买入低配国债以拉回目标比例',
        '将 1 万元继续全部买入上涨的股票',
        '先将全部持仓清仓换现金，再重新按 60/40 建仓',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '一边缴税卖股一边用新钱买回，徒增资本利得税与交易费用。',
        2: '这会使股票权重进一步偏离目标，背离风控纪律。',
        3: '全仓清空重构将触发全额资本利得税与买卖滑点，摩擦最高。',
      },
      intuitionExplanation:
        '用新增储蓄与分红定向买入低配资产，既避免触发应税卖出，又能顺势将组合权重拉回目标线。',
    },
    {
      id: 'q4-chop-vs-trend',
      prompt: '在哪种市场格局下，定期再平衡不仅控制风险，还最容易跑出高于不平衡组合的“再平衡红利”？',
      options: [
        '股票十年单边长牛而债券横盘不动',
        '股票大幅震荡起伏、但长期围绕中枢均值回归的拉锯市场',
        '股票连续十年单边阴跌不回头',
        '股债每日涨跌幅完全相同（相关性 +1.0）',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '单边长牛是再平衡产生趋势拖累的典型环境。',
        2: '若资产单边永久下跌，持续卖债补股只会扩大亏损。',
        3: '两类资产涨跌完全同步时权重不会漂移，无从触发再平衡。',
      },
      intuitionExplanation:
        '高波动且均值回归的震荡市场中，纪律化地逢高减仓、逢低回补会持续增厚低成本筹码，产生正向再平衡红利。',
    },
  ],
};
