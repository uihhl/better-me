/**
 * ============================================================
 *  record.js — 做更好的自己 · 记录页（Tab 2）
 * ============================================================
 *  分类入口 → 二级表单页（饮食 / 运动 / 身体指标 / 作息与情绪 / 行动计数）
 */

const RECORD_ENTRIES = [
  { key: 'meal', title: '饮食', sub: '记一餐：餐次 + 品类 + 份量' },
  { key: 'exercise', title: '运动', sub: '记一次运动：类型 + 时长 + 强度' },
  { key: 'metrics', title: '身体指标', sub: '体重、饮水（围度 / 血糖等第二阶段）' },
  { key: 'sleep', title: '作息与情绪', sub: '上床 / 起床时间 + 情绪标签' },
  { key: 'action', title: '行动计数', sub: '记一件做成的小事' },
];

// 饮食规则提示（第 6.2 / 9.3 节）
function mealHints(categories) {
  const s = new Set(categories || []);
  const hints = [];
  if (!s.has('vegetable')) hints.push(DIET_RULE_HINTS.no_vegetable);
  if (s.has('refined_grain') && !s.has('protein')) hints.push(DIET_RULE_HINTS.many_staple);
  if ((s.has('refined_grain') || s.has('whole_grain')) && (s.has('sweets') || s.has('sugary_drink'))) hints.push(DIET_RULE_HINTS.staple_plus_sweet);
  if (s.has('sugary_drink')) hints.push(DIET_HINTS.sugary_drink);
  if (s.has('alcohol')) hints.push(DIET_HINTS.alcohol);
  if (s.has('high_purine')) hints.push(DIET_HINTS.high_purine);
  return hints;
}

// 通用历史列表渲染
function historyHtml(table, fmt) {
  const rows = DB.list(table, {});
  if (!rows.length) return emptyState('还没有记录，记下第一笔吧。');
  return rows.map(function (r) {
    return '<div class="list-item">' +
      '<div class="li-main">' + fmt(r) + '</div>' +
      '<span class="li-time">' + esc(r.log_date) + '</span>' +
      '<button class="del-btn" data-del="' + r.id + '" data-table="' + table + '">×</button>' +
    '</div>';
  }).join('');
}

// 二级页头部
function subhead(title) {
  return '<div class="subhead"><button class="back-btn" data-back="1">' + ICONS.back + ' 返回</button><h2>' + esc(title) + '</h2></div>';
}

function dateField(id, val) {
  return '<input type="date" id="' + id + '" value="' + esc(val || todayStr()) + '">';
}

