# Round 1 专业红队事实与数学一致性审稿报告（`ml-tree-models`）

- **审稿对象**：`web/src/courses/ml-tree-models/` 全量课程源码（10 课正课文案、40 道情景测验、全部 `rigorousBasis` 严谨依据卡片、10 个互动模拟器组件、12 个纯 TypeScript 数学引擎、2 套 Vitest 单元测试套件及课程元数据 `index.ts`）
- **审稿基线**：
  - `digests/ml-tree-models/MASTER_KNOWLEDGE_BASE.md`（含 §0.3 原文献勘误表、模块 1–10 核心体系与 §11 模拟器规格）
  - `digests/ml-tree-models/CONTROVERSIES_AND_BOUNDARIES.md`（含第 5 章跨文献符号/勘误表与第 6 章「十条防洗脑护栏 + 八大强制反例」）
  - `sources/ml-tree-models/MISSING_SOURCES.md`
  - 逐块精读底稿核校（`Doc01-ISLP` `chunk_0023/0024`、`Doc02-Friedman2001` `chunk_0002/0003` + 原论文 PDF 第 14 页原图核验、`Doc03-XGBoost` `chunk_0001/0002`、`Doc05-SHAP` `chunk_0002`、`Doc06/07-LightGBM` `chunk_0001–0003`）
- **审稿角色**：独立 Round 1 红队事实与数学一致性核查员（遵守 `AGENTS.md` 铁律 2、4、5 及严格目录隔离）
- **审稿结论**：初审检出 **0 项 P0、6 项 P1（重大原著/数学/模拟器预设失配）、7 项 P2（文案自相矛盾、标签错位、参数提示与语法笔误）**，共计 **13 项可复现实锤问题**；全部 13 项问题均已在 `web/src/courses/ml-tree-models/` 内完成根治修复，并补充 2 组核心回归单元测试与 1 项辅助校验导出。复检后：`vitest` **43/43 全部通过（100% PASS）**，`tsc --noEmit` **0 错误**，程序化逐预设对账 **100% 一致**，现准予进入 Round 2 零基础试读审查。

---

## 一、全量审查覆盖范围与四维核查方法（零抽样）

本次红队核查覆盖 `web/src/courses/ml-tree-models/` 下 **100% 的源文件（35/35）**，未做任何抽样跳读：
1. **课程元数据**：`index.ts`
2. **10 节完整课程**：`lessons/lesson01.tsx` – `lesson10.tsx`（全部正文、`CalloutBox`、对比表格、全部 `rigorousBasis` 面板与 **40/40 道测验题及全部错误选项反馈**）
3. **10 个互动模拟器**：`components/Sim01ModelComplexity.tsx` – `Sim10ExtrapolationCalibration.tsx`（含全部预设配置、动态 `insight` 诊断逻辑、SVG 坐标映射、图例色值与参数约束提示）
4. **12 个纯数学引擎 + 2 套单测**：`math/*.ts` 与 `math/__tests__/part1_modules1to5.test.ts`、`part2_modules6to10.test.ts`

### 四维独立验证手段
1. **维度一（来源诚实与防洗脑全局扫描）**：对全课程代码执行关键词正则扫描，排查未落盘版权著作/延伸论文的虚假归因，并逐条核对第 6 章十条防洗脑护栏与八大强制反例。
2. **维度二（原文献勘误、符号与原始 PDF 复核）**：逐项比对 `MASTER_KNOWLEDGE_BASE.md` §0.3 与 `CONTROVERSIES_AND_BOUNDARIES.md` Ch. 5 所列全部原文献印刷笔误；对存在跨文档数字分歧的条款（如 Friedman Table 1 的 `M*=19`、Fig. 2 的 LAD 正态/Slash 误差百分比 `+7.4% / +4.1%` vs 主知识库笔误 `+11.3% / +1.7%`、ISLP `Smarket` 的 `52.2%` 样本区间、SHAP Fig. 4A 规则）均直接追溯至 `chunks/` 原精读块与原始 PDF 页面核实。
3. **维度三（程序化“文案 vs 真实数学引擎”全预设对账）**：编写独立验证脚本（经 `esbuild` 打包并在 Node.js 中直接调用真实 `math/*.ts` 引擎），按各组件完全一致的默认参数与种子，逐一运行 **Sim01–Sim10 全部默认状态、全部预设按钮及全部数值测验算例**，将引擎实际输出与正文、预设标签、动态诊断分支逐字比对（此环节直接捕获了 4 个仅靠人工阅读极难发现的真实 P1 预设/阈值失配 Bug）。
4. **维度四（修复 → 回归单测 → 全量复验闭环）**：所有问题就地修复后，新增针对性回归单元测试并重跑全套 `vitest`、`tsc --noEmit`、全局残余正则扫描与程序化脚本复验。

