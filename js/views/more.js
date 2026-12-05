/**
 * ============================================================
 *  more.js — 做更好的自己 · 创业 / 总结 / 我的（第二阶段实装）
 * ============================================================
 */

// ---------- 通用删除绑定 ----------
function bindDeletes(container) {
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
}

// ---------- 灵感箱 / 创业动作 / 里程碑 列表 ----------
function ideaListHtml() {
  const rows = DB.list('ideas', {});
  if (!rows.length) return '<div class="empty">还没有灵感，记下第一个想法吧。</div>';
  return rows.map(function (r) {
    const st = IDEA_STATUSES.find(function (s) { return s.key === r.status; });
    return '<div class="list-item">' +
      '<div class="li-main">' +
        '<div class="li-title"><span class="tag">' + esc(labelOf(IDEA_TYPES, r.type)) + '</span>' + esc(r.content) + '</div>' +
        '<div class="li-sub">状态：' + esc(st ? st.label : r.status) + '</div>' +
      '</div>' +
      '<button class="del-btn" data-del="' + r.id + '" data-table="ideas">×</button>' +
    '</div>';
  }).join('');
}

function startupActionListHtml() {
  const rows = DB.list('startup_actions', {});
  if (!rows.length) return '<div class="empty">今天还没推进，做一小步就好。</div>';
  return rows.map(function (r) {
    const sub = [labelOf(STARTUP_ACTION_TYPES, r.type), r.duration_min ? num(r.duration_min) + ' 分钟' : ''].filter(Boolean).join(' · ');
    return '<div class="list-item">' +
      '<div class="li-main">' +
        '<div class="li-title">' + esc(r.content) + '</div>' +
        (sub ? '<div class="li-sub">' + esc(sub) + '</div>' : '') +
      '</div>' +
      '<span class="li-time">' + esc(r.log_date) + '</span>' +
      '<button class="del-btn" data-del="' + r.id + '" data-table="startup_actions">×</button>' +
    '</div>';
  }).join('');
}

function milestoneHtml() {
  const rows = DB.list('milestones', {});
  const doneMap = {};
  rows.forEach(function (r) { doneMap[r.stage] = r.done; });
  const doneCount = MILESTONE_STAGES.filter(function (s) { return doneMap[s.key]; }).length;
  let html = '<div class="progress-track" style="margin-bottom:10px"><div class="progress-fill" style="width:' + Math.round(doneCount / MILESTONE_STAGES.length * 100) + '%"></div></div>' +
    '<div class="stage-meta" style="margin-bottom:10px">' + doneCount + ' / ' + MILESTONE_STAGES.length + ' 个阶段已完成</div>';
  MILESTONE_STAGES.forEach(function (s, i) {
    const done = !!doneMap[s.key];
    html += '<div class="ms-row">' +
      '<div class="ms-dot' + (done ? ' done' : '') + '">' + (i + 1) + '</div>' +
      '<div class="ms-name">' + esc(s.label) + '</div>' +
      '<button class="btn ' + (done ? 'btn-primary soft' : 'btn-ghost') + ' btn-sm" data-milestone="' + s.key + '">' + (done ? '已完成' : '标记完成') + '</button>' +
    '</div>';
  });
  return html;
}

// ---------- 总结页工具 ----------
function _stageStats(stage) {
  const tables = ['daily_actions', 'meals', 'exercises', 'sleep_logs', 'weight_logs', 'water_logs', 'glucose_logs', 'uric_acid_logs', 'bp_logs', 'body_measurements', 'period_logs', 'startup_actions'];
  const days = {};
  let actions = 0, exMin = 0;
  tables.forEach(function (t) {
    DB.list(t, {}).forEach(function (r) {
      if (r.log_date && inRange(r.log_date, stage.start, stage.end)) {
        days[r.log_date] = 1;
        if (t === 'daily_actions' || t === 'startup_actions') actions++;
        if (t === 'exercises') exMin += num(r.duration_min);
      }
    });
  });
  return { days: Object.keys(days).length, actions: actions, exMin: exMin };
}

