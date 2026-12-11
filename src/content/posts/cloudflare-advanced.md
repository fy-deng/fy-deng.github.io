---
author: Nox
pubDatetime: 2026-12-11T06:30:00Z
title: Cloudflare 进阶使用指南（新版英文后台）
featured: true
draft: false
tags:
  - cloudflare
  - 自托管
description: SSL 回源、Rules、缓存、Security、Tunnel、Workers/R2 免费额度，一篇讲清。
---

> 版本 v1.0.0 · 2026-12-11 · 以 Cloudflare 新版英文后台（统一导航、新版 Security 面板）为准
> 菜单名保留英文原文，方便你在后台直接对照。额度与功能以 developers.cloudflare.com 为准（2026-12-11 核对）
>
> 口径说明：本文是按官方文档做的资料整理，不是逐项实测记录；Tunnel、Workers/R2、Email Routing、Turnstile 等章节未标注亲测的，都只代表文档口径。文中的源站配置是通用示例，上线前请在自己的环境验证。

---

## 读前说明

**适合谁**：已经把域名接入 Cloudflare、DNS 解析正常、网站能打开，想继续把安全、缓存、回源、自动化做扎实的人。

**不讲什么**：注册账号、添加站点、改 NS 这些入门步骤。

**新版后台的三个变化，先认清楚**

| 变化 | 以前 | 现在 |
| --- | --- | --- |
| 规则入口 | 每类规则各有一个页面 | 站点内 **Rules › Overview** 一个页面看全部规则，**Create rule** 再选类型 |
| 安全面板 | WAF、Bots、Page Shield 等 8 个产品入口 | **Security** 下只剩 **Overview / Analytics / Web assets / Security rules / Settings** 五项 |
| Zero Trust | 单独的 Zero Trust 后台 | 2026-10-12 起并入主导航；Tunnel 在账号级 **Networking › Tunnels** |

> 新版 Security 面板是单向迁移：点过 **Try new dashboard** 就回不去旧版。本文全部按新版写。

**两个层级别搞混**

- **账号级**（Account）：进账号首页就能看到，例如 Workers & Pages、Networking › Tunnels、Compute › Email Service、Turnstile。
- **站点级**（Zone）：先在 **Domains** 里点进具体域名，才看得到 DNS、SSL/TLS、Rules、Caching、Security。

---

## 一、SSL/TLS：先把回源加密做对

很多「重定向循环」「526 错误」都出在这一步。

### 1.1 选对加密模式

路径：站点 › **SSL/TLS › Overview**

| 模式 | 访客→CF | CF→源站 | 什么时候用 |
| --- | --- | --- | --- |
| Off | HTTP | HTTP | 别用 |
| Flexible | HTTPS | **HTTP** | 源站完全没有证书时临时用，容易和源站的 HTTPS 跳转打成死循环 |
| Full | HTTPS | HTTPS，不验证书 | 源站是自签证书 |
| **Full (strict)** | HTTPS | HTTPS，验证书 | **推荐**。源站用 Let's Encrypt 或 Cloudflare Origin CA |
| Strict (SSL-Only Origin Pull) | 任意 | 永远 HTTPS + 验证 | 想强制回源全走 HTTPS |

新站点默认是 **Automatic SSL/TLS**：Cloudflare 会扫描源站，自动往更安全的模式升级（先 1% 流量试，再按 10% 递增），但**永远不会自动降级**。证书过期它不会帮你退回 Full，网站会直接报错。想自己掌控就切到 **Custom SSL/TLS**。

### 1.2 用 Origin CA 证书（免费、最长 15 年）

适合源站只接受 Cloudflare 代理流量的情况（橙色云朵）。

1. 站点 › **SSL/TLS › Origin Server**
2. **Origin Certificates** 标签 › **Create Certificate**
3. 选 **Generate private key and CSR with Cloudflare**，密钥类型 RSA 或 ECC 都行
4. 主机名默认已含 `example.com` 和 `*.example.com`
5. 选有效期 › **Create**
6. Key Format 选 **PEM**（Nginx、Apache 用这个）
7. 把 **Origin Certificate** 和 **Private Key** 分别存成两个文件。**私钥关掉页面就再也看不到了**