---

## 二、来源诚实、十条防洗脑护栏与原文献勘误核验总表

### 2.1 来源绝对诚实核查（铁律 2）

| 核查项 | 核查方法与结果 | 结论 |
| :--- | :--- | :---: |
| 未落盘版权/延伸文献防伪扫描 | 全局检索 `AFML`、`López de Prado`、`Molnar`、`Géron`、`ESL`、`Elements of Statistical Learning`、`TreeSHAP`、`Lundberg 2020`、`Nature Machine Intelligence`、`CatBoost`：仅在 `index.ts:70` 的 `missingNote` 诚实披露清单及 `lesson09.tsx:220, 302` 的“2017 原论文不含 TreeSHAP，LightGBM 内置 `predict_contrib` 仅据 `Doc06/07`”声明中出现，**零虚假引用、零冒充通读** | **PASS** |
| Purged / Embargo CV 性质诚实标注 | `lesson08.tsx:62, 64, 201` 与 `index.ts:70` 均显式标注为 **`工程调参经验法则`**，从未虚假归因于 `ISLP` 或未落盘的 `AFML` | **PASS** |
| `Doc02` Fig. 2 跨文档分歧复核 | 核查 `chunks/...02_friedman_2001_gbm.../chunk_0003.md:80-81` 确认：正态噪声 LAD 平均差于最优为 `+7.4%`、Slash 为 `+4.1%`；`lesson01.tsx` 与 `lesson05.tsx` 均采用精确原论文值（未盲抄 `MASTER_KNOWLEDGE_BASE.md:118` 汇总笔误 `+11.3% / +1.7%`） | **PASS** |
| `Doc02` Table 1 原始 PDF 目视复核 | 渲染原始 `02_friedman_2001_gbm.pdf` 第 14 页核对全部 20 组数字：`ν=0.50 LAD M*=19` 确系原论文印刷原值，`lesson05.tsx:196-230` 全部数值 100% 吻合（并清理了第 206 行未解释的多余星号 `*`） | **PASS** |

### 2.2 十条防洗脑护栏与八大强制反例核查（`CONTROVERSIES_AND_BOUNDARIES.md` Ch. 6）

| 编号 | 强制护栏 / 必含反例 | 课程落盘与代码验证位置 | 核查状态 |
| :---: | :--- | :--- | :---: |
| 1 | 随机森林未必永远胜过 Bagging（ISLP Boston 反例：`RF 20.04` vs `Bagging 14.63`） | `lesson04.tsx`、`Sim04BaggingForest.tsx`（`compact_signal` 预设回归/分类均实测 RF 输给 Bagging） | **PASS** |
| 2 | 概率校准早停 vs 0-1 错分率早停剧烈分叉（Friedman Table 1：Deviance 第 20 轮最优 vs Error 第 436 轮） | `lesson05.tsx:196-238`、`lesson10.tsx:135-145, 374` | **PASS** |
| 3 | 树对输入 `X` 异常值鲁棒，但对输出 `y` 异常值完全取决于损失函数（Slash 下 L2 崩盘 `+364.6%`，仅解释 5% 方差） | `lesson01.tsx:209, 289, 296`、`lesson05.tsx`、`Sim01`/`Sim05` 实测 Huber/L1 碾压 L2 | **PASS** |
| 4 | LightGBM 静默陷阱：`bagging_freq = 0` 使 `bagging_fraction < 1` 完全空转（0/45 轮） | `lesson06.tsx:208-209`、`lesson07.tsx`、`Sim07LgbRegularization.tsx`（`bagging-bug` 预设实测 `0/45`） | **PASS** |
| 5 | EFB 稠密失效反例（LETOR 136 维稠密集仅提速 `1.07x` / `0.49s → 0.46s`） | `lesson06.tsx:119, 287, 359`、`Sim06XgbLgbCore.tsx`（`dense-letor` 预设 `4 → 4 = 1.00x`） | **PASS** |
| 6 | `linear_tree=true` 五大硬约束（尤其悄悄破坏 `monotone_constraints`、不支持 `regression_l1`/CUDA/分布式/`predict_contrib`） | `lesson10.tsx:354-363, 426`、`Sim10ExtrapolationCalibration.tsx:1303-1309`（修复后 `noisy_explosion` 实测 `223.9 vs 44.2`） | **PASS（修复 P1-3 后）** |
| 7 | LightGBM `predict_contrib` 归因加和严格等于 `raw_score`（log-odds / log ŷ），绝非概率 | `lesson09.tsx:234-239, 306-315`、`Sim09ImportanceShap.tsx:1532-1533`、L9 Q3 实算 `sigmoid(-1.386)=20%` | **PASS** |
| 8 | `scale_pos_weight` / `is_unbalance` 互斥且冻结 ROC AUC（精确到小数点后 4 位不动）却摧毁概率校准（ECE/Brier 暴涨） | `lesson10.tsx:180-210, 387-392`、`Sim10ExtrapolationCalibration.tsx`（实测 AUC 死锁 `0.8697`，ECE `0.0249 → 0.3396`） | **PASS** |
| 9 | 时序泄露与多重检验 FWER（`1 - (1-0.05)^100 = 99.41%`）+ ISLP `Smarket` 样本内 vs 时序留出反例 | `lesson08.tsx`、`Sim08TimeSeriesCv.tsx`、`lesson10.tsx:117`（修复 `Smarket` 52.2% 样本区间后一致） | **PASS（修复 P1-2 后）** |
| 10 | SHAP 非因果、独立近似离流形风险、一阶加性摊平非单调交互（Fig. 4A 实证） | `lesson09.tsx:212-241`、`Sim09ImportanceShap.tsx`（修复 Fig. 4A 真实规则 `(0,5,5,2)` 后逻辑彻底闭环） | **PASS（修复 P1-1 后）** |

