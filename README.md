<p align="center">
  <img src="web/public/icons/icon.svg" width="84" alt="Learning Lab">
</p>

<h1 align="center">Learning Lab · 个人互动学院</h1>

<p align="center">
  <strong>把厚重的原著与论文，变成一拖滑块就顿悟的互动实验室</strong><br>
  一手原文 100% 通读拆块 → 知识母本与反例边界 → 纯 TS 数学引擎 → 互动实验与闯关
</p>

<p align="center">
  <a href="https://jasonjin46.github.io/learning-lab/"><img alt="online" src="https://img.shields.io/badge/Online-GitHub%20Pages-1d4ed8?style=flat-square&logo=githubpages&logoColor=white"></a>
  <img alt="courses" src="https://img.shields.io/badge/Courses-8%20门课%20·%2080%20节实验-0f766e?style=flat-square">
  <img alt="coverage" src="https://img.shields.io/badge/Source%20Coverage-74%20份文献%20·%20100%25-2a6049?style=flat-square">
  <img alt="react" src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=111">
  <img alt="typescript" src="https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white">
  <img alt="vite" src="https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white">
  <img alt="vitest" src="https://img.shields.io/badge/Vitest-419%20passed-6E9F18?style=flat-square&logo=vitest&logoColor=white">
</p>

<p align="center">
  <a href="#简介">简介</a> ·
  <a href="#课程一览">课程一览</a> ·
  <a href="#平台功能">平台功能</a> ·
  <a href="#内容生产与校验流程">内容流程</a> ·
  <a href="#快速开始">快速开始</a> ·
  <a href="#测试与校验">测试与校验</a> ·
  <a href="#部署">部署</a> ·
  <a href="#项目结构">项目结构</a>
</p>

---

> 每一门课都建立在**逐块 100% 通读一手原著、学术原论文与官方规范**的底稿之上——正面用大白话和真实数学驱动的互动模拟器建立直觉，背面随时可展开查阅严格公式、前提假设、失效边界与原书页码出处。

## 简介

