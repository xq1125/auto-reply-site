# Auto-Reply Site · 关键词自动回复智能客服

纯静态智能客服网站：访客消息里**出现不同关键词，触发不同的幽默回复**。

- 🎭 **56 类话题、1000+ 条回复**：问候、砍价、干饭、摸鱼、emo、星座、抽卡、程序员、脑筋急转弯、手机号/邮箱格式检测……
- 🎲 同一规则多条文案随机挑选，越聊越不重样
- ⏱️ "正在输入"动效 + 随机打字延迟，像真人在回
- 🏷️ 每条回复标注命中的规则与关键词，方便调试
- 📱 移动端自适应，聊天记录存 localStorage
- 🆓 零后端、零数据库、零费用，GitHub Pages 托管

## 目录结构

```
index.html      # 聊天界面
rules.js        # ★ 规则库（最终生效的文件，改回复就改它）
engine.js       # 关键词匹配引擎
build-rules.js  # 组装脚本：rules/ 目录 → rules.js（可选）
rules/          # 规则分片源文件（按话题拆分，便于维护）
```

## 自定义回复

**方式一（推荐）**：直接编辑 `rules.js`，找到想改的 `RULES.push({...})` 块，增删 `keywords` 或 `reply` 文案，或照格式新增规则：

```js
RULES.push({
  name: '招聘',
  keywords: ['招聘', '招人', '面试', '找工作'],
  reply: [
    '我们长期招铲屎官，待遇面议，要求会开罐头 🐱',
    '简历请发 hr@example.com，暗号：我是来摸鱼的',
  ],
});
```

**方式二**：在 `rules/` 对应话题文件里改，然后运行 `node build-rules.js` 重新合并。

改完 `git push`，GitHub Pages 约 1 分钟后自动更新。

## 匹配规则

- 按 `priority` 从高到低逐条检查：先测 `pattern`（正则），再测 `keywords`（包含匹配，忽略大小写与空格）
- 先命中先回复；全部落空 → 使用 `FALLBACK_REPLIES` 兜底池
- 手机号/邮箱等格式检测规则自动获得 `priority: 9`

## 本地预览

```bash
npx serve .        # 或 python -m http.server 8080
```

## 部署

仓库 Settings → Pages → Source 选 `main` 分支根目录。
线上地址：https://xq1125.github.io/auto-reply-site/

## License

MIT
