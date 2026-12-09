# Batch 2 过夜提示词（两门双开 · V2 精品标准）：《普通人长期投资与资产配置 101》+《大模型与 AI Agent 底层直觉》

> **用法**：打开 `/Users/jason/Developer/learning-lab` 作为工作区，新开对话输入 **`/teamwork`**，复制下方整段发送即可。

---

```markdown
请先完整阅读本仓库根目录的 `AGENTS.md`（V2 精品课程标准）以及 `web/src/shell/types.ts`、`web/src/shell/ui/ChallengeCard.tsx`。

本次 `/teamwork` 任务要求你作为总协调者，**同步并行**以 **V2 精品标准**完成两门极具实用价值的旗舰互动课程（`registry.ts` 自动扫描注册，严禁破坏已有课程）：

- **Track A**：`investing-and-allocation` —《普通人长期投资与资产配置 101 · 互动实验室》（10 课 · `level: '101 基础地基'`）
- **Track B**：`llm-and-agents` —《大模型与 AI Agent 底层直觉 · 互动实验室》（10 课 · `level: '201 核心实战'`）

【最高原则：书要整本读、报告和论文要整篇看，绝不以偏概全、绝不看个大概】

---

### Track A 详细规格：`investing-and-allocation`（《普通人长期投资与资产配置 101》）
1. **阶段 0 完整一手资料落盘**（检查 `sources/investing-and-allocation/` 已有文件 + 合法完整下载以下公开一手原文至 `sources/investing-and-allocation/public_sources/`，未提供的版权书如实登记 `MISSING_SOURCES.md`）：
   - **Harry Markowitz (1952)**：*Portfolio Selection*（现代投资组合理论开山完整原论文 PDF）
   - **Bridgewater Associates**：*The All Weather Story*（桥水全天候风险平价官方完整白皮书 PDF）
   - **Cooley, Hubbard & Walz (1998)**：*Retirement Savings: Choosing a Withdrawal Rate That Is Sustainable*（Trinity Study 4% 法则完整原论文 PDF）
   - **Vanguard Research**：完整公开研究报告合集（*Vanguard's Principles for Investing Success*、*Cost averaging: Invest now or temporarily hold your cash?*、*The Case for Low-Cost Index-Fund Investing*）
   - **S&P Dow Jones Indices (SPIVA)**：最新年度完整 SPIVA 主动基金 vs 指数基金实证报告 PDF
   - **Fama & French (1993)**：*Common Risk Factors in the Returns on Stocks and Bonds*（经典三因子完整原论文 PDF）
2. **阶段 1–2**：运行 `uv run scripts/ingest_source.py investing-and-allocation`，**100% 逐块通读全部 chunk**，通过 `uv run scripts/verify_coverage.py investing-and-allocation`（100.0% PASS），产出 `MASTER_KNOWLEDGE_BASE.md` 和 `CONTROVERSIES_AND_BOUNDARIES.md`（含 4% 法则在低利率/高通胀/30 年以上退休期的失效争议、定投 vs 一次性买入的收益-心理权衡、风险平价在 2022 股债双杀中的局限）。
3. **阶段 3 课程蓝图（10 课 · 全部配 `ChallengeCard` 闯关 + 真实历史数据场景 + 纯 TS 数学引擎与单测 + `concepts` 词条）**：
   - 第 1 课：你买的不同资产到底在赚什么钱？——股票、国债、黄金、现金、REITs、加密的底层现金流（模拟器：大类资产收益/波动/通胀对冲雷达图与特性实验室）
   - 第 2 课：复利与隐藏费率——为什么每年 1.5% 的管理费 30 年能偷走近一半财富？（模拟器：30 年复利与费率/税收复利吞噬对比器 + 闯关）
   - 第 3 课：主动基金 vs 指数 ETF——为什么 SPIVA 数据里 85%+ 主动基金长期跑输？（模拟器：费用拖累 + 偏态收益分布下选股难度模拟器）
   - 第 4 课：定投（DCA）vs 一次性买入——哪怕每次都买在历史最高点会怎样？（模拟器：“最倒霉投资者”跨牛熊定投历史沙盒 + 心理回撤对比）
   - 第 5 课：马科维茨有效前沿——为什么把两个高波动资产拼在一起反而更稳？（模拟器：交互式双资产/多资产相关性与有效前沿曲线实验室，拖相关系数 ρ 看奇迹）
   - 第 6 课：再平衡红利（Rebalancing）——怎么靠机械纪律自动“高抛低吸”？（模拟器：不平衡漂移 vs 定期/阈值再平衡跨周期对比）
   - 第 7 课：风险平价与桥水全天候——为什么 60/40 组合其实 90% 的风险来自股票？（模拟器：资金权重 vs 风险贡献度解剖台 + 全天候配置闯关）
   - 第 8 课：因子投资入门——市值、价值、质量、动量为什么长期有效又会连续多年失效？（模拟器：Fama-French 风格轮动与“拿不住周期”模拟）
   - 第 9 课：收益顺序风险（Sequence of Returns Risk）与 4% 退休法则（模拟器：Trinity Study 退休提取生死模拟器——相同平均收益，先跌后涨 vs 先涨后跌结局天差地别！）
   - 第 10 课：散户行为排雷与个人 IPS（投资政策说明书）搭建（模拟器：追涨杀跌/频繁换仓/错过最好的 10 个交易日损耗模拟器 + 个人配置压力测试台）

---

### Track B 详细规格：`llm-and-agents`（《大模型与 AI Agent 底层直觉》）
1. **阶段 0 完整一手资料落盘**（检查 `sources/llm-and-agents/` 已有文件 + 合法完整下载以下公开一手原文至 `sources/llm-and-agents/public_sources/`，未提供的版权书如实登记 `MISSING_SOURCES.md`）：
   - **Vaswani et al. (2017)**：*Attention Is All You Need*（完整原论文 PDF）
   - **Hoffmann et al. (2022, DeepMind)**：*Training Compute-Optimal Large Language Models (Chinchilla)*（Scaling Laws 完整原论文 PDF）
   - **Lewis et al. (2020)**：*Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks*（RAG 完整原论文 PDF）
   - **Wei et al. (2022)**：*Chain-of-Thought Prompting Elicits Reasoning in Large Language Models*（CoT 完整原论文 PDF）
   - **Yao et al. (2022/2023)**：*ReAct: Synergizing Reasoning and Acting in Language Models*（ReAct 完整原论文 PDF）
   - **Liu et al. (2023/2024)**：*Lost in the Middle: How Language Models Use Long Contexts*（长上下文中间遗忘完整原论文 PDF）
   - **Anthropic Engineering**：*Building Effective Agents* 与 *Effective Context Engineering for AI Agents*（官方完整工程报告保存为 Markdown/HTML）
2. **阶段 1–2**：运行 `uv run scripts/ingest_source.py llm-and-agents`，**100% 逐块通读全部 chunk**，通过 `uv run scripts/verify_coverage.py llm-and-agents`（100.0% PASS），产出 `MASTER_KNOWLEDGE_BASE.md` 和 `CONTROVERSIES_AND_BOUNDARIES.md`（含大上下文 vs RAG 之争、Prompt 技巧脆弱性、Multi-Agent 过度工程化陷阱、LLM 幻觉的数学必然性边界）。
3. **阶段 3 课程蓝图（10 课 · 全部配 `ChallengeCard` 闯关 + 步进可视化动画 + 纯 TS 计算引擎与单测 + `concepts` 词条）**：
   - 第 1 课：Token 与分词器——为什么大模型数不清 strawberry 里有几个 r？（模拟器：交互式 BPE 分词可视化器 + 中英文 Token 消耗与计费对比实验室）
   - 第 2 课：Embedding 语义空间——文字是怎么变成高维坐标的？（模拟器：2D 投影语义向量空间与余弦相似度实时探索 + “国王 - 男人 + 女人”向量算术）
   - 第 3 课：Attention 注意力机制——一句话里词和词是怎么互相“对齐找关系”的？（模拟器：交互式 Self-Attention 权重矩阵与连线高亮台，真实计算 Softmax(QK^T / √d)！）
   - 第 4 课：解码与采样——Temperature、Top-K、Top-P 如何决定 AI 严谨还是胡说八道？（模拟器：真实 Softmax 概率分布与温度/Top-P 截断采样实验室 + 闯关控制幻觉率）
   - 第 5 课：Scaling Laws 与 KV-Cache——为什么模型越长越慢、越聊越贵？（模拟器：Transformer 显存/KV-Cache 随上下文长度增长估算器 + 二次方复杂度对比）
   - 第 6 课：长上下文与“中间迷失（Lost in the Middle）”——塞满 200K 上下文为什么反而变笨？（模拟器：关键信息放开头/中间/结尾召回率热力图与 Context Rot 退化模拟）
   - 第 7 课：RAG 检索增强生成——为什么查了资料还是答非所问？（模拟器：文档切块大小 Chunk Size + 重叠度 + Top-K 召回实验室，直观复现切碎关键句导致检索失败并闯关修复）
   - 第 8 课：推理与思维链（CoT & Test-Time Compute）——为什么“先草稿再答题”智商暴涨？（模拟器：直出答案 vs 分步推理 + 多数投票 Self-Consistency 准确率提升模拟器）
   - 第 9 课：从聊天框到 Agent——Tool Calling、ReAct 循环与状态机编排（模拟器：可单步推进的 ReAct Agent 执行轨迹沙盒——Thought → Action → Observation → Error Recovery，对比死循环 vs 带护栏状态机）
   - 第 10 课：上下文工程、多 Agent 分工与 Eval 闭环——怎么科学判断改完 Prompt 到底是变强了还是变弱了？（模拟器：工作流 vs 自主 Agent 决策树 + 自动化 Eval 评测集与过拟合检验台）

---

### 并行协作、三重审稿与三端真机验收
1. **目录严格隔离**：Track A 仅写 `investing-and-allocation` 相关目录，Track B 仅写 `llm-and-agents` 相关目录；开发期各自定向跑单测。
2. **三重独立审稿**：两门课各自落盘 `01_fact_check.md`、`02_pedagogy_review.md`（反文字墙 ≤ 4 行/段、清理术语、核查案例与数学公式），有错必打回修改。
3. **统一收口与三端浏览器验收**：
   - 运行全量 `cd web && npm test && npm run build`（保证全部已有课程零回归）。
   - 用内置浏览器在 **390px / 768px / 1440px** 与 **亮/暗双主题** 下逐课验收全部 20 节新课与 `Cmd+K` 检索，分别落盘 `03_browser_qa.md`。

### 最终停机验收标准（全部通过才可结束）
- [ ] `uv run scripts/verify_coverage.py investing-and-allocation --full` 与 `llm-and-agents --full` 均返回退出码 0
- [ ] `cd web && npm test && npm run build` 全量通过（已有课程零回归）
- [ ] 两门新课全部 20 课的三端 + 亮/暗双主题浏览器真机验收通过、零报错
- [ ] 输出完整交付总表（两门课通读全书/论文清单、分块数与总字数、单测数、审稿修复摘要）
```
