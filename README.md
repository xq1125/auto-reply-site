# Auto-Reply Site · 关键词自动回复智能客服

一个纯静态的智能客服聊天网站：访客输入的消息中**包含不同关键词，会触发不同的自动回复**。

- 🤖 18 条内置规则（问候/价格/退货/物流/投诉/转人工/手机号检测……），每条支持多个触发词
- 🎲 同一规则可配多条回复文案，随机挑选，更像真人
- ⏱️ 模拟"正在输入"动效与打字延迟
- 🏷️ 每条回复下方标注命中的规则名和关键词，方便调试
- 📱 移动端自适应，聊天记录存 localStorage
- 🆓 零后端、零数据库、零费用 —— GitHub Pages 直接托管

## 目录结构

```
index.html   # 聊天界面（打开即用）
rules.js     # ★ 自动回复规则配置 —— 想改回复只改这个文件
engine.js    # 关键词匹配引擎（一般不用动）
```

## 本地预览

```bash
# 任选一种方式启动静态服务器
npx serve .
# 或
python -m http.server 8080
```

浏览器打开即可聊天。

## 自定义回复规则

编辑 `rules.js`，每条规则长这样：

```js
{
  name: '价格咨询',            // 规则名（调试标签会显示）
  keywords: ['价格', '多少钱'], // 命中任意一个词即触发（不区分大小写、忽略空格）
  pattern: /1[3-9]\d{9}/,      // （可选）正则，适合手机号/订单号等格式
  reply: ['文案A', '文案B'],    // 字符串或数组（数组随机选一条）
  priority: 5,                 // （可选）越大越优先，默认 0
}
```

匹配顺序：`priority` 从高到低，先命中先回复；全部落空使用 `FALLBACK_REPLIES` 兜底。

改完直接 `git push`，GitHub Pages 自动更新。

## 部署到 GitHub Pages

1. 仓库 **Settings → Pages**；
2. Source 选 **Deploy from a branch**，分支 `main` / 目录 `/ (root)` → Save；
3. 约 1 分钟后访问 `https://<用户名>.github.io/auto-reply-site/`。

> 注：GitHub Pages 要求仓库为 public（免费账户）。

## License

MIT
