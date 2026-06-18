// campus.js — 阶段一：校园经历

const CampusStage = (() => {
  let qIndex = 0;
  let cv = null;
  let graduation = 8;
  let eqBase = 0;
  let log = [];

  function start() {
    GameState.set({
      stage: 'campus',
      stageIndex: 0,
      graduation: 8,
      cv: { education: 0, network: 0, internship: 0, skill: 0, ai: 0 },
      eqBase: 0,
      campusRandomLog: [],
    });
    qIndex = 0;
    cv = { education: 0, network: 0, internship: 0, skill: 0, ai: 0 };
    graduation = 8;
    eqBase = 0;
    log = [];
    renderQuestion();
  }

  function renderQuestion() {
    if (qIndex >= CAMPUS_QUESTIONS.length) {
      finish();
      return;
    }
    const q = CAMPUS_QUESTIONS[qIndex];
    GameState.set({ stage: 'campus', stageIndex: 0 });
    Render.mountStatus(renderStatusBar());

    const html = `
      <div class="stage-fade-in qa-screen">
        <div class="dialog-box">
          <div class="who">📘 校园小剧场</div>
          <div class="say">${q.question}</div>
        </div>
        <div class="options" id="campus-options">
          ${q.options.map(opt => optionHtml(opt)).join('')}
        </div>
      </div>
    `;
    Render.mount(html);

    q.options.forEach(opt => {
      const el = document.getElementById(`campus-opt-${opt.id}`);
      el.addEventListener('click', () => onChoose(q, opt));
    });
  }

  function optionHtml(opt) {
    const keyClass = opt.id === 'A' ? 'orange' : (opt.id === 'B' ? 'teal' : 'purple');
    return `<button class="qa-option ${keyClass}" id="campus-opt-${opt.id}">
      <span class="qa-key">${opt.id}</span>
      <span class="qa-text">${opt.text}</span>
    </button>`;
  }

  function onChoose(q, opt) {
    const mainDelta = applyEffects(opt.effects);

    let triggered = null;
    let riskDelta = null;
    if (opt.riskEvent && opt.riskEvent.probability > 0) {
      if (Random.chance(opt.riskEvent.probability)) {
        triggered = opt.riskEvent;
        riskDelta = applyEffects(triggered.effect);
      }
    }

    const delta = buildDelta(mainDelta, riskDelta, triggered);
    Render.popFeedback({
      title: triggered ? '🎲 随机事件触发！' : '✅ 你的选择',
      body: `<b>${opt.text}</b><br><span style="color:var(--text-soft)">${triggered ? triggered.flavor : opt.flavor}</span>`,
      delta,
      onClose: () => {
        qIndex += 1;
        renderQuestion();
      },
    });
  }

  // 返回实际生效的 delta（考虑 0~10 / 0~2 封顶），不返回 null 时表示有应用
  function applyEffects(effects) {
    if (!effects) return null;
    const delta = { graduation: 0, cv: {} };
    if (typeof effects.graduation === 'number') {
      const before = graduation;
      graduation = Math.max(0, Math.min(10, graduation + effects.graduation));
      delta.graduation = graduation - before;
    }
    if (effects.cv) {
      for (const k of Object.keys(effects.cv)) {
        if (typeof effects.cv[k] === 'number') {
          const before = cv[k] || 0;
          cv[k] = Math.max(0, Math.min(2, before + effects.cv[k]));
          const diff = cv[k] - before;
          if (diff !== 0) delta.cv[k] = diff;
        }
      }
    }
    if (typeof effects.eqBase === 'number') {
      eqBase += effects.eqBase;
    }
    // 没有任何字段实际变化时返回 null，避免空 delta
    if (delta.graduation === 0 && Object.keys(delta.cv).length === 0) return null;
    return delta;
  }

  function buildDelta(mainDelta, riskDelta, triggered) {
    // 合并主效果 + 风险事件效果的实际 delta
    const graduation = (mainDelta && mainDelta.graduation || 0) + (riskDelta && riskDelta.graduation || 0);
    const cv = {};
    if (mainDelta && mainDelta.cv) {
      for (const k of Object.keys(mainDelta.cv)) cv[k] = (cv[k] || 0) + mainDelta.cv[k];
    }
    if (riskDelta && riskDelta.cv) {
      for (const k of Object.keys(riskDelta.cv)) cv[k] = (cv[k] || 0) + riskDelta.cv[k];
    }

    const arr = [];
    if (graduation !== 0) {
      arr.push({ label: `毕业值 ${graduation > 0 ? '+' : ''}${graduation}`, cls: graduation > 0 ? 'good' : 'danger' });
    }
    for (const k of Object.keys(cv)) {
      const v = cv[k];
      if (v !== 0) {
        arr.push({ label: `${cvKeyLabel(k)} ${v > 0 ? '+' : ''}${v}`, cls: v > 0 ? 'info' : 'danger' });
      }
    }
    if (triggered) {
      arr.push({ label: '🎲 随机事件', cls: 'warn' });
    }
    return arr;
  }

  function cvKeyLabel(k) {
    return { education: '学历', network: '人脉', internship: '实习', skill: '核心技能', ai: 'AI技能' }[k] || k;
  }

  function totalCV() {
    return (cv.education || 0) + (cv.network || 0) + (cv.internship || 0) + (cv.skill || 0) + (cv.ai || 0);
  }

  function renderStatusBar() {
    const cvTotal = totalCV();
    return `
      <div class="stat-tile-card blue">
        <div class="tile-emoji">🎓</div>
        <div class="tile-meta">
          <div class="tile-label">毕业值</div>
          <div class="tile-value">${graduation} <span class="tile-max">/ 10</span></div>
        </div>
      </div>
      <div class="stat-tile-card pink">
        <div class="tile-emoji">📄</div>
        <div class="tile-meta">
          <div class="tile-label">CV 值</div>
          <div class="tile-value">${cvTotal} <span class="tile-max">/ 10</span></div>
        </div>
      </div>
    `;
  }

  function finish() {
    GameState.set(s => {
      s.cv = { ...cv };
      s.graduation = graduation;
      s.eqBase = eqBase;
      s.campusRandomLog = log.slice();
      return s;
    });
    if (graduation < 5) {
      EndingStage.render(true);
      return;
    }
    ApplyStage.start();
  }

  return { start };
})();
