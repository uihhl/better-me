/**
 * ============================================================
 *  store.js — 做更好的自己 · 状态管理器
 * ============================================================
 *  沿用项目里 StateManager 的套路：内存 state + 订阅者，
 *  数据变更后广播，视图重新渲染。
 */

class StateManager {
  constructor() {
    this.state = {};
    this.listeners = [];
  }

  get(key, fallback) {
    return key in this.state ? this.state[key] : fallback;
  }

  set(key, value) {
    this.state[key] = value;
    this.emit();
  }

  subscribe(fn) {
    this.listeners.push(fn);
    return function unsubscribe() {
      const i = this.listeners.indexOf(fn);
      if (i >= 0) this.listeners.splice(i, 1);
    }.bind(this);
  }

  emit() {
    this.listeners.forEach(function (fn) { fn(); });
  }
}

const Store = new StateManager();
