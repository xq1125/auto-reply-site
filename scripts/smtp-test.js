// SMTP 真实发送测试：给自己发两封（模拟站长通知 + 访客自动回复）
require('dotenv').config();
const mailer = require('../src/mailer');

(async () => {
  const me = process.env.OWNER_EMAIL || process.env.SMTP_USER;
  console.log('测试目标邮箱:', me);
  try {
    const a = await mailer.sendOwnerNotification({
      visitorName: '部署自测', visitorEmail: me,
      messageText: '这是一条部署前的 SMTP 连通性测试留言，收到即代表邮件通道配置正确。',
      ticketId: 'MSG-TEST-0001', sourceIp: '127.0.0.1',
    });
    console.log('① 站长通知 OK:', a.messageId);
    const b = await mailer.sendAutoReply({
      visitorName: '部署自测', visitorEmail: me,
      messageText: '这是一条部署前的 SMTP 连通性测试留言，收到即代表邮件通道配置正确。',
      ticketId: 'MSG-TEST-0001',
    });
    console.log('② 访客自动回复 OK:', b.messageId);
    console.log('ALL_PASS');
  } catch (e) {
    console.error('FAIL:', e.message);
    process.exit(1);
  }
})();
