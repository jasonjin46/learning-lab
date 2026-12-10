# Damodaran DCF 估值讲义（Packet 1）精读笔记：chunk_0002 `[p.13-24]`

## 1. 核心论点与逻辑链
本块构建了 DCF 估值的**全景蓝图（The Big Picture）**，把估值拆解为三大模型的对照以及五大实操步骤，并切入折现率（“The D in the DCF”）的核心一致性原则 `[p.13-24]`：
1. **DCF 全景四要素** `[p.14]`：无论对企业还是对股权估值，DCF 均由四块构成——现金流（企业为偿债前，股权为偿债后）、高成长期长度与期间增长率（营业利润增长 vs 净利润/EPS 增长）、永续稳态增长率与终值（Terminal Value）、以及匹配的折现率。
2. **三大现金流折现模型谱系** `[p.15-18]`：
   - **股利折现模型（DDM）**：以实际发放股利为现金流，通过留存比率（Retention Ratio）驱动净利润与股利增长 `[p.15-16]`。
   - **股权自由现金流模型（FCFE，潜在股利）**：扣除资本支出净额、非现金营运资本变动及净偿债后的可分配现金流；对非现金资产股权价值折现后再加回现金（Cash）得股权总价值 `[p.15, p.17]`。
   - **企业自由现金流模型（FCFF）**：税后营业利润扣除再投资后的企业现金流；以 WACC 折现得到经营性资产价值，再加回现金与非经营性资产、减去债务得到股权价值 `[p.15, p.18]`。
3. **估值五大实操步骤** `[p.21]`：摸清公司历史与同行截面数据（找线索而非照搬）→ 估计风险与折现率（重要但传统金融学过度放大了其权重）→ 围绕“商业故事”预测增长与未来现金流（估值成败的关键）→ 设定稳态终值收口（Closure）→ 清理松散末端（Loose ends，如现金、非经营资产、期权等）得到每股价值。
4. **折现率的三大一致性** `[p.23-24]`：折现率虽没有分析师想象中那么决定一切，但必须满足主体一致（股权 vs 企业）、币种一致、名义/实际口径一致，并由“无风险利率 + 相对风险 × 平均股票风险溢价”构成。

## 2. 估值公式 / ROIC / WACC / 倍数定义与前提假设
- **DDM 预期股利公式**：$\text{Expected Dividends} = \text{Expected Net Income} \times (1 - \text{Retention Ratio}) = \text{Net Income} \times \text{Payout Ratio}$ `[p.16]`。
- **FCFE 计算公式**：
  $$\text{FCFE} = \text{Non-cash Net Income} - (\text{CapEx} - \text{Depreciation}) - \Delta \text{Non-cash WC} - (\text{Debt Repaid} - \text{Debt Issued})$$
  预期表达：$\text{Expected FCFE} = \text{Expected Net Income} \times (1 - \text{Equity Reinvestment Rate})$；股权价值 $= \text{PV(FCFE)} + \text{Cash}$ `[p.17]`。
- **FCFF 计算公式**：
  $$\text{FCFF} = \text{After-tax Operating Income} - (\text{CapEx} - \text{Depreciation}) - \Delta \text{Non-cash WC}$$
  预期表达：$\text{Expected FCFF} = \text{Expected Operating Income} \times (1 - \text{Reinvestment Rate})$；股权价值 $= \text{Value of Operating Assets} + \text{Cash \& Non-operating Assets} - \text{Debt}$ `[p.18]`。
- **风险调整股权成本结构**：$\text{Risk Adjusted Cost of Equity} = r_f + \text{Relative Risk} \times \text{Equity Risk Premium}$ `[p.24]`。
- **稳态前提假设**：进入 Terminal Value 阶段时，对应指标（股利、FCFE 或营业利润与 FCFF）须能够以恒定增长率永续增长 `[p.14-18]`。

## 3. 真实公司/数值算例与案例
本块为框架图谱与概念拆解章节（p.13–24 含章节过渡页 p.13、p.19–20、p.22），未出现具体上市公司数值案例，而是系统对比了三种折现模型的口径映射关系 `[p.15-18]`：
- 在**现金流口径**上，从最窄的实际股利（DDM）扩展到潜在股利（FCFE，考虑公司未派发但本可派发的剩余现金），再扩展到资本结构中性、偿债前的企业自由现金流（FCFF）`[p.15-18]`。
- 在**价值加减项**上，明确区分“非现金净利润 + 现金余额”对应股权整体价值（FCFE 路径），以及“经营性资产价值 + 现金与非经营性资产 - 债务”对应股权价值（FCFF 路径）`[p.17-18]`。

## 4. 边界条件、终值敏感性、陷阱与误区
- **过度迷信折现率的误区**：Damodaran 明确提醒传统金融理论对“风险与折现率”投入了过多注意力；在估值实践中，围绕商业故事预测增长与未来现金流才是“硬碰硬”的核心（where the rubber meets the road），机械化预测现金流是大忌 `[p.21, p.23]`。
- **非现金口径陷阱**：计算 FCFE 应使用 Non-cash Net Income（剔除现金利息收入等非经营现金收益），否则在加回账面现金（`+ Cash`）时会发生重复计算 `[p.17]`；同理，FCFF 折现得到的是经营性资产价值，必须加上现金与非经营性资产再减债务 `[p.18]`。
- **币种与通胀错配陷阱**：名义现金流（含预期通胀）必须用名义折现率，外币现金流必须用对应外币折现率，否则折现结果失真 `[p.23]`。

## 5. 精确页码锚点
- `[p.13-15]`：DCF 全景图与 DDM / FCFE / FCFF 三模型对照表
- `[p.16-18]`：DDM、FCFE、FCFF 各自的现金流公式、再投资率与价值还原路径
- `[p.19-24]`：估值五大步骤与折现率（D in DCF）一致性原则
