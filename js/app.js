/**
 * ============================================================
 *  app.js — 做更好的自己 · 核心框架
 * ============================================================
 *  路由 + 底部 Tab + 启动初始化 + Service Worker 注册
 */

const App = {
  tab: 'today',

  tabs: [
    { key: 'today',   label: '今日', icon: ICONS.today,   render: function () { return TodayView.render(); },   afterRender: function (c) { TodayView.afterRender(c); } },
    { key: 'record',  label: '记录', icon: ICONS.record,  render: function () { return RecordView.render(); },  afterRender: function (c) { RecordView.afterRender(c); } },
    { key: 'startup', label: '创业', icon: ICONS.startup, render: function () { return MoreView.renderStartup(); }, afterRender: function (c) { MoreView.afterRenderStartup(c); } },
    { key: 'summary', label: '总结', icon: ICONS.summary, render: function () { return MoreView.renderSummary(); }, afterRender: function (c) { MoreView.afterRenderSummary(c); } },
    { key: 'mine',    label: '我的', icon: ICONS.mine,    render: function () { return MoreView.renderMine(); },    afterRender: function (c) { MoreView.afterRenderMine(c); } },
  ],

  _tabDef() {
    return this.tabs.find(function (t) { return t.key === App.tab; });
  },

  tabbarHtml() {
    const items = this.tabs.map(function (t) {
      return '<button class="tab' + (t.key === App.tab ? ' on' : '') + '" data-tab="' + t.key + '">' +
        t.icon + '<span>' + t.label + '</span></button>';
    }).join('');
    return '<nav class="tabbar">' + items + '</nav>';
  },

  render() {
    const root = document.getElementById('app');
    const def = this._tabDef();
    root.innerHTML = '<div class="view active" id="view">' + def.render() + '</div>' + this.tabbarHtml();
    const container = root.querySelector('#view');
    if (def.afterRender) def.afterRender(container);
  },

  navigate(tab) {
    if (tab === this.tab) return;
    this.tab = tab;
    if (tab !== 'record') RecordView.mode = null;
    this.render();
    window.scrollTo(0, 0);
  },

  // 从首页跳转到某个记录表单
  openRecord(category, preset) {
    this.tab = 'record';
    RecordView.open(category, preset);
    window.scrollTo(0, 0);
  },

  init() {
    DB.getProfile(); // 确保存在默认配置

    document.getElementById('app').addEventListener('click', function (e) {
      const tabBtn = e.target.closest('[data-tab]');
      if (tabBtn) App.navigate(tabBtn.getAttribute('data-tab'));
    });

    this.render();

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    }
  },
};

document.addEventListener('DOMContentLoaded', function () { App.init(); });
