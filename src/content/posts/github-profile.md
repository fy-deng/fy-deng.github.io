---
author: Nox
pubDatetime: 2026-12-11T07:05:00Z
title: GitHub 个人主页配置指南
featured: true
draft: false
tags:
  - github
  - 建站
description: 资料栏、Profile README、自动更新的数据卡片、贪吃蛇动画和 Pinned，从空白页到一张像样的名片。
---

> 版本 v1.0.0 · 2026-12-11 · 以 GitHub 当前英文界面为准，菜单名保留英文原文
> 规则以 docs.github.com 为准（2026-12-11 核对）

---

## 读前说明

**主页由三块组成**，从上到下依次配置：

| 区域 | 在哪改 | 作用 |
| --- | --- | --- |
| 左侧资料栏 | 头像 › **Settings › Public profile** | 头像、名字、简介、地区、社交链接 |
| 中间 README | 一个和用户名同名的公开仓库 | 自我介绍、技术栈、数据卡片 |
| Pinned 置顶 | 个人主页 › **Customize your pins** | 最多 6 个代表作 |

**先想清楚一件事：要不要实名。** GitHub 的名字不要求和真实身份一致。做副业、匿名运营的话，名字、头像、地区、邮箱都用和其他平台一致的品牌身份，别混用真名。

---

## 一、左侧资料栏：5 分钟搞定

路径：右上角头像 › **Settings** › 默认就是 **Public profile** 页面。

| 字段 | 建议 | 限制 |
| --- | --- | --- |
| **Profile Picture** | 正方形，和其他平台同一张头像 | 点 **Edit › Upload a photo...** 后裁剪 |
| **Name** | 品牌名或昵称 | 必填，其他都选填 |
| **Bio** | 一句话说清你做什么 | **最多 160 个字符** |
| **Pronouns** | 可留空 | — |
| **Location** | 写到城市或国家即可，匿名可写 Earth | 可勾选 **Display current local time** 显示本地时间 |
| **Social accounts** | 网站、X、博客等 | **最多 4 个链接**，填完整 URL |

改完点 **Update profile**。

**Bio 写法示例**

```
Building small automation tools · Automation / Self-hosting / Cloudflare
```

### 设置状态（Status）

右上角头像 › **Set status**

- **What's happening**：如「Open to freelance」「Shipping v2」
- 可选 emoji
- 勾 **Busy** 表示暂时没空
- **Expiration**：设置自动过期，免得半年后还挂着「本周上线」
- **Visible to**：不选组织就是公开

### 邮箱隐私（强烈建议）

**Settings › Emails**，勾选 **Keep my email addresses private**。之后网页上的操作会用 `ID+用户名@users.noreply.github.com` 代替真实邮箱。

本地 git 也改成这个地址，否则你的真实邮箱会写进每一个公开提交里：

```bash
git config --global user.email "12345678+yourname@users.noreply.github.com"
```

（地址在 Emails 页面那个勾选项下方能看到，复制即可。）

---

## 二、Profile README：主页的核心

### 2.1 生效条件（缺一不可）

1. 仓库名**和用户名完全一致**（用户名 `octocat` → 仓库名 `octocat`）
2. 仓库是 **Public**
3. 根目录有 `README.md`
4. README 不是空文件

### 2.2 创建步骤

1. 右上角 **+** › **New repository**
2. **Repository name** 填你的用户名（GitHub 会提示这是一个特殊仓库）
3. 选 **Public**
4. **Add README** 打开
5. **Create repository**
6. 右侧栏上方点 **Edit README** 开始编辑

> 2020 年 7 月之前就建过同名仓库的，不会自动显示，进仓库点 **Share to profile**。

**想临时隐藏 README**：把仓库改成 Private 就行，比删文件安全。

### 2.3 一份能直接用的模板

把 `yourname`、链接、技术栈换成你自己的：

````markdown
### Hi, I'm Nox 👋

我做一些让人少干活的小工具：自动化脚本、自托管服务、网站部署。