### 2.3 原文献勘误与关键技术参数逐项校验（§0.3 / Ch. 5）

| 原文献勘误 / 关键技术规格 | 应有正确形式 | 课程实现与复核结果 | 状态 |
| :--- | :--- | :--- | :---: |
| XGBoost 二阶配方法伪目标 | `-g_i / h_i`（修正原论文 p.4 漏写的负号） | `lesson06.tsx:244` 明确标注勘误；`xgbLgbCore.ts` 计算 `w* = -G/(H+λ)` 精确 | **PASS** |
| XGBoost 列块缓存大小 | `B = 2^16 = 65,536`（非 OCR 误印 `216`） | `lesson06.tsx:49` 准确写作 `2^16 = 65,536` | **PASS** |
| LightGBM GOSS 抽样基数、重加权与收敛率 | `|B| = ⌊b·n⌋`、`fact = (1-a)/b`、`O(1/√n)`（修正 `|B|=b|A^c|` 与 `O(√n)`） | `lesson06.tsx:270-272`、`xgbLgbCore.ts:1027, 1041` 精确复现 `1.9600 vs 1.4400` | **PASS** |
| LightGBM 4.x GOSS 启用方式 | `data_sample_strategy=goss`（旧版 `boosting=goss` 已废弃） | 初审遗漏；已补入 `lesson06.tsx:114-116, 275-276` 并引用 `[Doc07-LGBM-Params, L298–L306]` | **PASS（修复 P1-6 后）** |
| LightGBM `max_depth=7` 满二叉树叶数 | `2^7 = 128` 片叶（明确指出官方文档误印 `127` 实为内部节点数） | `lesson07.tsx:49` 准确纠偏并保留官方建议 `70–80` | **PASS** |
| LightGBM 行采样性质与激活门控 | **无放回（without replacement）** 且必须同时满足 `bagging_freq > 0 && bagging_fraction < 1` | `lesson06.tsx:206-209`、`lesson07.tsx`、`lgbRegularizationSandbox.ts` 严格无放回且门控 | **PASS** |
| LightGBM `path_smooth` 硬门槛 | 必须 `min_data_in_leaf >= 2`；公式 `(n·w_leaf + s·w_parent)/(n + s)` | `lesson07.tsx:76, 286`、`Sim07LgbRegularization.tsx:110`、`lgbRegularizationSandbox.ts` 精确校验 `10 → 1.67 / 9.09` | **PASS** |
| L2 默认值跨框架差异 | LightGBM `lambda_l2 = 0.0`（默认关闭） vs XGBoost `reg_lambda = 1.0` | `lesson06.tsx:171-172`、`lesson07.tsx:30, 279, 285` 反复强调 | **PASS** |
| SHAP Eq. (8) 阶乘权重 & Cor. 1 线性截距 | `|S|!(M-|S|-1)!/M!`（修正含 `i` 子集产生 `(-1)!` 的笔误）；`φ_0 = b + Σ w_j E[x_j]` | `lesson09.tsx:283-285, 296-298`、`importanceShap.ts:444-490` 精确无误 | **PASS** |
| SHAP Fig. 4A 病症评分基准函数 | `f(∅)=0, f({F})=5, f({C})=5, f({F,C})=2`，Congestion 无关；LIME `≈ [-1.15, -1.15, -0.05]` | 初审发现误写成 AND 门 `[0,0,2]`（无法解释 LIME 负值且与第 231 行自相矛盾）；已在引擎、UI、课文与单测全链路修复 | **PASS（修复 P1-1 后）** |

