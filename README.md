# 做更好的自己

> 动和不动时间都一样会流逝，但动起来可以获得一个进步的自己

一个**手机优先**的 PWA 个人习惯改善工具。73 天（2026-11-24 → 2027-02-05 除夕）内，帮你"跨过启动这一步"，推进三条主线：**创业、健康减重、生活秩序**。

- 核心设计：降低启动门槛（"先做 5 分钟"）、无惩罚机制、一屏完成、素净骨架 + 数据生长感、医学边界（只记录不诊断）。
- 技术栈：纯原生 HTML/CSS/JS，多文件，无构建工具。已部署到 GitHub Pages。
- 数据：本地 localStorage 存储，支持导出 / 导入 JSON；Supabase 云同步后续接入。

---

## 当前进度

✅ 已实现：今日首页（倒计时 / 阶段进度 / 时段引导 / 5 分钟启动 / 行动计数 / 概览）、记录页（饮食 / 运动 / 饮水 / 体重 / 作息与情绪 / 行动计数 / 血糖 / 尿酸 / 血压 / 围度 / 月经）、创业页（灵感箱 / 每日动作 / 里程碑）、总结页（近 7 天概览 / 体重曲线 / 行为日历 / 阶段对比 / 复盘）、我的页（个人配置 / 复查节点 / 用药清单 / 健康科普 / 数据备份 / 免责声明）、PWA（manifest + Service Worker 离线）。

⏳ 待做：Supabase 云同步（数据层已在 `js/db.js` 预留接口）。

---

## 本地预览

需要经过 HTTP 访问（Service Worker 和 manifest 需要），用任意静态服务器即可：

```bash
cd 做更好的自己
python3 -m http.server 8000
# 或：npx serve .
```

浏览器打开 `http://localhost:8000`，按 F12 打开开发者工具，切到移动视图（375px）体验手机效果。

---

## 部署（GitHub Pages，已上线）

线上地址：**https://uihhl.github.io/better-me/**

- 纯静态文件，无需构建，公开仓库 + GitHub Pages（branch `main` / root）。
- 更新代码后 `git push` 即自动重新部署；Service Worker 缓存版本号在 `sw.js` 里递增，手机上若未见新版本，刷新两次或重装主屏图标。

---

## 安装到 iPhone 主屏幕（PWA）

1. 用 **Safari** 打开站点地址（微信内置浏览器不行）。
2. 点底部「分享」按钮 →「添加到主屏幕」。
3. 从主屏幕图标进入即为全屏 PWA 形态，可离线打开、离线记录。

---

## 数据备份

「我的 → 数据备份」：可导出全部数据为 JSON，也可从 JSON 导入恢复。数据保存在本机浏览器 localStorage，建议定期导出备份。

---

## 后续接入 Supabase 云同步

首版已把数据层收敛在 `js/db.js`（统一 `list / put / remove / getProfile / exportJSON / importJSON` 接口）。接 Supabase 时只需：

1. 注册 Supabase 免费账号，新建项目，拿到 `URL` 和 `anon public key`。
2. 在 SQL 编辑器按 `docs/` 里的表结构建表，开启 RLS（按 `user_id` 隔离）。
3. 在 `js/db.js` 里新增 `SupabaseAdapter` 并替换 `LocalStorageAdapter`（或在两者间做同步）。
4. 首次打开应用填写用户标识，完成本地与云端绑定。

---

## 目录结构

```
├── index.html            入口
├── manifest.webmanifest  PWA manifest
├── sw.js                 Service Worker（app shell 离线缓存）
├── icons/                图标
├── css/style.css         全部样式
├── js/
│   ├── constants.js      枚举 / 时段 / 阶段 / 文案
│   ├── utils.js          日期 / 倒计时 / 格式化
│   ├── store.js          状态管理
│   ├── db.js             数据层（localStorage）
│   ├── app.js            路由 + 底部 Tab
│   └── views/            今日 / 记录 / 创业总结我的 / 通用组件
└── docs/ dev-logs/       项目文档与开发日志
```

---

## 免责声明

本应用只做记录与趋势展示，不提供诊断、不推荐药物、不调整用药。所有健康建议以用户主治医生意见为准。详见应用内「我的 → 关于与免责声明」。
