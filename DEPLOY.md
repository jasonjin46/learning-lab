# Learning Lab 部署指南

本平台采用纯静态构建（`base: './'`）与 Hash 路由，不依赖任何后端服务器或数据库，学习进度、闯关记录与错题本全部保存在浏览器本地（并支持 JSON 导出跨设备同步）。

---

## 方式一：GitHub Pages（公开仓库 · 零运维免费）

仓库已内置 [.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml)，推送到 `main` 分支后自动执行测试、构建与发布。

### 第 1 步：推送代码到公开仓库 `main` 分支

> GitHub 免费账号仅对 **Public（公开）** 仓库免费开放 GitHub Pages。本仓库的 `.gitignore` 已默认排除本地大型 PDF/EPUB 电子书原件，仅托管课程网页与精读底稿。

```bash
git add -A
git commit -m "feat: Learning Lab 8-course interactive academy"
git branch -M main
git remote add origin https://github.com/<你的用户名>/<你的仓库名>.git
git push -u origin main
```

### 第 2 步：开启 GitHub Actions 发布源

1. 打开 GitHub 仓库 → **Settings → Pages**。
2. 在 **Build and deployment → Source** 下拉框中选择 **GitHub Actions**。
3. 前往顶部 **Actions** 标签页，等待（或手动点击 **Run workflow** 触发）`Deploy Learning Lab to GitHub Pages` 完成即可访问 `https://<你的用户名>.github.io/<你的仓库名>/`。

### 第 3 步：后续自动更新

此后每次修改课程或新增新课，直接 `git push origin main`，流水线会自动在 `web/` 中执行 `npm ci` → `npm test` → `npm run build`，全部通过后约 1 分钟自动更新线上书架。

---

## 方式二：Cloudflare Pages / Vercel（私有仓库 · 免费）

如果希望将源码仓库保持为 **Private（私有）**，可直接将仓库关联至 **Cloudflare Pages** 或 **Vercel** 免费版，填写以下 3 项构建配置即可自动部署：

| 配置项 | 值 |
|:--|:--|
| **Root Directory（根目录）** | `web` |
| **Build Command（构建命令）** | `npm run build` |
| **Output Directory（输出目录）** | `dist` |

---

## 附：本地生产预览

推送前在本地提前验证测试、构建产物与 PWA 清单：

```bash
cd web && npm test && npm run build && npm run preview
```
