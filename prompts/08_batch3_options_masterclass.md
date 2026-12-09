# Batch 3 过夜提示词（压轴单门精雕细琢 · V2 精品标准）：《期权与非线性收益 · 互动实验室》

> **压轴大课！** 期权是最需要交互直觉、数学最精妙、也是视觉可视化最惊艳的金融领域，单门全火力精雕细琢能做出博物馆级水准。  
> **用法**：打开 `/Users/jason/Developer/learning-lab` 作为工作区，新开对话输入 **`/teamwork`**（或 `/goal`），复制下方整段发送即可。

---

```markdown
请先完整阅读本仓库根目录的 `AGENTS.md`（V2 精品课程标准）以及 `web/src/shell/types.ts`、`web/src/shell/ui/ChallengeCard.tsx`。

本次任务目标是单门全火力精雕细琢本学院的视觉与数学压轴大课：`options-intuition` —《期权与非线性收益 · 互动实验室》（10 课 · `level: '301 硬核进阶'`，`registry.ts` 自动扫描注册，严禁破坏任何已有课程）。

【最高原则：论文与交易所官方规范要整篇完整通读，数学引擎必须精确到小数点后四位对照学术算例，画面与交互力求全站最高水准】

### 阶段 0：完整一手权威文献落盘
检查 `sources/options-intuition/` 已有文件，并从合法公开渠道**完整下载以下一手全本原文**落盘至 `sources/options-intuition/public_sources/`（未提供的版权教材如 Natenberg《Option Volatility and Pricing》、Hull《Options, Futures, and Other Derivatives》诚实登记在 `MISSING_SOURCES.md`，绝不假装读过）：
1. **Fischer Black & Myron Scholes (1973)**：*The Pricing of Options and Corporate Liabilities*（BSM 诺奖开山完整原论文 PDF）
2. **Robert C. Merton (1973)**：*Theory of Rational Option Pricing*（诺奖完整原论文 PDF）
3. **Cox, Ross & Rubinstein (1979)**：*Option Pricing: A Simplified Approach*（最直观二叉树定价完整原论文 PDF）
4. **Cboe Global Markets**：*Cboe Volatility Index (VIX) Mathematics Methodology*（VIX 官方完整编制白皮书 PDF）
5. **Deribit / CME 官方完整期权机制、行权交割、组合保证金与希腊字母规范文档**（保存为完整 Markdown/HTML）
6. **隐含波动率微笑与偏度（Volatility Smile & Skew）经典公开学术完整论文 PDF**（如 Rubinstein 1994 *Implied Binomial Trees* 或 Gatheral / Derman 公开完整论文）

### 阶段 1–2：100% 全本通读门禁与深度知识底稿
1. 运行 `uv run scripts/ingest_source.py options-intuition`，并行拆分研究员 **100% 逐块通读全部 chunk** 并通过 `uv run scripts/verify_coverage.py options-intuition`（100.0% PASS）。
2. 在 `digests/options-intuition/` 产出 `MASTER_KNOWLEDGE_BASE.md`（带精确页码溯源、清晰区分数学恒等式/无套利边界 vs BSM 模型假设 vs 市场实证）与 `CONTROVERSIES_AND_BOUNDARIES.md`（重点剖析 BSM 恒定波动率/连续对冲/无跳空/零成本四大假设在真实崩盘中的彻底失效、卖方尾部爆仓与加密逆向期权特殊风险）。

### 阶段 3：开发 10 节《期权与非线性收益》V2 旗舰互动课与高精度数学引擎
在 `web/src/courses/options-intuition/math/` 中用纯 TypeScript 精确实现并通过大量 `vitest` 单测校验（对照标准教科书算例与 Put-Call Parity 恒等式精度 `< 1e-6`）：
- 精确标准正态 CDF/PDF、Black-Scholes-Merton 欧式定价与全套一/二阶希腊字母（Delta / Gamma / Theta / Vega / Rho）
- 稳定的隐含波动率（IV）牛顿-二分混合反解求解器
- Cox-Ross-Rubinstein（CRR）多步二叉树定价与欧式/美式提前行权对比引擎
- 多腿期权组合到期与当前（T+0）损益曲线引擎
- 动态 Delta 对冲步进模拟引擎（含 Gamma PnL vs Theta 衰减 + 交易成本）

完整开发 **10 课（每课均配 `ChallengeCard` 闯关目标 + 真实历史翻车/经典案例 + 反文字墙排版 + 折叠出处面板 + 3~5 道情景测验 + `concepts` 词条）**：
1. **非线性世界的大门：Call、Put 与“有限亏损 + 无限潜力”的代价**（模拟器：买/卖 Call & Put 四象限损益图交互台，亲手对比买方保险 vs 卖方收租）
2. **内在价值 vs 时间价值 & Put-Call Parity（平价铁律）**（模拟器：把期权价格实时拆成“现在值多少钱”+“赌未来可能性的钱” + 违反平价即出现无风险套利闯关）
3. **不用微积分也能懂定价：二叉树（CRR）如何靠“复制组合”定出唯一合理价**（模拟器：可步进展开的 1~5 步二叉树复制对冲定价可视化器，亲眼看清为什么标的上涨概率居然不影响无套利期权价！）
4. **Black-Scholes 模型直觉全景：5 个旋钮如何同时撬动期权价格**（模拟器：现价 S、行权价 K、剩余时间 T、波动率 σ、利率 r 五旋钮联动 + T+0 价值曲线向到期折线逼近的步进时间动画）
5. **Delta 与 Gamma：速度与加速度（以及末日轮为何一夜十倍或归零）**（模拟器：Delta 敞口与 Gamma 曲率联动图，直观感受临近到期平值期权的 Gamma 核爆）
6. **Theta（时间腐烂）与 Vega（波动率赌注）：财报夜“方向猜对却亏钱”的真相**（模拟器：**财报夜 IV Crush 闯关实验室**——标的暴涨方向完全看对，但隐含波动率从 90% 砸回 40%，眼睁睁看虚值 Call 暴跌！）
7. **隐含波动率（IV）、波动率微笑（Smile）与恐慌偏度（Skew）**（模拟器：反解真实市场 IV + 拖动尾部崩盘风险看微笑曲面歪向 Put 一侧的由来 + VIX 恐慌指数含义）
8. **期权积木拼装术：价差（Spread）、跨式（Straddle）与铁鹰（Iron Condor）**（模拟器：**自由多腿策略拼装台**——任意添加 1~4 条期权腿，实时画合成到期与 T+0 损益线 + 组合希腊字母仪表盘 + 闯关搭出“高胜率但封顶最大亏损”的组合）
9. **动态 Delta 对冲小游戏：做市商是怎么赚取“已实现波动率 vs 隐含波动率”差价的？**（模拟器：可步进推进的真实 Delta 对冲小游戏——逐日根据涨跌调仓对冲，亲手平衡 Gamma 盈利、Theta 租金与手续费滑点，闯关跑赢无对冲！）
10. **期权市场的生死红线：卖方“捡硬币遇到压路机”与极端黑天鹅复盘**（模拟器：保证金/爆仓压力测试沙盒——模拟 1998 LTCM / 2018 Volmageddon / 2020 熔断极端跳空，对比裸卖期权 vs 定义风险价差组合的存活结局）

### 阶段 4：三重独立审稿闭环 + 三端浏览器真机验收
1. `reviews/options-intuition/01_fact_check.md`（专业红队核查：逐项核验 BSM、Put-Call Parity、CRR 收敛性、希腊字母符号正负、以及文字与模拟器曲线 100% 一致，有错必打回修改）。
2. `reviews/options-intuition/02_pedagogy_review.md`（零期权基础试读：消灭晦涩行话与长段落，确保靠动画和闯关真正建立直观手感）。
3. `reviews/options-intuition/03_browser_qa.md`（启动本地服务，用内置浏览器在 **390px / 768px / 1440px** 及 **亮/暗双主题** 下逐课实测全部 10 课、所有闯关挑战、多腿拼装与 Delta 对冲步进游戏，控制台零报错）。

### 最终停机验收标准（全部通过才可结束）
- [ ] `uv run scripts/verify_coverage.py options-intuition --full` 返回退出码 0
- [ ] `cd web && npm test && npm run build` 全量通过（全部已有 7 门课零回归）
- [ ] 三端 + 亮/暗双主题浏览器真机验收 10 课全部通过、零报错
- [ ] 输出完整交付总表（通读文献清单、总字数、单测数量、审稿修复摘要，以及推送到 GitHub Pages 更新 8 门旗舰线上学院的命令）
```
