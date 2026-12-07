# Learning Lab（个人互动学院）

一个专门用来存放你所有深度学习主题的统一项目。每门课包含两套完整产出：
1. **100% 全本通读底稿**（`digests/<课程名>/`）：不跳读、不抽读、不以偏概全，逐章逐块吃透完整书籍与完整报告，附带原书页码出处与观点分歧梳理。
2. **互动网页课程**（`web/`）：用通俗大白话 + 真实数学驱动的交互模拟器 + 情景小测验，让你像玩实验一样建立直觉。

## 怎么开始一门新课？

### 第 1 步：放完整资料（强烈推荐）
把你想让 AI 吃透的**完整 PDF / EPUB 电子书、完整论文、完整行业报告或 Markdown 文档**放进对应目录，例如第一门课：
- `sources/quant-intuition/`

*(如果没有现成版权电子书，AI 也可以先帮你完整下载公开的权威论文 PDF 与官方完整文档落盘到该目录，同样走 100% 通读门禁。)*

### 第 2 步：一键校验覆盖率门禁（由 AI 自动执行，你也可随时自查）
```bash
# 无损拆块并生成覆盖率台账
uv run scripts/ingest_source.py quant-intuition

# 检查是否 100% 通读完毕、零遗漏
uv run scripts/verify_coverage.py quant-intuition
```

### 第 3 步：复制提示词开跑通宵任务
- 第一门《量化与交易直觉》专用过夜提示词：`prompts/01_overnight_quant_course.md`
- 以后想学任何新主题的通用模板：`prompts/00_new_course_template.md`

建议在把本目录（`/Users/jason/Developer/learning-lab`）设为工作区后，新开对话使用 **`/teamwork`**（多角色并行，最烧 token、审稿打磨最深）或 **`/goal`**（通宵死磕到底）粘贴提示词启动。

### 第 4 步：醒来后打开网页开始学
```bash
cd web
npm run dev
```
然后在浏览器打开提示的本地地址即可。
