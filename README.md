# MyBlogAboutWeb

一个已经完成线上部署的个人博客项目，展示机器人、视觉与嵌入式 AI 相关内容。

当前线上架构：

- 浏览器打开的页面是 `Vue 3 + Vite` 构建出的前端
- `Express` 同时提供 API，并托管这份前端构建结果，部署在 `Render`
- 数据库存储在 `Supabase`

页面外观和文案沿用原来的静态页。Vue 负责路由和挂载；每个页面的样式与交互脚本仍是原来的那一份。地址栏里的路径（`/`、`/projects`、`/project/:id` 等）由 Express 返回同一份 `index.html`，并按路径写入 description、Open Graph 和 canonical，方便搜索引擎抓取。

## 架构图

```mermaid
flowchart TD
    U[用户 / 浏览器 / 手机]
    GH[GitHub Repository]
    RE[Render: Express + Vue 构建]
    DB[(Supabase)]

    U --> RE
    RE -->|页面 HTML + 静态资源| U
    RE -->|/api| DB

    GH -->|自动部署| RE
```

## 请求链路

```mermaid
sequenceDiagram
    participant User as 用户
    participant Express as Render Express
    participant Vue as Vue 页面
    participant Supabase as Supabase 数据库

    User->>Express: 打开 /projects 或 /project/:id
    Express-->>User: 带标题和 OG 的 index.html
    User->>Vue: 浏览器启动对应页面
    Vue->>Express: 请求 /api/projects
    Express->>Supabase: 查询 / 新增 / 更新 / 删除
    Supabase-->>Express: 返回数据
    Express-->>Vue: 返回 JSON
    Vue-->>User: 渲染页面
```

## 项目说明

这个项目最初使用本地 `projects.json` 作为数据源，现已切换为 `Supabase` 数据库，支持线上读取、创建、编辑和删除项目内容。

页面包含：

- 首页
- 项目列表页
- 项目详情页
- 在线留言页（联系页）
- 后台登录页
- 后台管理页

## 项目结构

```text
MyBlog/
├── server.js              Express API，并托管前端构建结果
├── package.json
├── Dockerfile             Node 22，构建 frontend 后启动 server.js
├── .env.example
├── data/
│   ├── projects.json      启动时补种公开项目，不覆盖已有正文
│   └── projects-import.csv
├── public/                图标、收款码等仍可由 Express 直接提供
└── frontend/
    ├── index.html         Vite 入口；Express 按路由改写 meta
    ├── package.json
    └── src/
        ├── main.js
        ├── App.vue
        ├── router.js
        └── pages/         各页面的模板、样式和原来的页面脚本
```

## 技术栈

- `Vue 3`（Composition API）+ `Vue Router` + `Vite`
- `Express`
- `Supabase`
- `Render`（Node 22）

## 页面路由

- `/`：博客首页
- `/welcome`：登录 / 注册（登录和注册表单不会同时出现）
- `/projects`：项目列表页（瀑布流卡片 + 关键词搜索 + 按关键词自动分类的标签筛选）
- `/project/:id`：项目详情页
- `/forum`：论坛页（登录用户发表文章 / 帖子并互相讨论）
- `/space`：个人空间（用户自己的写作器，保存草稿或发布到论坛）
- `/u/:username`：用户公开主页（头像 + 自我介绍 + 创作统计 + 关注 + TA 已发布的文章）
- `/messages`：私信（与站内用户一对一收发消息）
- `/pets`：电子宠物（登录后领养，按稀有度随机分配 6 个系列之一并养成）
- `/contact`：在线留言页（访客可直接给站长发消息）
- `/admin`：点击概览数字可筛选项目草稿、有效会员、未来 7 天内到期的会员或待回复帖子。论坛统计范围为最多 200 篇已发布帖子，置顶优先。续费按每月 30 天计算，从当前时间和原到期时间中较晚的一项开始。
- `/admin-login`：管理员登录页，可从普通登录页下方的「管理员登录」、桌面「更多」或手机菜单中的「管理后台」进入。登录后自动进入 `/admin`，使用独立的管理员凭证。

这些路径由 `server.js` 交给 Vue 构建结果，不再改写成独立的 `.html` 文件。未知路径返回带站点样式的 404。站内链接是普通的 `<a href>`，每次打开都是一次完整请求，这样 Express 能为该地址写上对应的 meta，页面样式也不会串到别的路由上。

## API 端点

后端由 `Render` 托管，接口包括：

| 方法       | 路径                  | 功能             |
| ---------- | --------------------- | ---------------- |
| `GET`    | `/api/projects`     | 获取项目列表     |
| `GET`    | `/api/projects/:id` | 获取单个项目详情 |
| `POST`   | `/api/projects`     | 新建项目         |
| `PUT`    | `/api/projects/:id` | 更新项目         |
| `DELETE` | `/api/projects/:id` | 删除项目         |
| `POST`   | `/api/uploads/image` | 上传封面/正文图片（需登录），返回公开链接 |
| `POST`   | `/api/uploads/video` | 上传演示视频（需登录），返回公开链接 |
| `POST`   | `/api/uploads/document` | 导入 MD/Word/PDF（需登录），解析为正文 HTML 并返回目录/摘要/标题 |
| `POST`   | `/api/contact`      | 提交留言并邮件通知站长 |

