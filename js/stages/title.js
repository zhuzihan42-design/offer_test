// title.js — 首页 / 标题屏（1:1 复刻参考设计）

const TitleStage = (() => {
  function render() {
    GameState.set({ stage: 'title', stageIndex: -1 });
    Render.mountStatus('');

    const html = `
      <div class="title-screen">
        <!-- 主标题：装饰 + 标题 + 副标题 -->
        <div class="hero-wrap">
          <div class="hero-card">
            <div class="hero-deco hero-left" aria-hidden="true">
              <div class="id-card"><div class="id-emoji">👨‍💼</div><div class="id-label">求职者</div></div>
            </div>
            <div class="hero-deco hero-right" aria-hidden="true">
              <div class="folder-card"><div class="folder-emoji">📁</div><div class="folder-label">OFFER</div></div>
            </div>
            <div class="hero-title-stack">
              <div class="hero-line1">谁能拿到</div>
              <div class="hero-line2">
                <span class="offer-word">Offer</span><span class="q-word">?</span>
              </div>
              <div class="hero-sparkles" aria-hidden="true">✦ ✧ ✦ ✧</div>
            </div>
          </div>
        </div>

        <!-- 副标题横幅 -->
        <div class="subtitle-banner">✦ 非技术岗互联网面试生存挑战 ✦</div>

        <!-- 简介卡片 -->
        <div class="brief-card">
          <div class="brief-text">简历只是入场券，运气也同样重要，<br>看看你能拿几个 <em>offer</em>？</div>
          <div class="brief-bubble" aria-hidden="true">💬</div>
        </div>

        <!-- 开始按钮 -->
        <div class="start-section">
          <div class="start-deco start-left" aria-hidden="true">
            <div class="deco-boy">🧑‍💼</div>
          </div>
          <div class="start-center">
            <button class="start-btn" id="btn-start">
              <span class="start-icon" aria-hidden="true">▶</span>
              <span class="start-text">开始求职副本</span>
              <span class="start-arrow" aria-hidden="true">→</span>
            </button>
            <div class="time-estimate">⏱ 预计 5 分钟 · 随机生成你的求职结局</div>
          </div>
          <div class="start-deco start-right" aria-hidden="true">
            <div class="deco-laptop">💻<span class="laptop-tag">RESUME</span></div>
          </div>
        </div>
      </div>
    `;
    Render.mount(html);

    document.getElementById('btn-start').addEventListener('click', () => {
      CampusStage.start();
    });
  }

  return { render };
})();
