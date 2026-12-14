// 留言存储：JSON 文件（免费套餐重启会丢失，邮件通知才是主记录）
// 生产环境建议换 SQLite 或外部数据库
const fs = require('fs');
const path = require('path');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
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