function _last7Stats() {
  const today = todayStr();
  const start = parseDateStr(today);
  const from = toDateStr(new Date(start.getTime() - 6 * 86400000));
  const actions = DB.list('daily_actions', { from: from, to: today }).length + DB.list('startup_actions', { from: from, to: today }).length;
  const exMin = DB.list('exercises', { from: from, to: today }).reduce(function (s, r) { return s + num(r.duration_min); }, 0);
  const target = num(DB.getProfile().water_target_ml) || 2000;
  const recordTables = ['daily_actions', 'meals', 'exercises', 'sleep_logs', 'weight_logs', 'water_logs', 'startup_actions'];
  let waterOk = 0;
  const recDays = {};
  for (let i = 0; i < 7; i++) {
    const d = toDateStr(new Date(start.getTime() - i * 86400000));
    const w = DB.list('water_logs', { from: d, to: d }).reduce(function (s, r) { return s + num(r.amount_ml); }, 0);
    if (w >= target) waterOk++;
    recordTables.forEach(function (t) { if (DB.list(t, { from: d, to: d }).length) recDays[d] = 1; });
  }
  return { actions: actions, exMin: exMin, waterOkDays: waterOk, recordDays: Object.keys(recDays).length };
}

function _weightChart() {
  const rows = DB.list('weight_logs', {}).slice().reverse();
  if (rows.length < 2) return '<div class="empty">至少记录 2 次体重后显示曲线。</div>';
  const w = 320, h = 110, pad = 14;
  const vals = rows.map(function (r) { return num(r.weight_kg); });
  const min = Math.min.apply(null, vals), max = Math.max.apply(null, vals);
  const span = (max - min) || 1;
  const n = rows.length;
  const x = function (i) { return pad + (i / (n - 1)) * (w - pad * 2); };
  const y = function (v) { return pad + (1 - (v - min) / span) * (h - pad * 2); };
  const pts = rows.map(function (r, i) { return x(i).toFixed(1) + ',' + y(num(r.weight_kg)).toFixed(1); }).join(' ');
  const dots = rows.map(function (r, i) { return '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(num(r.weight_kg)).toFixed(1) + '" r="3" style="fill:var(--accent)"/>'; }).join('');
  const first = rows[0], last = rows[rows.length - 1];
  const delta = (num(last.weight_kg) - num(first.weight_kg)).toFixed(1);
  return '<svg viewBox="0 0 ' + w + ' ' + h + '" class="chart">' +
    '<polyline points="' + pts + '" fill="none" style="stroke:var(--accent)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>' +
    dots +
    '</svg>' +
    '<div class="chart-meta">' + esc(first.log_date) + ' ' + num(first.weight_kg) + 'kg → ' + esc(last.log_date) + ' ' + num(last.weight_kg) + 'kg（' + (delta >= 0 ? '+' : '') + delta + '）</div>';
}

function _activityCalendar() {
  const days = 70;
  const today = parseDateStr(todayStr());
  const counts = {};
  const tables = ['daily_actions', 'meals', 'exercises', 'sleep_logs', 'weight_logs', 'water_logs', 'glucose_logs', 'uric_acid_logs', 'bp_logs', 'body_measurements', 'period_logs', 'startup_actions'];
  tables.forEach(function (t) {
    DB.list(t, {}).forEach(function (r) { if (r.log_date) counts[r.log_date] = (counts[r.log_date] || 0) + 1; });
  });
  let cells = '';
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 86400000);
    const ds = toDateStr(d);
    const c = counts[ds] || 0;
    const lvl = c === 0 ? 0 : (c <= 2 ? 1 : (c <= 4 ? 2 : 3));
    cells += '<span class="hm-cell lv' + lvl + '"></span>';
  }
  return '<div class="heatmap">' + cells + '</div>';
}

