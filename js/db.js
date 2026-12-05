/**
 * ============================================================
 *  db.js — 做更好的自己 · 数据层（localStorage 适配）
 * ============================================================
 *  所有读写走统一接口 list / put / remove / getProfile。
 *  未来接 Supabase 时，只需在这里把 LocalStorageAdapter 换成
 *  SupabaseAdapter，视图层不用改。
 *
 *  存储键：hb.<table> → JSON 数组。
 */

const DB_TABLES = [
  'profiles',
  'daily_actions',
  'meals',
  'exercises',
  'sleep_logs',
  'mood_logs',
  'weight_logs',
  'water_logs',
  'ideas',
  'startup_actions',
  'milestones',
  'glucose_logs',
  'uric_acid_logs',
  'bp_logs',
  'body_measurements',
  'period_logs',
  'checkups',
  'medications',
  'reviews',
];

const DEFAULT_PROFILE = {
  id: 'profile-single',
  user_id: 'local-user',
  nickname: '',
  height_cm: 170,
  baseline_weight_kg: 115,
  target_min_kg: null,
  target_max_kg: null,
  wake_time: '08:00',
  bed_time: '23:00',
  stage_start: '2026-11-24',
  water_target_ml: 2000,
};

const LocalStorageAdapter = {
  _ns: 'hb.',

  _read(table) {
    try {
      return JSON.parse(localStorage.getItem(this._ns + table) || '[]');
    } catch (e) {
      return [];
    }
  },

  _write(table, rows) {
    localStorage.setItem(this._ns + table, JSON.stringify(rows));
  },

  // 读取某表全部记录，可按 log_date 范围过滤并排序
  list(table, opts) {
    opts = opts || {};
    let rows = this._read(table);
    if (opts.from || opts.to) {
      rows = rows.filter(function (r) {
        if (opts.from && r.log_date < opts.from) return false;
        if (opts.to && r.log_date > opts.to) return false;
        return true;
      });
    }
    // 排序：log_date 降序，同日内按 created_at 降序
    rows.sort(function (a, b) {
      if (a.log_date !== b.log_date) return a.log_date < b.log_date ? 1 : -1;
      return (b.created_at || '') > (a.created_at || '') ? 1 : -1;
    });
    return rows;
  },

  // 写入（有 id 则更新，无则新建）
  put(table, record) {
    const rows = this._read(table);
    const now = new Date().toISOString();
    if (!record.id) {
      record.id = uuid();
      record.user_id = 'local-user';
      record.created_at = now;
      record.updated_at = now;
      if (!record.log_date) record.log_date = todayStr();
      rows.push(record);
    } else {
      const i = rows.findIndex(function (r) { return r.id === record.id; });
      record.updated_at = now;
      if (i >= 0) {
        rows[i] = Object.assign({}, rows[i], record);
      } else {
        record.user_id = record.user_id || 'local-user';
        record.created_at = record.created_at || now;
        rows.push(record);
      }
    }
    this._write(table, rows);
    Store.emit();
    return record;
  },

  // 删除
  remove(table, id) {
    const rows = this._read(table);
    const next = rows.filter(function (r) { return r.id !== id; });
    this._write(table, next);
    Store.emit();
  },

  // 单条用户配置
  getProfile() {
    const rows = this._read('profiles');
    if (rows.length) return Object.assign({}, DEFAULT_PROFILE, rows[0]);
    const p = Object.assign({}, DEFAULT_PROFILE);
    this._write('profiles', [p]);
    return p;
  },

  saveProfile(patch) {
    const cur = this.getProfile();
    const next = Object.assign({}, cur, patch, { id: 'profile-single' });
    this._write('profiles', [next]);
    Store.emit();
    return next;
  },

  // 导出全部数据为 JSON 字符串
  exportJSON() {
    const out = { app: '做更好的自己', exported_at: new Date().toISOString() };
    DB_TABLES.forEach(function (t) { out[t] = LocalStorageAdapter._read(t); });
    return JSON.stringify(out, null, 2);
  },

  // 从 JSON 字符串导入（合并：按 id 去重覆盖）
  importJSON(json) {
    const data = typeof json === 'string' ? JSON.parse(json) : json;
    let count = 0;
    DB_TABLES.forEach(function (t) {
      const incoming = Array.isArray(data[t]) ? data[t] : [];
      if (!incoming.length) return;
      const cur = LocalStorageAdapter._read(t);
      const map = {};
      cur.forEach(function (r) { map[r.id] = r; });
      incoming.forEach(function (r) {
        if (r && r.id) map[r.id] = r;
        count++;
      });
      LocalStorageAdapter._write(t, Object.values(map));
    });
    Store.emit();
    return count;
  },

  clearAll() {
    DB_TABLES.forEach(function (t) { localStorage.removeItem(LocalStorageAdapter._ns + t); });
    Store.emit();
  },
};

const DB = LocalStorageAdapter;
