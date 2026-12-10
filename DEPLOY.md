# Learning Lab 零运维部署指南（GitHub Pages）

本平台采用纯静态构建（`base: './'`），不依赖任何后端服务器或数据库，学习进度与错题记录全部保存在浏览器本地（并支持 JSON 导出跨设备同步）。按照以下 **3 步** 即可上线你的个人线上互动书架：

---

## 第 1 步：在 GitHub 新建仓库并推送到 `main` 分支

在 GitHub 创建一个新仓库（例如 `learning-lab`），然后在本地项目根目录运行：

```bash
git init
git add .
git commit -m "feat: Learning Lab V2 bookshelf and 30 interactive lessons"
git branch -M main
git remote add origin https://github.com/<你的用户名>/<你的仓库名>.git
git push -u origin main
```

---

## 第 2 步：开启 GitHub Actions 自动发布

1. 打开你的 GitHub 仓库页面，点击顶部 **Settings** → 左侧 **Pages**。
2. 在 **Build and deployment** → **Source** 下拉框中，选择 **GitHub Actions**。
3. 仓库内已配置 `.github/workflows/deploy-pages.yml`，无需手动填写任何构建脚本。

---

## 第 3 步：自动测试、构建与更新上线

1. 以后每次在本地修改课程或新增笔记，只需执行：
   ```bash
   git add .
   git commit -m "update: courses"
   git push origin main
   ```
2. GitHub Actions 会自动在 `web/` 中运行 `npm ci` → `npm test` → `npm run build`，全部通过后自动发布到 GitHub Pages（可在仓库 **Actions** 标签页查看实时部署进度与访问链接）。

### 附：本地生产预览命令

推送前如果想在本地提前验证构建产物与 PWA 清单：

```bash
cd web && npm test && npm run build && npm run preview
```
