// renderer.js — 通用 DOM 渲染工具

const Render = (() => {
  // 进度条
  function updateProgress() {
    const order = ['campus', 'apply', 'interview', 'settle', 'ending'];
    const cur = GameState.get().stage;
    const curIdx = order.indexOf(cur);
    document.querySelectorAll('.progress-step').forEach(el => {
      const step = el.dataset.step;
      const idx = order.indexOf(step);
      el.classList.remove('active', 'done');
      if (idx < curIdx) el.classList.add('done');
      else if (idx === curIdx) el.classList.add('active');
    });
  }

  // 渲染主舞台
  function mount(html) {
    const stage = document.getElementById('stage');
    stage.innerHTML = '';
    stage.classList.remove('stage-fade-in');
    void stage.offsetWidth;
    stage.classList.add('stage-fade-in');
    stage.innerHTML = html;
    updateProgress();
    return stage;
  }

  function mountStatus(html) {
    document.getElementById('statusbar').innerHTML = html || '';
  }

  // 浮字反馈
  function toast(text, type = 'good') {
    const layer = document.getElementById('toast-layer');
    if (!layer) return;
    const el = document.createElement('div');
    el.className = `toast-float ${type}`;
    el.textContent = text;
    el.style.left = (50 + (Math.random() * 20 - 10)) + '%';
    el.style.top = (40 + Math.random() * 20) + '%';
    layer.appendChild(el);
    setTimeout(() => el.remove(), 1200);
  }

  // 弹出对话框（可点击关闭）
  function popFeedback({ title, body, delta = [], onClose }) {
    const el = document.createElement('div');
    el.className = 'feedback-pop';
    const deltaHtml = delta.length
      ? `<div class="delta">${delta.map(d => `<span class="tag ${d.cls || ''}">${d.label}</span>`).join('')}</div>`
      : '';
    el.innerHTML = `<h3>${title || ''}</h3><div class="fb-body">${body || ''}</div>${deltaHtml}<div style="margin-top:12px; font-size:12px; color:var(--text-soft); text-align:center;">— 点击任意处继续 —</div>`;
    document.body.appendChild(el);
    el.addEventListener('click', () => {
      el.style.transition = 'opacity .2s, transform .2s';
      el.style.opacity = '0';
      el.style.transform = 'translate(-50%, -10px) scale(0.96)';
      setTimeout(() => { el.remove(); if (onClose) onClose(); }, 200);
    });
  }

  // 数值条
  function statBar({ label, value, max = 10, level }) {
    const pct = Math.max(0, Math.min(100, (value / max) * 100));
    let cls = '';
    if (level === 'low') cls = 'low';
    else if (level === 'mid') cls = 'mid';
    else if (level === 'high') cls = 'high';
    return `<div class="stat-bar">
      <div class="stat-label"><span>${label}</span><span class="stat-value">${value}/${max}</span></div>
      <div class="bar"><div class="fill ${cls}" style="width:${pct}%"></div></div>
    </div>`;
  }

  // 雷达图（5 维）
  function radarChart(cv) {
    const size = 220;
    const cx = size / 2, cy = size / 2;
    const r = 88;
    const dims = [
      { key: 'education', label: '学历' },
      { key: 'network', label: '人脉' },
      { key: 'internship', label: '实习' },
      { key: 'skill', label: '技能' },
      { key: 'ai', label: 'AI' },
    ];
    const N = dims.length;
    const angle = (i) => -Math.PI / 2 + (i * 2 * Math.PI / N);
    // 背景网格 (2 圈)
    let grid = '';
    for (let k = 1; k <= 2; k++) {
      const rk = r * k / 2;
      const points = dims.map((_, i) => {
        const x = cx + rk * Math.cos(angle(i));
        const y = cy + rk * Math.sin(angle(i));
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      }).join(' ');
      grid += `<polygon points="${points}" fill="none" stroke="#2b1e4a" stroke-width="1" stroke-dasharray="3 3" opacity=".4"/>`;
    }
    // 5 个轴线
    let axisLines = '';
    dims.forEach((_, i) => {
      const x = cx + r * Math.cos(angle(i));
      const y = cy + r * Math.sin(angle(i));
      axisLines += `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#2b1e4a" stroke-width="1" opacity=".3"/>`;
    });
    // 数据
    const dataPts = dims.map((d, i) => {
      const v = Math.max(0, Math.min(2, cv[d.key] || 0));
      const rr = r * (v / 2);
      const x = cx + rr * Math.cos(angle(i));
      const y = cy + rr * Math.sin(angle(i));
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
    const dataPoly = `<polygon points="${dataPts}" fill="rgba(255,138,91,0.45)" stroke="#ff8a5b" stroke-width="3"/>`;
    const dots = dims.map((d, i) => {
      const v = Math.max(0, Math.min(2, cv[d.key] || 0));
      const rr = r * (v / 2);
      const x = cx + rr * Math.cos(angle(i));
      const y = cy + rr * Math.sin(angle(i));
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="#ff8a5b" stroke="#2b1e4a" stroke-width="2"/>`;
    }).join('');

    // 标签
    const labels = dims.map((d, i) => {
      const lx = cx + (r + 18) * Math.cos(angle(i));
      const ly = cy + (r + 18) * Math.sin(angle(i));
      return `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" dominant-baseline="middle"
              font-family="ZCOOL KuaiLe" font-size="13" fill="#2b1e4a">${d.label}</text>`;
    }).join('');

    return `<div class="radar">
      <svg viewBox="0 0 ${size} ${size}">${grid}${axisLines}${dataPoly}${dots}${labels}</svg>
    </div>`;
  }

  // 通用按钮
  function btn(text, opts = {}) {
    const cls = opts.cls || '';
    const attr = opts.attr || '';
    return `<button class="pixel-btn ${cls}" ${attr}>${text}</button>`;
  }

  return {
    mount, mountStatus, updateProgress,
    toast, popFeedback, statBar, radarChart, btn,
  };
})();
