<p align="center">
  <img src="web/public/icons/icon.svg" width="76" alt="Learning Lab">
</p>

<h1 align="center">Learning Lab · 个人互动学院</h1>

<p align="center">
  <strong>把一手原著与论文，变成一拖滑块就顿悟的互动实验室</strong>
</p>

<p align="center">
  <a href="https://jasonjin46.github.io/learning-lab/"><img alt="online" src="https://img.shields.io/badge/在线访问-GitHub%20Pages-1d4ed8?style=flat-square&logo=githubpages&logoColor=white"></a>
  <img alt="courses" src="https://img.shields.io/badge/8%20门课-80%20节互动实验-0f766e?style=flat-square">
  <img alt="stack" src="https://img.shields.io/badge/React%2019-TypeScript%20·%20Vite-3178C6?style=flat-square">
</p>

> 全部课程均基于一手教材、学术论文与官方规范完整精读构建，底层由纯 TypeScript 数学引擎驱动；支持亮/暗双主题、`Cmd+K` 全局检索、错题重刷及手机 Safari「添加到主屏幕」。
>
> 在线地址：**https://jasonjin46.github.io/learning-lab/**

## 课程一览

| 课程 | 核心主题与互动实验 | 精读底稿 |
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