Nginx 配置示例：

```nginx
server {
    listen 443 ssl;
    server_name example.com;

    ssl_certificate     /etc/nginx/certs/origin.pem;
    ssl_certificate_key /etc/nginx/certs/origin.key;
}
```

装好后回到 **SSL/TLS › Overview** 选 **Full (strict)**。

⚠️ 两个坑：
- Origin CA 证书**只被 Cloudflare 信任**。一旦你暂停 Cloudflare 或把云朵改成灰色，访客浏览器会报证书错误。
- Cloudflare **不会发到期提醒**，自己在日历里记一下。

### 1.3 只让 Cloudflare 访问源站：Authenticated Origin Pulls

即使源站 IP 泄露，别人直连也会被拒。前提：加密模式至少 Full。

1. 下载 Cloudflare 的 AOP 证书（文档里叫 `authenticated_origin_pull_ca.pem`，**不是** Origin CA 证书），放到源站，例如 `/etc/nginx/certs/cloudflare.crt`
2. Nginx 先设为可选，观察日志：

```nginx
ssl_verify_client optional;
ssl_client_certificate /etc/nginx/certs/cloudflare.crt;
```

3. 站点 › **SSL/TLS › Origin Server › Authenticated Origin Pulls** 标签 › **Global** 打开
4. 确认网站正常后，把 `optional` 改成 `on`，`nginx -s reload`
5. 用 `curl -k https://源站IP -H "Host: example.com"` 测，应该失败

> Global 用的是所有 Cloudflare 账号共用的证书，只能证明「请求来自 Cloudflare」，不能证明「来自你的账号」。要更严格，用 **Zone-level** 上传你自己的证书。

---

## 二、Rules：不改源站代码，在边缘改流量

所有规则都要求 DNS 记录是**橙色云朵（Proxied）**。灰色云朵的记录规则不生效。

统一入口：站点 › **Rules › Overview** › **Create rule** › 选类型。页面里能看到所有规则的执行顺序，还有 **Rules simulator** 可以模拟测试。

### 2.1 Redirect Rules：替代旧的 Page Rules 跳转

**场景 A：裸域跳 www（或反过来）**

- **Create rule › Redirect Rule**
- When incoming requests match：`Hostname` equals `example.com`
- Then：Dynamic，表达式 `concat("https://www.example.com", http.request.uri.path)`
- Status code：301
- 勾选 **Preserve query string**

**场景 B：改版后旧链接跳新链接**

- 匹配：`URI Path` equals `/old-page/`
- Static，URL `https://example.com/new-page/`，301

> 跳转规则大量（几百上千条）时用 **Bulk Redirects**，在账号级配置一个列表即可。

### 2.2 Origin Rules：改回源端口和主机名

这是解决「源站跑在非标准端口」的正规办法。

**场景：源站 Nginx 监听 8443，但不想让访客 URL 里出现端口**

- **Create rule › Origin Rule**
- 匹配：`Hostname` equals `example.com`
- Set origin parameters › **Destination Port** › Rewrite to `8443`
- **Deploy**

这样访客始终访问 `https://example.com/`，Cloudflare 在后台连源站的 8443。

⚠️ 源站自己生成的跳转（比如 Nginx 对某个目录路径补尾部斜杠）可能把端口带进 `Location` 头，访客就会看到 `:8443`。在 Nginx 里加：

```nginx
absolute_redirect off;
port_in_redirect  off;
```

### 2.3 Configuration Rules：给某些路径单独改设置

例子：后台目录关掉 Rocket Loader、某个子域名单独用 Full 模式。

- **Create rule › Configuration Rule**
- 匹配：`URI Path` starts with `/admin/`
- 选你要覆盖的设置（如 Rocket Loader Off、Security Level 等）

