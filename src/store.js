// 留言存储：JSON 文件（Serverless 环境写在 /tmp，实例销毁即清空；邮件通知才是主记录）
const fs = require('fs');
const os = require('os');
const path = require('path');

const DATA_DIR = process.env.DATA_DIR || path.join(os.tmpdir(), 'auto-reply-data');
const FILE = path.join(DATA_DIR, 'messages.json');

fs.mkdirSync(DATA_DIR, { recursive: true });

function load() {
  try {
    return JSON.parse(fs.readFileSync(FILE, 'utf8'));
  } catch {
    return [];
  }
}

function save(list) {
  fs.writeFileSync(FILE, JSON.stringify(list, null, 2), 'utf8');
}

function add(record) {
  const list = load();
  list.unshift(record);
  if (list.length > 1000) list.length = 1000; // 防止无限增长
  save(list);
  return record;
}

function update(id, patch) {
  const list = load();
  const rec = list.find((r) => r.id === id);
  if (rec) {
    Object.assign(rec, patch);
    save(list);
  }
  return rec;
}

function list(limit = 200) {
  return load().slice(0, limit);
}

module.exports = { add, update, list };