---

## 三、全 10 课逐课红队审稿总览

| 课次 | 课程主题 | 公式/符号与勘误 | 前提/边界与反例 | 出处诚实度 | 文案 vs 模拟器实测对账 | 测验核验 (4题/课) | 初审问题 | 复检状态 |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :--- | :---: |
| L01 | 机器学习在学什么与损失函数 | PASS | PASS | PASS | 修复异常点数 `3 → 5` 与 L1 色名 `绿 → 紫` | 4/4 PASS | P2-1, P2-2 | **PASS** |
| L02 | 偏差-方差分解与权衡 | PASS | PASS | PASS | 修复高方差洞察阈值 (`0.08 → 0.03`) 与标题 `50 → 45` | 4/4 PASS | P1-5, P2-3 | **PASS** |
| L03 | 决策树切分、不纯度与剪枝 | PASS | PASS | PASS | 修复不纯度曲线 SVG 顶部刻度 `0.7 → 0.75` | 4/4 PASS | P2-4 | **PASS** |
| L04 | Bagging 与随机森林 | PASS | PASS | PASS | 全部 3 组数据集（回归+分类 `seed=2025`）与 3 组投票预设 100% 吻合 | 4/4 PASS | 无 | **PASS** |
| L05 | 梯度提升 GBDT 残差接力 | PASS | PASS | PASS | 清理 Table 1 多余 `*`；统一 Log-Loss 牛顿步展示为 `−Σg/(Σh+λ)` | 4/4 PASS | P2-5, P2-6 | **PASS** |
| L06 | XGBoost 与 LightGBM 引擎拆解 | PASS | PASS | PASS | 补齐 4.x `data_sample_strategy=goss`、修 JSX 裸反引号、优化 `depth-capped` 初落步 `step 4` | 4/4 PASS | P1-6, P2-7 | **PASS** |
| L07 | 驯服过拟合：LightGBM 正则化沙盒 | PASS | PASS | PASS | 修正 `safe` 预设测试集有限样本波动措辞（避免与 `15.06 < 15.97` 显得矛盾） | 4/4 PASS | P2-8 (并入 P2-7 组详述) | **PASS** |
| L08 | 时间序列防泄露与多重检验 | PASS | PASS | PASS | 3 组时序预设、泄露计数与 `FWER(100,0.05)=99.41%` 100% 吻合 | 4/4 PASS | 无 | **PASS** |
| L09 | 特征重要性陷阱与 SHAP 归因 | 修复后 PASS | PASS | PASS | 根治 Fig. 4A 非单调规则 `(0,5,5,2)` 与默认 Split 排名文案失配 | 4/4 PASS | P1-1, P1-4 | **PASS** |
| L10 | 外推盲区、概率校准与成本决策 | PASS | PASS | 修复后 PASS | 修正 `Smarket` 52.2% 区间归属；修复 `noisy_explosion` 预设不爆炸 Bug | 4/4 PASS | P1-2, P1-3 | **PASS** |

---

## 四、逐项问题取证、根因分析与修复复验清单（共 13 项，100% 已闭环）

### P1 级（重大原著事实、数学模型或模拟器核心预设失配，共 6 项）

#### 【P1-1】`Doc05-SHAP` Fig. 4A 基准函数被错误实现为简单 AND 门 `[0,0,2]`，导致 LIME `−1.15` 失效机制数学矛盾且课文内部自相矛盾
- **位置**：
  - `web/src/courses/ml-tree-models/math/importanceShap.ts:615-635`
  - `web/src/courses/ml-tree-models/components/Sim09ImportanceShap.tsx:982, 1215-1217, 1226, 1236, 1313-1327, 1361-1367`
  - `web/src/courses/ml-tree-models/lessons/lesson09.tsx:165-169, 231, 296`
  - `web/src/courses/ml-tree-models/math/__tests__/part2_modules6to10.test.ts:656-665`
