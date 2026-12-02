# SUSS DBAC — Alumni Association Website

SUSS DBAC（新加坡新跃社科大学 DBA 校友会）官网。Astro 7.4.13 + Tailwind CSS v4，纯静态站，无登录、无会员系统、无后端。

- 正式域名：https://sussdba.org
- 联系邮箱：sussdba@gmail.com
- 学校地址：463 Clementi Road, Singapore 599494

## 本地运行

```bash
npm install
npm run dev
```

浏览器打开 `http://localhost:4321`。

## 构建

```bash
npm run build
```

构建产物在 `dist/`。构建要求 Node ≥ 22.23.4，建议 Node 24（见 `.nvmrc`）。

## 页面（8 个）

| 路由 | 栏目 |
| --- | --- |
| `/` | 首页 Home |
| `/about` | 关于我们 About |
| `/events` | 活动 Events |
| `/alumni` | 校友风采 Alumni |
| `/knowledge` | 知识成果 Knowledge |
| `/donate` | 捐赠 Donate |
| `/shop` | 商城 Shop |
| `/contact` | 联系我们 Contact |

详情页：`/events/[id]`、`/alumni/[id]`、`/knowledge/[id]`，由内容集合自动生成。

## 内容管理

内容用 Astro Content Layer 管理（`src/content.config.ts`，三个集合 `events`、`alumni`、`knowledge`）：

- `src/content/events/*.md` — 活动（`status: upcoming | past`）
- `src/content/alumni/*.md` — 校友简介
- `src/content/knowledge/*.md` — 知识成果（`type: thesis | journal | book | report`）

新增一篇活动/校友/成果，只需在对应目录加一个 Markdown 文件，构建时自动生成列表与详情页。

## 真实性红线

- 不编造人名、职务、金额、日期、银行账号。未确认信息用 `[待确认]` 占位。
- 示例内容必须明确标注「示例占位」，上线前替换为真实内容。
- 毕业生自动成为会员；全站无入会申请表、注册入口、登录入口。

## 部署说明（待用户决定部署方式）

构建命令 `npm run build`，输出目录 `dist/`。按《SUSS DBAC 官网 Astro 开发指导文件》v1.1 的建议，可部署到 AWS Amplify Hosting（Basic 免费套餐，东京区域 ap-northeast-1）：连接 Git 仓库后自动部署，域名 sussdba.org 在 Amplify 控制台绑定，Amplify 构建环境的 Node 版本与本地一致（Node 24）。