function _stageCompareHtml() {
  return STAGES.map(function (s) {
    const st = _stageStats(s);
    return '<div class="stage-cmp">' +
      '<div class="sc-head"><span class="sc-name">' + esc(s.name) + '</span><span class="sc-range">' + s.start + ' ~ ' + s.end + '</span></div>' +
      '<div class="sc-grid">' +
        '<div class="sc-item"><div class="sc-num">' + st.days + '</div><div class="sc-label">记录天数</div></div>' +
        '<div class="sc-item"><div class="sc-num">' + st.actions + '</div><div class="sc-label">行动数</div></div>' +
        '<div class="sc-item"><div class="sc-num">' + st.exMin + '</div><div class="sc-label">运动分钟</div></div>' +
      '</div>' +
    '</div>';
  }).join('');
}

function reviewListHtml() {
  const rows = DB.list('reviews', {});
  if (!rows.length) return '<div class="empty">还没有复盘，随手写几句吧。</div>';
  return rows.map(function (r) {
    return '<div class="list-item"><div class="li-main">' +
      '<div class="li-sub" style="color:var(--text-3)">' + esc(r.log_date) + '</div>' +
      '<div class="li-title">' + esc(r.content) + '</div>' +
      '</div><button class="del-btn" data-del="' + r.id + '" data-table="reviews">×</button></div>';
  }).join('');
}

// ---------- 我的页工具 ----------
function checkupListHtml() {
  const rows = DB.list('checkups', {});
  if (!rows.length) return '<div class="empty">还没有复查节点。</div>';
  const today = todayStr();
  return rows.slice().sort(function (a, b) { return a.log_date < b.log_date ? -1 : 1; }).map(function (r) {
    const due = r.log_date < today ? '已到期' : (daysUntil(r.log_date) <= 7 ? '快到了' : '');
    return '<div class="list-item"><div class="li-main">' +
      '<div class="li-title"><span class="tag">' + esc(labelOf(CHECKUP_TYPES, r.type)) + '</span>' + esc(r.log_date) + '</div>' +
      (r.note ? '<div class="li-sub">' + esc(r.note) + '</div>' : '') +
      '</div>' +
      (due ? '<span class="level-tag lv-must">' + due + '</span>' : '') +
      '<button class="del-btn" data-del="' + r.id + '" data-table="checkups">×</button></div>';
  }).join('');
}

function medListHtml() {
  const rows = DB.list('medications', {});
  if (!rows.length) return '<div class="empty">还没有记录药品。用药请遵医嘱。</div>';
  return rows.map(function (r) {
    const sub = [r.dose, r.freq, r.note].filter(Boolean).join(' · ');
    return '<div class="list-item"><div class="li-main">' +
      '<div class="li-title">' + esc(r.name) + '</div>' +
      (sub ? '<div class="li-sub">' + esc(sub) + '</div>' : '') +
      '</div><button class="del-btn" data-del="' + r.id + '" data-table="medications">×</button></div>';
  }).join('');
}

function healthInfoHtml() {
  return HEALTH_INFO.map(function (h) {
    return '<div class="health-item"><div class="health-title">' + esc(h.title) + '</div><div class="health-text">' + esc(h.text) + '</div></div>';
  }).join('');
}