### 2.4 Transform Rules：改 URL 和请求头/响应头

**加安全响应头**（Response Header Transform Rule）：

| 操作 | 头 | 值 |
| --- | --- | --- |
| Set static | `X-Content-Type-Options` | `nosniff` |
| Set static | `Referrer-Policy` | `strict-origin-when-cross-origin` |
| Set static | `X-Frame-Options` | `SAMEORIGIN` |
| Remove | `Server` | — |

> 移除 `Server` 头只能藏住经过 Cloudflare 的响应头。源站错误页正文里的 Nginx 版本号还得在 Nginx 里用 `server_tokens off;` 关掉。

### 2.5 自定义错误页：免费版要在源站做

Cloudflare 的 **Custom Errors**（Error Pages 和 Custom Error Rules）**只对付费版开放**，免费版是 0 条。所以 404 页面要在源站配置：

```nginx
server_tokens off;
error_page 404 /404.html;
location = /404.html { internal; }
```

Astro、Hugo 这类静态站构建后通常会生成 `404.html`，指向它即可。

---

## 三、Caching：让静态站几乎不回源

### 3.1 Cache Rules

路径：站点 › **Caching › Cache Rules** › **Create rule**

**规则 1：带哈希的静态资源长期缓存**

适用于 Astro 的 `/_astro/`、Vite 的 `/assets/` 等文件名带哈希的目录。

- 匹配：`URI Path` starts with `/_astro/`
- Cache eligibility：**Eligible for cache**
- Edge TTL：Ignore cache-control header，设 1 个月
- Browser TTL：1 个月

**规则 2：后台和接口不缓存**

- 匹配：`URI Path` starts with `/admin/` 或 `/api/`
- Cache eligibility：**Bypass cache**

规则可以用 **Place at** 调整顺序，越往后的规则越能覆盖前面的设置。

### 3.2 HTML 要不要缓存

静态站可以缓存 HTML，但每次部署后一定要清缓存，否则访客看到旧页面。

- 手动：站点 › **Caching › Configuration** › **Purge Cache**（可按 URL 或全部清除）
- 自动：部署脚本里调 API（见第七节）

拿不准就先只缓存 `/_astro/` 这类带哈希的资源，HTML 交给源站，最安全。

---

## 四、Security：新版五个入口怎么用

### 4.1 Security › Settings：一键开关

路径：站点 › **Security › Settings**，按威胁类型筛选。

- 筛选 **Bot traffic** › 打开 **Bot fight mode**（免费）
  - ⚠️ 它会挑战疑似机器人的请求，可能误伤你自己的 API 客户端、监控脚本或 RSS 阅读器
  - Bot Fight Mode **不能用 WAF 规则跳过**，误伤严重只能关掉
- 同页还能开 **Block AI bots**，阻止 AI 爬虫抓取

### 4.2 Security › Security rules：自定义规则

路径：站点 › **Security › Security rules** › **Create rule** › **Custom rules**

免费版：**5 条自定义规则**，不支持正则，不支持 Log 动作。

**实用规则 1：保护后台登录**

```
(http.request.uri.path contains "/wp-login.php") or
(http.request.uri.path contains "/xmlrpc.php")
```
动作：**Block**（不是 WordPress 站点的，这条能挡掉大量扫描）

**实用规则 2：挡掉常见扫描路径**

```
(http.request.uri.path contains "/.env") or
(http.request.uri.path contains "/.git") or
(http.request.uri.path contains "/phpmyadmin")
```
动作：**Block**

**实用规则 3：只对某个国家/地区开放后台**

```
(http.request.uri.path starts_with "/admin/" and ip.src.country ne "CN")
```
动作：**Managed Challenge**

> 免费版没有 Log 动作。新规则先用 **Managed Challenge** 跑一两天，在 **Security › Analytics › Events** 看误伤情况，再改成 **Block**。

### 4.3 Rate limiting rules：限速

同一个 **Create rule** 菜单下选 **Rate limiting rules**。

