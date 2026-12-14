# Auto-Reply Site · 带自动回复的留言网站

访客在网站提交留言后：

1. **自动回复访客**：访客邮箱立刻收到"留言已收到"确认邮件（含受理编号）；
2. **通知站长邮箱**：你的 163 邮箱收到留言全文，且该邮件的 `Reply-To` 被设置为**访客的邮箱**；
3. **在邮箱直接回复**：你在邮箱里点"回复"，回信就直达访客——无需任何额外收信服务。

```
访客 ──留言──▶ 网站服务器 ──① 确认邮件──▶ 访客邮箱
                    │
                    └──② 通知邮件(Reply-To=访客)──▶ 站长邮箱 ──点回复──▶ 访客邮箱 ✅
```

## 技术栈

- Node.js + Express（单进程，无数据库依赖）
- Nodemailer + 163 SMTP
- 留言记录存 `data/messages.json`，管理后台 `/admin.html` 可查
- 内置简易限流（每 IP 10 分钟 5 条），防止被刷

## 一、准备 163 邮箱授权码

1. 网页登录 [mail.163.com](https://mail.163.com)
2. **设置 → POP3/SMTP/IMAP** → 开启 **SMTP 服务**
3. 按提示用手机发短信验证，获得 **客户端授权码**（4 位一组的字符串）
   > ⚠️ 配置用的是这个授权码，**不是**你的登录密码。

## 二、本地运行（可选）

```bash
npm install
copy .env.example .env   # Windows；macOS/Linux 用 cp
# 编辑 .env，填入 SMTP_USER / SMTP_PASS
npm start                # 打开 http://localhost:3000
```

本地快速自测（不真正发邮件，只在控制台打印）：`.env` 里设 `DRY_RUN=true`。

## 三、部署到 Render（免费）

1. 注册/登录 [render.com](https://render.com)，用 GitHub 账号授权登录；
2. **New → Web Service**，选择本仓库 `auto-reply-site`；
3. Render 会读取 `render.yaml` 自动填好构建/启动命令，只需在 **Environment Variables** 里补 4 个值：

   | 变量 | 值 |
   |---|---|
   | `SMTP_USER` | 你的 163 邮箱，如 `xxx@163.com` |
   | `SMTP_PASS` | 第一步拿到的授权码 |
   | `OWNER_EMAIL` | 接收通知的邮箱（可与 SMTP_USER 相同） |
   | `SITE_NAME` | 网站显示名称 |

4. Region 选 **Singapore**；点 **Create Web Service**，约 2 分钟部署完成；
5. 得到公网地址 `https://auto-reply-site.onrender.com`，发给任何人即可留言。

### 免费套餐注意事项

- **冷启动**：15 分钟无访问会休眠，下次访问首次响应约 30~60 秒（付费 Starter 无此限制）；
- **文件系统临时**：重启后 `data/messages.json` 会清空，但**邮件通知不受影响**（邮箱才是主记录）；
- 若 163 对海外 IP 登录风控拦截（日志出现 `535 Error: authentication failed`），可改用国内服务器部署，或换 Gmail + App Password。

## 四、管理后台

部署后访问 `https://你的域名/admin.html`，输入 `ADMIN_TOKEN`（Render 环境变量里生成/自设）即可查看历史留言。

## 环境变量一览

| 变量 | 必填 | 说明 |
|---|---|---|
| `SMTP_USER` | ✅ | SMTP 登录邮箱（163 要求发件人必须与登录账号一致） |
| `SMTP_PASS` | ✅ | 客户端授权码 |
| `OWNER_EMAIL` | — | 接收留言通知的邮箱，默认同 SMTP_USER |
| `SMTP_HOST` | — | 默认 `smtp.163.com` |
| `SMTP_PORT` | — | 默认 `465`（SSL） |
| `SITE_NAME` | — | 站点名称，出现在邮件标题/正文 |
| `ADMIN_TOKEN` | ✅ | 管理接口令牌，务必改成随机长字符串 |
| `DRY_RUN` | — | `true` 时只打印不发送 |

## 本地开发

```bash
npm run dev   # node --watch 热重载
```

## License

MIT