- **红队取证与根因**：
  - 核查 `digests/ml-tree-models/chunks/public_sources_05_lundberg_lee_2017_shap_a4729c/chunk_0002.md:63-67, 96-100, 142-143` 及 `CONTROVERSIES_AND_BOUNDARIES.md:196`，Lundberg & Lee (2017) Fig. 4A 的真实病症评分函数是**非单调交互函数**：$f(\emptyset)=0,\; f(\{F\})=5,\; f(\{C\})=5,\; f(\{F,C\})=2$，鼻塞 $G$ 为无关哑特征；论文中 LIME 实测柱值为 `Fever ≈ -1.15, Cough ≈ -1.15, Congestion ≈ -0.05`。
  - 原实现将其写成了简单 AND 门 `present[0] && present[1] ? 2.0 : 0.0`。**数学上致命之处在于**：在 AND 门 `(0,0,2)` 下，围绕 `(1,1)` 做 1 步局部扰动的局部斜率严格为**正（`+2`）**，LIME 绝不可能给出负归因 `-1.15`！LIME 之所以在原论文中给出 `-1.15`，**恰恰是因为非单调函数在 `(1,1)` 处去掉任一症状会使输出从 `2` 飙升到 `5`（局部负斜率 `-3`）**。同时 `lesson09.tsx:231` 还把原论文真规则错误称作“Fig. 4A 变体”，与第 165 行直接自相矛盾。
- **修复措施**：
  1. 在 `math/importanceShap.ts` 新增导出 `evaluateFig4ASicknessScore` 并更新 `evaluateFeverCoughBenchmark()` 为精确非单调规则 `(0, 5, 5, 2)`；
  2. 全量同步 `lesson09.tsx` 三处描述、`Sim09ImportanceShap.tsx` 标签/说明/洞察文案及论文 LIME 参考值 `[-1.15, -1.15, -0.05]`（同步顺手修正 `Sim09ImportanceShap.tsx:1387` 为 `原版 DeepLIFT`）；
  3. 在 `part2_modules6to10.test.ts` 新增 8 种联盟真值表全枚举回归断言，锁死不再退回 AND 门。
- **复验结果**：`evaluateFig4ASicknessScore` 全 8 联盟严格吻合 `[0,5,5,2]`；`evaluateFeverCoughBenchmark()` 精确输出 `Exact = [1.0, 1.0, 0.0]`、`baseValue = 0.0`、`prediction = 2.0`、`Exact vs Kernel maxAbsDiff = 2.2e-16 < 1e-9`。

#### 【P1-2】`lesson10.tsx:117` 将 ISLP `Smarket` 的 `52.2%` 样本内全集准确率错误归属为 `2001–2004`
- **位置**：`web/src/courses/ml-tree-models/lessons/lesson10.tsx:117`
- **红队取证与根因**：
  - 原文案写作：`ISLP Smarket 2001–2004（52.2%）切到 2005 市场换风格跌至 48.02%`。
  - 核查 `Doc01-ISLP` `chunk_0023.md:29-30, 86-90`（`§4.7.2, p.185–186`）：`52.2%`（`(507+145)/1250 = 0.5216`）是对**全部 2001–2005 年 1,250 个交易日做样本内全量拟合**得到的乐观训练准确率，而非 2001–2004；切分 2001–2004 训练、2005（252 天）时序留出测试后才跌至 `48.02%`（`(77+44)/252`）。且 `lesson08.tsx:43` 准确写明了“全样本（2001–2005）”，构成跨课事实冲突。
- **修复措施**：更正 `lesson10.tsx:117` 为 `ISLP Smarket 全样本 2001–2005 样本内拟合（52.2%）切到严格时序留出（2001–2004 训 → 2005 测）跌至 48.02%`。
- **复验结果**：与 `Doc01-ISLP` §4.7.2、`CONTROVERSIES_AND_BOUNDARIES.md:123` 及 `lesson08.tsx:43` 100% 统一。

#### 【P1-3】`Sim10ExtrapolationCalibration.tsx` 预设「高噪边界斜率爆炸（`linear_tree` 翻车反例！）」在默认 `seed = 42` 下根本不爆炸，反而击败标准 GBDT 两倍
- **位置**：`web/src/courses/ml-tree-models/components/Sim10ExtrapolationCalibration.tsx:45-51, 129-145, 942`
- **红队取证与根因**：
  - 程序化运行 `runExtrapolationComparison` 复现默认 `extrapSeed = 42` 时发现：点击预设 `'noisy_explosion'`（`slope=1.4, nonlinearity=1.2, noiseStd=3.0, linearLambda=0.001`）输出 `OUT treeMse = 45.17`，而 **`OUT linearTreeMse = 22.89`**（`rightSlope = +2.24`，`linExploded = false`）！用户按照 `lesson10.tsx:248` 与 `Sim10:1094` 引导点击“翻车反例”按钮，却看见 `linear_tree` 把标准树按在地上打，并且下方洞察框反而弹出“平顶截断一目了然…`linear_tree` 救场”！
  - 此外，在预设 `'nonlinear_trend'`（`noiseStd = 0.5, nonlinearity = 3.0`）下，因 `3·sin(x)` 在右边界 `x=10` 处局部斜率为负导致 `linExploded = true`，原 `buildExtrapInsight` 优先进入 `if (linExploded)` 分支，错误将其归咎于“高噪声（σ = 0.5）被噪声带偏”，且遮蔽了该预设本应展示的“区间内树赢 OLS / 区间外树输 OLS”主叙事。
