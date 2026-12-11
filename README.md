# Nox 个人网站（基于 AstroPaper）

Nox｜AI 自动化实测 的个人站。基于 [AstroPaper](https://github.com/satnaing/astro-paper)（MIT），已改成中文界面、Nox 品牌、GitHub Pages 自动部署。

## 上线前必改（全局搜索替换）

| 占位符 | 换成 | 出现在 |
| --- | --- | --- |

| `YOUR_X_HANDLE` | 你的 X 用户名（不带 @） | `astro-paper.config.ts`、`src/content/pages/about.md` |

## 部署到 GitHub Pages（约 5 分钟）

1. 在 GitHub 新建**公开**仓库，名字必须是 `你的用户名.github.io`
2. 把本目录推上去（分支 `main`）：
   ```bash
   git init && git add -A && git commit -m "init"
   git branch -M main
   git remote add origin https://github.com/你的用户名/你的用户名.github.io.git
   git push -u origin main
   ```
3. 仓库 **Settings › Pages › Build and deployment › Source** 选 **GitHub Actions**
4. 等 **Actions** 里的 `Deploy to GitHub Pages` 跑完（1～2 分钟），访问 `https://你的用户名.github.io`

> 想用自己的域名：Settings › Pages › Custom domain 填域名，同时把 `astro-paper.config.ts` 里的 `url` 改成该域名。

## 写文章

在 `src/content/posts/` 新建 `xxx.md`，开头写：

```yaml
---
author: Nox
pubDatetime: 2026-12-11T08:00:00Z
title: 文章标题
slug: xxx
featured: false
draft: false
tags:
  - 标签
description: 一句话摘要（用于搜索结果和分享）
---
```

push 到 main 后自动发布。`draft: true` 不会发布，`featured: true` 会出现在首页「精选」。

## 本地预览

```bash
pnpm install
pnpm dev        # http://localhost:4321
pnpm build      # 产物在 dist/
```

## 改了什么（相对原模板）

- 界面全部中文（`src/i18n/lang/zh-CN.ts`），时区 Asia/Shanghai
- 首页、关于页改成 Nox 内容；社交链接：GitHub、X、Telegram 群；首页引导去 Kit 订阅
- 示例文章删掉，换成 3 篇：开张文、Cloudflare 进阶指南、GitHub 个人主页指南
- 分享图 `public/default-og.jpg` 和 `favicon.svg` 换成 Nox 版
- 关掉动态 OG 图（原模板字体不含中文，标题会变方块）并删除 `/og.png` 路由
- 关掉「编辑本页」按钮
- 新增 `.github/workflows/deploy.yml`（官方 withastro/action@v6）