- 🔭 正在做：一些自动化小工具
- 🌱 在学：Linux 运维、Cloudflare Workers
- 📫 联系：[个人网站](https://example.com)

#### 技术栈

![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Linux](https://img.shields.io/badge/Linux-FCC624?logo=linux&logoColor=black)
![Cloudflare](https://img.shields.io/badge/Cloudflare-F38020?logo=cloudflare&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)

#### 数据

![Stats](./profile/stats.svg)
![Top Languages](./profile/top-langs.svg)
````

徽章来自 shields.io，格式是 `https://img.shields.io/badge/文字-颜色?logo=图标名`，图标名在 simpleicons.org 搜。

### 2.4 写 README 的几条原则

- **第一屏说清楚三件事**：你是谁、在做什么、怎么联系你
- **少即是多**：动图、卡片、徽章堆满一屏，加载慢还显得乱。数据卡片挑 1～2 个
- **链接要能点开**：上线前逐个点一遍
- **别放会过期的东西**：「本周在做 X」三个月后很尴尬，用 Status 代替

---

## 三、数据卡片：用 Action 生成，别再引用公共服务

### 3.1 为什么不直接贴那串 vercel 链接

很多旧教程让你贴 `github-readme-stats.vercel.app/api?username=xxx`。原项目 **anuraghazra/github-readme-stats 已停止维护**，公共实例经常因为限流显示「Something went wrong」。

官方给的替代方案有两个：
- **GitHub Stats Extended**（`stats-organization/github-stats-extended`）：继任项目，可用其公共实例或自己部署
- **GitHub Readme Stats Action**（`stats-organization/github-readme-stats-action`）：**推荐**，每天在你自己的仓库里生成 SVG，不依赖外部服务

### 3.2 配置 Action（推荐做法）

在你的同名仓库里新建文件 `.github/workflows/update-cards.yml`：

```yaml
name: Update README cards

on:
  schedule:
    - cron: "0 0 * * *"   # 每天 UTC 0 点，即北京时间 8 点
  workflow_dispatch:       # 允许手动触发

jobs:
  build:
    runs-on: ubuntu-latest
    permissions:
      contents: write
    steps:
      - uses: actions/checkout@v7

      - name: Generate stats card
        uses: stats-organization/github-readme-stats-action@v2
        with:
          card: stats
          options: username=${{ github.repository_owner }}&show_icons=true&hide_rank=true
          path: profile/stats.svg
          token: ${{ secrets.GITHUB_TOKEN }}

      - name: Generate top languages card
        uses: stats-organization/github-readme-stats-action@v2
        with:
          card: top-langs
          options: username=${{ github.repository_owner }}&layout=compact&langs_count=6
          path: profile/top-langs.svg
          token: ${{ secrets.GITHUB_TOKEN }}

      - name: Commit cards
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add profile/*.svg
          git commit -m "Update README cards" || exit 0
          git push
```

提交后：仓库 › **Actions** › 选这个工作流 › **Run workflow** 手动跑一次，`profile/` 目录下就会出现两个 SVG。

**可用卡片类型**：`stats`、`top-langs`、`pin`、`wakatime`、`gist`

**想统计私有仓库**：先想清楚值不值得。默认的 `GITHUB_TOKEN` 只能看公开数据；经典 PAT 的 `repo` 权限范围很宽，不建议只为一张数据卡片长期开着。确有需要时，优先核对卡片项目当前文档支持的最小权限方式，专用 Token 设短过期，只存进仓库 **Settings › Secrets and variables › Actions**，并定期轮换。

⚠️ Token 只存进 Secrets，绝不写进 yml 或 README。

### 3.3 贪吃蛇动画（可选）

把贡献格子变成贪吃蛇动画，用 `Platane/snk`。在同一个 workflow 的 steps 里、`Commit cards` 之前加：

```yaml
      - name: Generate snake
        uses: Platane/snk/svg-only@v3
        with:
          github_user_name: ${{ github.repository_owner }}
          outputs: |
            profile/snake.svg
            profile/snake-dark.svg?palette=github-dark
```

并把提交那步的 `git add profile/*.svg` 保持不变（已包含）。

README 里用这段，自动适配深色/浅色模式：

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./profile/snake-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="./profile/snake.svg" />
  <img alt="snake" src="./profile/snake.svg" />
</picture>
```

> 同样的 `<picture>` 写法也能给数据卡片做深浅两套配色。

---

## 四、Pinned：最多 6 个代表作

路径：右上角头像 › **Your profile** › 「Popular repositories」或「Pinned」区域右上角 **Customize your pins**

- 仓库和 Gist **合计最多 6 个**
- 可拖动右上角把手调整顺序
- **Save pins** 保存

**挑选原则**

1. 有完整 README 的（一句话说明 + 截图 + 怎么用）
2. 能体现你想被找到的方向，而不是练习作业
3. 每个仓库都填好 **About**（仓库页右侧齿轮）：描述、网站链接、Topics 标签
4. 数量凑不满 6 个就别凑，4 个好的胜过 6 个空壳

---

## 五、进阶：个人网站 username.github.io

想要一个独立的个人网站（而不只是主页 README），可以建一个名为 `用户名.github.io` 的公开仓库，开启 GitHub Pages 后就是你的免费网站。

已经有自己的网站（比如部署在 Cloudflare 上）的话，**不需要再建**，在资料栏 Social accounts 或 README 里放网站链接即可，避免两个站点内容不一致。

---

## 六、上线前自查清单

- [ ] 头像、名字、Bio 和其他平台的品牌身份一致
- [ ] Bio 不超过 160 字符，一眼看懂你做什么
- [ ] **Keep my email addresses private** 已勾选，本地 git 邮箱已改成 noreply 地址
- [ ] 同名仓库是 Public，README 非空，主页已显示
- [ ] README 第一屏有：你是谁、做什么、怎么联系
- [ ] 数据卡片由 Action 生成，手动跑过一次且图片正常显示
- [ ] 没有 Token、真实手机号、住址出现在任何公开文件里
- [ ] Pinned 选好且每个仓库都有 About 和 README
- [ ] 所有链接都点过一遍能打开
- [ ] 用无痕窗口打开自己的主页看一眼（这才是别人看到的样子）

---

## 附：常见问题

**README 不显示？** 逐条对照第二节的 4 个条件，最常见是仓库名大小写或拼写不一致、仓库是 Private。

**卡片显示 Something went wrong？** 多半是 GitHub API 限流。用 Action 方案时去 **Actions** 看日志，把 `fail_on_error: true` 加到 `with:` 下可以让失败直接报错而不是生成错误卡片。

**Action 跑了但图片没更新？** 浏览器和 GitHub 的图片缓存有延迟，等几分钟或强制刷新。确认 workflow 有 `permissions: contents: write`。

数据来源：docs.github.com（Managing your profile README、Personalize your profile、Pinning items to your profile）、stats-organization/github-readme-stats-action、Platane/snk 仓库说明，2026-12-11 核对。
