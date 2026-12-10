# Round 1 专业红队核查报告（Fact-Check & Math Audit）：`options-intuition`

- **审查日期**：2026-12-10
- **审查范围**：
  - 规范与知识母本：`AGENTS.md`、`ORIGINAL_REQUEST.md`、`SPEC.md`、`sources/options-intuition/MISSING_SOURCES.md`、`digests/options-intuition/MASTER_KNOWLEDGE_BASE.md`、`digests/options-intuition/CONTROVERSIES_AND_BOUNDARIES.md`
  - 纯 TS 数学引擎与单测：`web/src/courses/options-intuition/math/*.ts`（10 个模块）及 `math/__tests__/*.test.ts`（3 个测试套件，41 个测试用例）
  - 课程索引、10 个互动模拟器与 10 课正文/推导/测验：`web/src/courses/options-intuition/index.ts`、`components/Sim01..Sim10.tsx`、`lessons/lesson01..lesson10.tsx`
- **审查结论汇总**：
  - **CRITICAL（严重错误）**：**0** 项
  - **MAJOR（重大不一致/需修复）**：**5** 项
  - **MINOR（细节瑕疵/建议优化）**：**5** 项
  - **VERIFIED（完全核验通过）**：全部数学核心公式、符号与单位约定、41 项 `vitest` 单测、11 份一手文献（55/55 分块 `100.0%` 覆盖）、来源诚实声明、40 道测验逻辑及零假曲线要求均核验通过。

---

## 一、自动化门禁与数学基准实测核验（VERIFIED）

1. **全本覆盖门禁实测**：
   - 执行 `uv run scripts/verify_coverage.py options-intuition` 返回退出码 `0`：**11 份完整一手文献、55/55 分块（100.0% PASS）**，账本总字符 `822,838` 与 `index.ts:168-172` 完全一致。
2. **纯 TS 数学引擎与单测实测**：
   - 执行 `npx vitest run`（覆盖 `part1_modules1to5.test.ts`、`part2_modules6to10.test.ts`、`challenges.test.ts`），**3 个测试文件 / 41 个测试用例 100% 通过**。
   - **公式与符号约定逐项核验**：
     - `normalDist.ts`：`normalPdf`、`normalCdf`（Cody 1969 有理切比雪夫近似 `< 1e-14`）、`normalInvCdf`（Acklam + Halley 迭代 `< 1e-10`），无 `NaN`/`Infinity`/`-0` 泄漏。
     - `blackScholes.ts`：含连续股息率 $q$ 的 $d_1, d_2, C, P$ 与全部一/二阶希腊字母（$\Delta_C = e^{-qT}N(d_1)$、$\Delta_P = e^{-qT}(N(d_1)-1)$、$\Gamma$、$\mathcal{V}_{1\%} = 0.01 \cdot \mathcal{V}_{\text{annual}}$、$\Theta_{\text{day}} = \Theta_{\text{annual}}/365$、$\rho_{1\%}$、$\text{Vanna} = -e^{-qT}n(d_1)d_2/\sigma$、$\text{Volga} = \mathcal{V}_{\text{annual}}d_1d_2/\sigma$）与中心有限差分误差 $< 10^{-4}$；Put-Call Parity 在全参数网格下误差 `< 1e-11`；B1（$S=42, K=40, T=0.5, r=0.10, \sigma=0.20$: $C=4.759422, P=0.808599$）、B2（$S=K=100, T=1/12, r=0.05, \sigma=0.20$: $C=2.512067$）与 B3（含股息 $q=0.03$）均精确匹配至 $\ge 6$ 位小数。
     - `impliedVol.ts`：欧式无套利边界校验与混合牛顿–二分求解器，全区间往返误差 `< 1e-6`，越界报价严格返回 `'below_intrinsic'` / `'above_upper_bound'` / `'above_max_vol'`（`iv: null`），不强行钳位输出假 IV。
     - `binomialTree.ts`：CRR 参数 $u = e^{\sigma\sqrt{\Delta t}}$、$d = 1/u$、$p = (e^{(r-q)\Delta t} - d)/(u-d)$ 与逐节点复制组合 $(\Delta_{i,j}, B_{i,j})$ 恒等式在所有非终点节点误差 `< 1e-11`；匹配 CRR (1979) Table 1（$V_0=20, \Delta=2/3, B=-40/3$）与 Table 2 收敛至 BSM（$N=400$ 偏差 `< 0.005`）；正利率下美式 Put 提前行权溢价严格 $> 0$。
     - `skewAndVix.ts`：离散 Cboe VIX 公式（$\frac{2}{T}\sum \frac{\Delta K_i}{K_i^2}e^{rT}Q(K_i) - \frac{1}{T}(F/K_0 - 1)^2$）在平坦 $20\%$ BSM 链上算出 `VIX = 20.3167`，与 `MASTER_KNOWLEDGE_BASE.md §11.2` 基准严格一致。
     - `multiLeg.ts` & `deltaHedging.ts`：多腿分段线性顶点极值独立于视口、净希腊字母严格线性可加；Delta 对冲实现严格自融资现金账户核算，与 Derman-Kamal 理论标杆自洽。
   - **模拟器零造假核验**：`Sim01`–`Sim10` 全部曲线与指标均实时调用 `math/` 纯函数计算，无任何硬编码假曲线。
