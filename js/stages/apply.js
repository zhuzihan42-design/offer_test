// apply.js — 阶段二：海投

const ApplyStage = (() => {
  function start() {
    GameState.set({ stage: 'apply', stageIndex: 1 });
    Render.mountStatus(renderStatusBar());

    const html = `
      <div class="stage-fade-in qa-screen">
        <div style="display:flex; justify-content:flex-start; align-items:center; margin-bottom:10px;">
          <span class="tag info">海投阶段</span>
        </div>
        <div class="dialog-box">
          <div class="who">📮 简历已经印好</div>
          <div class="say">
            开始正式找工作了，你决定海投起来。<br>
            投递少，有更多耐心按照 JD 修改简历；投递多，海投总会有更多机会……<br>
            <span style="color:var(--text-soft)">你打算先投几份？</span>
          </div>
        </div>
        <div class="apply-grid">
          ${applyCardHtml(3, '稳一手', 'good')}
          ${applyCardHtml(5, '正常节奏', 'info')}
          ${applyCardHtml(10, '海投梭哈', 'danger')}
        </div>
        <div style="margin-top:14px; font-size:12px; color:var(--text-soft); text-align:center;">
          💡 CV 值高求职更有竞争力，但运气也很关键哦
        </div>
      </div>
    `;
    Render.mount(html);
    document.querySelectorAll('.apply-card').forEach(el => {
      el.addEventListener('click', () => {
        const n = parseInt(el.dataset.count, 10);
        confirm(n);
      });
    });
  }

  function applyCardHtml(n, name, cls) {
    return `<div class="apply-card" data-count="${n}">
      <div class="num">${n}</div>
      <div style="font-size:14px; margin-top:2px;"><span class="tag ${cls}">${name}</span></div>
    </div>`;
  }

  function confirm(n) {
    // 生成面邀
    const cvTotal = GameState.totalCV();
    const base = { 3: 1, 5: 2, 10: 3 }[n];
    let count = base;
    if (Random.chance(0.5)) count += 1;
    count = Math.min(5, Math.max(1, count));
    if (cvTotal >= 7 && n <= 5) count = Math.min(5, count + 1);

    // 生成面试官池：去重抽取
    const meanTypes = new Set(['mean', 'toxic']);
    const badBoost = n === 10 ? 0.5 : (n === 5 ? 0.15 : 0);
    const fullPool = INTERVIEWERS.slice();
    // 限制面试场数不超过面试官总数
    count = Math.min(count, fullPool.length);

    // 先打乱整个池
    const shuffled = Random.shuffle(fullPool);
    const queue = [];
    for (let i = 0; i < count; i++) {
      let cand = shuffled[i];
      // 投得多，坏面试官出现概率高 → 在剩余池中筛 mean/toxic 替换
      if (Random.chance(badBoost) && !meanTypes.has(cand.type)) {
        const meanRemain = shuffled.slice(i + 1).filter(p => meanTypes.has(p.type));
        if (meanRemain.length) {
          const pickIdx = i + 1 + Random.randInt(0, meanRemain.length - 1);
          cand = shuffled[pickIdx];
          // 把当前位的面试官换到被取走的位置，保持后续仍唯一
          shuffled[pickIdx] = shuffled[i];
        }
      }
      queue.push(cand);
    }

    GameState.set(s => {
      s.applyCount = n;
      s.interviewQueue = queue;
      s.interviewMeanBoost = badBoost;
      return s;
    });

    // 弹反馈 + 进入面试
    Render.popFeedback({
      title: `投递了 ${n} 份，收到了 ${count} 场面试`,
      body: '',
      delta: [],
      onClose: () => InterviewStage.start(),
    });
  }

  function renderStatusBar() {
    const s = GameState.get();
    const cvTotal = GameState.totalCV();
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
          <div class="tile-value">${cvTotal} <span class="tile-max">/ 10</span></div>
        </div>
      </div>
    `;
  }

  return { start };
})();