const RecordView = {
  mode: null,   // null | { category, preset }
  notice: null,

  render() {
    return this.mode ? this.renderForm(this.mode) : this.renderList();
  },

  afterRender(container) {
    if (this.mode) this.bindForm(container, this.mode);
    else this.bindList(container);
  },

  open(key, preset) {
    let category = key;
    let p = preset || {};
    if (key === 'water') { category = 'metrics'; p = { section: 'water' }; }
    else if (key === 'weight') { category = 'metrics'; p = { section: 'weight' }; }
    this.mode = { category: category, preset: p };
    this.notice = null;
    App.render();
  },

  back() {
    this.mode = null;
    this.notice = null;
    App.render();
  },

  // ============ 分类列表 ============
  renderList() {
    const cards = RECORD_ENTRIES.map(function (e) {
      return '<button class="entry-card" data-open="' + e.key + '">' +
        '<div class="ec-icon">' + ICONS[e.key] + '</div>' +
        '<div class="ec-main"><div class="ec-title">' + esc(e.title) + '</div><div class="ec-sub">' + esc(e.sub) + '</div></div>' +
        '<span class="ec-arrow">›</span>' +
      '</button>';
    }).join('');
    return '<div class="top-hero"><h1>记录</h1><div class="subtitle">记一笔，不追完美</div></div>' + cards;
  },

  bindList(container) {
    on(container, '[data-open]', function (e) {
      RecordView.open(e.target.closest('[data-open]').getAttribute('data-open'));
    });
  },

  // ============ 表单分派 ============
  renderForm(mode) {
    const c = mode.category;
    if (c === 'meal') return this.renderMeal();
    if (c === 'exercise') return this.renderExercise(mode.preset);
    if (c === 'metrics') return this.renderMetrics(mode.preset);
    if (c === 'sleep') return this.renderSleep();
    if (c === 'action') return this.renderAction(mode.preset);
    return '';
  },

  bindForm(container, mode) {
    const c = mode.category;
    on(container, '[data-back]', function () { RecordView.back(); });
    // 通用删除
    container.querySelectorAll('[data-del]').forEach(function (el) {
      el.addEventListener('click', function () {
        const id = el.getAttribute('data-del');
        const table = el.getAttribute('data-table');
        confirmDialog('删除这条记录？', '删除后可再补记，不会有任何惩罚。', function () {
          DB.remove(table, id);
          App.render();
        });
      });
    });
    if (c === 'meal') this.bindMeal(container);
    else if (c === 'exercise') this.bindExercise(container, mode.preset);
    else if (c === 'metrics') this.bindMetrics(container, mode.preset);
    else if (c === 'sleep') this.bindSleep(container);
    else if (c === 'action') this.bindAction(container, mode.preset);
  },

  noticeBlock() {
    return this.notice ? '<div class="notice">' + this.notice + '</div>' : '';
  },

  // ============ 饮食 ============
  renderMeal() {
    const hint = '<span class="hint">品类可多选，不记热量</span>';
    return subhead('饮食') +
      this.noticeBlock() +
      '<div class="card">' +
        '<div class="card-title">记一餐 ' + hint + '</div>' +
        '<div class="field"><div class="field-label">餐次</div><div class="seg" data-chips="meal_type">' + renderChips(MEAL_TYPES, new Set([])) + '</div></div>' +
        '<div class="field"><div class="field-label">品类 <span class="optional">（可多选）</span></div><div class="seg" data-chips="categories">' + renderChips(MEAL_CATEGORIES, new Set([])) + '</div></div>' +
        '<div class="field"><div class="field-label">份量 <span class="optional">（可选）</span></div><div class="seg" data-chips="portion">' + renderChips(PORTIONS, new Set([])) + '</div></div>' +
        '<div class="field"><div class="field-label">餐后体感 <span class="optional">（可选）</span></div><div class="seg" data-chips="afterfeel">' + renderChips(AFTERFEELS, new Set([])) + '</div></div>' +
        '<div class="field"><div class="field-label">备注 <span class="optional">（可选）</span></div><textarea id="meal-note" placeholder="随便写点"></textarea></div>' +
        '<div class="field"><div class="field-label">日期</div>' + dateField('meal-date') + '</div>' +
        '<button class="btn btn-primary btn-block" data-submit="meal">保存这一餐</button>' +
      '</div>' +
      '<div class="card"><div class="card-title">历史记录</div>' +
        historyHtml('meals', function (r) {
          const cats = (r.categories || []).map(function (c) { return labelOf(MEAL_CATEGORIES, c); });
          const sub = [labelOf(PORTIONS, r.portion), labelOf(AFTERFEELS, r.afterfeel), r.note].filter(Boolean).join(' · ');
          return '<div class="li-title"><span class="tag">' + esc(labelOf(MEAL_TYPES, r.meal_type)) + '</span>' + esc(cats.join('、') || '未选品类') + '</div>' +
            (sub ? '<div class="li-sub">' + esc(sub) + '</div>' : '');
        }) +
      '</div>';
  },

  bindMeal(container) {
    const mealType = new Set();
    const categories = new Set();
    const portion = new Set();
    const afterfeel = new Set();

    bindChips(container.querySelector('[data-chips="meal_type"]'), MEAL_TYPES, mealType, false);
    bindChips(container.querySelector('[data-chips="categories"]'), MEAL_CATEGORIES, categories, true);
    bindChips(container.querySelector('[data-chips="portion"]'), PORTIONS, portion, false);
    bindChips(container.querySelector('[data-chips="afterfeel"]'), AFTERFEELS, afterfeel, false);

    container.querySelector('[data-submit="meal"]').addEventListener('click', function () {
      const cats = Array.from(categories);
      if (!cats.length) { toast('至少勾选一个品类'); return; }
      const rec = {
        meal_type: Array.from(mealType)[0] || 'lunch',
        categories: cats,
        portion: Array.from(portion)[0] || null,
        afterfeel: Array.from(afterfeel)[0] || null,
        note: container.querySelector('#meal-note').value.trim() || null,
        log_date: container.querySelector('#meal-date').value || todayStr(),
      };
      DB.put('meals', rec);
      const hints = mealHints(cats);
      RecordView.notice = hints.length ? hints.join(' ') : null;
      App.render();
      toast(hints.length ? '已记录，注意下方小提示' : '已记录这一餐');
    });
  },

  // ============ 运动 ============
  renderExercise(preset) {
    const initType = (preset && preset.type) ? new Set([preset.type]) : new Set([]);
    return subhead('运动') +
      this.noticeBlock() +
      '<div class="card">' +
        '<div class="card-title">记一次运动 <span class="hint">当前阶段以低强度为主</span></div>' +
        '<div class="field"><div class="field-label">类型</div><div class="seg" data-chips="type">' + renderChips(EXERCISE_TYPES, initType) + '</div></div>' +
        '<div class="field" id="dance-field" style="display:' + (initType.has('online_dance') ? '' : 'none') + '"><div class="field-label">跟跳版本 <span class="optional">（选网络跟跳操时）</span></div><div class="seg" data-chips="version">' + renderChips(DANCE_VERSIONS, new Set([])) + '</div></div>' +
        '<div class="field"><div class="field-label">时长（分钟） <span class="optional">（可选）</span></div><input type="number" id="ex-duration" inputmode="numeric" min="0" placeholder="如 15"></div>' +
        '<div class="field"><div class="field-label">强度</div><div class="seg" data-chips="intensity">' + renderChips(INTENSITIES, new Set(['easy'])) + '</div><div id="intensity-note"></div></div>' +
        '<div class="field"><div class="field-label">身体感受备注 <span class="optional">（可选）</span></div><textarea id="ex-note" placeholder="如：膝盖无不适 / 有点累"></textarea></div>' +
        '<div class="field"><div class="field-label">日期</div>' + dateField('ex-date') + '</div>' +
        '<button class="btn btn-primary btn-block" data-submit="exercise">保存这次运动</button>' +
      '</div>' +
      '<div class="card"><div class="card-title">历史记录</div>' +
        historyHtml('exercises', function (r) {
          const parts = [labelOf(EXERCISE_TYPES, r.type), r.duration_min ? num(r.duration_min) + ' 分钟' : '', labelOf(INTENSITIES, r.intensity)].filter(Boolean);
          const sub = [r.version ? labelOf(DANCE_VERSIONS, r.version) : '', r.note].filter(Boolean).join(' · ');
          return '<div class="li-title">' + esc(parts.join(' · ')) + '</div>' + (sub ? '<div class="li-sub">' + esc(sub) + '</div>' : '');
        }) +
      '</div>';
  },

  bindExercise(container, preset) {
    const type = new Set((preset && preset.type) ? [preset.type] : []);
    const version = new Set();
    const intensity = new Set(['easy']);
    const danceField = container.querySelector('#dance-field');
    const intNote = container.querySelector('#intensity-note');

    bindChips(container.querySelector('[data-chips="type"]'), EXERCISE_TYPES, type, false, function (key, on) {
      danceField.style.display = key === 'online_dance' ? '' : 'none';
    });
    bindChips(container.querySelector('[data-chips="version"]'), DANCE_VERSIONS, version, false);
    bindChips(container.querySelector('[data-chips="intensity"]'), INTENSITIES, intensity, false, function (key) {
      if (key === 'hard') {
        intensity.clear();
        intensity.add('easy');
        intNote.innerHTML = '<div class="notice">' + esc(HARD_RESTRICTED_NOTICE) + '</div>';
        App.render();
      } else {
        intNote.innerHTML = '';
      }
    });

    container.querySelector('[data-submit="exercise"]').addEventListener('click', function () {
      const t = Array.from(type)[0];
      if (!t) { toast('选一下运动类型'); return; }
      const rec = {
        type: t,
        version: t === 'online_dance' ? (Array.from(version)[0] || null) : null,
        duration_min: container.querySelector('#ex-duration').value ? num(container.querySelector('#ex-duration').value) : null,
        intensity: Array.from(intensity)[0] || 'easy',
        note: container.querySelector('#ex-note').value.trim() || null,
        log_date: container.querySelector('#ex-date').value || todayStr(),
      };
      DB.put('exercises', rec);
      RecordView.notice = null;
      App.render();
      toast('已记录这次运动');
    });
  },

  // ============ 身体指标 ============
  renderMetrics(preset) {
    const today = todayStr();
    const waterToday = DB.list('water_logs', { from: today, to: today }).reduce(function (s, r) { return s + num(r.amount_ml); }, 0);
    const target = num(DB.getProfile().water_target_ml) || 2000;

    return subhead('身体指标') +
      this.noticeBlock() +
      '<div class="card" data-section="weight">' +
        '<div class="card-title">体重 <span class="hint">每周 2–3 次，非每日必记</span></div>' +
        '<div class="field"><div class="field-label">晨起体重（kg） <span class="optional">（可选）</span></div><input type="number" id="wt-kg" inputmode="decimal" step="0.1" placeholder="如 114.5"></div>' +
        '<div class="field"><div class="field-label">备注 <span class="optional">（可选）</span></div><input type="text" id="wt-note" placeholder="空腹 / 便后等"></div>' +
        '<div class="field"><div class="field-label">日期</div>' + dateField('wt-date') + '</div>' +
        '<button class="btn btn-primary btn-block" data-submit="weight">保存体重</button>' +
        '<div style="margin-top:12px">' + historyHtml('weight_logs', function (r) {
          return '<div class="li-title">' + num(r.weight_kg) + ' kg</div>' + (r.note ? '<div class="li-sub">' + esc(r.note) + '</div>' : '');
        }) + '</div>' +
      '</div>' +

      '<div class="card" data-section="water">' +
        '<div class="card-title">饮水 <span class="hint">今日 ' + waterToday + ' / ' + target + ' ml</span></div>' +
        '<div class="seg" style="margin-bottom:12px">' +
          '<button class="btn btn-primary soft btn-sm" data-water="250">+ 一杯 250ml</button>' +
          '<button class="btn btn-primary soft btn-sm" data-water="500">+ 500ml</button>' +
        '</div>' +
        '<div class="field"><div class="field-label">或手动输入（ml）</div><input type="number" id="water-ml" inputmode="numeric" min="0" placeholder="如 300"></div>' +
        '<div class="field"><div class="field-label">日期</div>' + dateField('water-date') + '</div>' +
        '<button class="btn btn-primary btn-block" data-submit="water">记一次饮水</button>' +
        '<div style="margin-top:12px">' + historyHtml('water_logs', function (r) {
          return '<div class="li-title">' + num(r.amount_ml) + ' ml</div>';
        }) + '</div>' +
      '</div>' +

      '<div class="card">' +
        '<div class="card-title">更多指标</div>' +
        '<div class="empty">围度、血糖、尿酸、血压 · 第二阶段开放</div>' +
      '</div>';
  },

  bindMetrics(container, preset) {
    function addWater(ml) {
      DB.put('water_logs', { amount_ml: ml, log_date: todayStr() });
      RecordView.notice = null;
      App.render();
      toast('已记 ' + ml + ' ml 水');
    }
    container.querySelectorAll('[data-water]').forEach(function (el) {
      el.addEventListener('click', function () { addWater(num(el.getAttribute('data-water'))); });
    });

    container.querySelector('[data-submit="weight"]').addEventListener('click', function () {
      const v = container.querySelector('#wt-kg').value;
      if (!v) { toast('填一下体重数值'); return; }
      DB.put('weight_logs', {
        weight_kg: num(v),
        note: container.querySelector('#wt-note').value.trim() || null,
        log_date: container.querySelector('#wt-date').value || todayStr(),
      });
      RecordView.notice = null;
      App.render();
      toast('已记录体重');
    });

    container.querySelector('[data-submit="water"]').addEventListener('click', function () {
      const v = num(container.querySelector('#water-ml').value);
      if (!v) { toast('填一下饮水量'); return; }
      DB.put('water_logs', { amount_ml: v, log_date: container.querySelector('#water-date').value || todayStr() });
      RecordView.notice = null;
      App.render();
      toast('已记 ' + v + ' ml 水');
    });

    if (preset && preset.section) {
      const sec = container.querySelector('[data-section="' + preset.section + '"]');
      if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  },

  // ============ 作息与情绪 ============
  renderSleep() {
    return subhead('作息与情绪') +
      this.noticeBlock() +
      '<div class="card">' +
        '<div class="card-title">作息</div>' +
        '<div class="field"><div class="field-label">上床时间</div><input type="time" id="bed-time" value="' + (DB.getProfile().bed_time || '23:00') + '"></div>' +
        '<div class="field"><div class="field-label">起床时间</div><input type="time" id="wake-time" value="' + (DB.getProfile().wake_time || '08:00') + '"></div>' +
        '<div class="field"><div class="field-label">日期 <span class="optional">（按起床日归属）</span></div>' + dateField('sleep-date') + '</div>' +
        '<div id="sleep-calc" class="notice soft" style="display:none"></div>' +
        '<button class="btn btn-primary btn-block" data-submit="sleep">保存作息</button>' +
        '<div style="margin-top:12px">' + historyHtml('sleep_logs', function (r) {
          return '<div class="li-title">' + esc(fmtTime(r.bed_time)) + ' → ' + esc(fmtTime(r.wake_time)) + '</div>' +
            '<div class="li-sub">睡眠约 ' + num(r.duration_hours) + ' 小时</div>';
        }) + '</div>' +
      '</div>' +

      '<div class="card">' +
        '<div class="card-title">情绪 <span class="optional">（可选）</span></div>' +
        '<div class="field"><div class="field-label">今天的情绪</div><div class="seg" data-chips="mood">' + renderChips(MOODS, new Set([])) + '</div></div>' +
        '<div class="field"><div class="field-label">备注 <span class="optional">（可选）</span></div><input type="text" id="mood-note" placeholder="可选，写一两句"></div>' +
        '<div class="field"><div class="field-label">日期</div>' + dateField('mood-date') + '</div>' +
        '<button class="btn btn-primary btn-block" data-submit="mood">保存情绪</button>' +
        '<div style="margin-top:12px">' + historyHtml('mood_logs', function (r) {
          return '<div class="li-title">' + esc(labelOf(MOODS, r.mood)) + '</div>' + (r.note ? '<div class="li-sub">' + esc(r.note) + '</div>' : '');
        }) + '</div>' +
      '</div>';
  },

  bindSleep(container) {
    const bedEl = container.querySelector('#bed-time');
    const wakeEl = container.querySelector('#wake-time');
    const calcEl = container.querySelector('#sleep-calc');

    function updateCalc() {
      const h = calcSleepHours(bedEl.value, wakeEl.value);
      if (h != null) {
        calcEl.style.display = '';
        calcEl.textContent = '预计睡眠约 ' + h + ' 小时';
      } else {
        calcEl.style.display = 'none';
      }
    }
    bedEl.addEventListener('change', updateCalc);
    wakeEl.addEventListener('change', updateCalc);

    container.querySelector('[data-submit="sleep"]').addEventListener('click', function () {
      const bed = bedEl.value, wake = wakeEl.value;
      if (!bed || !wake) { toast('填一下上床和起床时间'); return; }
      DB.put('sleep_logs', {
        bed_time: bed,
        wake_time: wake,
        duration_hours: calcSleepHours(bed, wake),
        log_date: container.querySelector('#sleep-date').value || todayStr(),
      });
      RecordView.notice = null;
      App.render();
      toast('已记录作息');
    });

    const mood = new Set();
    bindChips(container.querySelector('[data-chips="mood"]'), MOODS, mood, false);
    container.querySelector('[data-submit="mood"]').addEventListener('click', function () {
      const m = Array.from(mood)[0];
      if (!m) { toast('选一下今天的情绪'); return; }
      DB.put('mood_logs', {
        mood: m,
        note: container.querySelector('#mood-note').value.trim() || null,
        log_date: container.querySelector('#mood-date').value || todayStr(),
      });
      RecordView.notice = null;
      App.render();
      toast('已记录情绪');
    });
  },

  // ============ 行动计数 ============
  renderAction(preset) {
    const initial = preset && preset.category ? new Set([preset.category]) : new Set(['life']);
    return subhead('行动计数') +
      this.noticeBlock() +
      '<div class="card">' +
        '<div class="card-title">记一件做成的小事 <span class="hint">小事也算数</span></div>' +
        '<div class="field"><div class="field-label">分类</div><div class="seg" data-chips="category">' + renderChips(ACTION_CATEGORIES, initial) + '</div></div>' +
        '<div class="field"><div class="field-label">做了什么</div><input type="text" id="ac-content" placeholder="如：' + ACTION_EXAMPLES.join('、') + '"></div>' +
        '<div class="field"><div class="field-label">耗时（分钟） <span class="optional">（可选）</span></div><input type="number" id="ac-duration" inputmode="numeric" min="0" placeholder="可选"></div>' +
        '<div class="field"><div class="field-label">日期</div>' + dateField('ac-date') + '</div>' +
        '<button class="btn btn-primary btn-block" data-submit="action">记下这件事</button>' +
      '</div>' +
      '<div class="card"><div class="card-title">历史记录</div>' +
        historyHtml('daily_actions', function (r) {
          return '<div class="li-title"><span class="tag">' + esc(labelOf(ACTION_CATEGORIES, r.category)) + '</span>' + esc(r.content) + '</div>' +
            (r.duration_min ? '<div class="li-sub">耗时 ' + num(r.duration_min) + ' 分钟</div>' : '');
        }) +
      '</div>';
  },

  bindAction(container, preset) {
    const category = new Set([(preset && preset.category) || 'life']);
    bindChips(container.querySelector('[data-chips="category"]'), ACTION_CATEGORIES, category, false);

    container.querySelector('[data-submit="action"]').addEventListener('click', function () {
      const content = container.querySelector('#ac-content').value.trim();
      if (!content) { toast('写一句做了什么'); return; }
      DB.put('daily_actions', {
        category: Array.from(category)[0] || 'life',
        content: content,
        duration_min: container.querySelector('#ac-duration').value ? num(container.querySelector('#ac-duration').value) : null,
        done_at: new Date().toISOString(),
        log_date: container.querySelector('#ac-date').value || todayStr(),
      });
      RecordView.notice = null;
      App.render();
      toast('已记下这件事');
    });
  },
};
