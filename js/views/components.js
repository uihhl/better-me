/**
 * ============================================================
 *  components.js — 做更好的自己 · 通用组件
 * ============================================================
 *  toast / 确认弹窗 / 选项组 / 5 分钟计时器 / 空状态 / 图标
 */

const ICONS = {
  today: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg>',
  record: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>',
  startup: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5c.7.8 1 1.6 1 2.5h6c0-.9.3-1.7 1-2.5A6 6 0 0 0 12 3Z"/></svg>',
  summary: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/></svg>',
  mine: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/></svg>',
  timer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/></svg>',
  back: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
  meal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>',
  exercise: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>',
  metrics: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15l3.5-3.5"/><path d="M20.3 18a10 10 0 1 0-16.6 0"/></svg>',
  sleep: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>',
  action: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.1V12a10 10 0 1 1-5.9-9.1"/><path d="M22 4 12 14l-3-3"/></svg>',
  weight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15l3.5-3.5"/><path d="M20.3 18a10 10 0 1 0-16.6 0"/></svg>',
  water: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.7S6 9.4 6 13.8a6 6 0 0 0 12 0C18 9.4 12 2.7 12 2.7Z"/></svg>',
  glucose: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6L6 18a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l-4-9V3"/><path d="M8 15h8"/></svg>',
  uric: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v5l5 7.5a2 2 0 0 1-1.7 3H6.7a2 2 0 0 1-1.7-3L10 8V3"/></svg>',
  bp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l2.5-7 4 14 2.5-7H21"/></svg>',
  measure: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="9" width="18" height="7" rx="1.5"/><path d="M7 9v3M11 9v3M15 9v3M19 9v3"/></svg>',
  period: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/><circle cx="12" cy="15" r="1.2"/></svg>',
  idea: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.8 1 1.6 1 2.5h6c0-.9.3-1.7 1-2.5A6 6 0 0 0 12 3Z"/></svg>',
  milestone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3v18M5 4h13l-2.5 4 2.5 4H5"/></svg>',
  checkup: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/><path d="m9 15 2 2 4-4"/></svg>',
  meds: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="3" width="10" height="18" rx="5"/><path d="M12 3v18"/></svg>',
  health: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h5v18H6a2 2 0 0 0-2 2V5Z"/><path d="M20 5a2 2 0 0 0-2-2h-5v18h5a2 2 0 0 1 2 2V5Z"/></svg>',
};

// 轻提示
let _toastEl = null;
function toast(msg) {
  if (!_toastEl) {
    _toastEl = document.createElement('div');
    _toastEl.className = 'toast';
    document.body.appendChild(_toastEl);
  }
  _toastEl.textContent = msg;
  _toastEl.classList.add('show');
  clearTimeout(_toastEl._t);
  _toastEl._t = setTimeout(function () { _toastEl.classList.remove('show'); }, 1800);
}

// 确认弹窗
function confirmDialog(title, text, onConfirm) {
  const overlay = document.createElement('div');
  overlay.className = 'overlay';
  overlay.innerHTML =
    '<div class="confirm-box">' +
      '<div class="cb-title">' + esc(title) + '</div>' +
      '<div class="cb-text">' + esc(text) + '</div>' +
      '<div class="cb-actions">' +
        '<button class="btn btn-ghost btn-block" data-act="cancel">取消</button>' +
        '<button class="btn btn-primary btn-block" data-act="ok">确认删除</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(overlay);
  overlay.addEventListener('click', function (e) {
    const act = e.target.getAttribute && e.target.getAttribute('data-act');
    if (act === 'cancel') overlay.remove();
    else if (act === 'ok') { overlay.remove(); onConfirm(); }
    else if (e.target === overlay) overlay.remove();
  });
}

// 空状态
function emptyState(text) {
  return '<div class="empty">' + esc(text) + '</div>';
}

// 选项组（chip）：options=[{key,label,restricted}]，selected 为 Set
function renderChips(options, selected, extraClass) {
  return options.map(function (o) {
    const on = selected && selected.has(o.key);
    let cls = 'chip' + (on ? ' on' : '') + (o.restricted ? ' restricted' : '') + (extraClass ? ' ' + extraClass : '');
    return '<span class="' + cls + '" data-key="' + o.key + '">' + esc(o.label) + '</span>';
  }).join('');
}

// 绑定 chip 单选 / 多选切换（点击后同步更新 .on 高亮状态）
function bindChips(container, options, selectedSet, multi, onChange) {
  const chips = container.querySelectorAll('.chip[data-key]');
  chips.forEach(function (el) {
    el.addEventListener('click', function () {
      const key = el.getAttribute('data-key');
      const opt = options.find(function (o) { return o.key === key; });
      let on;
      if (!multi) {
        selectedSet.clear();
        selectedSet.add(key);
        on = true;
        chips.forEach(function (c) { c.classList.toggle('on', c === el); });
      } else {
        if (selectedSet.has(key)) { selectedSet.delete(key); on = false; }
        else { selectedSet.add(key); on = true; }
        el.classList.toggle('on', on);
      }
      if (onChange) onChange(key, on, opt);
    });
  });
}

// 5 分钟轻计时器
function openTimer(opts) {
  opts = opts || {};
  const label = opts.label || '先做 5 分钟';
  const total = (opts.minutes || 5) * 60;

  const overlay = document.createElement('div');
  overlay.className = 'overlay';
  overlay.innerHTML =
    '<div class="timer-card">' +
      '<div class="t-label">' + esc(label) + '</div>' +
      '<div class="t-time">05:00</div>' +
      '<div class="t-actions">' +
        '<button class="btn btn-ghost btn-block" data-act="close">取消</button>' +
        '<button class="btn btn-primary btn-block" data-act="toggle">暂停</button>' +
      '</div>' +
      '<button class="btn btn-ghost btn-block btn-sm" data-act="done" style="margin-top:8px">做完了，提前结束</button>' +
    '</div>';
  document.body.appendChild(overlay);

  const timeEl = overlay.querySelector('.t-time');
  const toggleBtn = overlay.querySelector('[data-act="toggle"]');
  let remaining = total;
  let running = true;
  let timer = null;

  function renderTime() {
    const m = String(Math.floor(remaining / 60)).padStart(2, '0');
    const s = String(remaining % 60).padStart(2, '0');
    timeEl.textContent = m + ':' + s;
  }

  function stopTimer() {
    if (timer) { clearInterval(timer); timer = null; }
  }

  function finish() {
    stopTimer();
    overlay.remove();
    if (opts.onDone) opts.onDone();
  }

  timer = setInterval(function () {
    if (!running) return;
    remaining--;
    if (remaining <= 0) {
      remaining = 0;
      renderTime();
      finish();
    } else {
      renderTime();
    }
  }, 1000);

  overlay.addEventListener('click', function (e) {
    const act = e.target.getAttribute && e.target.getAttribute('data-act');
    if (act === 'close') { stopTimer(); overlay.remove(); }
    else if (act === 'done') { finish(); }
    else if (act === 'toggle') {
      running = !running;
      toggleBtn.textContent = running ? '暂停' : '继续';
    } else if (e.target === overlay) { stopTimer(); overlay.remove(); }
  });
}