- **修复措施**：
  1. 将默认 `extrapSeed` 从 `42` 调整为经多组种子验证的 `43`；
  2. 重构 `buildExtrapInsight` 分支顺序与条件判断：`linExploded && noiseStd >= 1.5` 触发高噪爆炸叙事；强非线性反转先展示“区间内树胜 OLS / 区间外 OLS 胜树”并诚实补充低噪声下局部波谷弯曲同样能带歪 `linear_tree` 斜率。
  3. 在 `part2_modules6to10.test.ts` 新增 `Sim10 default seed=43` 三预设联合回归单测。
- **复验结果**（程序化实测 `seed = 43`）：
  - `clean_trend`：IN(`tree=0.05 < ols=0.16`)，OUT(`tree=64.4`, `linTree=4.2`, `ols=0.2`) → **精准触发平顶 vs 救场**；
  - `noisy_explosion`：OUT(`tree=44.2`, **`linTree=223.9`**, `rightSlope=-2.12`, **超标准树 5.1×**) → **一键触发高噪翻车爆炸**；
  - `nonlinear_trend`：IN(`tree=0.10 << ols=4.01`)，OUT(`tree=38.0 >> ols=5.6`, `linTree=99.0`) → **精准触发区间内/外大反转**。

#### 【P1-4】`lesson09.tsx` 与 `Sim09ImportanceShap.tsx` 宣称默认深树预设下纯随机噪声在 Split 榜“爬上榜首”，与真实 GBDT 引擎输出失配且引导文案给出自相矛盾操作指令
- **位置**：
  - `web/src/courses/ml-tree-models/components/Sim09ImportanceShap.tsx:167-169, 802-804`
  - `web/src/courses/ml-tree-models/lessons/lesson09.tsx:191`
- **红队取证与根因**：
  - 程序化运行默认 `overfit_trap`（`maxDepth=7, nTrees=22, nNoiseFeatures=2, regularized=false, seed=42`）实际输出：
    - `topBySplit = continuous_signal (31.4%, 460 splits)`，`weak_signal (29.4%, 430)`，`high_card_noise_1 (20.2%, 295)`，`high_card_noise_2 (17.5%, 256)`，`binary_signal (1.5%, 22)`；
    - 两列纯白噪声合计窃走 **`37.7%`** 分裂（4 列洪流达 **`51.5%`**），单列噪声分裂数是全表最强信号 `binary_signal`（OOS Permutation `65.1%` 榜首）的 **13.4 倍**，但单列噪声本身排第 3 而非第 1。
  - 更严重的是 `Sim09ImportanceShap.tsx:168` 在 `topNoiseBeatBinary` 分支硬编码输出 `"试着把树深度拉到 7 并关闭正则，看看噪声如何进一步爬上榜首！"`——此时默认状态**本身就已经是 `maxDepth=7` 且无正则**！
- **修复措施**：
  1. 同步修正 `lesson09.tsx:191` 与 `Sim09ImportanceShap.tsx:802-804` 导语，精确描述真实数学现象（`binary_signal` 在 Split 榜近乎垫底，而纯白噪声单列切分超其十倍、合计窃走近四成至过半分裂，OOS Permutation 一秒打回原形）；
  2. 将 `Sim09ImportanceShap.tsx:168` 提示改为动态条件分支：仅当 `maxDepth < 7 || regularized` 时提示拉深关正则，已处于深树无正则态时改引导切换「浅树 + 正则约束」或调至 4 列噪声洪流。
- **复验结果**：默认状态及全部 3 组预设下文案、指标卡与条形图 100% 吻合。

