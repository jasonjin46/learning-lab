<p align="center">
  <img src="web/public/icons/icon.svg" width="84" alt="Learning Lab">
</p>

<h1 align="center">Learning Lab · 个人互动学院</h1>

<p align="center">
  <strong>把厚重的原著与论文，变成直观易懂的专栏图解与精选互动课程</strong><br>
  一手原文 100% 通读拆块 → 知识母本与反例边界 → 多维度静态 SVG 图解 + 精选纯 TS 数学模拟器
</p>

<p align="center">
  <a href="https://jasonjin46.github.io/learning-lab/"><img alt="online" src="https://img.shields.io/badge/Online-GitHub%20Pages-1d4ed8?style=flat-square&logo=githubpages&logoColor=white"></a>
  <img alt="courses" src="https://img.shields.io/badge/Courses-8%20门课%20·%2080%20课时-0f766e?style=flat-square">
  <img alt="coverage" src="https://img.shields.io/badge/Source%20Coverage-74%20份文献%20·%20100%25-2a6049?style=flat-square">
  <img alt="react" src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=111">
  <img alt="typescript" src="https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white">
  <img alt="vite" src="https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white">
  <img alt="vitest" src="https://img.shields.io/badge/Vitest-422%20passed-6E9F18?style=flat-square&logo=vitest&logoColor=white">
</p>

<p align="center">
  <a href="#简介">简介</a> ·
  <a href="#为什么是-learning-lab">为什么是 Learning Lab</a> ·
  <a href="#课程一览">课程一览</a> ·
  <a href="#本地运行">本地运行</a>
</p>

---

> 每一门课都建立在**逐块 100% 通读一手原著、学术原论文与官方规范**的底稿之上——采用「**图解优先、按需互动**」架构：结构、流程与实证对比用多张主题自适应静态 SVG 图解一眼讲透，非线性与动态机制精选纯数学互动模拟器上手验证，背面随时可展开查阅严格公式、前提假设、失效边界与原书页码出处。

## 简介

在线直接打开：**[https://jasonjin46.github.io/learning-lab/](https://jasonjin46.github.io/learning-lab/)**（纯静态运行，支持手机 / iPad Safari「添加到主屏幕」作为 PWA 全屏使用）。

| ① 完整底稿 | ② 图解优先 × 精选纯数学引擎 | ③ 精选闯关与情景测验 |
|:--|:--|:--|
| 先对原始教材、论文、交易所/央行规范做无损拆块与 100% 覆盖核验，产出知识母本与跨文献分歧边界报告 | 全站 80 课中 48 节以 97 张双主题静态 SVG 图解直观呈现，32 节核心非线性/动态课时配纯 TS 数学互动模拟器，422 项 `vitest` 单测校验精度与 SVG 几何零重叠 | 每课配备高含金量真实案例、情景直觉测验与可折叠文献出处；32 节精选互动课配备量化目标闯关任务（`ChallengeCard`） |

## 为什么是 Learning Lab

- **来源诚实，绝不以偏概全。** 只有完整落盘并通过脚本校验 100% 逐块覆盖的文献才列为已通读来源；未入库的版权教材一律在各课 `MISSING_SOURCES.md` 如实声明。
- **零造假模拟。** 期权 Black-Scholes-Merton 精度对齐学术基准 ≥ 6 位小数、Put-Call Parity 误差 `< 1e-11`、Cboe VIX 精确复现官方基准；树模型、凯利公式、有效前沿、Self-Attention 全部真算。
- **反洗脑边界意识。** 每门课独立配备 `CONTROVERSIES_AND_BOUNDARIES.md`，专门拆解经典公式在真实市场与工程中的失效条件与常见误区。
- **纯静态零运维。** 零后端、零数据库、零外部字体依赖；学习进度、闯关记录与错题本存在本地 `localStorage`，支持 JSON 一键导出/导入跨设备备份。

## 课程一览

共 **8 门旗舰课 / 80 课时（48 节多图图解 + 32 节精选互动模拟）**，覆盖 **74 份完整一手文献 / 767 个无损分块（100.0% 覆盖核验）**：

| 课程 | 核心主题与图解 / 互动 | 精读底稿 |
|:--|:--|:--|
| **01 · 货币、利率与经济机器** | 商业银行放贷造钱、收益率曲线倒挂、SVB 久期挤兑 | [知识库](digests/money-rates-macro/MASTER_KNOWLEDGE_BASE.md) |
| **02 · 普通人长期投资与资产配置 101** | 复利与费率吞噬、马科维茨有效前沿、全天候与 4% 法则 | [知识库](digests/investing-and-allocation/MASTER_KNOWLEDGE_BASE.md) |
| **03 · 看懂财报与公司估值 101** | 奶茶店三表联动、杜邦 ROE、DCF 折现与 M-Score 排雷 | [知识库](digests/financial-statements-101/MASTER_KNOWLEDGE_BASE.md) |
| **04 · 概率、贝叶斯与反直觉决策** | 基础率谬误、贝叶斯更新、辛普森悖论、多臂老虎机与博弈 | [知识库](digests/probability-bayesian/MASTER_KNOWLEDGE_BASE.md) |
| **05 · 量化交易与统计直觉** | 多重检验 DSR/PBO、凯利仓位、波动率目标与永续强平 | [知识库](digests/quant-intuition/MASTER_KNOWLEDGE_BASE.md) |
| **06 · 期权与非线性收益** | CRR 二叉树、BSM 五旋钮、IV Crush、铁鹰拼装与 Delta 对冲 | [知识库](digests/options-intuition/MASTER_KNOWLEDGE_BASE.md) |
| **07 · 机器学习与树模型直觉** | 分裂增益、XGBoost 二阶梯度、Leaf-wise 与 SHAP 归因 | [知识库](digests/ml-tree-models/MASTER_KNOWLEDGE_BASE.md) |
| **08 · 大模型与 AI Agent 底层直觉** | BPE 分词、Self-Attention、采样温度、KV-Cache、RAG 与 ReAct | [知识库](digests/llm-and-agents/MASTER_KNOWLEDGE_BASE.md) |

## 本地运行

```bash
cd web && npm install && npm run dev
```

单测与部署见 `cd web && npm test` 及 [DEPLOY.md](DEPLOY.md)。
