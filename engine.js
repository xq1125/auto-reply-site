// ============================================================
//  自动回复匹配引擎 —— 一般不需要改这个文件
//  数据源：rules.js 里的 RULES 数组 + FALLBACK_REPLIES 兜底池
// ============================================================
const AutoReplyEngine = (() => {
  // 按 priority 从高到低排序（未标 priority 的默认 0，保持原顺序）
  const sorted = [...RULES].sort((a, b) => (b.priority || 0) - (a.priority || 0));

  function normalize(text) {
    return String(text).toLowerCase().replace(/\s+/g, '');
  }

  /**
   * 匹配一条规则：正则优先，其次关键词包含
   * @returns {{rule, keyword} | null}
   */
  function match(text) {
    const norm = normalize(text);
    if (!norm) return null;
    for (const rule of sorted) {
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
        delay: Math.min(500 + Math.random() * 700, 1600), // 模拟打字耗时
      };
    }
    return {
      text: pickOne(FALLBACK_REPLIES),
      ruleName: '兜底回复',
      keyword: '',
      delay: 900,
    };
  }

  /** 统计信息：规则数 / 回复总条数 */
  function stats() {
    const total = RULES.reduce((n, r) => n + (Array.isArray(r.reply) ? r.reply.length : 1), 0)
      + (typeof FALLBACK_REPLIES !== 'undefined' ? FALLBACK_REPLIES.length : 0);
    return { rules: RULES.length, replies: total };
  }

  return { getReply, match, stats };
})();