免费版限制很紧：**1 条规则**，只能按 **Path** 匹配，按 **IP** 计数，统计周期和封禁时长都只有 **10 秒**。

适合用来防表单刷提交：

- 匹配：`URI Path` equals `/api/contact`
- 同一 IP 10 秒内超过 5 次 › Block 10 秒

### 4.4 Security › Analytics：看谁在打你

被挑战或拦截的请求都在 **Events** 标签里，**Service** 字段会写明是哪条规则或 Bot Fight Mode 触发的。新规则上线后来这里看一眼。

---

## 五、Cloudflare Tunnel：源站不暴露 IP、不开端口

适合家里的 NAS、没有公网 IP 的机器，或想把 VPS 的 80/443 全部关掉。

### 5.1 创建隧道

1. 账号级 › **Networking › Tunnels** › **Create a tunnel**
2. 起个名字 › **Create Tunnel**
3. 选操作系统，复制安装命令，在源站上运行（会装 `cloudflared` 并带上令牌）
4. 状态变成已连接后 › **Continue**

> 源站防火墙需要能出站访问 Cloudflare 的 **7844** 端口。

### 5.2 发布应用

1. 在隧道详情 › **Routes** 标签 › **Add route** › **Published application**
2. 子域名填 `app`，Domain 选你的域名
3. **Service URL** 填本机服务地址，例如 `http://localhost:8080`
4. **Add route**

隧道会自动建好 DNS 记录。之后源站可以关掉所有入站端口。

⚠️ 注意：
- 多级子域名（如 `a.b.example.com`）需要额外买 Advanced Certificate，免费版就用一级子域名。
- 路径路由（Path）只转发、不改写路径，需要改写请配合 Transform Rules 或本地反代。
- 想限制谁能访问，再加一个 **Access** 应用（邮箱验证码登录等）。

---

## 六、开发者平台：Workers、Pages、R2

### 6.1 免费额度（2026-12-11 核对）

| 产品 | 免费额度 |
| --- | --- |
| Workers 请求 | 每天 100,000 次，每次 10 ms CPU |
| Workers 静态资源请求 | 免费且不限量 |
| Workers KV | 每天读 100,000 次、写 1,000 次，存储 1 GB |
| D1 数据库 | 每天读 500 万行、写 10 万行，存储 5 GB |
| R2 对象存储 | 每月 10 GB 存储，100 万次写类操作，1000 万次读类操作，**出口流量免费** |

> R2 标准存储超出部分将于 2027-01-01 调价到 $0.0185 / GB-月，免费额度部分不受影响。
> 免费额度按 UTC 00:00 每天重置，也就是北京时间早上 8 点。

### 6.2 部署静态站：Pages 还是 Workers

路径：账号级 › **Workers & Pages** › **Create application**

- 官方现在建议**新的 Git 项目用 Workers Builds**（Workers + 静态资源），自动识别框架、支持预览链接。
- 老的 **Pages** 仍可用：页面底部选 **Continue to Pages** › **Import an existing Git repository**。
- ⚠️ Pages 选了 Git 集成后**不能再改成 Direct Upload**。

Astro 站点：构建命令 `npm run build`，输出目录 `dist`。

### 6.3 一个实用 Worker：给整站加安全头

```js
export default {
  async fetch(request, env, ctx) {
    const resp = await fetch(request);
    const r = new Response(resp.body, resp);
    r.headers.set("X-Content-Type-Options", "nosniff");
    r.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    r.headers.delete("Server");
    return r;
  },
};
```

在 Worker › **Settings** › **Domains & Routes** 绑定 `example.com/*`。
（同样效果用 Transform Rules 也能做，而且不占 Workers 请求额度，优先用规则。）

---

## 七、自动化：API Token 和部署后清缓存

### 7.1 创建最小权限的 Token

新版后台路径（二选一，看你的界面）：
- **My Profile › API Tokens**
- 或右上角头像 › **Settings** › **User settings › API credentials › API tokens**