## 在线留言（联系页）

访客在 `/contact` 页面填写称呼、邮箱（选填）和留言内容后，前端会调用 `POST /api/contact`，后端把留言邮件发送到 `CONTACT_TO`（默认 `2284610019@qq.com`）。

发信方式支持两种，**优先使用 Resend**：

| 方式 | 触发条件 | 说明 |
| --- | --- | --- |
| **Brevo HTTP API（最推荐）** | 配置了 `BREVO_API_KEY` | 走 HTTPS；**验证单个发件邮箱即可给任意收件人发信，无需自有域名**，免费 300 封/天 |
| Resend HTTP API | 未配 Brevo，配了 `RESEND_API_KEY` | 走 HTTPS；免费版**没验证域名时只能发到你自己账号邮箱** |
| SMTP（备选） | 都没配，但配了 `SMTP_USER`/`SMTP_PASS` | 需确认部署环境允许出站 SMTP |

> **想给任意访客发信（如留言回执、注册验证码）又不想买域名** → 用 **Brevo**：在 [brevo.com](https://www.brevo.com) 注册 → 验证一个发件邮箱（如你的 QQ 邮箱）→ 创建 API Key 填 `BREVO_API_KEY`，并把 `BREVO_SENDER` 设为该验证过的邮箱。优先级：Brevo > Resend > SMTP。

> ⚠️ **重要**：Render 自 2025-09-26 起，免费 Web 服务封禁了出站 SMTP 端口（25/465/587），部署前请确认中继服务支持的端口及实例出站策略。

### 用 Resend（免费）

1. 到 [resend.com](https://resend.com) 注册（建议直接用你的收件 QQ 邮箱注册）
2. 创建一个 **API Key**
3. 在 Render 后端服务的环境变量里加：
   ```env
   RESEND_API_KEY=re_xxxxxxxx
   RESEND_FROM=MyBlog <onboarding@resend.dev>
   ```
4. 重新部署即可。没有自有域名时用默认的 `onboarding@resend.dev` 发信，**只能发到你 Resend 账号的邮箱**——而本场景的收件人正是站长本人，所以够用。若以后要发给任意地址，在 Resend 验证一个自有域名再把 `RESEND_FROM` 换成该域名地址即可。

### 其它行为

- 收件箱：由 `CONTACT_TO` 控制，默认 `2284610019@qq.com`
- 频率限制：同一 IP 每小时最多发送 5 条（仅统计**成功**发送）
- 访客填了邮箱时，邮件带 `Reply-To`，方便直接回复
- 两种方式都没配时接口返回 503，前端自动降级为 `mailto:` 链接，访客仍可一键用邮件联系；发送失败返回 502，同样有 `mailto:` 兜底

## 访客账号（论坛 / 空间 / 会员）

项目列表、详情、源码和预览票据均需登录，草稿仅管理员可见。未登录访问项目时进入 `/welcome`，登录或注册成功后返回目标项目。

首页 `/` 对访客公开展示，点击具体项目或归档页会进入登录／注册页，验证成功后自动返回目标项目。已有账号继续使用邮箱和密码登录。

新用户先完成发信验证，输入收到的 6 位验证码、用户名和密码。已有的空密码记录可通过同一邮箱认领，保留原会员期限。需配置可向外部邮箱发信的 Brevo、Resend 或 SMTP 服务。

### 用 Brevo SMTP 发送注册验证码

在后端部署环境设置 `REGISTRATION_MAIL_TRANSPORT=smtp`、`SMTP_HOST=smtp-relay.brevo.com`、`SMTP_PORT=587` 和 `SMTP_SECURE=false`。587 使用强制 STARTTLS 加密。若 Brevo 提供备用端口 2525 且部署环境允许，可将端口改为 2525。465 使用 `SMTP_SECURE=true`。
将 Brevo 控制台的 SMTP 登录名、SMTP 密钥、已验证的发件邮箱分别放入 `SMTP_USER`、`SMTP_PASS`、`CONTACT_FROM`。请勿把密钥提交到仓库。修改后重启服务。

同时配置 SMTP 登录名和密码时，验证码优先使用 SMTP。显式选择 smtp 后缺少配置将停止发码。SMTP 发送失败不会改用其他渠道重复发送。留言与支付通知仍按原有顺序选择发信服务。

### 流程与接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| `GET` | `/api/access/config` | 返回人机验证配置及邮件服务配置状态 |
| `POST` | `/api/access/send-code` | 通过人机验证后向指定邮箱发送注册验证码 |
| `POST` | `/api/access/register` | 提交 email、code、username 和 password，注册成功后返回访问令牌 |
| `POST` | `/api/access/login` | 邮箱 + 密码登录，发放访问令牌 |
| `GET` | `/api/access/verify` | 校验访问令牌是否有效（`X-Access-Token`），返回邮箱、用户名与会员状态 |
| `POST` | `/api/access/username` | 给登录后但尚未设置用户名的老账号补设用户名（一次性、唯一） |
| `GET` | `/api/likes/projects`、`/api/likes/forum` | 返回当前账号赞过的已发布内容 |
| `PUT` | `/api/projects/:id/like` | 提交布尔值 liked。服务端使用私有 Supabase Storage 桶 blog-project-likes，需有建桶和读写权限 |

> **用户名 = 站内唯一身份**：注册时除邮箱、密码外还需设置**用户名**（2~20 位中文 / 字母 / 数字 / 下划线 / 连字符，全站唯一，作为论坛里的公开身份）。老账号在数据库里没有用户名时，本人登录后可在论坛页或调用 `POST /api/access/username` 补设一次。

访问令牌为 HMAC 签名、含 14 天有效期，存在访客浏览器的 `localStorage`，请求项目时通过 `X-Access-Token` 头携带。密码用 `scrypt` + 随机盐哈希存储在 Supabase `visitors` 表。

### 安全防护（防号池 / 机器人）

- 验证码有效期 10 分钟，60 秒后可重发，连续输错 5 次失效。当前使用单实例内存，服务重启后须重新获取。多实例部署前需改用共享存储。
- **邮箱白名单**：仅允许 Gmail / Outlook / QQ / 163 邮箱注册（前端校验 + 后端发码接口与注册接口均校验）。
- **人机验证**：优先 Cloudflare Turnstile（配 `TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY`）；未配置时用内置方案——**蜜罐字段** + **签名表单令牌**（含时间陷阱：提交过快判为机器人、一次性防重放）。
- **限流**：注册按 **每 IP** 限流；登录失败按 **IP/邮箱** 限流。密码哈希用 scrypt。

### 会员（订阅制）与 AI 助手

- **会员**：访客账号带 `member_until`（到期时间），在未来即为有效会员；**按月订阅**。后台「会员管理」面板可对每个用户「+1 个月」（授予/续费）、「取消会员」（仅去资格、保留账号）或「删除」（彻底移除账号）。
- **管理员 = 顶级会员**：管理员账号本身拥有全部会员权限（用 AI 助手等），无需给自己开通会员。开放注册前的账号保留私有源码查看权限，自助注册的新账号需开通会员。**管理员登录令牌长期有效、不过期**（如需作废全部管理员令牌，更换 `ADMIN_SESSION_SECRET` 即可）。
- 后台只为已注册用户授予会员资格或续费。
- **会员特权**：
  - **站内只读浏览仓库源码**：详情页「浏览源码（站内只读）」打开站内文件浏览器。公开仓库的站内浏览需要登录，私有仓库另行校验访问权限。后端用服务端 `GITHUB_TOKEN` 拉文件树、文件内容和 HTML 预览资源（`GET /api/projects/:id/repo/tree`、`/repo/file`，以及预览票据）。浏览器**不接触 GitHub、拿不到任何 GitHub 凭证，因此无法 `git clone`**。未登录时项目接口返回 401。
    - 说明：GitHub 没有「能看不能 clone」的协作者权限，所以采用站内只读浏览而非把人加进仓库。`GITHUB_TOKEN` 必须能读取这些私有仓库：classic 令牌需要 `repo` 范围（仅 `public_repo` 不够）；fine-grained 令牌要包含每一个私有项目仓库，并授予 **Contents: Read**。Token 账号本身也必须是这些仓库的所有者或协作者。未登录请求不会收到私有文件；已登录但 Token 无权时，接口只说明需要 Contents 读取权限，不回传 Token 或 GitHub 响应正文。
  - 使用**悬浮 AI 助手**（登录后的阅读页右下角）：`POST /api/assistant/chat`，仅会员/管理员可用。回复里的 Markdown（标题、强调、列表、链接、代码）会在气泡里排成可读格式，用户自己的话仍按纯文本显示。模型走 OpenAI 兼容接口，普通问题用 `LLM_MODEL`（默认 `deepseek-flash`），较难的问题用 `LLM_MODEL_HARD`（默认 `deepseek-v4-pro`），两者共用 `LLM_API_KEY` 和 `LLM_BASE_URL`（生产环境为 `https://api.deepseek.com/v1`）。分流在服务端本地完成，简单对话不会先多打一轮分类请求。带每账号每小时限流。会加载助手的页面：首页、关于（/about）、联系、项目列表与详情、论坛、空间、用户主页、私信、宠物。欢迎/登录、后台、编辑器和 404 不加载；未登录不显示按钮。未配置密钥返回 503；上游 401/403 返回密钥无效或过期的提示（不回传服务商响应正文，日志只记 HTTP 状态）；其他上游错误仍是通用的稍后再试。对话按登录身份记在 Supabase，面板里可以打开以往对话继续聊，或另起新对话；未执行迁移时聊天仍可用，但不会保存。详见下文「AI 助手的对话记录」。
- 后台接口：`GET /api/admin/visitors`（列出用户）、`PATCH /api/admin/visitors/:email`（`{extendMonths}` 授予/续费 / `{revoke:true}` 取消资格）、`DELETE /api/admin/visitors/:email`（删除账号，并删除该邮箱的 AI 对话）。

#### AI 助手的对话记录

会员和管理员的对话保存在 Supabase，换设备或清空浏览器之后还在。助手面板里「历史」列出以往对话，点开可以接着看、接着问；「新对话」另起一则，不会清掉已经保存的记录。

**上线前要在 Supabase SQL Editor 执行** [`data/migration-add-assistant-history.sql`](data/migration-add-assistant-history.sql)。没执行时，`POST /api/assistant/chat` 仍会回答（和以前一样，用这一次请求里的上下文），历史接口返回 `409` / `MIGRATION_REQUIRED`，消息不会落库。

表是 `assistant_conversations` 和 `assistant_messages`。`owner_key` 是访客邮箱，管理员固定为 `__admin__`。已开启并强制 RLS：`anon` 没有权限；带 Supabase Auth JWT 的用户只能读写 `owner_key` 等于自己邮箱的行。管理员的会话对不上任何邮箱，直连数据库读不到。线上接口用 service role，会绕过 RLS，所以服务端每次查询都再按当前登录身份过滤。不是本人的对话 id 返回 404。接口错误和日志都不带消息正文。

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| `GET` | `/api/assistant/conversations` | 当前用户的对话列表（标题和时间，不含正文） |
| `GET` | `/api/assistant/conversations/:id` | 打开一则对话里的消息 |
| `POST` | `/api/assistant/chat` | 仍仅会员。请求体带 `message`（以及可选的 `conversationId`）时写入该线程，模型只看库里的历史。只带 `messages` 的旧请求保持原来的无状态行为，不写库。 |

#### 支付与开通（人工收款 + 一键开通）

当前为**人工收款 + 一键开通**的订阅模式（个人微信/支付宝收款码无到账回调，无法纯自动；价格默认 50 元/月，在 `frontend/src/pages/welcome.js` 的 `PLANS` 改）：

1. 用户登录后在 `/welcome` 扫收款码付款 → 点「我已付款」。
2. 后端给管理员邮箱（`CONTACT_TO`）发通知邮件，内含一个**一键开通**链接。
3. 管理员核对手机确实到账后，点链接 → 打开确认页 → 选 1/3/12 个月 → 即开通（自动写库）。

一键开通链接安全性：HMAC 签名（不可伪造）+ 7 天有效期 + 一次性（防重放）+ 仅发到管理员私人邮箱；令牌只授权「对该邮箱开通」，月数由管理员在确认页选。GET 仅展示确认页、不产生副作用（防邮件预取误触发），实际开通走 POST。相关接口：`GET/POST /api/admin/grant`（凭签名令牌授权，无需登录后台）。
> 提示：一次性状态存内存，Render 免费实例休眠重启后会重置，理论上 7 天内同一链接可能被再次使用——但链接只在你私人邮箱，风险可忽略。若要更严格可接官方商户支付（微信/支付宝商户、Stripe）实现全自动回调。

### 前置条件 ⚠️

1. 建表（见 [`data/migration-add-visitors.sql`](data/migration-add-visitors.sql)）：
   ```sql
   create table if not exists visitors (
     email text primary key,
     password_hash text not null,
     member_until timestamptz,
     created_at timestamptz default now()
   );
   ```
2. **邮件能发到任意访客邮箱**：注册验证码要发到访客自己的邮箱。**最简单的方式是用 Brevo**（见上文「在线留言」一节）——验证一个发件邮箱（如你的 QQ 邮箱）即可给任意人发信，无需域名。（若用 Resend 则需验证自有域名，否则只能发到你自己账号邮箱。）

## 论坛（讨论 / 发表文章）

`/forum` 是面向**有账号用户**的交流空间：登录后可**发表文章 / 帖子**，并在帖子下**互相回复讨论**。每个用户以注册时设置的**用户名**作为公开身份（全站唯一）。未登录访问会自动跳转到 `/welcome`；管理员令牌同样放行（以站长身份参与）。

### 接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| `GET` | `/api/forum/posts` | 帖子列表（倒序、含每帖回复数）；需登录 |
| `GET` | `/api/forum/posts/:id` | 帖子详情 + 全部回复（草稿仅作者/管理员可见）；需登录 |
| `POST` | `/api/forum/posts` | 新建帖子（`{title, content, status}`，status=draft/published）；需登录且已设置用户名 |
| `PUT` | `/api/forum/posts/:id` | 编辑自己的帖子（标题 / 正文 / 发布状态）；作者本人或管理员 |
| `POST` | `/api/forum/posts/:id/replies` | 回复某帖（`{content}`）；需登录且已设置用户名 |
| `POST` | `/api/forum/posts/:id/like` | 点赞 / 取消点赞（切换）；需登录 |
| `DELETE` | `/api/forum/posts/:id` | 删除帖子（作者本人或管理员；回复随之级联删除） |
| `DELETE` | `/api/forum/replies/:id` | 删除回复（作者本人或管理员） |

- 帖子正文支持**轻量 Markdown**（标题 / 加粗 / 斜体 / 列表 / 引用 / 代码 / 链接），由前端**安全渲染**（先整体转义、只引入受控标签、链接限定 http(s)），避免 XSS；回复按纯文本渲染。
- 发帖 / 回复 / 点赞按**每账号每小时**限流；帖子作者以 `author_username` **冗余保存**，账号被删后历史内容仍保留署名。

### 个人空间（`/space`）

每个登录用户都有自己的写作空间，复用站内写作器（Markdown + 实时预览 + 格式工具栏）：

- **写作即选择发布去向**：`保存到我的空间（草稿）` 仅自己可见；`发布到论坛` 则公开在 `/forum`。
- 「我的文章」列表可**编辑、删除、在草稿 ↔ 已发布之间一键切换**。
- **个人资料**：可设置**头像**（浏览器内压缩为 96px 方图存储）与**自我介绍**；头像 / 简介会显示在论坛的帖子与回复处。接口：`GET/POST /api/access/profile`。
- 个人空间的「我关注的」和「关注我的」仅本人可见，支持回关、取消关注和互关私信。访问 `GET /api/me/follows` 获取人数，传入 `type=following` 或 `type=followers` 和从 1 开始的 `page` 分页查看名单，每页 12 人。
- **公开主页 + 关注**：论坛里点作者名片进入 `/u/:username`（头像 / 简介 / 文章 / 获赞 / 讨论 / 粉丝 / 关注），可**关注 / 取消关注**；个人空间「关注动态」展示所关注作者的最新文章。接口：`GET /api/users/:username`、`POST /api/users/:username/follow`、`GET /api/feed`。关注关系表见 [`data/migration-add-follows.sql`](data/migration-add-follows.sql)。
- **电子宠物（`/pets`）**：登录后可领养宠物，共 **6 个系列**（ST / ESP / Linux / Arm / 传感器 / 机械臂），每个系列有**各自的形状**（原创几何造型）。
  - **按稀有度随机分配**：普通（ST/ESP/传感器）> 稀有（Linux/Arm）> 史诗（机械臂），权重不同，史诗最难抽到；领养结果会标出稀有度。
  - **养成 + 互动**：喂食 / 玩耍 / 训练加经验升级（**喂食有 30 分钟冷却**），点宠物或「🤚 抚摸」可与它互动；互动时宠物会**做动作（弹跳）并冒出台词**（按系列 / 行为随机），升级有庆祝；可改名 / 放生（每人上限 6 只）。
  - **每日签到**：每天一次，给自己的每只宠物 +30 经验（`POST /api/pets/checkin`，记录在 `visitors.last_checkin_at`）。
  - **心情值（mood 0-100）+ 表情动作**：随时间衰减、互动后回升；心情很差时宠物会**低头流泪（哭）**并说孤单台词，心情好时**轻快上下笑**，**非常开心（≥85）时头顶冒爱心 ❤️**；台词配套动作（互动弹跳、升级庆祝）。喂食冷却结束后，左下角挂件冒「🍚 我饿了」；**心情很差时挂件会显示「😢 想你了…」并低头摇晃，提醒你去安慰**；**饿着肚子被点击时会「咕咕叫」**（抖动 + 咕咕台词 + WebAudio 合成音效）。
  - **训练师称号**：宠物最高等级会作为「🐾 Lv.N 称号」小挂件显示在论坛的头像旁与用户主页。
  - 登录后**每个页面左下角都有浮动宠物挂件**（`public/pets-widget.js`，由 `nav-auth.js` 自动注入；未登录不显示）。
  - 接口：`GET /api/pets`、`POST /api/pets`（按权重随机）、`POST /api/pets/:id/action`、`POST /api/pets/checkin`、`PATCH /api/pets/:id`、`DELETE /api/pets/:id`。表见 [`data/migration-add-pets.sql`](data/migration-add-pets.sql)。
- **私信（`/messages`）**：与站内用户一对一收发消息。**需互相关注**才能发送（用户主页仅互关时显示「✉ 私信」）；会话**每 5 秒实时刷新**、列表每 12 秒刷新；消息可**撤回**（发件人，双方移除）或**删除**（仅从自己一侧隐藏，两侧都删则彻底移除）；导航栏带**未读小红点**。接口：`POST /api/messages`（发送，校验互关）、`GET /api/messages`（会话列表）、`GET /api/messages/:username`（会话内容，自动已读，返回 `canMessage`）、`GET /api/messages/unread-count`、`DELETE /api/messages/:id`（`{scope:"recall"|"me"}`）。消息表见 [`data/migration-add-messages.sql`](data/migration-add-messages.sql)。仅普通账号可用（管理员无私信）。
- 接口：`GET /api/forum/mine`（列出自己的全部文章，含草稿）、`GET /api/forum/mine/:id`（取回可编辑原文）。
- 实现：帖子用 `status` 字段区分（`draft` / `published`）；论坛公开列表只查 `published`，草稿详情对非作者一律按「不存在」处理。

### 前置条件 ⚠️

执行 [`data/migration-add-forum.sql`](data/migration-add-forum.sql)：给 `visitors` 加唯一 `username` 列，新建 `forum_posts`、`forum_replies`、`forum_post_likes`，并给 `forum_posts` 加 `status` 列。**未执行前**：注册接口会返回「请先执行 visitors.username 迁移」，论坛/我的空间会提示需要初始化。

```sql
alter table visitors add column if not exists username text;
create unique index if not exists visitors_username_lower_idx on visitors (lower(username));
alter table forum_posts add column if not exists status text not null default 'published';
-- forum_posts / forum_replies / forum_post_likes 及索引见迁移文件
```

个人资料（头像 / 自我介绍）另需执行 [`data/migration-add-profile.sql`](data/migration-add-profile.sql)：

```sql
alter table visitors add column if not exists avatar_url text;
alter table visitors add column if not exists bio text;
```

## CORS 跨域配置

页面和 API 现在同源，由 Express 一起提供，浏览器打开站点本身不需要跨域。`CORS_ORIGIN` 仍控制其他来源（例如本地 Vite 开发服务器）能不能调用 API。若页面出现 `Not allowed by CORS`，说明当前访问的域名不在白名单里。

- 多个域名用英文逗号隔开，**不要带结尾斜杠**（如 `https://xxx.vercel.app/` 会匹配失败）
- 匹配**忽略大小写并自动去掉结尾斜杠**，避免常见的格式踩坑
- 支持 `*` 通配符：配一条 `https://*.vercel.app` 即可同时覆盖正式域名和所有 Vercel **预览部署**域名（预览 URL 每个分支都不同）
- `CORS_ORIGIN` 留空表示放行所有来源（仅建议本地开发使用）

示例：

```env
CORS_ORIGIN=https://your-frontend-domain.vercel.app,https://*.vercel.app
```

## Supabase 数据表

项目数据存储在 `projects` 表中，推荐结构如下：

```sql
create table projects (
  id text primary key,
  title text not null,
  date date,
  summary text,
  "coverImage" text,
  "videoUrl" text,
  "repoUrl" text,
  tags text[] default '{}',
  status text default 'published',
  pinned boolean default false,
  content text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);
```

如果你的 `projects` 表是在加入视频功能之前创建的，请对线上数据库执行下面的迁移补上 `videoUrl` 列，否则项目列表、新增、编辑接口会返回 500：

```sql
alter table projects add column if not exists "videoUrl" text;
```

### GitHub 仓库链接（repoUrl）

每个项目可填一个 GitHub 仓库链接：详情页展示「在 GitHub 查看源码」按钮，列表卡片显示 GitHub 小图标。加列（见 [`data/migration-add-repo-url.sql`](data/migration-add-repo-url.sql)，未执行时同样容错忽略）：

```sql
alter table projects add column if not exists "repoUrl" text;
```

### 标签 / 分类（tags）

后台支持给每个项目打**标签**，项目归档页据此做**真实分类筛选**（没有标签的旧项目自动回退到关键词分类）。启用需要给表加 `tags` 列（见 [`data/migration-add-tags.sql`](data/migration-add-tags.sql)）：

```sql
alter table projects add column if not exists tags text[] default '{}';
```

> 后端做了**容错**：未执行该迁移时，项目仍可正常读取/创建/编辑（仅暂时忽略标签，列表回退到关键词自动分类）。执行迁移后，后台填写的标签即生效。

### 草稿状态 / 置顶（status & pinned）

后台支持把项目存为**草稿**（不在前台显示）和**置顶**（前台优先展示）。需要给表加两列（见 [`data/migration-add-status-pinned.sql`](data/migration-add-status-pinned.sql)）：

```sql
alter table projects add column if not exists status text default 'published';
alter table projects add column if not exists pinned boolean default false;
```

- `GET /api/projects` 需要登录，只返回**已发布**项目，且**置顶优先**、再按日期倒序
- 服务启动时会把 `data/projects.json` 里还没有的项目补进 Supabase（同一个 `id` 或同一个标题已存在则跳过，不覆盖后台改过的正文）。因此部署后会自动出现「智元 X2 教育人形机器人」，不用先登录后台手工新建
- 后台接口 `GET /api/admin/projects`（需登录）返回**全部**（含草稿）
- `PATCH /api/projects/:id`（需登录）用于在后台列表快速切换置顶/草稿，无需重传全文
- 后台列表可按**状态/标签**筛选并显示徽章；项目页可切换**最新/最早**排序，置顶项目带「★ 置顶」标记
- 同样**容错**：未执行迁移时不影响现有功能（仅忽略草稿/置顶；快捷开关会提示先执行迁移）

## 本地运行

### 1. 安装依赖并构建前端

```bash
npm install
npm run build
```

`npm install` 会执行 `postinstall`，安装 `frontend/` 的依赖（含 Vite，即使 `NODE_ENV=production`）并构建到 `frontend/dist`。`npm run build` 会强制再构建一次。Express 读的就是 `frontend/dist/index.html`。`dist/` 不进 git。

一边改页面、一边看效果时，开两个终端：

```bash
npm run dev          # Express API，http://localhost:3000
npm run dev:web      # Vite，http://localhost:5173 ，/api 会转到 3000
```

Vite 开发地址只用于改界面。生产构建和 Render 都由 Express 在同一个端口提供页面和 API。

### 2. 配置环境变量

参考 [`.env.example`](C:/Users/86151/Desktop/ClaudeCode/ClaudeAboutWeb/.env.example)：

```env
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-secret-key
CORS_ORIGIN=https://your-frontend-domain.vercel.app,https://*.vercel.app
ADMIN_USERNAME=admin
ADMIN_PASSWORD=change-this-password
ADMIN_SESSION_SECRET=change-this-random-secret
PORT=3000

# 在线留言邮件发送（联系页）
CONTACT_TO=2284610019@qq.com
SMTP_HOST=smtp.qq.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your-account@qq.com
SMTP_PASS=your-smtp-authorization-code
CONTACT_FROM=your-account@qq.com
```

### 3. 启动服务

```bash
npm start
```

浏览器访问：

```text
http://localhost:3000
```

## 部署说明

项目同时支持以下两种部署方式，推送到 `lqy` 分支即可自动构建：

- **Render（后端 API + 全栈托管）**：使用仓库根 [Dockerfile](Dockerfile) 或 `npm install` + `node server.js` 构建 `frontend/dist` 并由 Express 同时提供 `/api` 与前端页面。
- **Vercel（前端全球 CDN 托管）**：根目录的 [vercel.json](vercel.json) 会运行 `node scripts/build-vercel.js`（编译 `frontend/dist` 并合并 `public/` 静态文件），配置全站 SPA 路由重写、强缓存与安全响应头；页面在 `*.vercel.app` 上自动请求 Render 后端 API（支持 `VITE_API_BASE` 环境变量覆盖）。

`frontend/dist` 被 gitignore，必须在部署时构建出来。`npm install` 的 `postinstall` 会安装前端依赖并执行 Vite 构建。`NODE_ENV=production` 时也会带上 Vite（`npm install --include=dev`，并暂时把这次安装的 `NODE_ENV` 设为 `development`）。启动命令如果是 `node server.js` 或 `npm start`，进程在监听端口之前还会再检查一次：没有 `frontend/dist/index.html` 就现场构建，构建失败则直接退出，而不是把每个页面都报成 500。

不要使用 `npm install --ignore-scripts`，除非接着手动执行 `npm run build`。

仓库里的 `Dockerfile` 使用 `node:22-slim`，同样会先构建前端再 `node server.js`。

原生 Node 的构建命令和启动命令可以是：

```bash
npm install
```

```bash
node server.js
```

### 部署到 Render

1. 在 `Render` 中创建 `Web Service`（已有服务则保持连到 `lqy`）
2. 连接这个 GitHub 仓库
3. 使用上面的 Dockerfile，或使用上面的构建 / 启动命令
4. 环境变量保持现有的 Supabase、管理员和发信配置，不要为这次前端迁移改密钥

5. 在 `Environment Variables` 中添加：

```env
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-secret-key
CORS_ORIGIN=https://your-frontend-domain.vercel.app,https://*.vercel.app
ADMIN_USERNAME=admin
ADMIN_PASSWORD=change-this-password
ADMIN_SESSION_SECRET=change-this-random-secret
NODE_ENV=production
CONTACT_TO=2284610019@qq.com
SMTP_HOST=smtp.qq.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your-account@qq.com
SMTP_PASS=your-smtp-authorization-code
CONTACT_FROM=your-account@qq.com
```

### 数据库部署到 Supabase

1. 创建 `Supabase` 项目
2. 新建 `projects` 表
3. 导入项目数据
4. 在 `Render` 中配置 `SUPABASE_URL` 和 `SUPABASE_SERVICE_ROLE_KEY`

## 当前说明

- 前端用 Vue 3 构建，由 Express 在同一域名下提供；页面样式和文案与迁移前的静态页一致
- 后端已经切换到 `Supabase`
- `projects.json` 现在主要作为初始数据参考，不再是线上正式数据源
- 已实际验证后台新增、编辑、删除可以写入 `Supabase`
- 后台新增了用户名密码登录保护，未登录不能执行创建、修改、删除操作
- 后台现在支持上传本地视频文件，视频会进入 `Supabase Storage`
- 后台封面图片支持两种方式：粘贴外链，或直接上传本地图片（≤ 8MB，存入 `Supabase Storage` 的 `project-covers` 桶并自动回填链接，带预览）
- 正文编辑支持「上传图片插入正文」：可一次多选，上传后在光标处依次插入 `<img>` 标签（复用同一图片上传接口）
- 正文编辑支持「导入文档」：上传 `.md/.markdown/.txt/.docx/.pdf`，后端用 `marked`（Markdown）、`mammoth`（Word）、`pdf-parse`（PDF）解析为正文 HTML，并自动识别**目录/标题/摘要**：
  - 目录：h1–h3 生成带锚点的 TOC
  - 标题：优先识别文档显式「标题：/题目：/Title:」，其次首个标题，再退回文件名
  - 摘要：优先识别显式「摘要：/简介：/Abstract:」（支持值在下一行），其次正文首段
  - 标题/摘要仅在表单为空时自动填入（不覆盖已填内容），但识别结果会在状态栏展示；文档本身不入库

## 性能与可用性：冷启动与前端重试

### 问题：Render 免费实例会休眠

后端部署在 `Render` 免费套餐上，**闲置约 15 分钟后实例会被自动休眠（spin down）**。下次有人访问时，需要先把整个服务重新拉起来，这个**冷启动过程约 30~60 秒**。在这期间：

- 项目归档页请求 `GET /api/projects` 会超时或被网关返回 5xx → 显示「加载项目失败」
- 留言页 `POST /api/contact` 迟迟没有响应 → 卡在「发送中…」

这不是代码 bug，而是免费套餐的固有行为。下面用两条互补的手段缓解。

### 方案一：保活（外部定时 ping）

用一个免费监控服务（如 [UptimeRobot](https://uptimerobot.com)、[cron-job.org](https://cron-job.org)）**每 5~10 分钟** GET 一次健康检查端点，让实例保持唤醒、基本不再休眠：

```text
GET https://<你的后端域名>.onrender.com/healthz
```

`/healthz` 是专门为此新增的**轻量端点**：只返回 `{ status, uptime, timestamp }`，**不访问数据库**，所以保活 ping 既廉价又不会打扰正常业务。

### 方案一·补充：数据库（Supabase）保活

Supabase **免费项目闲置约 7 天会自动暂停（Paused）**，暂停后所有数据库请求都失败（项目列表加载不出来）。同样可以用定时访问来保活——为此提供了一个会**轻量查询数据库**的端点：

```text
GET https://<你的后端域名>.onrender.com/healthz/db
```

它执行一次 `select id from projects limit 1`，产生数据库活动让 Supabase 不进入休眠；成功返回 `{ status:"ok", db:"ok" }`，失败返回 503。

**推荐做法**：把 UptimeRobot 的监控地址直接设成 `/healthz/db`（每 5~10 分钟一次）。这一个地址就能**同时保活后端实例（被唤醒）和数据库（产生查询）**，省去单独再配一个监控。

> ⚠️ 注意：
> - 若项目**当前已是 Paused 状态**，保活无法自动唤醒它，需先到 [supabase.com](https://supabase.com) 手动点 **Restore** 恢复，之后保活才能防止它再次休眠。
> - 这是规避免费版限制的实践做法；Supabase 的休眠策略未来可能调整。要彻底免休眠可升级 Supabase Pro。
> - 也可用 GitHub Actions 定时任务直接查询 Supabase REST API 来保活，效果相同。

### 方案二：前端重试 + 唤醒提示（已实现）

即便偶尔遇到冷启动，前端也不会直接报错，而是自动重试到服务唤醒。项目归档页与留言页都接入了统一的 `fetchWithWake()`：

- **重试触发条件**：仅当 `fetch` 抛出网络错误/超时，或响应是 `502/503/504` **且响应体不是我们的 JSON**（即 Render 网关的冷启动错误页）时，才判定为冷启动并重试；
- **退避序列**：`1.5s → 2.5s → 4s → 6s → 8s → 10s`，最多 6 次，约覆盖 30~40 秒的冷启动窗口；
- **唤醒提示**：重试期间通过 `onWaking` 回调显示「服务器正在唤醒，请稍候…（第 N 次重试）」，而不是直接显示失败；
- **关键设计**：留言接口 `/api/contact` 会**主动**返回带 JSON 的 `503`（未配置 SMTP）和 `502`（发送失败），这些是有效响应，必须按原样处理。因此重试判定要求「响应体不是 JSON」，避免把这些有效响应误判为冷启动而反复重试、延误 `mailto:` 兜底。

> 实现位置：`/healthz` 在 `server.js`；`fetchWithWake()` 在 `frontend/src/pages/projects.js` 与 `frontend/src/pages/contact.js`。

## 后续可优化方向

- 为后台增加登录鉴权
- 给项目增加标签、分类和搜索
- 增加自定义域名
- 增加图片上传而不是只使用外链

### 社区管理

在已有 projects、visitors（含 member_until）和论坛表（含 status）的 Supabase SQL Editor 中执行 [migration-moderation.sql](data/migration-moderation.sql)。脚本可重复执行。未迁移时旧版列表仍可用，封禁和置顶按钮隐藏，举报和日志栏会提示初始化。

- 会员页可封禁和解封。封禁不改变会员期限，禁止重新登录和继续使用原令牌访问受保护接口。解封后未过期令牌可恢复使用。
- 论坛页可置顶和取消置顶。普通用户可从他人的帖子详情举报。同一账号对同一帖子只能保留一条待审举报。
- 举报列表优先展示待审核项，最多 200 条。驳回只处理单条举报，退回草稿会取消置顶并同时处理同帖所有待审举报。作者可修改后重新发布。删除原帖会级联删除举报记录。
- 操作日志展示最近 200 条项目变更、会员期限变更、封禁、账号删除、帖子置顶和举报处理。日志由数据库触发器与审核函数生成，也会记录直接数据库变更，不区分操作者。仅管理员接口可读取。