在线直接打开：**[https://jasonjin46.github.io/learning-lab/](https://jasonjin46.github.io/learning-lab/)**（纯静态运行，支持手机 / iPad Safari「添加到主屏幕」作为 PWA 全屏使用）。

| ① 完整底稿 | ② 纯数学引擎 | ③ 引导式闯关 |
|:--|:--|:--|
| 先对原始教材、论文、交易所/央行规范做无损拆块与 100% 覆盖核验，产出知识母本与跨文献分歧边界报告 | 全部曲线、定价、收益与分布均由纯 TypeScript 模块实时计算，配 419 项 `vitest` 单元测试校验精度，绝不硬编码假动画 | 每节课配备真实历史翻车案例、可动手调参的引导式闯关挑战（`ChallengeCard`）与情景直觉测验 |

## 为什么是 Learning Lab

- **来源诚实，绝不以偏概全。** 只有完整落盘并通过脚本校验 100% 逐块覆盖的文献才列为已通读来源；未入库的版权教材一律在各课 `MISSING_SOURCES.md` 如实声明。
- **零造假模拟。** 期权 Black-Scholes-Merton 精度对齐学术基准 ≥ 6 位小数、Put-Call Parity 误差 `< 1e-11`、Cboe VIX 精确复现官方基准；树模型、凯利公式、有效前沿、Self-Attention 全部真算。
- **反洗脑边界意识。** 每门课独立配备 `CONTROVERSIES_AND_BOUNDARIES.md`，专门拆解经典公式在真实市场与工程中的失效条件与常见误区。
- **纯静态零运维。** 零后端、零数据库、零外部字体依赖；学习进度、闯关记录与错题本存在本地 `localStorage`，支持 JSON 一键导出/导入跨设备备份。

## 课程一览

共 **8 门旗舰课 / 80 节互动实验课**，覆盖 **74 份完整一手文献 / 767 个无损分块（100.0% 覆盖核验）**：

| 序号 | 课程 | 难度 | 分类 | 一手文献 / 分块 | 代表互动实验 | 知识底稿 |
|:-:|:--|:-:|:-:|:--|:--|:--|
| `01` | **货币、利率与经济机器** | 101 基础地基 | 宏观与货币 | 6 份 · 133 块 | 商业银行放贷造钱、收益率曲线倒挂、SVB 久期挤兑 | [知识库](digests/money-rates-macro/MASTER_KNOWLEDGE_BASE.md) |
| `02` | **普通人长期投资与资产配置 101** | 101 基础地基 | 投资与资产配置 | 15 份 · 41 块 | 复利与费率吞噬、马科维茨有效前沿、桥水全天候、4% 退休法则 | [知识库](digests/investing-and-allocation/MASTER_KNOWLEDGE_BASE.md) |
| `03` | **看懂财报与公司估值 101** | 101 基础地基 | 财务与估值 | 7 份 · 248 块 | 奶茶店三表联动、杜邦 ROE 拆解、DCF 终值敏感性、M-Score 排雷 | [知识库](digests/financial-statements-101/MASTER_KNOWLEDGE_BASE.md) |
| `04` | **概率、贝叶斯与反直觉决策** | 101 基础地基 | 概率与决策 | 7 份 · 119 块 | 万人点阵基础率、步进贝叶斯更新、辛普森悖论、多臂老虎机、重复囚徒困境 | [知识库](digests/probability-bayesian/MASTER_KNOWLEDGE_BASE.md) |
| `05` | **量化交易与统计直觉** | 201 核心实战 | 量化与风控 | 11 份 · 46 块 | 多重检验 DSR / PBO 过拟合、凯利仓位、波动率目标、永续资金费率与强平 | [知识库](digests/quant-intuition/MASTER_KNOWLEDGE_BASE.md) |
| `06` | **期权与非线性收益** | 301 硬核进阶 | 衍生品与波动率 | 11 份 · 55 块 | CRR 二叉树复制、BSM 五旋钮收敛、财报夜 IV Crush、多腿铁鹰拼装、动态 Delta 对冲 | [知识库](digests/options-intuition/MASTER_KNOWLEDGE_BASE.md) |
| `07` | **机器学习与树模型直觉** | 301 硬核进阶 | 机器学习 | 8 份 · 90 块 | 分裂增益可视化、XGBoost 二阶梯度、Leaf-wise vs Level-wise、SHAP 归因 | [知识库](digests/ml-tree-models/MASTER_KNOWLEDGE_BASE.md) |
| `08` | **大模型与 AI Agent 底层直觉** | 201 核心实战 | 大模型与 AI Agent | 9 份 · 35 块 | BPE 分词、Self-Attention 矩阵、Temperature/Top-P、KV-Cache、Lost in the Middle、ReAct 状态机 | [知识库](digests/llm-and-agents/MASTER_KNOWLEDGE_BASE.md) |

## 平台功能

| 模块 | 能力 |
|:--|:--|
| **书架与学习路线** | 支持「学习路线图 / 书架卡片」双视图切换，按难度（101 / 201 / 301）与领域分类筛选，置顶显示「继续上次阅读」与总进度 |
| **全局概念检索** | 顶栏按钮或 `Cmd + K` / `Ctrl + K` 唤出全局检索（已收录 524 条课程、课时、核心概念与严谨出处），点击直达对应课时 |
| **引导式闯关挑战** | 每节模拟器内嵌实时判定闯关卡片（`ChallengeCard`），未达标给方向提示，达成目标即时解锁直觉总结并累计通关进度 |
| **错题重刷室** | 自动归集所有课程做错的情景测验题，支持逐题重做、查看直觉解析，答对后自动移出错题本 |
| **护眼双主题与三端适配** | 温暖纸张亮色 / 低眩光暗色双主题持久化切换；适配桌面 `1440px`、iPad `768px` 与手机 `390px` 触控交互 |
| **离线与跨设备同步** | Hash 路由刷新零 404；PWA 清单支持添加到手机/iPad 主屏幕；顶栏一键导出 / 导入 JSON 备份迁移进度 |

## 内容生产与校验流程

```mermaid
%%{init: {"flowchart": {"rankSpacing": 36, "nodeSpacing": 18}}}%%
flowchart LR
    S["一手原著 / 论文<br/>sources/&lt;slug&gt;/"]
    I["无损拆块与台账<br/>ingest_source.py"]
    D["100% 逐块精读 + 母本<br/>digests/&lt;slug&gt;/"]
    G["覆盖率硬门禁<br/>verify_coverage.py"]
    M["纯 TS 数学引擎 + 单测<br/>math/ &amp; vitest"]
    U["互动实验与闯关<br/>components/ &amp; lessons/"]
    R["三重审稿与三端 QA<br/>reviews/&lt;slug&gt;/"]
    P["纯静态构建上线<br/>GitHub Pages"]

    S --> I --> D --> G --> M --> U --> R --> P
```

## 快速开始

### 环境要求

| 项 | 要求 |
|:--|:--|
| Node.js | **20 / 22+**（搭配 `npm` 运行前端构建与 `vitest`） |
| Python | **3.11+**（搭配 `uv`，仅在运行文献拆块与覆盖率校验脚本时需要） |

### 本地启动互动学院

```bash
cd web
npm install
npm run dev
```

打开终端提示的本地地址（默认 `http://127.0.0.1:5173`）即可浏览全部 8 门课。如需本地体验生产构建产物：

```bash
cd web
npm run build
npm run preview
```

## 测试与校验

### 前端数学引擎与渲染单测

```bash
cd web
npm test        # 28 个测试文件 · 419 项单测（含全部 80 课 SSR 渲染冒烟）
npm run build   # TypeScript 类型检查 + Vite 纯静态构建
```

### 原著覆盖率与三审闭环核验

```bash
# 校验单门课（加 --full 同时核查知识母本、分歧边界报告与三轮审稿记录）
uv run scripts/verify_coverage.py options-intuition --full

# 无损拆块新课程的一手资料
uv run scripts/ingest_source.py <course-slug>
```

## 部署

本项目默认采用 `base: './'` 纯静态构建与 Hash 路由，已内置 GitHub Actions 自动部署流水线（[.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml)）：每次推送到 `main` 分支后自动运行单测、构建并发布至 GitHub Pages。

详细步骤（含 GitHub Pages 与 Cloudflare Pages / Vercel 私有仓库部署方案）见 [DEPLOY.md](DEPLOY.md)。

## 项目结构

```text
learning-lab/
├── .github/workflows/
│   └── deploy-pages.yml         # 自动测试、构建与 GitHub Pages 部署
├── scripts/
│   ├── ingest_source.py         # 文献无损拆块与 SHA-256 台账登记
│   └── verify_coverage.py       # 100% 覆盖率与审稿产物核验脚本
├── sources/<course-slug>/       # 公开权威文献与缺失书目声明（大体积 PDF/EPUB 默认不入库）
├── digests/<course-slug>/       # 逐块精读底稿、MASTER_KNOWLEDGE_BASE 与分歧边界报告
├── reviews/<course-slug>/       # 专业核查、教学法试读与三端浏览器验收报告
├── web/                         # Vite + React 19 + TypeScript + Vitest 互动学院应用
│   ├── public/                  # PWA manifest 与矢量图标
│   └── src/
│       ├── shell/               # 书架首页、Hash 路由、Cmd+K 检索、错题室、主题与进度备份
│       └── courses/
│           ├── registry.ts      # 插件化课程自动扫描注册表
│           └── <course-slug>/   # 各课独立数学引擎、单测、模拟器与课时内容
└── DEPLOY.md                    # 静态站点部署说明
```
