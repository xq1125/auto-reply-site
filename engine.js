// ============================================================
//  自动回复匹配引擎 —— 一般不需要改这个文件
// ============================================================
const AutoReplyEngine = (() => {
  // 按 priority 从高到低排序
  const sorted = [...AUTO_REPLY_RULES].sort((a, b) => (b.priority || 0) - (a.priority || 0));

  function normalize(text) {
    return String(text).toLowerCase().replace(/\s+/g, '');
  }

  /**
   * 匹配一条规则
   * @returns {{rule, keyword} | null}
   */
  function match(text) {
    const norm = normalize(text);
    if (!norm) return null;
    for (const rule of sorted) {
      // 正则优先（如手机号检测）
      if (rule.pattern && rule.pattern.test(text)) {
        return { rule, keyword: '正则匹配' };
      }
      for (const kw of rule.keywords || []) {
        if (norm.includes(normalize(kw))) {
          return { rule, keyword: kw };
        }
      }
    }
    return null;
  }

  function pickOne(arr) {
    return Array.isArray(arr)
      ? arr[Math.floor(Math.random() * arr.length)]
      : arr;
  }

  /**
   * 生成回复
   * @returns {{text: string, ruleName: string, keyword: string, delay: number}}
   */
  function getReply(text) {
    const hit = match(text);
    if (hit) {
      return {
        text: pickOne(hit.rule.reply),
        ruleName: hit.rule.name,
        keyword: hit.keyword,
        delay: Math.min(600 + hit.keyword.length * 120, 1800), // 模拟打字耗时
      };
    }
    return {
      text: pickOne(FALLBACK_REPLIES),
      ruleName: '兜底',
      keyword: '',
      delay: 900,
    };
  }

  return { getReply, match };
})();