#### 【P1-5】`Sim02BiasVariance.tsx:92` 高方差洞察阈值硬编码 `Var > 0.08`，导致多项式模式下预设「死记硬背高方差（过拟合）」被错判为「黄金平衡区」
- **位置**：`web/src/courses/ml-tree-models/components/Sim02BiasVariance.tsx:92`
- **红队取证与根因**：
  - 程序化运行 `runBiasVarianceDecomposition` 在默认 `sine_quad`、`nTrain=30, nRounds=45, noiseStd=0.35, seed=101` 下：
    - `d=1` (`high_bias`)：`Bias² = 0.1649, Var = 0.0070`
    - `d=3` (`sweet_spot`)：`Bias² = 0.0047, Var = 0.0114`
    - `d=10` (`high_variance`)：`Bias² = 0.0008, Var = 0.0386`（方差是偏差平方的 **48 倍**，占可约误差 **98%**！）
    - 甚至拉到滑块上限 `d=12`：`Var = 0.0495 < 0.08`！
  - 因为第 92 行要求 `res.variance > 0.08`，多项式模式下 `【高方差主导 · 手抖像筛糠】` **全程不可达**，点击「死记硬背高方差（过拟合）」反而显示 `【黄金平衡区 · 误差逼近噪声极限】`！
- **修复措施**：将第 92 行阈值修正为 `res.variance > res.biasSquared * 2.2 && (res.variance > 0.03 || res.variance > res.irreducibleError * 0.25)`，并在 `part1_modules1to5.test.ts` 增加 `Sim02 poly presets` 三区分离回归单测。
- **复验结果**：`poly` 下 `d=1`（高偏差）、`d=3`（黄金平衡，`Var=0.0114 < 0.03`）、`d=10`（高方差，`Var=0.0386 > 0.03`）与 `knn` 下 `K=22` / `K=5` (`0.0233`) / `K=1` (`0.1247`) 全部精准命中对应诊断文案！

#### 【P1-6】`lesson06.tsx` 遗漏 LightGBM 4.x 破坏性参数变更 `data_sample_strategy=goss`（废弃 `boosting=goss`）
- **位置**：`web/src/courses/ml-tree-models/lessons/lesson06.tsx:103-116, 275-276`
- **红队取证与根因**：`MASTER_KNOWLEDGE_BASE.md` §0.3 与 `CONTROVERSIES_AND_BOUNDARIES.md` Ch. 5 均将其列为 LightGBM 4.x 必考实盘避坑项，但初审扫描 `lesson06.tsx` 发现未提及该参数迁移，易导致学习者在 LightGBM 4.x 中沿用已废弃的 `boosting=goss`。
- **修复措施**：在 `lesson06.tsx` GOSS 边界框补充第 3 条「LightGBM 4.x 实盘参数迁移提醒」，并同步补充到 GOSS `rigorousBasis` 卡片及 `[Doc07-LGBM-Params, L298–L306]` 引用。
- **复验结果**：参数名、互斥关系与文档行号精确吻合 `Doc07-LGBM-Params`。

---

### P2 级（内部文案自相矛盾、图例色值/刻度/步进错位及格式笔误，共 7 项）

