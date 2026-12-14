require('dotenv').config();
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const mailer = require('./src/mailer');
const store = require('./src/store');

const app = express();
const PORT = process.env.PORT || 3000;
const SITE_NAME = process.env.SITE_NAME || '我的网站';
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || '';

app.disable('x-powered-by');
app.use(express.json({ limit: '64kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// ---- 简易限流：每 IP 10 分钟最多 5 条留言，防止被当邮件中继刷 ----
const buckets = new Map();
function rateLimit(req, res, next) {
  const ip = req.ip || 'unknown';
  const now = Date.now();
  const win = 10 * 60 * 1000;
  const arr = (buckets.get(ip) || []).filter((t) => now - t < win);
  if (arr.length >= 5) {
    return res.status(429).json({ ok: false, error: '发送过于频繁，请稍后再试' });
  }
  arr.push(now);
  buckets.set(ip, arr);
  if (buckets.size > 5000) buckets.clear(); // 粗粒度防内存膨胀
  next();
}

// 每 5 分钟清理过期桶
setInterval(() => {
  const now = Date.now();
  for (const [ip, arr] of buckets) {
    const kept = arr.filter((t) => now - t < 10 * 60 * 1000);
    if (kept.length) buckets.set(ip, kept); else buckets.delete(ip);
  }
}, 5 * 60 * 1000).unref();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function newTicket() {
  return 'MSG-' + new Date().toISOString().slice(2, 10).replace(/-/g, '') + '-' +
    crypto.randomBytes(2).toString('hex').toUpperCase();
}

// ---- 提交留言 ----
app.post('/api/messages', rateLimit, async (req, res) => {
  const name = String(req.body?.name || '').trim().slice(0, 50);
  const email = String(req.body?.email || '').trim().toLowerCase().slice(0, 120);
  const message = String(req.body?.message || '').trim().slice(0, 2000);

  if (!name || !email || !message) {
    return res.status(400).json({ ok: false, error: '姓名、邮箱、留言内容均为必填' });
  }
  if (!EMAIL_RE.test(email)) {
    return res.status(400).json({ ok: false, error: '邮箱格式不正确' });
  }
  if (message.length < 5) {
    return res.status(400).json({ ok: false, error: '留言内容至少 5 个字' });
  }

  const ticketId = newTicket();
  const record = {
    id: ticketId,
    name,
    email,
    message,
    ip: req.ip,
    createdAt: new Date().toISOString(),
    mailStatus: 'pending',
  };
  store.add(record);

  try {
    // 1) 通知站长（Reply-To=访客邮箱 → 站长在邮箱点回复即直达访客）
    await mailer.sendOwnerNotification({
      visitorName: name, visitorEmail: email, messageText: message, ticketId, sourceIp: req.ip,
    });
    // 2) 自动回复访客
    await mailer.sendAutoReply({
      visitorName: name, visitorEmail: email, messageText: message, ticketId,
    });
    record.mailStatus = 'sent';
  } catch (err) {
    console.error('[mail] 发送失败:', err.message);
    record.mailStatus = 'failed: ' + err.message.slice(0, 200);
  }
  store.update(ticketId, { mailStatus: record.mailStatus });

  res.json({ ok: true, ticketId, mailStatus: record.mailStatus });
});

// ---- 管理接口：查看留言记录（需 ADMIN_TOKEN） ----
function requireAdmin(req, res, next) {
  const token = req.query.token || req.get('x-admin-token') || '';
  if (!ADMIN_TOKEN || token !== ADMIN_TOKEN) {
    return res.status(401).json({ ok: false, error: '无权限：请提供正确的 ADMIN_TOKEN' });
  }
  next();
}

app.get('/api/admin/messages', requireAdmin, (req, res) => {
  res.json({ ok: true, items: store.list(200) });
});

app.get('/healthz', (_req, res) => res.json({ ok: true, site: SITE_NAME }));

// 本地直接运行；Vercel Serverless 由 api/index.js 导入 app 导出
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`${SITE_NAME} 已启动: http://localhost:${PORT} (邮件配置: ${mailer.isConfigured() ? 'OK' : '未配置'})`);
  });
}

module.exports = app;