3. **来源诚实与认识论标签核验（VERIFIED）**：
   - 全课程 10 课及 `index.ts` **均未**假装读过或直接引用 Hull、Natenberg、Taleb、Sinclair 或未入库的 Black & Scholes (1973, *JPE*) 期刊原文；全部未入库教材及受限文献均在 `sources/options-intuition/MISSING_SOURCES.md` 与 `index.ts:232-233` 中如实声明。
   - 1987 黑色星期一（`-22.6%`）、1995 巴林银行（`$13亿`）、1998 LTCM（`$18.5亿 / $46亿`）、2000 3Com/Palm、2017 VIX（`~11.1`）、2018 Volmageddon（VIX `+115.6%`, `17.31 -> 37.32`, XIV `>-90%`）、2020 熔断（VIX `85.47`）、2021 GME（`$20 -> $483`）均如实表述为公共市场历史事实，未错误归因于早期学术论文。
   - 全部 `[Doc01]`–`[Doc11]` 页码与行号引用均与 `MASTER_KNOWLEDGE_BASE.md` 一一对应。

---

## 二、发现的问题清单与精确修复指令

### MAJOR-1：`lesson01.tsx` 正文描述的默认 PoP（76%+）与 `Sim01` 实际计算值（69.8%）不符
- **级别**：`MAJOR`
- **位置**：`web/src/courses/options-intuition/lessons/lesson01.tsx:96`
- **实测证据**：
  - `lesson01.tsx:96` 写道：`请注意右上角的盈利概率（PoP）：<strong>高达 76% 以上的概率你都能把 $3.50 稳稳揣进兜里</strong>！`
  - 实际运行 `analyzeSingleLegPayoff(createL01DefaultChallengeInput())`（`type='put', side='short', spot=100, strike=100, premium=3.5, vol=0.25, timeYears=30/365, rate=0.05`）得到的真实结果为：**`probOfProfit = 69.80%`**（`maxLoss = -$96.50`，`96.5 / 3.5 = 27.57x`）。
- **修复建议**：
  - 将 `lesson01.tsx:96` 中的 `高达 76% 以上的概率` 修改为 `接近 70%（69.8%）的概率`，使其与下方 `Sim01PayoffQuadrants` 卡片显示的 `69.8%` 严格一致。

---

### MAJOR-2：`lesson04.tsx` 测验 `q3-time-convergence` 引用的模拟器期权报价与 `Sim04` 默认计算值不符
- **级别**：`MAJOR`
- **位置**：`web/src/courses/options-intuition/lessons/lesson04.tsx:188`
- **实测证据**：
  - `lesson04.tsx:188` 题干称：`你观察模拟器的“播放时间收敛”动画时，发现一只平值 Call（S = K = $100, σ = 25%）在剩余 180 天时卖 $7.60，到 60 天时还值 $4.20...`
  - 经调用 `priceBsmOption` 实测：
    - 在 `Sim04` 默认无风险利率 `r = 5%` 下，`180 天` Call 理论价为 **`$8.20`**（`8.1954`），`60 天` Call 理论价为 **`$4.45`**（`4.4479`）；
    - 即使在 `r = 0%` 下，`180 天` 为 **`$6.99`**（`6.9949`），`60 天` 为 **`$4.04`**（`4.0420`）。
    - `$7.60` 与 `$4.20` 与模拟器实际曲线和指标卡片读数不匹配。
