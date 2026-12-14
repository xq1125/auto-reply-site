// 组装脚本：把 rules/*.js 合并为最终 rules.js，并校验每条规则的回复数量
// 用法：node build-rules.js
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'rules');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort();

const HEADER = `// ============================================================
//  自动回复规则库 —— 56 类话题 · 1000+ 条幽默回复
//  本文件由 build-rules.js 从 rules/ 目录合并生成
//
//  ★ 想加新回复/新话题：直接在下方任意 RULES.push({...}) 块里
//    增删 reply 文案或 keywords，或照格式新增一个 push 块；
//    改完 git push，GitHub Pages 自动更新。
//
//  规则字段：
//    name     : 规则名（气泡下方调试标签显示）
//    keywords : 触发词数组，消息包含任意一个即命中（忽略大小写/空格）
//    pattern  : （可选）正则，适合手机号/邮箱等格式检测
//    reply    : 回复数组，随机选一条
//    priority : （可选）越大越优先，默认 0
// ============================================================
const RULES = [];
`;

const TAIL = `
// ---- 特殊优先级：格式检测优先命中，兜底规则垫底 ----
RULES.forEach(r => {
  if (r.pattern && !r.priority) r.priority = 9;
  if (String(r.name).indexOf('兜底') === 0) r.priority = -100;
});

// 兜底文案池：没有命中任何关键词时随机使用
const FALLBACK_REPLIES = (RULES.find(r => String(r.name).indexOf('兜底') === 0) || {
  reply: ['这个问题有点超纲了 🤔 输入"帮助"看看我能做什么～'],
}).reply;
`;

let out = HEADER;
let totalReplies = 0;
let problems = [];

for (const f of files) {
  const src = fs.readFileSync(path.join(dir, f), 'utf8').replace(/^\uFEFF/, '').trim();
  // 沙箱执行，校验结构
  let rules;
  try {
    rules = new Function('RULES', src + '\nreturn RULES;')([]);
  } catch (e) {
    problems.push(`${f}: 语法错误 ${e.message}`);
    continue;
  }
  if (!rules || rules.length !== 1) { problems.push(`${f}: 规则数=${rules ? rules.length : 0}（应为1）`); continue; }
  const r = rules[0];
  if (!r.name || !Array.isArray(r.keywords) || !Array.isArray(r.reply)) {
    problems.push(`${f}: 字段缺失`); continue;
  }
  if (r.reply.length !== 18) problems.push(`${f}: reply=${r.reply.length}（期望18）`);
  if (!r.pattern && r.keywords.length === 0) problems.push(`${f}: 既无 keywords 也无 pattern`);
  totalReplies += r.reply.length;
  out += `\n// ---- ${f} · ${r.name}（${r.reply.length} 条）----\n${src}\n`;
}

out += TAIL;
fs.writeFileSync(path.join(__dirname, 'rules.js'), out, 'utf8');

console.log(`文件数: ${files.length}`);
console.log(`规则数: ${files.length - problems.filter(p => p.includes('语法') || p.includes('字段') || p.includes('规则数')).length}`);
console.log(`回复总条数: ${totalReplies}`);
if (problems.length) { console.log('问题清单:'); problems.forEach(p => console.log('  ! ' + p)); }
else console.log('全部校验通过 ✅');
