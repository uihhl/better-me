/**
 * ============================================================
 *  more.js — 做更好的自己 · 创业 / 总结（占位）+ 我的（精简）
 * ============================================================
 */

const MoreView = {
  // ============ 创业（第二阶段） ============
  renderStartup() {
    return '<div class="top-hero"><h1>创业</h1><div class="subtitle">推进主线，一点点积累</div></div>' +
      '<div class="card"><div class="card-title">灵感箱</div><div class="empty">一句话想法、类型标签、状态流转 · 第二阶段开放</div></div>' +
      '<div class="card"><div class="card-title">每日创业动作</div><div class="empty">记录当天推进了什么、耗时、可关联灵感 · 第二阶段开放</div></div>' +
      '<div class="card"><div class="card-title">里程碑时间线</div><div class="empty">灵感池 → 选题筛选 → 素材积累 → 作品雏形 → 发布尝试 · 第二阶段开放</div></div>';
  },
  afterRenderStartup() {},

  // ============ 总结（第二阶段） ============
  renderSummary() {
    return '<div class="top-hero"><h1>总结</h1><div class="subtitle">数据生长，看得到的进步</div></div>' +
      '<div class="card"><div class="card-title">可视化图表</div><div class="empty">体重曲线、行为日历、饮食 / 运动结构、行动趋势 · 第二阶段开放</div></div>' +
      '<div class="card"><div class="card-title">自动周报 · 周复盘</div><div class="empty">每周自动汇总 + 三句话复盘 · 第二阶段开放</div></div>' +
      '<div class="card"><div class="card-title">阶段对比</div><div class="empty">起步期 / 推进期 / 冲刺期四维雷达对比 · 第二阶段开放</div></div>';
  },
  afterRenderSummary() {},

  // ============ 我的（精简） ============
  renderMine() {
    const p = DB.getProfile();
    return '<div class="top-hero"><h1>我的</h1><div class="subtitle">个人配置 · 备份 · 关于</div></div>' +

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
  },
};
