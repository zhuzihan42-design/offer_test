// settle.js — 阶段四：HR 结算

const SettleStage = (() => {
  function start(stats) {
    GameState.set({ stage: 'settle', stageIndex: 3 });
    // 写回 state
    GameState.set(s => {
      s.exp = stats.exp;
      s.eq = stats.eq;
      s.likeSum = stats.likeSum;
      s.likeCount = stats.likeCount;
      s.passedCount = stats.passedCount;
      s.riskyChoices = stats.riskyChoices;
      s.interviewLog = stats.logs;
      return s;
    });

    const cvTotal = GameState.totalCV();
    const avgLike = stats.likeCount ? (stats.likeSum / stats.likeCount) : 0;
    Render.mountStatus(renderStatusBar());

    // 阶段一：显示统计
    const summaryHtml = `
      <div class="stage-fade-in qa-screen">
        <div class="dialog-box">
          <div class="who">🧮 HR整理反馈中</div>
          <div class="say">所有面试结束了，我们正在评估你的简历，会在一周内给到反馈哦</div>
        </div>
        <div class="settle-card">
          <div style="margin-top:8px; font-size:13px; color:var(--text-soft);">HR正在工作中......</div>
          <div class="dice" id="dice">🎲</div>
          <button class="pixel-btn good" id="btn-reveal">🎁 揭晓 Offer</button>
        </div>
      </div>
    `;
    Render.mount(summaryHtml);

    document.getElementById('btn-reveal').addEventListener('click', () => reveal(stats, avgLike, cvTotal));
  }

  function reveal(stats, avgLike, cvTotal) {
    // 基础 Offer = 通过场次（没通过就是 0）
    const base = Math.max(0, stats.passedCount);

    // 随机事件：HC 锁定 / 横向被截胡 → 直接归 0
    let luckNote = '';
    if (base > 0 && Random.chance(0.25)) {
      luckNote = Random.pick(HIDDEN_EVENTS).text;
    }
    const offer = (base > 0 && luckNote) ? 0 : base;

    GameState.set(s => {
      s.offerCount = offer;
      s.luckNote = luckNote;
      return s;
    });
    GameState.saveBest();

    // 揭晓动画
    const dice = document.getElementById('dice');
    let ticks = 0;
    const tick = setInterval(() => {
      dice.textContent = ['⚀','⚁','⚂','⚃','⚄','⚅'][Random.randInt(0, 5)];
      ticks++;
      if (ticks > 8) {
        clearInterval(tick);
        dice.textContent = '🎁';
        showResult(offer, luckNote, base);
      }
    }, 110);
  }

  function showResult(offer, luckNote, base) {
    const offerText = String(offer);
    const eventTriggered = offer === 0 && base > 0;
    const eventBox = eventTriggered
      ? `<div class="event-box">
           <div class="event-box-title">⚠️ 触发了随机事件，Offer 被收回了</div>
           <div class="event-box-body">${luckNote || '没有合适的 HC 了'}</div>
           <div class="event-box-sub">你本应获得 <b>${base}</b> 个 Offer</div>
         </div>`
      : '';
    const html = `
      <div class="settle-card stage-fade-in">
        <div style="font-size:14px; color:var(--text-soft);">最终 Offer 数</div>
        <div class="offer-final">${offerText}<small>个 Offer</small></div>
        ${eventBox}
        <button class="pixel-btn" id="btn-go-ending">查看结局 →</button>
      </div>
    `;
    // 在主舞台追加
    const stage = document.getElementById('stage');
    stage.innerHTML = html;
    document.getElementById('btn-go-ending').addEventListener('click', () => {
      EndingStage.render(false);
    });
  }

  function renderStatusBar() {
    const s = GameState.get();
    return `
      <div class="stat-tile-card blue">
        <div class="tile-emoji">🎓</div>
        <div class="tile-meta">
          <div class="tile-label">毕业值</div>
          <div class="tile-value">${s.graduation} <span class="tile-max">/ 10</span></div>
        </div>
      </div>
      <div class="stat-tile-card pink">
        <div class="tile-emoji">📄</div>
        <div class="tile-meta">
          <div class="tile-label">CV 值</div>
          <div class="tile-value">${GameState.totalCV()} <span class="tile-max">/ 10</span></div>
        </div>
      </div>
    `;
  }

  return { start };
})();
