/**
 * ============================================================
 *  utils.js — 做更好的自己 · 工具函数
 * ============================================================
 */

// HTML 转义，防止用户输入破坏页面
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

// 生成 UUID（优先 crypto.randomUUID）
function uuid() {
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
  return 'id-' + Date.now() + '-' + Math.random().toString(16).slice(2);
}

// 本地日期字符串 YYYY-MM-DD
function toDateStr(d) {
  const dt = d || new Date();
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const day = String(dt.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + day;
}

function todayStr() {
  return toDateStr(new Date());
}

// 解析 YYYY-MM-DD 为本地 Date（避免 UTC 偏移）
function parseDateStr(s) {
  const p = String(s).split('-').map(Number);
  return new Date(p[0], p[1] - 1, p[2]);
}

// b - a 的天数（b 在后为正）
function daysBetween(a, b) {
  const ms = parseDateStr(b).getTime() - parseDateStr(a).getTime();
  return Math.round(ms / 86400000);
}

// 距某日期还有多少天（今天 → 目标日）
function daysUntil(targetStr) {
  return daysBetween(todayStr(), targetStr);
}

// 判断字符串日期是否在闭区间 [start, end]
function inRange(dateStr, start, end) {
  return dateStr >= start && dateStr <= end;
}

// 当前所属阶段（含进度）
function getStage(dateStr) {
  const d = dateStr || todayStr();
  for (let i = 0; i < STAGES.length; i++) {
    const s = STAGES[i];
    if (inRange(d, s.start, s.end)) {
      const total = daysBetween(s.start, s.end) + 1;
      const passed = daysBetween(s.start, d) + 1;
      return {
        ...s,
        index: i,
        total,
        passed: Math.max(1, Math.min(total, passed)),
        progress: Math.round((passed / total) * 100),
        overall: { index: i, total: STAGES.length },
      };
    }
  }
  // 计划开始前 / 结束后
  if (d < STAGES[0].start) {
    return { ...STAGES[0], index: 0, total: 0, passed: 0, progress: 0, overall: { index: 0, total: STAGES.length } };
  }
  const last = STAGES[STAGES.length - 1];
  return { ...last, index: STAGES.length - 1, total: 1, passed: 1, progress: 100, overall: { index: STAGES.length - 1, total: STAGES.length } };
}

// 当前时段（附录 A），按分钟匹配，缝隙返回 fallback
function getTimeSlot(d) {
  const dt = d || new Date();
  const mins = dt.getHours() * 60 + dt.getMinutes();
  for (const s of TIME_SLOTS) {
    if (mins >= s.start && mins < s.end) return s;
  }
  return { key: 'flex', label: '自由时段', advice: TIME_SLOT_FALLBACK };
}

// 上床 / 起床时间（HH:MM）→ 睡眠小时数（跨天按次日计）
function calcSleepHours(bed, wake) {
  if (!bed || !wake) return null;
  const bp = String(bed).split(':').map(Number);
  const wp = String(wake).split(':').map(Number);
  const bedMins = bp[0] * 60 + bp[1];
  let wakeMins = wp[0] * 60 + wp[1];
  if (wakeMins <= bedMins) wakeMins += 24 * 60; // 跨天：起床在次日
  const diff = wakeMins - bedMins;
  if (diff < 0) return null;
  return Math.round((diff / 60) * 10) / 10;
}

// 枚举 key → label（找不到原样返回）
function labelOf(list, key) {
  const item = list.find(function (x) { return x.key === key; });
  return item ? item.label : (key || '');
}

// HH:MM → 简洁显示（去掉前导 0，如 08:00 → 8:00）
function fmtTime(t) {
  if (!t) return '';
  const p = String(t).split(':');
  if (p.length < 2) return t;
  return Number(p[0]) + ':' + p[1];
}

// 数字安全显示
function num(v) {
  const n = Number(v);
  return isFinite(n) ? n : 0;
}

// 事件代理：在 container 内按选择器绑定点击
function on(container, selector, fn) {
  container.querySelectorAll(selector).forEach(function (el) {
    el.addEventListener('click', fn);
  });
}