const MoreView = {
  // ============ 创业 ============
  renderStartup() {
    return '<div class="top-hero"><h1>创业</h1><div class="subtitle">推进主线，一点点积累</div></div>' +

      '<div class="card">' +
        '<div class="card-title">灵感箱</div>' +
        '<div class="field"><div class="field-label">一句话想法</div><input type="text" id="idea-content" placeholder="如：做一期「新手怎么选代餐」"></div>' +
        '<div class="field"><div class="field-label">类型</div><div class="seg" data-chips="idea-type">' + renderChips(IDEA_TYPES, new Set(['idea'])) + '</div></div>' +
        '<div class="field"><div class="field-label">状态</div><div class="seg" data-chips="idea-status">' + renderChips(IDEA_STATUSES, new Set(['inbox'])) + '</div></div>' +
        '<button class="btn btn-primary btn-block" data-submit="idea">记下灵感</button>' +
        '<div style="margin-top:12px">' + ideaListHtml() + '</div>' +
      '</div>' +

      '<div class="card">' +
        '<div class="card-title">每日创业动作</div>' +
        '<div class="field"><div class="field-label">今天推进了什么</div><input type="text" id="sa-content" placeholder="如：写完 3 个选题标题"></div>' +
        '<div class="field"><div class="field-label">分类</div><div class="seg" data-chips="sa-type">' + renderChips(STARTUP_ACTION_TYPES, new Set(['content'])) + '</div></div>' +
        '<div class="field"><div class="field-label">耗时（分钟） <span class="optional">（可选）</span></div><input type="number" id="sa-duration" inputmode="numeric" min="0" placeholder="可选"></div>' +
        '<div class="field"><div class="field-label">日期</div>' + dateField('sa-date') + '</div>' +
        '<button class="btn btn-primary btn-block" data-submit="startup-action">记下这件事</button>' +
        '<div style="margin-top:12px">' + startupActionListHtml() + '</div>' +
      '</div>' +

      '<div class="card">' +
        '<div class="card-title">里程碑时间线</div>' +
        milestoneHtml() +
      '</div>';
  },

  afterRenderStartup(container) {
    const ideaType = new Set(['idea']);
    const ideaStatus = new Set(['inbox']);
    bindChips(container.querySelector('[data-chips="idea-type"]'), IDEA_TYPES, ideaType, false);
    bindChips(container.querySelector('[data-chips="idea-status"]'), IDEA_STATUSES, ideaStatus, false);
    container.querySelector('[data-submit="idea"]').addEventListener('click', function () {
      const content = container.querySelector('#idea-content').value.trim();
      if (!content) { toast('写一句想法'); return; }
      DB.put('ideas', { content: content, type: Array.from(ideaType)[0] || 'idea', status: Array.from(ideaStatus)[0] || 'inbox', log_date: todayStr() });
      App.render();
      toast('灵感已记下');
    });

    const saType = new Set(['content']);
    bindChips(container.querySelector('[data-chips="sa-type"]'), STARTUP_ACTION_TYPES, saType, false);
    container.querySelector('[data-submit="startup-action"]').addEventListener('click', function () {
      const content = container.querySelector('#sa-content').value.trim();
      if (!content) { toast('写一句做了什么'); return; }
      DB.put('startup_actions', {
        content: content,
        type: Array.from(saType)[0] || 'content',
        duration_min: container.querySelector('#sa-duration').value ? num(container.querySelector('#sa-duration').value) : null,
        log_date: container.querySelector('#sa-date').value || todayStr(),
      });
      App.render();
      toast('已记下');
    });

    on(container, '[data-milestone]', function (e) {
      const stage = e.target.closest('[data-milestone]').getAttribute('data-milestone');
      const existing = DB.list('milestones', {}).find(function (r) { return r.stage === stage; });
      const done = !(existing && existing.done);
      if (existing) DB.put('milestones', { id: existing.id, stage: stage, done: done });
      else DB.put('milestones', { stage: stage, done: done });
      App.render();
    });

    bindDeletes(container);
  },

  // ============ 总结 ============
  renderSummary() {
    const stats = _last7Stats();
    return '<div class="top-hero"><h1>总结</h1><div class="subtitle">数据生长，看得到的进步</div></div>' +

      '<div class="card"><div class="card-title">近 7 天概览</div>' +
        '<div class="overview-grid">' +
          '<div class="ov-item"><div class="ov-num">' + stats.actions + '</div><div class="ov-label">行动数</div></div>' +
          '<div class="ov-item"><div class="ov-num">' + stats.exMin + '</div><div class="ov-label">运动分钟</div></div>' +
          '<div class="ov-item"><div class="ov-num">' + stats.waterOkDays + '</div><div class="ov-label">饮水达标天</div></div>' +
          '<div class="ov-item"><div class="ov-num">' + stats.recordDays + '</div><div class="ov-label">记录天数</div></div>' +
        '</div>' +
      '</div>' +

      '<div class="card"><div class="card-title">体重曲线</div>' + _weightChart() + '</div>' +

      '<div class="card"><div class="card-title">行为日历 <span class="hint">近 10 周，越深越活跃</span></div>' + _activityCalendar() + '</div>' +

      '<div class="card"><div class="card-title">阶段对比</div>' + _stageCompareHtml() + '</div>' +

      '<div class="card"><div class="card-title">复盘 <span class="hint">想到什么写什么</span></div>' +
        '<div class="field"><textarea id="review-content" placeholder="如：这周坚持记了 5 天饮食；下周想早点睡…"></textarea></div>' +
        '<button class="btn btn-primary btn-block" data-submit="review">保存复盘</button>' +
        '<div style="margin-top:12px">' + reviewListHtml() + '</div>' +
      '</div>';
  },

  afterRenderSummary(container) {
    container.querySelector('[data-submit="review"]').addEventListener('click', function () {
      const content = container.querySelector('#review-content').value.trim();
      if (!content) { toast('写几句复盘'); return; }
      DB.put('reviews', { content: content, log_date: todayStr() });
      App.render();
      toast('复盘已保存');
    });
    bindDeletes(container);
  },

  // ============ 我的 ============
  renderMine() {
    const p = DB.getProfile();
    return '<div class="top-hero"><h1>我的</h1><div class="subtitle">个人配置 · 健康管理 · 备份</div></div>' +

      '<div class="card">' +
        '<div class="card-title">个人配置</div>' +
        '<div class="field"><div class="field-label">昵称 / 标识 <span class="optional">（可选）</span></div><input type="text" id="pf-nickname" value="' + esc(p.nickname) + '" placeholder="如：曼曼"></div>' +
        '<div class="field"><div class="field-label">身高（cm）</div><input type="number" id="pf-height" inputmode="decimal" value="' + num(p.height_cm) + '"></div>' +
        '<div class="field"><div class="field-label">基线体重（kg）</div><input type="number" id="pf-weight" inputmode="decimal" step="0.1" value="' + num(p.baseline_weight_kg) + '"></div>' +
        '<div class="field"><div class="field-label">默认起床时间</div><input type="time" id="pf-wake" value="' + esc(p.wake_time) + '"></div>' +
        '<div class="field"><div class="field-label">默认上床时间</div><input type="time" id="pf-bed" value="' + esc(p.bed_time) + '"></div>' +
        '<div class="field"><div class="field-label">每日饮水目标（ml）</div><input type="number" id="pf-water" inputmode="numeric" value="' + num(p.water_target_ml) + '"></div>' +
        '<button class="btn btn-primary btn-block" data-save="profile">保存配置</button>' +
      '</div>' +

      '<div class="card">' +
        '<div class="card-title">复查节点</div>' +
        '<div class="field"><div class="field-label">项目</div><div class="seg" data-chips="ck-type">' + renderChips(CHECKUP_TYPES, new Set(['liver'])) + '</div></div>' +
        '<div class="field"><div class="field-label">复查日期</div>' + dateField('ck-date') + '</div>' +
        '<div class="field"><div class="field-label">备注 <span class="optional">（可选）</span></div><input type="text" id="ck-note" placeholder="如：复查肝功能"></div>' +
        '<button class="btn btn-primary btn-block" data-submit="checkup">添加节点</button>' +
        '<div style="margin-top:12px">' + checkupListHtml() + '</div>' +
      '</div>' +

      '<div class="card">' +
        '<div class="card-title">用药清单 <span class="hint">用药请遵医嘱</span></div>' +
        '<div class="field"><div class="field-label">药名</div><input type="text" id="med-name" placeholder="药名"></div>' +
        '<div class="field"><div class="field-label">剂量 <span class="optional">（可选）</span></div><input type="text" id="med-dose" placeholder="如 5mg"></div>' +
        '<div class="field"><div class="field-label">频次 <span class="optional">（可选）</span></div><input type="text" id="med-freq" placeholder="如 每天 1 次"></div>' +
        '<button class="btn btn-primary btn-block" data-submit="med">添加药品</button>' +
        '<div style="margin-top:12px">' + medListHtml() + '</div>' +
      '</div>' +

      '<div class="card"><div class="card-title">健康科普 <span class="hint">仅供参考</span></div>' + healthInfoHtml() + '</div>' +

      '<div class="card">' +
        '<div class="card-title">数据备份</div>' +
        '<div class="field"><button class="btn btn-primary soft btn-block" data-act="export">导出全部数据（JSON）</button></div>' +
        '<div class="field"><button class="btn btn-primary soft btn-block" data-act="import">从 JSON 导入恢复</button><input type="file" id="import-file" accept="application/json,.json" style="display:none"></div>' +
        '<div class="footnote">所有数据保存在本机浏览器，导出的 JSON 可用于备份或迁移。</div>' +
      '</div>' +

      '<div class="card">' +
        '<div class="card-title">关于与免责声明</div>' +
        '<div class="footnote" style="font-size:0.8rem;color:var(--text-2)">' + esc(MEDICAL_BOUNDARY) + '</div>' +
        '<div class="footnote">' + esc(DISCLAIMER) + '</div>' +
        '<div class="footnote">' + APP_NAME + ' · 73 天（' + STAGES[0].start + ' → ' + FINALE_DATE + '）</div>' +
      '</div>';
  },

  afterRenderMine(container) {
    container.querySelector('[data-save="profile"]').addEventListener('click', function () {
      DB.saveProfile({
        nickname: container.querySelector('#pf-nickname').value.trim(),
        height_cm: num(container.querySelector('#pf-height').value) || 170,
        baseline_weight_kg: num(container.querySelector('#pf-weight').value) || 115,
        wake_time: container.querySelector('#pf-wake').value || '08:00',
        bed_time: container.querySelector('#pf-bed').value || '23:00',
        water_target_ml: num(container.querySelector('#pf-water').value) || 2000,
      });
      toast('配置已保存');
    });

    const ckType = new Set(['liver']);
    bindChips(container.querySelector('[data-chips="ck-type"]'), CHECKUP_TYPES, ckType, false);
    container.querySelector('[data-submit="checkup"]').addEventListener('click', function () {
      DB.put('checkups', {
        type: Array.from(ckType)[0] || 'liver',
        note: container.querySelector('#ck-note').value.trim() || null,
        log_date: container.querySelector('#ck-date').value || todayStr(),
      });
      App.render();
      toast('复查节点已添加');
    });

    container.querySelector('[data-submit="med"]').addEventListener('click', function () {
      const name = container.querySelector('#med-name').value.trim();
      if (!name) { toast('填一下药名'); return; }
      DB.put('medications', {
        name: name,
        dose: container.querySelector('#med-dose').value.trim() || null,
        freq: container.querySelector('#med-freq').value.trim() || null,
        log_date: todayStr(),
      });
      App.render();
      toast('药品已添加');
    });

    container.querySelector('[data-act="export"]').addEventListener('click', function () {
      const json = DB.exportJSON();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = '做更好的自己-备份-' + todayStr() + '.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast('已导出 JSON');
    });

    const fileInput = container.querySelector('#import-file');
    container.querySelector('[data-act="import"]').addEventListener('click', function () { fileInput.click(); });
    fileInput.addEventListener('change', function () {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () {
        try {
          const count = DB.importJSON(reader.result);
          App.render();
          toast('已导入 ' + count + ' 条记录');
        } catch (e) {
          toast('导入失败：文件格式不正确');
        }
      };
      reader.readAsText(file);
      fileInput.value = '';
    });

    bindDeletes(container);
  },
};
