# 过夜提示词（单课版）：《机器学习与树模型直觉（LightGBM 专精）》（`ml-tree-models`）

> 如需与《货币、利率与经济机器》**在同一个 `/teamwork` 窗口里同步双开**，请直接使用 `prompts/04_parallel_both_macro_and_ml.md`（零冲突、最省心）。  
> 如果只想单独跑这一门课，把 `/Users/jason/Developer/learning-lab` 设为工作区后，新开对话用 **`/teamwork`** 或 **`/goal`** 粘贴下方整段即可。

---

```markdown
请先完整阅读本仓库根目录的 `AGENTS.md`，严格遵守全部五条铁律。你的目标是新增一门零代码门槛但硬核严谨的互动课程：`ml-tree-models`（《机器学习与树模型直觉（LightGBM 专精）· 互动实验室》）。

【仓库并发安全说明】
- 本仓库 `web/src/courses/registry.ts` 已升级为自动扫描 `./*/index.ts`，你只需在 `web/src/courses/ml-tree-models/index.ts` 导出 `CourseDefinition` 即可自动出现在书架首页，**严禁修改 `registry.ts`、`vite.config.ts` 或其他已有课程（如 `quant-intuition`、`money-rates-macro`）的任何文件**。
- 浏览器真机验收请使用独立端口 `--port 5175`，不要占用 5173 或 5174；跑单测请优先定向运行 `npx vitest run src/courses/ml-tree-models`，最后收尾时再确认全量 `npm test && npm run build`。

【最高原则：书要整本读、论文要整篇看，绝不以偏概全、绝不看个大概】

### 阶段 0：完整资料盘点与公开权威一手文献补全
1. 检查 `sources/ml-tree-models/` 中用户已放入的全部完整书籍与论文。
2. 从合法公开渠道**完整下载以下一手全本原文**落盘到 `sources/ml-tree-models/public_sources/`（严禁只存摘要或二手博客；若个别链接不可达请记录原因并替换为官方等价完整版本）：
   - **James, Witten, Hastie & Tibshirani**：*An Introduction to Statistical Learning (ISLR v2 或 ISLP)*（斯坦福 `statlearning.com` 官方免费公开完整 600+ 页全本 PDF 教材）
   - **Jerome H. Friedman (2001)**：*Greedy Function Approximation: A Gradient Boosting Machine*（GBDT 开山完整原论文 PDF）
   - **Tianqi Chen & Carlos Guestrin (2016)**：*XGBoost: A Scalable Tree Boosting System*（完整原论文 PDF）
   - **Guolin Ke et al. (2017, NeurIPS)**：*LightGBM: A Highly Efficient Gradient Boosting Decision Tree*（完整原论文 PDF）
   - **Scott M. Lundberg & Su-In Lee (2017, NeurIPS)**：*A Unified Approach to Interpreting Model Predictions (SHAP)*（完整原论文 PDF）
   - **LightGBM 官方完整核心文档**（Features / Parameters / Parameters Tuning，完整保存为 Markdown/HTML）
3. 若相关版权书（如《ESL》印刷版差异章节或金融 ML 版权专著）未提供，诚实登记到 `sources/ml-tree-models/MISSING_SOURCES.md`，绝不假装读过。

### 阶段 1：无损拆块与 100% 全本通读（硬门禁）
1. 运行 `uv run scripts/ingest_source.py ml-tree-models` 生成 `digests/ml-tree-models/reading_ledger.json`。
2. **逐块 100% 通读全部 chunk，绝不跳读！**（ISLR 全本 + 4 篇开创性原论文分块很多，若在 `/teamwork` 下请合理拆分多位研究员并行逐章通读，严禁略过任何一块）。每块写入 `digests/ml-tree-models/chunks/<doc_id>/chunk_XXXX.md`，保留完整论证、数学公式与前提、算法细节、实验数据、失效边界与精确页码锚点，并更新台账状态为 `"digested"`。
3. 运行 `uv run scripts/verify_coverage.py ml-tree-models`，必须 100.0% PASS 后方可进入阶段 2。

### 阶段 2：综合底稿与观点分歧报告
在 `digests/ml-tree-models/` 生成：
- `MASTER_KNOWLEDGE_BASE.md`（按主题重组全书与原论文知识，精确标注 `[doc_id, p.X]`，区分 `[数学定理/算法定义]` vs `[实证统计规律]` vs `[工程调参经验法则]`）
- `CONTROVERSIES_AND_BOUNDARIES.md`（梳理树模型 vs 线性/神经网络的适用边界、Leaf-wise 在小样本高噪声下过拟合风险、SHAP 在高相关特征下的局限、以及普通 K-Fold 在时间序列中的灾难性失效）

### 阶段 3：开发 10 节《机器学习与树模型直觉（LightGBM 专精）》互动课与纯数学引擎
在 `web/src/courses/ml-tree-models/` 中严格遵循 `web/src/shell/types.ts` 的 `CourseDefinition` 接口开发完整 10 课（参考 `web/src/courses/quant-intuition/` 视觉与交互水准；全程不用写代码、面向零基础的大白话讲解 + 可折叠「严谨依据与原书出处」面板 + 每课 3~5 道情景测验）：
- 第 1 课：机器学习到底在“学”什么？——训练误差、测试误差与损失函数（模拟器：1D 数据拟合复杂度滑块，亲眼看欠拟合 → 刚好 → 过拟合）
- 第 2 课：偏差-方差权衡（Bias-Variance Tradeoff）——为什么“死记硬背”比“太笨”更危险？（模拟器：多轮重采样靶心与误差分解实验室）
- 第 3 课：一棵决策树是怎么切数据的？——基尼/熵/MSE 与切分贪心（模拟器：2D 平面真实决策树交互切分器，调 `max_depth` 与 `min_samples_leaf` 实时看决策边界）
- 第 4 课：三个臭皮匠——Bagging 与随机森林为什么稳？（模拟器：单棵树 vs 集成多棵随机树方差坍缩实时对比）
- 第 5 课：GBDT 核心直觉——残差接力与梯度提升（模拟器：步进点击“+1 棵树”看残差逐步归零 + `learning_rate` 过大震荡演示）
- 第 6 课：XGBoost 与 LightGBM 凭什么快又准？——二阶导数、直方图分桶、GOSS、EFB 与 Leaf-wise vs Level-wise（模拟器：Level-wise vs Leaf-wise 真实生长动画对比 + 直方图分桶可视化）
- 第 7 课：低信噪比小样本（如金融数据）里的过拟合核爆与保命旋钮（模拟器：可调信噪比数据沙盒，亲手调 `num_leaves`、`min_data_in_leaf`、`max_depth`、`lambda_l2`、`colsample` 对比训练集 vs 样本外表现）
- 第 8 课：时间序列防泄露——为什么普通 K-Fold 会彻底骗你？（模拟器：随机 K-Fold vs 滚动 Walk-Forward + Purged/Embargo 隔离带泄露演示）
- 第 9 课：打开黑盒——特征重要性陷阱与 SHAP 瀑布归因（模拟器：混入纯随机噪声列看 `split` / `gain` / `permutation` 谁最容易上当 + 单样本 SHAP 瀑布分解器）
- 第 10 课：树模型的天生盲区——不能外推、分布漂移与概率校准（模拟器：数据突破历史区间时树模型“平顶截断”现场演示 + 概率校准与决策死区沙盒）

所有模拟器中的决策树训练、GBDT 步进拟合、直方图切分、SHAP 计算与指标评估必须在 `web/src/courses/ml-tree-models/math/` 用纯 TypeScript 真实实现（严禁画假图！），并配齐 `vitest` 单元测试。

### 阶段 4：三重独立审稿闭环 + 浏览器逐课真机验收
按 `AGENTS.md` 完成并落盘：
- `reviews/ml-tree-models/01_fact_check.md`（专业红队核查：逐课核对 ISLR 与四篇原论文公式、算法定义与模拟器真实行为，有错必打回修改）
- `reviews/ml-tree-models/02_pedagogy_review.md`（零基础试读：消灭未解释的 ML 术语，确保没学过高数/编程也能靠直觉和滑块秒懂）
- `reviews/ml-tree-models/03_browser_qa.md`（启动 `cd web && npx vite --host 127.0.0.1 --port 5175`，用内置浏览器逐课打开全部 10 课真实操作所有滑块与测验、检查桌面与窄屏美感及控制台零报错）

### 最终停机验收标准（全部通过方可结束）
- [ ] `uv run scripts/verify_coverage.py ml-tree-models --full` 返回退出码 0
- [ ] `cd web && npx vitest run src/courses/ml-tree-models` 与全量 `npm test && npm run build` 全部通过
- [ ] 浏览器真机逐课验收全部 10 课通过、零报错
- [ ] 未破坏已有 `quant-intuition` 课程；最终汇总已通读全书/论文清单、总字数、核心修复摘要与启动方式
```
