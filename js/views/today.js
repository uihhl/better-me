/**
 * ============================================================
 *  today.js — 做更好的自己 · 今日首页（Tab 1）
 * ============================================================
 */

const TodayView = {
  render() {
    const today = todayStr();
    const profile = DB.getProfile();
    const stage = getStage(today);
    const slot = getTimeSlot();
    const daysLeft = daysUntil(FINALE_DATE);

    // 今日各表数据
    const water = DB.list('water_logs', { from: today, to: today });
    const waterMl = water.reduce(function (s, r) { return s + num(r.amount_ml); }, 0);
    const exercises = DB.list('exercises', { from: today, to: today });
    const meals = DB.list('meals', { from: today, to: today });
    const actions = DB.list('daily_actions', { from: today, to: today });
    const sleeps = DB.list('sleep_logs', { from: today, to: today });
    const weights = DB.list('weight_logs', { from: today, to: today });
    const ideas = DB.list('ideas', {});
    const startupToday = DB.list('startup_actions', { from: today, to: today });

    const exMin = exercises.reduce(function (s, r) { return s + num(r.duration_min); }, 0);
    const target = num(profile.water_target_ml) || 2000;

    const items = [
      { id: 'water', level: 'must', levelLabel: '底线', kind: 'record', title: '喝水', sub: '已 ' + waterMl + ' / ' + target + ' ml', done: waterMl >= target, goto: { category: 'water' } },
      { id: 'postmeal', level: 'must', levelLabel: '底线', kind: 'do', title: '餐后活动', sub: '餐后走路 10–15 分钟', done: exercises.some(function (r) { return r.type === 'postmeal_walk'; }), goto: { category: 'exercise', preset: { type: 'postmeal_walk' } } },
      { id: 'sleep', level: 'must', levelLabel: '底线', kind: 'record', title: '作息记录', sub: '记上床 / 起床时间', done: sleeps.length > 0, goto: { category: 'sleep' } },
      { id: 'exercise', level: 'suggest', levelLabel: '建议', kind: 'do', title: '运动一下', sub: '今天动一动，低强度为主', done: exercises.length > 0, goto: { category: 'exercise' } },
      { id: 'life', level: 'suggest', levelLabel: '建议', kind: 'do', title: '一件生活小事', sub: '小事也算数', done: actions.some(function (r) { return r.category === 'life'; }), goto: { category: 'action', preset: { category: 'life' } } },
      { id: 'weight', level: 'optional', levelLabel: '可选', kind: 'record', title: '记体重', sub: '每周 2–3 次，非每日必记', done: weights.length > 0, goto: { category: 'weight' } },
    ];

    const itemsHtml = items.map(function (it) {
      const status = it.done
        ? '<span style="color:var(--accent);font-size:0.76rem;flex-shrink:0">已完成</span>'
        : '';
      const btn = it.kind === 'do'
        ? '<button class="btn btn-start5" data-goto="' + it.id + '">先做 5 分钟</button>'
        : '<button class="btn btn-start5" data-goto="' + it.id + '">去记录</button>';
      return '<div class="check-item">' +
        '<div class="ck-main">' +
          '<div class="ck-title">' + status + ' ' + esc(it.title) + '</div>' +
          '<div class="ck-sub">' + esc(it.sub) + '</div>' +
        '</div>' +
        '<span class="level-tag lv-' + it.level + '">' + it.levelLabel + '</span>' +
        btn +
      '</div>';
    }).join('');

    const actionsHtml = actions.length
      ? actions.map(function (a) {
          return '<div class="list-item">' +
            '<div class="li-main">' +
              '<div class="li-title"><span class="tag">' + esc(labelOf(ACTION_CATEGORIES, a.category)) + '</span>' + esc(a.content) + '</div>' +
              (a.duration_min ? '<div class="li-sub">耗时 ' + num(a.duration_min) + ' 分钟</div>' : '') +
            '</div>' +
            '<span class="li-time">' + (a.done_at ? a.done_at.slice(11, 16) : '') + '</span>' +
            '<button class="del-btn" data-del="' + a.id + '">×</button>' +
          '</div>';
        }).join('')
      : emptyState('今天还没有记下行动，做一件小事，就从「记一件小事」开始吧。');

    return '' +
      '<div class="top-hero">' +
        '<h1>' + APP_NAME + '</h1>' +
        '<div class="subtitle">' + APP_SUBTITLE + '</div>' +
      '</div>' +

      '<div class="card">' +
        '<div class="countdown-row">' +
          '<div class="countdown-num">' + Math.max(0, daysLeft) + '<span>天后除夕</span></div>' +
          '<div class="stage-name">' + esc(stage.name) + ' · ' + esc(stage.theme) + '</div>' +
        '</div>' +
        '<div class="progress-track"><div class="progress-fill" style="width:' + stage.progress + '%"></div></div>' +
        '<div class="stage-meta">' + stage.passed + ' / ' + stage.total + ' 天 · ' + esc(stage.goal) + '</div>' +
      '</div>' +

      '<div class="slot-bar">' +
        '<div class="slot-label">' + esc(slot.label) + '</div>' +
        '<div class="slot-advice">' + esc(slot.advice) + '</div>' +
      '</div>' +

      '<div class="card" style="margin-top:14px">' +
        '<div class="card-title">今日清单 <span class="hint">挑一件先开始</span></div>' +
        itemsHtml +
      '</div>' +

      '<div class="card">' +
        '<div class="card-title">行动计数</div>' +
        '<div class="big-count">' + actions.length + '<span class="unit">件已完成</span></div>' +
        '<div style="margin-top:10px;display:flex;gap:8px">' +
          '<input type="text" id="quick-action" placeholder="如：' + ACTION_EXAMPLES.join('、') + '" style="flex:1">' +
          '<button class="btn btn-primary" id="quick-add">记下</button>' +
        '</div>' +
        '<div style="margin-top:6px">' + actionsHtml + '</div>' +
      '</div>' +

      '<div class="card">' +
        '<div class="card-title">今日概览</div>' +
        '<div class="overview-grid">' +
          '<div class="ov-item"><div class="ov-num">' + meals.length + '</div><div class="ov-label">餐次</div></div>' +
          '<div class="ov-item"><div class="ov-num">' + exMin + '</div><div class="ov-label">运动分钟</div></div>' +
          '<div class="ov-item"><div class="ov-num">' + waterMl + '</div><div class="ov-label">饮水 ml</div></div>' +
        '</div>' +
      '</div>' +

      '<div class="card">' +
        '<div class="card-title">创业主线</div>' +
        '<div class="overview-grid">' +
          '<div class="ov-item"><div class="ov-num">' + ideas.length + '</div><div class="ov-label">灵感</div></div>' +
          '<div class="ov-item"><div class="ov-num">' + startupToday.length + '</div><div class="ov-label">今日动作</div></div>' +
        '</div>' +
        '<button class="btn btn-primary soft btn-block btn-sm" style="margin-top:10px" data-goto-tab="startup">去创业页 ›</button>' +
      '</div>' +

      '<div class="footnote">' + DISCLAIMER + '</div>';
  },

  afterRender(container) {
    // 跳转到某个 Tab（如创业页）
    container.querySelectorAll('[data-goto-tab]').forEach(function (el) {
      el.addEventListener('click', function () { App.navigate(el.getAttribute('data-goto-tab')); });
    });

    // 清单项跳转
    const gotoMap = {
      water: { category: 'water' },
      postmeal: { category: 'exercise', preset: { type: 'postmeal_walk' } },
      sleep: { category: 'sleep' },
      exercise: { category: 'exercise' },
      life: { category: 'action', preset: { category: 'life' } },
      weight: { category: 'weight' },
    };

    container.querySelectorAll('[data-goto]').forEach(function (el) {
      el.addEventListener('click', function () {
        const id = el.getAttribute('data-goto');
        const g = gotoMap[id];
        if (g.category === 'exercise' || g.category === 'postmeal') {
          // 行动型：先计时，再引导记录
          openTimer({
            label: (id === 'postmeal' ? '餐后活动' : '运动') + ' · 先做 5 分钟',
            onDone: function () { App.openRecord('exercise', (g.preset || {})); },
          });
        } else if (g.category === 'action' || g.category === 'life') {
          openTimer({
            label: '一件小事 · 先做 5 分钟',
            onDone: function () { App.openRecord('action', g.preset || {}); },
          });
        } else {
          App.openRecord(g.category, g.preset || {});
        }
      });
    });

    // 快速记一件小事
    const input = container.querySelector('#quick-action');
    const addBtn = container.querySelector('#quick-add');
    function quickAdd() {
      const content = input.value.trim();
      if (!content) { toast('写一句做了什么吧'); return; }
      DB.put('daily_actions', { category: 'life', content: content, done_at: new Date().toISOString() });
      input.value = '';
      App.render();
    }
    addBtn.addEventListener('click', quickAdd);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') quickAdd(); });

    // 行动删除
    container.querySelectorAll('[data-del]').forEach(function (el) {
      el.addEventListener('click', function () {
        const id = el.getAttribute('data-del');
        confirmDialog('删除这条行动？', '删除后可在记录页补记，不会惩罚。', function () {
          DB.remove('daily_actions', id);
          App.render();
        });
      });
    });
  },
};