- **修复建议**：
  - 将 `lesson04.tsx:188` 题干与 `optionFeedback[0]` 中的示例数字修正为与 `Sim04`（`r = 5%`）精确一致的数值：将 `在剩余 180 天时卖 $7.60，到 60 天时还值 $4.20` 改为 `在剩余 180 天（r = 5%）时卖 $8.20，到 60 天时还值 $4.45`（并同步调整 `optionFeedback[0]` 中的对应举例口径，如将 `$0.04` 保持泛化或改为 `约 $0.046/天`）。

---

### MAJOR-3：`Sim10TailStress.tsx` 中 `2018 Volmageddon (裸卖跨式)` 预设未触发爆仓强平
- **级别**：`MAJOR`
- **位置**：`web/src/courses/options-intuition/components/Sim10TailStress.tsx:85-94`
- **实测证据**：
  - 预设 `volmageddon-straddle` 使用 `...createL10DefaultChallengeInput(), shockScenario: '2018-volmageddon', strategy: 'naked-short-straddle', contracts: 120`（即 `strike: 95, iv0: 0.22, accountEquity: 10000`）。
  - 实测 `simulateTailStress` 输出：`liquidated: false`，`equityLossPct: 7.6%`，`minMarginRatio: 2.51x`。用户点击该“黑天鹅警示预设”后界面却显示绿色的 **`✓ 安全存活`**，与第 10 课复盘 Volmageddon 裸卖波动率爆仓的教学目的相悖（注意单测 `part2_modules6to10.test.ts:439-452` 为演示爆仓专门使用了 `contracts: 350, strike: 100, iv0: 0.15`）。
- **修复建议**：
  - 调整 `Sim10TailStress.tsx:87-93` 预设参数为高杠杆平值裸卖跨式（例如 `strike: 100, iv0: 0.15, contracts: 350` 或 `strike: 100, contracts: 280`），确保点击 `2018 Volmageddon (裸卖跨式)` 预设时真实触发 `liquidated: true`（`minMarginRatio < 1.0x`），直观呈现 IV 暴涨 ×2.8 对裸卖跨式的强平打击。

---

### MAJOR-4：`Sim10TailStress.tsx` 存在未写完的截断提示文案
- **级别**：`MAJOR`
- **位置**：`web/src/courses/options-intuition/components/Sim10TailStress.tsx:243`
- **实测证据**：
  - 第 243 行源码为：`helpText="危机后标的价格跌至 $"` — 字符串在 `$` 符号后直接截断，未拼接实际冲击后标的价格。
- **修复建议**：
  - 将第 243 行修复为动态模板字符串：``helpText={`危机后标的价格跌至 $${stress.spotPostShock.toFixed(1)}`}``。

---

### MAJOR-5：`tailStress.ts` 币本位（`inverse-coin`）模式下保护价差的 `maxTheoreticalLoss` 数学口径不够严谨
- **级别**：`MAJOR`
- **位置**：`web/src/courses/options-intuition/math/tailStress.ts:292-297`
- **实测证据**：
  - 在 `inverse-coin` 模式下，第 293–296 行对 `bull-put-spread` / `iron-condor` 计算：
    `const cappedCoin = Math.max(0, width / spotPostShock - entryCreditCoinPerUnit);`
    `maxTheoreticalLoss = cleanZero(contracts * cappedCoin);`
  - 按 Deribit 币本位反向期权结算公式 $\text{Payoff}_{\text{Coin}} = \frac{\max(K - S_T, 0)}{S_T}$，牛市看跌价差（$+Put(K_{\text{long}}) - Put(K_{\text{short}})$）的**美元亏损**确实严格封顶于 `width = K_short - K_long`；但折算成**币本位（Coin）亏损**则是 $\frac{\text{width}}{S_T}$，当标的进一步跌破 `spotPostShock` 趋向 $0$ 时，币本位亏损仍趋向无穷大！因此 `width / spotPostShock - entryCreditCoinPerUnit` 仅是**当前冲击点 `spotPostShock` 处的场景封顶亏损**，而非无条件理论最坏币数亏损。
- **修复建议**：
  - 在 `tailStress.ts` 中对 `'inverse-coin'` 价差区分**“美元理论最大亏损（封顶 `contracts * width`）”**与**“当前冲击情景下币本位亏损”**，或在 `Sim10TailStress.tsx` 第 303 行指标提示中明确标注：币本位价差在 `spotPostShock` 情景下封顶于 `${stress.maxTheoreticalLoss} 枚币`（对应美元风险锁死于翅宽），而非跨越 $S_T \to 0$ 的无条件币数上限。