步骤：
1. **Create token**
2. 选模板或 **Start from scratch**
3. 权限只给需要的，例如只清缓存：`Zone › Cache Purge › Purge`，资源选具体的一个域名
4. 可选：设过期时间、限制来源 IP（填你的服务器 IP）
5. **Continue to summary** › **Create token**
6. **Token 只显示一次**，立刻存进密码管理器。新格式以 `cfut_` 开头

验证：

```bash
curl "https://api.cloudflare.com/client/v4/user/tokens/verify" \
  --header "Authorization: Bearer $CF_API_TOKEN"
```

### 7.2 部署脚本最后一步：清缓存

```bash
curl -X POST "https://api.cloudflare.com/client/v4/zones/$ZONE_ID/purge_cache" \
  --header "Authorization: Bearer $CF_API_TOKEN" \
  --header "Content-Type: application/json" \
  --data '{"purge_everything":true}'
```

`ZONE_ID` 在站点 **Overview** 页面右侧栏能找到。

⚠️ Token 不要写进代码仓库，用环境变量或 CI 的 Secret。

---

## 八、邮件与表单

### 8.1 Email Routing：免费的域名邮箱转发

把 `hi@example.com` 转发到你的 Gmail、QQ 邮箱。前提是 DNS 在 Cloudflare。

1. 账号级 › **Compute › Email Service › Email Routing** › **Onboard Domain**
2. 选域名，确认自动添加的 MX、SPF、DKIM 记录 › **Done**
3. **Destination Addresses** 添加你的收件邮箱，去邮箱点验证
4. 回到域名 › **Routing Rules** › **Create routing rule**：`hi` › Send to an email › 你的邮箱

⚠️ 域名已有其他服务商的 MX 记录时会报错 `2008`，要先按官方迁移流程处理。
⚠️ 测试时用**另一个邮箱**发信，有些邮箱会丢弃「看起来是自己发给自己」的邮件。

### 8.2 Turnstile：替代验证码

账号级 › **Turnstile** › 创建 Widget，拿到 **Sitekey**（放前端）和 **Secret key**（放后端）。

关键点：
- **必须在服务器端调用 Siteverify 校验**，只放前端组件等于没装
- Token 5 分钟过期，只能用一次
- Widget 创建时选的区域以后不能改
- Turnstile 不要求网站走 Cloudflare 代理，任何网站都能用
- 面向中国大陆访客有单独的接入说明，上线前看一下官方 **Turnstile in China** 页面

---

## 九、上线前自查清单

- [ ] SSL/TLS 模式是 **Full (strict)**，源站证书有效
- [ ] 所有需要规则生效的 DNS 记录是橙色云朵
- [ ] 访问 `http://` 自动跳 `https://`（**SSL/TLS › Edge Certificates › Always Use HTTPS**）
- [ ] 不带斜杠的 URL 跳转后**不出现端口号**
- [ ] 访问不存在的页面，显示你预期的错误页，页面里不暴露服务器版本号
- [ ] 静态资源命中缓存：响应头里 `cf-cache-status: HIT`
- [ ] Security rules 至少挡掉 `/.env`、`/.git` 等扫描路径
- [ ] 部署脚本最后会自动清缓存
- [ ] API Token 是最小权限，没进代码仓库
- [ ] Origin CA 证书到期日记在日历里

---

## 附：免费版关键上限速查

| 功能 | 免费版 |
| --- | --- |
| Security custom rules | 5 条，无正则 |
| Rate limiting rules | 1 条，周期 10 秒，只按 IP 计数 |
| Custom Errors | 不可用 |
| Origin CA 证书 | 可用 |
| Bot Fight Mode | 可用，不可被规则跳过 |
| Workers | 10 万次请求/天 |
| R2 | 10 GB/月，出口免费 |

数据来源：developers.cloudflare.com 各产品文档页（2026-12-11 核对）。Cloudflare 更新频繁，界面名称若有出入，以后台搜索框搜英文名为准。
