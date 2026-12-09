# Batch 1 过夜提示词（两门双开 · V2 精品标准）：《财报与公司估值 101》+《概率、贝叶斯与反直觉决策》

> **建议在 Batch 0（V2 线上书架升级）完成后运行本批次**，两门新课将直接复用 V2 的 `ChallengeCard` 闯关组件、亮/暗双主题、`Cmd+K` 概念检索和三端响应式体系。  
> **用法**：打开 `/Users/jason/Developer/learning-lab` 作为工作区，新开对话输入 **`/teamwork`**，复制下方整段发送即可。

---

```markdown
请先完整阅读本仓库根目录的 `AGENTS.md`（V2 精品课程标准）以及 `web/src/shell/types.ts`、`web/src/shell/ui/ChallengeCard.tsx`。

本次 `/teamwork` 任务要求你作为总协调者，**同步并行**以 **V2 精品标准**完成两门极具趣味性与普适价值的旗舰互动课程（`registry.ts` 自动扫描注册，严禁破坏已有课程）：

- **Track A**：`financial-statements-101` —《看懂财报与公司估值 101 · 互动实验室》（10 课 · `level: '101 基础地基'`）
- **Track B**：`probability-bayesian` —《概率、贝叶斯与反直觉决策 · 互动实验室》（10 课 · `level: '101 基础地基'`）

【最高原则：书要整本读、报告和论文要整篇看，绝不以偏概全、绝不看个大概】

---

### Track A 详细规格：`financial-statements-101`（《看懂财报与公司估值 101》）
1. **阶段 0 完整一手资料落盘**（检查 `sources/financial-statements-101/` 已有文件 + 从合法公开渠道完整下载以下全本原文至 `sources/financial-statements-101/public_sources/`，未提供的版权书如实登记 `MISSING_SOURCES.md`）：
   - **OpenStax (Rice University, CC BY 4.0)**：*Principles of Accounting, Volume 1: Financial Accounting*（完整全本免费教材 PDF）
   - **OpenStax (Rice University, CC BY 4.0)**：*Principles of Finance*（完整全本免费教材 PDF）
   - **Aswath Damodaran (NYU Stern)**：官方免费完整估值核心讲义/论文（DCF 估值、相对估值倍数陷阱、股权风险溢价）
   - **U.S. SEC**：*Beginners' Guide to Financial Statements* 完整官方文档
   - **Messod D. Beneish (1999)**：*The Detection of Earnings Manipulation*（财务造假 M-Score 完整原论文 PDF）
2. **阶段 1–2**：运行 `uv run scripts/ingest_source.py financial-statements-101`，拆分研究员 **100% 逐块通读全部 chunk**，通过 `uv run scripts/verify_coverage.py financial-statements-101`（100.0% PASS），产出 `MASTER_KNOWLEDGE_BASE.md` 和 `CONTROVERSIES_AND_BOUNDARIES.md`（含 GAAP/IFRS 会计弹性、EBITDA 误导、DCF 终值敏感性等争议与边界）。
3. **阶段 3 课程蓝图（10 课 · 全部配 `ChallengeCard` 闯关目标 + 纯 TS 数学引擎与单测 + 真实历史翻车案例 + 亮/暗双主题适配 + `concepts` 词条）**：
   - 第 1 课：会计恒等式与三张表怎么咬合？（核心互动：**开一家虚拟奶茶店**——点击进货、赊账、借债、买设备、发工资、卖产品，右边资产负债表/利润表/现金流量表实时联动平账！闯关：在保住现金流不断裂前提下跑完 1 季经营）
   - 第 2 课：权责发生制 vs 现金流——为什么“账面大赚”的公司会突然破产？（模拟器：应收账款/存货积压与经营现金流背离实验室 + 真实历史案例）
   - 第 3 课：利润表解剖——毛利率、营业利润、净利润与“假利润”魔术（模拟器：不同商业模式 SaaS vs 零售 vs 制造利润结构对比与一次性损益排雷闯关）
   - 第 4 课：资产负债表体检——现金、商誉雷、有息负债与偿债红线（模拟器：资产负债表体检与商誉减值/流动性危机压力测试）
   - 第 5 课：现金流量表与自由现金流（FCF）——公司真正的“造血能力”（模拟器：经营/投资/筹资现金流组合诊断公司所处生命周期）
   - 第 6 课：杜邦分析与 ROE 拆解——高 ROE 是真牛逼还是狂加杠杆？（模拟器：利润率 × 周转率 × 杠杆率三维拆解与杠杆风险对比）
   - 第 7 课：货币时间价值与 DCF 现金流折现——利率为何是估值的地心引力？（模拟器：可调增速、WACC 折现率与永续终值占比的 DCF 估值台 + 闯关演示终值假设微小改动如何让估值翻倍）
   - 第 8 课：相对估值倍数（PE / PB / PS / EV-EBITDA）的常见陷阱（模拟器：周期股“低 PE 陷阱”与高成长股 PEG 对比实验室）
   - 第 9 课：资本配置与护城河——分红、回购、并购毁灭价值还是创造价值？（模拟器：ROIC vs WACC 价值创造/毁灭模拟器）
   - 第 10 课：财报排雷实战——Beneish M-Score 与经典造假信号（模拟器：给 3 家匿名公司财报做排雷闯关，基于真实 M-Score 指标揪出虚增收入与存货异常，附安然/瑞幸等真实历史案例复盘）

---

### Track B 详细规格：`probability-bayesian`（《概率、贝叶斯与反直觉决策》）
1. **阶段 0 完整一手资料落盘**（检查 `sources/probability-bayesian/` 已有文件 + 合法完整下载以下公开全本原文至 `sources/probability-bayesian/public_sources/`，未提供的版权书如实登记 `MISSING_SOURCES.md`）：
   - **Allen B. Downey**：*Think Bayes 2e*（开源免费完整全本教材）
   - **Charles M. Grinstead & J. Laurie Snell (Dartmouth)**：*Introduction to Probability*（开源完整免费经典教材 PDF）
   - **Daniel Kahneman & Amos Tversky (1979)**：*Prospect Theory: An Analysis of Decision under Risk*（诺奖完整原论文 PDF）
   - **Amos Tversky & Daniel Kahneman (1974)**：*Judgment under Uncertainty: Heuristics and Biases*（经典完整原论文 PDF）
   - **Robert Axelrod (1980/1981)**：重复囚徒困境与合作演化完整经典论文 PDF
2. **阶段 1–2**：运行 `uv run scripts/ingest_source.py probability-bayesian`，拆分研究员 **100% 逐块通读全部 chunk**，通过 `uv run scripts/verify_coverage.py probability-bayesian`（100.0% PASS），产出 `MASTER_KNOWLEDGE_BASE.md` 和 `CONTROVERSIES_AND_BOUNDARIES.md`（含频率学派 vs 贝叶斯学派之争、先验主观性边界、期望效用 vs 前景理论分歧）。
3. **阶段 3 课程蓝图（10 课 · 全部配 `ChallengeCard` 闯关目标 + 步进动画 + 纯 TS 数学引擎与单测 + 真实历史案例 + `concepts` 词条）**：
   - 第 1 课：为什么大脑天生不懂概率？——直觉陷阱与基础率谬误（模拟器：10000 人群体点阵图直观演示罕见病体检 99% 准确率为何阳性大概率仍是假阳性）
   - 第 2 课：贝叶斯更新——像顶级决策者一样随新证据动态改口（模拟器：步进贝叶斯更新靶场——每投喂一条新证据实时看先验 → 后验分布演变，闯关体验“强先验需多少证据才能逆转”）
   - 第 3 课：条件概率与蒙提霍尔三门问题（模拟器：亲自玩 10 局 + 一键加速模拟 1000 局对比换门 vs 不换门胜率收敛动画）
   - 第 4 课：幸存者偏差与选择偏差——你看不见的弹孔才决定生死（模拟器：二战轰炸机弹孔模拟 + 基金/创业“只看幸存者”收益幻觉生成器）
   - 第 5 课：辛普森悖论与相关性 ≠ 因果性（模拟器：交互式分组数据反转器——拖动分组权重亲眼看“每组 A 都赢 B，合起来却是 B 赢 A”！）
   - 第 6 课：大数定律、均值回归与“赌徒谬误”（模拟器：步进抛硬币长序列实验 + 为什么考第一名下次往往退步的均值回归演示）
   - 第 7 课：正态分布 vs 肥尾黑天鹅——为什么“平均数”经常骗人？（模拟器：高斯分布 vs 帕累托/柯西肥尾分布极端事件对比与均值稳定性模拟）
   - 第 8 课：前景理论与行为心理学——为什么亏 100 块比赚 100 块痛两倍？（模拟器：Kahneman-Tversky 价值函数与概率权重扭曲交互实验室，解释买彩票与亏钱死扛心理）
   - 第 9 课：探索 vs 利用（多臂老虎机）——什么时候该尝新，什么时候该稳吃老本？（模拟器：亲手和 Epsilon-Greedy / UCB / Thompson Sampling 算法同场竞技拉老虎机闯关）
   - 第 10 课：博弈论与重复囚徒困境——为什么“一报还一报（Tit-for-Tat）”能统治世界？（模拟器：可步进播放的多策略生态演化锦标赛动画，自由调整背叛/合作/宽容策略比例看谁笑到最后）

---

### 并行协作、三重审稿与三端真机验收
1. **目录严格隔离**：Track A 仅写 `financial-statements-101` 相关目录，Track B 仅写 `probability-bayesian` 相关目录；开发阶段各自定向运行 `npx vitest run src/courses/<slug>`。
2. **三重独立审稿**：两门课各自落盘 `01_fact_check.md`（核对全部公式、原书页码、M-Score/DCF/贝叶斯数值与模拟器行为）、`02_pedagogy_review.md`（严格反文字墙 ≤ 4 行/段、清理未铺垫术语、验证真实历史案例），发现问题必须打回修改并复核。
3. **统一收口与三端浏览器验收**：
   - 总协调者运行全量 `cd web && npm test && npm run build`（含已有 3 门课 + 2 门新课全部零错误）。
   - 启动本地服务，用内置浏览器在 **390px 手机 + 768px iPad + 1440px 桌面** 及 **亮/暗双主题** 下逐课验收全部 20 节新课、所有 `ChallengeCard` 闯关、以及 `Cmd+K` 全局检索新课词条，分别落盘 `03_browser_qa.md`。

### 最终停机验收标准（全部通过才可结束）
- [ ] `uv run scripts/verify_coverage.py financial-statements-101 --full` 与 `probability-bayesian --full` 均返回退出码 0
- [ ] `cd web && npm test && npm run build` 全量通过（原有 3 门课零回归）
- [ ] 两门新课全部 20 课的三端 + 亮/暗双主题浏览器真机验收通过、零报错
- [ ] 输出完整交付总表（两门课通读全书/论文清单、分块数与总字数、单测数、审稿修复摘要）
```
