# Auto-Reply Site · 带自动回复的留言网站

访客在网站提交留言后：

1. **自动回复访客**：访客邮箱立刻收到"留言已收到"确认邮件（含受理编号）；
2. **通知站长邮箱**：你的邮箱收到留言全文，且该邮件的 `Reply-To` 被设置为**访客的邮箱**；
3. **在邮箱直接回复**：你在邮箱里点"回复"，回信就直达访客——无需任何额外收信服务。

```
访客 ──留言──▶ 网站(Vercel) ──① 确认邮件──▶ 访客邮箱
                  │
                  └─Brevo API─② 通知邮件(Reply-To=访客)─▶ 站长邮箱 ──点回复──▶ 访客邮箱 ✅
```

## 技术栈与选型

- **托管**：Vercel Hobby（免费、无需信用卡、Node Serverless）
- **发信**：Brevo HTTP API（免费 300 封/天、无需信用卡；用 API 而非 SMTP 是因为 Serverless 平台普遍封 SMTP 端口）
- **接收**：你的任意邮箱（如 163/QQ），只是普通收信，无需任何配置
- Node.js + Express，内置限流（每 IP 10 分钟 5 条）

> 💡 为什么不用 Render/Koyeb/Fly：它们创建免费服务现在都要求绑定信用卡。Vercel + Brevo 组合全程零卡片。

## 一、注册 Brevo 并拿 API Key（约 5 分钟）

1. 打开 [https://www.brevo.com](https://www.brevo.com) → **Sign up free**（邮箱注册，不要选付费计划）；
2. 左侧 **Settings → API Keys** → 创建 Key，复制 `xkeysib-...` 开头的密钥；
3. 左侧 **Senders, Domains & Dedicated IPs → Senders** → **Add a new sender**：
   - 填你的邮箱（如 `xxx@163.com`）和显示名称 → 保存；
   - Brevo 会发一封验证邮件到该邮箱，**点击确认链接**（没收到就查垃圾箱）。

## 二、部署到 Vercel（约 3 分钟）

1. 打开 [https://vercel.com/signup](https://vercel.com/signup) → 用 **Continue with GitHub** 登录（免费 Hobby 计划，无需信用卡）；
2. **Add New → Project** → Import 本仓库 `xq1125/auto-reply-site`；
3. Framework 选 **Other**，构建配置全部留默认（`vercel.json` 已写好）；
4. 展开 **Environment Variables**，填 5 个值：

   | 变量 | 值 |
   |---|---|
   | `BREVO_API_KEY` | 第一步拿到的 `xkeysib-...` 密钥 |
   | `SENDER_EMAIL` | 第一步验证过的发件邮箱 |
   | `OWNER_EMAIL` | 接收留言通知的邮箱（你的 163） |
   | `SITE_NAME` | 网站名称 |
   | `ADMIN_TOKEN` | 自己编一个随机长字符串 |

5. 点 **Deploy**，约 1 分钟完成，得到 `https://auto-reply-site-xxx.vercel.app`。

## 三、验证

1. 浏览器打开网站，提交一条留言（邮箱填你自己的）；
2. 收到两封邮件：给"访客"的自动回复 + 给"站长"的留言通知；
3. 在站长通知邮件里点 **回复** → 收件人应自动是访客邮箱 → 发送成功即全链路打通 🎉

## 管理后台

访问 `https://你的域名/admin.html`，输入 `ADMIN_TOKEN` 查看近期留言。
注意：Serverless 环境 `/tmp` 存储随实例销毁清空，**邮箱通知才是永久记录**。

## 环境变量一览

| 变量 | 必填 | 说明 |
|---|---|---|
| `BREVO_API_KEY` | ✅ | Brevo API 密钥 |
| `SENDER_EMAIL` | ✅ | 已通过 Brevo 验证的发件邮箱 |
| `OWNER_EMAIL` | ✅ | 接收留言通知的邮箱 |
| `SITE_NAME` | — | 站点名称，出现在邮件标题/正文 |
| `ADMIN_TOKEN` | ✅ | 管理接口令牌 |
| `DRY_RUN` | — | `true` 时只打印不发送 |

## 本地开发

```bash
npm install
copy .env.example .env   # Windows；macOS/Linux 用 cp
# 填好 .env 后
npm start                # http://localhost:3000
```

## 备选：Render 部署（需信用卡）

仓库保留了 `render.yaml` 和 SMTP 版历史提交（v1.0），有卡用户可参考 git 历史切回 nodemailer + 163 SMTP 方案。

## 已知限制

- 免费 Brevo 每天 300 封，对留言类网站绰绰有余；
- 邮件偶尔可能进访客垃圾箱，建议访客留常用邮箱；
- `*.vercel.app` 域名在中国大陆部分地区访问不稳定，正式使用建议绑定自有域名（Vercel 免费支持）。

## License

MIT
