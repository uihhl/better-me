/**
 * ============================================================
 *  record.js — 做更好的自己 · 记录页（Tab 2）
 * ============================================================
 *  分类入口 → 二级表单页（饮食 / 运动 / 身体指标 / 作息与情绪 / 行动计数）
 */

const RECORD_ENTRIES = [
  { key: 'meal', title: '饮食', sub: '记一餐：餐次 + 品类 + 份量' },
  { key: 'exercise', title: '运动', sub: '记一次运动：类型 + 时长 + 强度' },
  { key: 'water', title: '喝水', sub: '记一杯水，看今日进度' },
  { key: 'weight', title: '体重', sub: '每周 2–3 次，看长期趋势' },
  { key: 'sleep', title: '作息与情绪', sub: '上床 / 起床时间 + 情绪标签' },
  { key: 'action', title: '行动计数', sub: '记一件做成的小事' },
  { key: 'glucose', title: '血糖', sub: '空腹 / 餐后 / 随机' },
  { key: 'uric', title: '尿酸', sub: '记录数值，遵医嘱复查' },
  { key: 'bp', title: '血压', sub: '收缩压 / 舒张压' },
  { key: 'measure', title: '围度', sub: '腰 / 臀 / 大腿等' },
  { key: 'period', title: '月经', sub: '记录周期与不适' },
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
    this.mode = { category: key, preset: preset || {} };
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
    if (c === 'weight') return this.renderWeight();
    if (c === 'water') return this.renderWater();
    if (c === 'sleep') return this.renderSleep();
    if (c === 'action') return this.renderAction(mode.preset);
    if (c === 'glucose') return this.renderGlucose();
    if (c === 'uric') return this.renderUric();
    if (c === 'bp') return this.renderBp();
    if (c === 'measure') return this.renderMeasure();
    if (c === 'period') return this.renderPeriod();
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
    else if (c === 'weight') this.bindWeight(container);
    else if (c === 'water') this.bindWater(container);
    else if (c === 'sleep') this.bindSleep(container);
    else if (c === 'action') this.bindAction(container, mode.preset);
    else if (c === 'glucose') this.bindGlucose(container);
    else if (c === 'uric') this.bindUric(container);
    else if (c === 'bp') this.bindBp(container);
    else if (c === 'measure') this.bindMeasure(container);
    else if (c === 'period') this.bindPeriod(container);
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

  // ============ 体重 ============
  renderWeight() {
    return subhead('体重') +
      this.noticeBlock() +
      '<div class="card">' +
        '<div class="card-title">晨起体重 <span class="hint">每周 2–3 次，看长期趋势</span></div>' +
        '<div class="field"><div class="field-label">体重（kg）</div><input type="number" id="wt-kg" inputmode="decimal" step="0.1" placeholder="如 114.5"></div>' +
        '<div class="field"><div class="field-label">备注 <span class="optional">（可选）</span></div><input type="text" id="wt-note" placeholder="空腹 / 便后等"></div>' +
        '<div class="field"><div class="field-label">日期</div>' + dateField('wt-date') + '</div>' +
        '<button class="btn btn-primary btn-block" data-submit="weight">保存体重</button>' +
        '<div style="margin-top:12px">' + historyHtml('weight_logs', function (r) {
          return '<div class="li-title">' + num(r.weight_kg) + ' kg</div>' + (r.note ? '<div class="li-sub">' + esc(r.note) + '</div>' : '');
        }) + '</div>' +
      '</div>';
  },

  bindWeight(container) {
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
  },

  // ============ 喝水 ============
  renderWater() {
    const today = todayStr();
    const waterToday = DB.list('water_logs', { from: today, to: today }).reduce(function (s, r) { return s + num(r.amount_ml); }, 0);
    const target = num(DB.getProfile().water_target_ml) || 2000;
    const pct = Math.min(100, Math.round(waterToday / target * 100));

    return subhead('喝水') +
      this.noticeBlock() +
      '<div class="card">' +
        '<div class="card-title">今日饮水 <span class="hint">' + waterToday + ' / ' + target + ' ml</span></div>' +
        '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
        '<div style="margin-top:14px;display:flex;gap:8px">' +
          '<button class="btn btn-primary soft btn-block" data-water="250">+ 一杯 250ml</button>' +
          '<button class="btn btn-primary soft btn-block" data-water="500">+ 500ml</button>' +
        '</div>' +
        '<div class="field" style="margin-top:12px"><div class="field-label">或手动输入（ml）</div><input type="number" id="water-ml" inputmode="numeric" min="0" placeholder="如 300"></div>' +
        '<div class="field"><div class="field-label">日期</div>' + dateField('water-date') + '</div>' +
        '<button class="btn btn-primary btn-block" data-submit="water">记一次饮水</button>' +
        '<div style="margin-top:12px">' + historyHtml('water_logs', function (r) {
          return '<div class="li-title">' + num(r.amount_ml) + ' ml</div>';
        }) + '</div>' +
      '</div>';
  },

  bindWater(container) {
    function addWater(ml) {
      DB.put('water_logs', { amount_ml: ml, log_date: todayStr() });
      RecordView.notice = null;
      App.render();
      toast('已记 ' + ml + ' ml 水');
    }
    container.querySelectorAll('[data-water]').forEach(function (el) {
      el.addEventListener('click', function () { addWater(num(el.getAttribute('data-water'))); });
    });
    container.querySelector('[data-submit="water"]').addEventListener('click', function () {
      const v = num(container.querySelector('#water-ml').value);
      if (!v) { toast('填一下饮水量'); return; }
      DB.put('water_logs', { amount_ml: v, log_date: container.querySelector('#water-date').value || todayStr() });
      RecordView.notice = null;
      App.render();
      toast('已记 ' + v + ' ml 水');
    });
  },

  // ============ 血糖 ============
  renderGlucose() {
    return subhead('血糖') +
      this.noticeBlock() +
      '<div class="card">' +
        '<div class="card-title">记一次血糖 <span class="hint">仅供参考，异常请就医</span></div>' +
        '<div class="field"><div class="field-label">类型</div><div class="seg" data-chips="gtype">' + renderChips(GLUCOSE_TYPES, new Set(['fasting'])) + '</div></div>' +
        '<div class="field"><div class="field-label">数值（mmol/L）</div><input type="number" id="glu-value" inputmode="decimal" step="0.1" placeholder="如 5.2"></div>' +
        '<div class="field"><div class="field-label">备注 <span class="optional">（可选）</span></div><input type="text" id="glu-note" placeholder="如 空腹晨起"></div>' +
        '<div class="field"><div class="field-label">日期</div>' + dateField('glu-date') + '</div>' +
        '<button class="btn btn-primary btn-block" data-submit="glucose">保存血糖</button>' +
        '<div style="margin-top:12px">' + historyHtml('glucose_logs', function (r) {
          return '<div class="li-title"><span class="tag">' + esc(labelOf(GLUCOSE_TYPES, r.type)) + '</span>' + num(r.value_mmol) + ' mmol/L</div>' + (r.note ? '<div class="li-sub">' + esc(r.note) + '</div>' : '');
        }) + '</div>' +
      '</div>';
  },

  bindGlucose(container) {
    const gtype = new Set(['fasting']);
    bindChips(container.querySelector('[data-chips="gtype"]'), GLUCOSE_TYPES, gtype, false);
    container.querySelector('[data-submit="glucose"]').addEventListener('click', function () {
      const v = container.querySelector('#glu-value').value;
      if (!v) { toast('填一下血糖数值'); return; }
      DB.put('glucose_logs', {
        type: Array.from(gtype)[0] || 'fasting',
        value_mmol: num(v),
        note: container.querySelector('#glu-note').value.trim() || null,
        log_date: container.querySelector('#glu-date').value || todayStr(),
      });
      RecordView.notice = null;
      App.render();
      toast('已记录血糖');
    });
  },

  // ============ 尿酸 ============
  renderUric() {
    return subhead('尿酸') +
      this.noticeBlock() +
      '<div class="card">' +
        '<div class="card-title">记一次尿酸 <span class="hint">数值仅供参考，遵医嘱</span></div>' +
        '<div class="field"><div class="field-label">数值（μmol/L）</div><input type="number" id="uric-value" inputmode="numeric" placeholder="如 380"></div>' +
        '<div class="field"><div class="field-label">备注 <span class="optional">（可选）</span></div><input type="text" id="uric-note" placeholder="如 空腹"></div>' +
        '<div class="field"><div class="field-label">日期</div>' + dateField('uric-date') + '</div>' +
        '<button class="btn btn-primary btn-block" data-submit="uric">保存尿酸</button>' +
        '<div style="margin-top:12px">' + historyHtml('uric_acid_logs', function (r) {
          return '<div class="li-title">' + num(r.value_umol) + ' μmol/L</div>' + (r.note ? '<div class="li-sub">' + esc(r.note) + '</div>' : '');
        }) + '</div>' +
      '</div>';
  },

  bindUric(container) {
    container.querySelector('[data-submit="uric"]').addEventListener('click', function () {
      const v = container.querySelector('#uric-value').value;
      if (!v) { toast('填一下尿酸数值'); return; }
      DB.put('uric_acid_logs', {
        value_umol: num(v),
        note: container.querySelector('#uric-note').value.trim() || null,
        log_date: container.querySelector('#uric-date').value || todayStr(),
      });
      RecordView.notice = null;
      App.render();
      toast('已记录尿酸');
    });
  },

  // ============ 血压 ============
  renderBp() {
    return subhead('血压') +
      this.noticeBlock() +
      '<div class="card">' +
        '<div class="card-title">记一次血压 <span class="hint">静坐 5 分钟后再测更准</span></div>' +
        '<div class="field"><div class="field-label">收缩压 / 高压（mmHg）</div><input type="number" id="bp-sys" inputmode="numeric" placeholder="如 118"></div>' +
        '<div class="field"><div class="field-label">舒张压 / 低压（mmHg）</div><input type="number" id="bp-dia" inputmode="numeric" placeholder="如 76"></div>' +
        '<div class="field"><div class="field-label">备注 <span class="optional">（可选）</span></div><input type="text" id="bp-note" placeholder="如 晨起"></div>' +
        '<div class="field"><div class="field-label">日期</div>' + dateField('bp-date') + '</div>' +
        '<button class="btn btn-primary btn-block" data-submit="bp">保存血压</button>' +
        '<div style="margin-top:12px">' + historyHtml('bp_logs', function (r) {
          return '<div class="li-title">' + num(r.systolic) + ' / ' + num(r.diastolic) + ' mmHg</div>' + (r.note ? '<div class="li-sub">' + esc(r.note) + '</div>' : '');
        }) + '</div>' +
      '</div>';
  },

  bindBp(container) {
    container.querySelector('[data-submit="bp"]').addEventListener('click', function () {
      const s = container.querySelector('#bp-sys').value, d = container.querySelector('#bp-dia').value;
      if (!s || !d) { toast('填一下高压和低压'); return; }
      DB.put('bp_logs', {
        systolic: num(s),
        diastolic: num(d),
        note: container.querySelector('#bp-note').value.trim() || null,
        log_date: container.querySelector('#bp-date').value || todayStr(),
      });
      RecordView.notice = null;
      App.render();
      toast('已记录血压');
    });
  },

  // ============ 围度 ============
  renderMeasure() {
    return subhead('围度') +
      this.noticeBlock() +
      '<div class="card">' +
        '<div class="card-title">记一次围度 <span class="hint">同一部位固定时间测更可比</span></div>' +
        '<div class="field"><div class="field-label">部位</div><div class="seg" data-chips="mtype">' + renderChips(MEASUREMENT_TYPES, new Set(['waist'])) + '</div></div>' +
        '<div class="field"><div class="field-label">数值（cm）</div><input type="number" id="mea-value" inputmode="decimal" step="0.1" placeholder="如 88.5"></div>' +
        '<div class="field"><div class="field-label">备注 <span class="optional">（可选）</span></div><input type="text" id="mea-note" placeholder="如 空腹"></div>' +
        '<div class="field"><div class="field-label">日期</div>' + dateField('mea-date') + '</div>' +
        '<button class="btn btn-primary btn-block" data-submit="measure">保存围度</button>' +
        '<div style="margin-top:12px">' + historyHtml('body_measurements', function (r) {
          return '<div class="li-title"><span class="tag">' + esc(labelOf(MEASUREMENT_TYPES, r.type)) + '</span>' + num(r.value_cm) + ' cm</div>' + (r.note ? '<div class="li-sub">' + esc(r.note) + '</div>' : '');
        }) + '</div>' +
      '</div>';
  },

  bindMeasure(container) {
    const mtype = new Set(['waist']);
    bindChips(container.querySelector('[data-chips="mtype"]'), MEASUREMENT_TYPES, mtype, false);
    container.querySelector('[data-submit="measure"]').addEventListener('click', function () {
      const v = container.querySelector('#mea-value').value;
      if (!v) { toast('填一下围度数值'); return; }
      DB.put('body_measurements', {
        type: Array.from(mtype)[0] || 'waist',
        value_cm: num(v),
        note: container.querySelector('#mea-note').value.trim() || null,
        log_date: container.querySelector('#mea-date').value || todayStr(),
      });
      RecordView.notice = null;
      App.render();
      toast('已记录围度');
    });
  },

  // ============ 月经 ============
  renderPeriod() {
    return subhead('月经') +
      this.noticeBlock() +
      '<div class="card">' +
        '<div class="card-title">记一次月经周期</div>' +
        '<div class="field"><div class="field-label">开始日期</div>' + dateField('pd-start') + '</div>' +
        '<div class="field"><div class="field-label">结束日期 <span class="optional">（可选）</span></div><input type="date" id="pd-end" value=""></div>' +
        '<div class="field"><div class="field-label">经量</div><div class="seg" data-chips="pflow">' + renderChips(PERIOD_FLOWS, new Set(['medium'])) + '</div></div>' +
        '<div class="field"><div class="field-label">痛经程度</div><div class="seg" data-chips="ppain">' + renderChips(PERIOD_PAIN, new Set(['none'])) + '</div></div>' +
        '<div class="field"><div class="field-label">备注 <span class="optional">（可选）</span></div><input type="text" id="pd-note" placeholder="如 有血块 / 情绪"></div>' +
        '<button class="btn btn-primary btn-block" data-submit="period">保存</button>' +
        '<div class="notice" style="margin-top:10px">' + esc(PERIOD_WARNING) + '</div>' +
        '<div style="margin-top:12px">' + historyHtml('period_logs', function (r) {
          const sub = [labelOf(PERIOD_FLOWS, r.flow), labelOf(PERIOD_PAIN, r.pain), r.note].filter(Boolean).join(' · ');
          return '<div class="li-title">' + esc(r.start_date) + (r.end_date ? ' → ' + esc(r.end_date) : ' → 至今') + '</div>' + (sub ? '<div class="li-sub">' + esc(sub) + '</div>' : '');
        }) + '</div>' +
      '</div>';
  },

  bindPeriod(container) {
    const pflow = new Set(['medium']);
    const ppain = new Set(['none']);
    bindChips(container.querySelector('[data-chips="pflow"]'), PERIOD_FLOWS, pflow, false);
    bindChips(container.querySelector('[data-chips="ppain"]'), PERIOD_PAIN, ppain, false);
    container.querySelector('[data-submit="period"]').addEventListener('click', function () {
      const start = container.querySelector('#pd-start').value || todayStr();
      DB.put('period_logs', {
        start_date: start,
        end_date: container.querySelector('#pd-end').value || null,
        flow: Array.from(pflow)[0] || 'medium',
        pain: Array.from(ppain)[0] || 'none',
        note: container.querySelector('#pd-note').value.trim() || null,
        log_date: start,
      });
      RecordView.notice = null;
      App.render();
      toast('已记录月经周期');
    });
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