| 编号 | 位置 | 问题实证 | 修复方案与复验 |
| :---: | :--- | :--- | :--- |
| **P2-1** | `components/Sim01ModelComplexity.tsx:91` | 洞察文案写作 `L1 绿虚线`，而 SVG 路径（L577）与图例（L634）实际以**紫色 `#6d28d9`** 渲染 L1（绿色 `#0f766e` 为真实曲线 `f(x)`） | 修正为 `L1 紫虚线`，与 SVG/图例 100% 统一 |
| **P2-2** | `lessons/lesson01.tsx:11, 121` | 导语与步骤说 `三个异常点` / `3 个异常点`，但 Sim01 `outlier_shock` 预设（`nTrain=32, outlierFraction=0.15`）实际生成 `5` 个异常点（`Sim01:314` 亦明确显示 `5 个异常点`） | 修正为 `几个异常点`（副标题）与 `5 个异常点`（步骤 3），程序化复验 `outliers = 5` 一致 |
| **P2-3** | `lessons/lesson02.tsx:86` | 二级标题写 `在 50 个平行宇宙里`，紧接着第 88 行与 `Sim02:109` 实际均为 **`45 个平行宇宙`** | 统一标题为 `在 45 个平行宇宙里`（注：L2 Q4 第 272 行的“50 个平行宇宙”为独立虚拟测验题干，保持不变） |
| **P2-4** | `components/Sim03DecisionTree2D.tsx:982-984` | 不纯度凹性 SVG 的 `mapY(v)` 纵轴满量程为 `0..0.75`（L176），但顶部 `pad.top + 8` 处硬编码标成 `0.7` | 修正顶部刻度标注为精确满量程 `0.75` |
| **P2-5** | `lessons/lesson05.tsx:206` & `components/Sim05GbdtStepper.tsx:107, 180` | ① `lesson05.tsx:206` 表格残余未加脚注解释的 `M* = 19*`（原论文 PDF p.14 实印为 `19`）；② `Sim05:107, 180` 将 Log-Loss 牛顿叶值写作 `−Σg / Σh`，而组件 L278 实际传参 `lambda: 0.5` 且 L1254 写作 `−Σg / (Σh + λ)` | ① 移除多余星号 `19* → 19`；② 统一 L107/L180 为 `−Σg / (Σh + λ)` |
| **P2-6** | `lessons/lesson06.tsx:100` & `components/Sim06XgbLgbCore.tsx:49, 74-82, 535` | ① `lesson06.tsx:100` JSX 文本中漏写裸 Markdown 反引号 `` `-26.5%` `` 会被原样渲染；② 点击 Sim06 预设 `depth-capped`（`max_depth=3`）默认跳至第 5 步（终点），此时 Level-wise 与 Leaf-wise 均已填满全部 6 叶且目标持平（`-78186.0`），用户看不到两者的分裂顺序差异（程序化逐歩追踪发现第 4 步明显分叉：`-74637.6 vs -77955.8`） | ① 修正为 `<code>−26.5%</code>`；② 给 `GrowthPreset` 新增可选 `initialStep`，`depth-capped` 默认落点设为第 4 步，一键呈现限深下仍按 Leaf-wise 选叶分叉 |
| **P2-7** | `components/Sim07LgbRegularization.tsx:122` | `safe` 预设下真实测试 MSE 为 `15.06`（最佳 `15.04`），因有限测试集（`nTest=220`）随机起伏略低于理论噪声地板 `Var(ε) = 15.97`，而第 122 行措辞为绝对化的“测试误差永远不可能跌破噪声地板”，与上方指标卡同屏显得矛盾 | 修正为统计严谨表述：`在期望意义上测试误差不可能低于不可约噪声地板 Var(ε)（有限测试集上偶尔会有轻微随机起伏），能紧贴地板就是天花板！` |

---

## 五、修复后自动化验证与回归测试结果

1. **Vitest 单元测试（含新增 2 组回归测试 + Fig. 4A 全真值表断言）**：
   ```bash
   cd web && npx vitest run src/courses/ml-tree-models
   # ✓ src/courses/ml-tree-models/math/__tests__/part1_modules1to5.test.ts (24 tests)
   # ✓ src/courses/ml-tree-models/math/__tests__/part2_modules6to10.test.ts (19 tests)
   # Test Files  2 passed (2) | Tests  43 passed (43)
   ```
2. **TypeScript 全量静态类型检查**：
   ```bash
   cd web && npx tsc --noEmit
   # Exit code 0 (0 errors)
   ```
3. **40/40 测验题数值与逻辑核验**：
   - L2 Q4 (`0.04+0.36+0.10=0.50`)、L3 Q2 (Heart RestECG Gini gain `0.0655` vs Misclass gain `0.0000`)、L4 Q4 (ISLP Ex.5 平均概率 `0.45` vs 硬投票 `6/10`)、L5 Q3 (`|1-2.1|^2=1.21`)、L6 Q1 (`-(-6)/(2+4)=+1.0`)、L6 Q3 (GOSS `1.9600 vs 1.4400`)、L7 Q3 (`path_smooth: 10 → 1.67 / 9.09`)、L8 Q4 (`1-0.95^100=99.41%`)、L9 Q2 (`max(5,4,0) → [3,2,0]`)、L9 Q3 (`sigmoid(-1.386)=20%, sigmoid(0)=50%`)、L10 Q4 (`t*=1/(1+9)=0.10`) 及全部 40 题 `correctIndex` 与 `wrongFeedback` 经逐一核算 **40/40 全部正确**。
4. **目录隔离与洁净度复查**：
   - 仅编辑了 `web/src/courses/ml-tree-models/` 内文件并新建本审稿报告 `reviews/ml-tree-models/01_fact_check.md`，未改动任何共享壳层、注册表、知识底稿或其他课程目录。

---

## 六、Round 1 红队签字结论

- **最终评级**：**PASS（全部 13 项初审问题均已根治并通过自动化与程序化复验）**
- **流转建议**：`ml-tree-models` 课程已通过专业红队事实、公式、原文献勘误、来源诚实度及“文案 vs 真实引擎输出”一致性核查，准予移交 **Round 2 零基础读者试读审稿（`02_pedagogy_review.md`）**。
