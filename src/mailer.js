// 邮件模块：基于 nodemailer + SMTP（默认 163）
// 两封关键邮件：
//   1) 自动回复访客：告知留言已收到，回复本邮件即可继续沟通
//   2) 通知站长：Reply-To 设为访客邮箱，站长在邮箱里点"回复"即直达访客
const nodemailer = require('nodemailer');

const SITE_NAME = process.env.SITE_NAME || '我的网站';
const SMTP_HOST = process.env.SMTP_HOST || 'smtp.163.com';
const SMTP_PORT = Number(process.env.SMTP_PORT || 465);
const SMTP_SECURE = process.env.SMTP_SECURE !== 'false'; // 465 端口默认 SSL
const SMTP_USER = process.env.SMTP_USER || '';
const SMTP_PASS = process.env.SMTP_PASS || '';
const OWNER_EMAIL = process.env.OWNER_EMAIL || SMTP_USER;
const DRY_RUN = process.env.DRY_RUN === 'true'; // 本地测试：只打印不发送

let transporter = null;
if (!DRY_RUN) {
  if (!SMTP_USER || !SMTP_PASS) {
    console.warn('[mailer] 警告：SMTP_USER / SMTP_PASS 未配置，邮件发送将失败。请参考 .env.example 配置。');
  }
  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_SECURE,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function send({ to, replyTo, subject, html }) {
  if (DRY_RUN) {
    console.log(`[mailer][DRY_RUN] to=${to} replyTo=${replyTo || '-'} subject=${subject}`);
    return { messageId: 'dry-run' };
  }
  const info = await transporter.sendMail({
    from: `"${SITE_NAME}" <${SMTP_USER}>`,
    to,
    ...(replyTo ? { replyTo } : {}),
    subject,
    html,
  });
  console.log(`[mailer] 已发送: ${subject} -> ${to} (messageId=${info.messageId})`);
  return info;
}

/** 自动回复给访客 */
async function sendAutoReply({ visitorName, visitorEmail, messageText, ticketId }) {
  const html = `
  <div style="font-family:-apple-system,'Segoe UI','Microsoft YaHei',sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#333">
    <h2 style="color:#4f6df5;margin-top:0">${escapeHtml(SITE_NAME)}</h2>
    <p>${escapeHtml(visitorName)}，您好！</p>
    <p>我们已收到您的留言（受理编号：<b>${escapeHtml(ticketId)}</b>），会尽快处理并回复您。</p>
    <div style="background:#f5f7ff;border-left:4px solid #4f6df5;padding:12px 16px;border-radius:6px;margin:16px 0">
      <div style="color:#888;font-size:12px;margin-bottom:6px">您的留言内容</div>
      ${escapeHtml(messageText).replace(/\n/g, '<br>')}
    </div>
    <p style="font-size:14px;color:#666">如需补充信息，<b>直接回复本邮件</b>即可与我们取得联系。</p>
    <p style="color:#aaa;font-size:12px">本邮件由 ${escapeHtml(SITE_NAME)} 系统自动发送。</p>
  </div>`;
  return send({
    to: visitorEmail,
    subject: `【${SITE_NAME}】您的留言已收到（编号 ${ticketId}）`,
    html,
  });
}

/** 通知站长：Reply-To = 访客邮箱，站长点回复即发给访客 */
async function sendOwnerNotification({ visitorName, visitorEmail, messageText, ticketId, sourceIp }) {
  const html = `
  <div style="font-family:-apple-system,'Segoe UI','Microsoft YaHei',sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#333">
    <h2 style="color:#e05d5d;margin-top:0">📩 新留言 · ${escapeHtml(SITE_NAME)}</h2>
    <table style="border-collapse:collapse;font-size:14px;margin-bottom:16px">
      <tr><td style="padding:6px 12px;color:#888;border-bottom:1px solid #eee">编号</td><td style="padding:6px 12px;border-bottom:1px solid #eee"><b>${escapeHtml(ticketId)}</b></td></tr>
      <tr><td style="padding:6px 12px;color:#888;border-bottom:1px solid #eee">访客</td><td style="padding:6px 12px;border-bottom:1px solid #eee">${escapeHtml(visitorName)}</td></tr>
      <tr><td style="padding:6px 12px;color:#888;border-bottom:1px solid #eee">邮箱</td><td style="padding:6px 12px;border-bottom:1px solid #eee">${escapeHtml(visitorEmail)}</td></tr>
      <tr><td style="padding:6px 12px;color:#888;border-bottom:1px solid #eee">IP</td><td style="padding:6px 12px;border-bottom:1px solid #eee">${escapeHtml(sourceIp || '-')}</td></tr>
    </table>
    <div style="background:#fff8f0;border-left:4px solid #e05d5d;padding:12px 16px;border-radius:6px;margin:16px 0">
      ${escapeHtml(messageText).replace(/\n/g, '<br>')}
    </div>
    <p style="font-size:14px;color:#666">💡 <b>直接点击"回复"本邮件</b>，即可把回信发送给访客 ${escapeHtml(visitorEmail)}。</p>
  </div>`;
  return send({
    to: OWNER_EMAIL,
    replyTo: visitorEmail, // 核心：站长在邮箱点回复 → 直达访客
    subject: `【网站留言 ${ticketId}】${visitorName}: ${messageText.slice(0, 30)}`,
    html,
  });
}

module.exports = { sendAutoReply, sendOwnerNotification, isConfigured: () => DRY_RUN || (!!SMTP_USER && !!SMTP_PASS) };