---

### MINOR-1：`Sim03BinomialTree.tsx` 页面正文中存在未渲染的原始 LaTeX 语法
- **级别**：`MINOR`
- **位置**：`web/src/courses/options-intuition/components/Sim03BinomialTree.tsx:368`
- **实测证据**：`点击树上任意非终点节点查看复制组合 $(\Delta, B)$；带 <strong>★</strong> 为美式最优提前行权节点` — JSX 不会解析 LaTeX，前端将直接显示字面量 `$(\Delta, B)$`。
- **修复建议**：改为纯 Unicode 文本 `(Δ, B)`。

### MINOR-2：`lesson05.tsx` 正文出现原始 Markdown 反引号
- **级别**：`MINOR`
- **位置**：`web/src/courses/options-intuition/lessons/lesson05.tsx:69`
- **实测证据**：`...而不致踩踏盘口 \`[Doc05-Deribit, L485-L538]\`。` 在 JSX 中将直接显示反引号字符 `` ` ``。
- **修复建议**：改为 `<code>[Doc05-Deribit, L485-L538]</code>`（与第 8–10 课保持一致）。

### MINOR-3：`lesson09.tsx` 对 `Sim09` 预设「过度换手摩擦反噬 (45 bps)」的结果措辞略微夸大
- **级别**：`MINOR`
- **位置**：`web/src/courses/options-intuition/lessons/lesson09.tsx:65`（对应 `Sim09DeltaHedgingGame.tsx:70-76`）
- **实测证据**：`lesson09.tsx:65` 称`“机械高频调仓照样会被手续费吸干利润！”`，但 `45 bps` 预设实测 `hedgedPnl = +$1.78`（总手续费 `$3.11` 吞噬了约 64% 毛利，但净盈亏仍为正而非 $\le \$0$）。
- **修复建议**：要么把 `fee-drag` 预设的 `steps` 提高至 `60`、使 `hedgedPnl` 真正跌破 `$0`（或同时增大 `feeBps`），要么将 `lesson09.tsx:65` 文案微调为`“会被 $3.11 高额手续费吃掉逾六成利润（净赚从 +$4.41 锐减至 +$1.78）”`。

### MINOR-4：`lesson02.tsx` 负时间价值举例数值与 `Sim02` 预设的隐含波动率假设及滑块下限细节
- **级别**：`MINOR`
- **位置**：`web/src/courses/options-intuition/lessons/lesson02.tsx:35` 及 `Sim02IntrinsicAndParity.tsx:269`
- **实测证据**：`lesson02.tsx:35` 举假设例 `S=$65, K=$100, r=8%, T=1年` 写“期权市价可能只有 `$30`，时间价值变成 `-$5`”；而点击 `Sim02` 预设「深度实值欧式 Put 负时间价值」（`vol=15%`）算出的是 `$27.35`（时间价值 `-$7.65`），且该预设把 `marketCallPrice` 设为 `$0.01`，低于 `sim02-call` 滑块 `min={0.5}`。
- **修复建议**：在 `lesson02.tsx:35` 补充说明“（在 15% 低波动下市价更只有 `$27.35`，时间价值低至 `-$7.65`）”，并将 `Sim02` 的 Call/Put 报价滑块 `min` 由 `0.5` 降至 `0.01`。

### MINOR-5：`lesson05.tsx` 测验 `q3-gamma-squeeze` 错项反馈语气的书面化润色
- **级别**：`MINOR`
- **位置**：`web/src/courses/options-intuition/lessons/lesson05.tsx:158`
- **实测证据**：`optionFeedback[0]` 中出现自问句`“而且买 Put 对冲是做多还是做空？”`，略显草稿口吻。
- **修复建议**：改为清晰陈述句：`“做市商买入 Put 后处于正 Gamma 状态；股价上涨时 Put Delta 会向 0 靠近，反而促使做市商卖出正股减仓，不会引发追涨逼空。”`。

---

## 三、全 40 道测验核查总览（VERIFIED）

- **L01–L10 共 40 道情境判断测验**（每课 4 题）逐题核对结果：
  - 全部 40 题的 `correctIndex` 均落在 `0..3` 且唯一无歧义，每道题其余 3 个干扰项均配有针对性 `optionFeedback`；
  - 除上述 **MAJOR-2**（`lesson04.tsx` 第 3 题引用模拟器的价格数字 `$7.60 / $4.20` 需同步为 `$8.20 / $4.45`）外，其余 39 题的数学算例（含 `q1-parity-arb-direction`、`q2-negative-time-value`、`q1-gamma-definition`、`q3-iv-bounds-reject`、`q2-iron-condor-margin`、`q2-derman-kamal-scaling` 等）均经过独立数值核验 100% 准确。


---

## 四、Re-Verification Pass（复检闭环确认）

- **复检时间**：2026-12-10
- **全量回归测试实测**：执行 `cd /Users/jason/Developer/learning-lab/web && npm test`，**27 个测试文件 / 402 个测试用例 100% 通过**（含 `options-intuition` 全部数学单测与挑战回归，以及 `shell.test.ts` 全 8 门课 80 课渲染冒烟测试，零报错、零 `NaN`/`Infinity`/`undefined` 泄漏）。
- **逐项复检核验结果**：

| 原问题编号 | 修改文件与位置 | 复检实测验证 | 状态 |
| :--- | :--- | :--- | :---: |
| **MAJOR-1** | `lesson01.tsx:96` | 文案已修正为 `约 70%（69.8%）`，与 `Sim01` 默认 `Short Put` 胜率 `69.8%` 严格一致。 | **RESOLVED / VERIFIED** |
| **MAJOR-2** | `lesson04.tsx:188, 197, 202` | `q3-time-convergence` 已明确 `r = 5%` 且同步为 `Sim04` 精确报价 `$8.20`（180 天）$\to$ `$4.45`（60 天）。 | **RESOLVED / VERIFIED** |
| **MAJOR-3** | `Sim10TailStress.tsx:85-94` | `volmageddon-straddle` 预设已调整为 `strike: 100, contracts: 400`，实测输出 `liquidated: true`、`equityLossPct: 42.1%`、`minMarginRatio: 0.44x`，真实呈现裸卖跨式在 IV×2.8 下的强平击穿。 | **RESOLVED / VERIFIED** |
| **MAJOR-4** | `Sim10TailStress.tsx:244` | 截断文案已修复为 ``helpText={`危机后标的价格跌至 $${stress.spotPostShock.toFixed(1)}`}``。 | **RESOLVED / VERIFIED** |
| **MAJOR-5** | `tailStress.ts:72-73, 283-308`, `part2_modules6to10.test.ts:437-455`, `Sim10TailStress.tsx:303-328` | `inverse-coin` 模式下新增 `usdMaxTheoreticalLoss` 字段并使币本位 `maxTheoreticalLoss = null`（准确反映 $S_T \to 0$ 时币数亏损按 `width/S_T` 无界、而美元封顶于 `contracts * width`），单测与 UI 展示均已对齐。 | **RESOLVED / VERIFIED** |
| **MINOR-1** | `Sim03BinomialTree.tsx:368` | 原始 LaTeX `$(\Delta, B)$` 已替换为纯文本 `(Δ, B)`。 | **RESOLVED / VERIFIED** |
| **MINOR-2** | `lesson05.tsx:69` | 原始反引号已替换为 `<code>[Doc05-Deribit, L485-L538]</code>`。 | **RESOLVED / VERIFIED** |
| **MINOR-3** | `Sim09DeltaHedgingGame.tsx:70-76, 345`, `lesson09.tsx:65` | `fee-drag` 预设升至 `90 bps`（滑块上限同步扩至 `120`），实测毛对冲利润 `+$4.90` 被 `$6.23` 手续费打穿至净亏 `-$1.34`，与 `lesson09.tsx:65` 描述分毫不差。 | **RESOLVED / VERIFIED** |
| **MINOR-4** | `lesson02.tsx:35`, `Sim02IntrinsicAndParity.tsx:269, 280` | 第 2 课举例已精确对齐 `σ = 15%` 预设值（`$35.00` 内在 / `$27.35` 市价 / `-$7.65` 时间价值），且 Call/Put 滑块下限已调至 `0`。 | **RESOLVED / VERIFIED** |
| **MINOR-5** | `lesson05.tsx:158` | `q3-gamma-squeeze` 选项 0 反馈已润色为严谨书面陈述句。 | **RESOLVED / VERIFIED** |

- **最终结论**：Round 1 全部 **5 项 MAJOR 与 5 项 MINOR** 均已核验修复到位（0 未解决项，0 回归），`options-intuition` 专业事实与数学引擎核查正式通过（**PASS**）。
