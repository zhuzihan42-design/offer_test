// interview.js — 阶段三：业务面试循环

const InterviewStage = (() => {
  let queue = [];
  let idx = 0;
  let exp = 0;
  let eq = 0;
  let likeSum = 0;
  let likeCount = 0;
  let passedCount = 0;
  let riskyChoices = 0;
  let logs = [];
  let isSettling = false;

  function start() {
    GameState.set({ stage: 'interview', stageIndex: 2 });
    queue = GameState.get().interviewQueue.slice();
    idx = 0;
    exp = 0; eq = 0; likeSum = 0; likeCount = 0; passedCount = 0; riskyChoices = 0;
    logs = [];
    isSettling = false;

    // EQ 初始 = eqBase
    eq = GameState.get().eqBase || 0;

    nextInterview();
  }

  function nextInterview() {
    if (idx >= queue.length) {
      // 全部结束，进入结算
      SettleStage.start({
        exp, eq, likeSum, likeCount, passedCount, riskyChoices, logs
      });
      return;
    }
    const iv = queue[idx];
    const mood = generateMood(iv.type);
    const current = { ...iv, mood };
    GameState.set(s => {
      s.currentInterview = current;
      s.currentEvent = iv; // 该面试官就是问题来源
      s.currentInterviewIdx = idx;
      s.currentRound = idx + 1;
      return s;
    });
    renderInterview(current);
  }

  function renderInterview(iv) {
    const totalRounds = queue.length;
    const moodEmoji = iv.mood >= 3 ? '😄' : (iv.mood >= 1 ? '🙂' : (iv.mood <= -3 ? '🤬' : (iv.mood <= -1 ? '😐' : '😶')));

    const html = `
      <div class="interview-stage stage-fade-in qa-screen">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span class="tag info">面试阶段 · 第 ${idx + 1} / ${totalRounds} 场</span>
          <span class="tag">${moodEmoji}</span>
        </div>
        <div class="interview-head">
          <div class="avatar">${iv.avatar}</div>
          <div class="meta">
            <div class="name">${iv.name}</div>
            <div class="sub">${iv.desc}</div>
          </div>
        </div>
        <div class="dialog-box">
          <div class="who">💬 面试官</div>
          <div class="say">${iv.question}</div>
        </div>
        <div class="options" id="iv-options">
          ${iv.options.map(opt => {
            const keyClass = opt.id === 'A' ? 'orange' : (opt.id === 'B' ? 'teal' : 'purple');
            return `<button class="qa-option ${keyClass}" data-id="${opt.id}">
              <span class="qa-key">${opt.id}</span>
              <span class="qa-text">${opt.text}</span>
            </button>`;
          }).join('')}
        </div>
      </div>
    `;
    Render.mount(html);
    // 面试阶段不显示状态条
    Render.mountStatus('');

    document.querySelectorAll('#iv-options .qa-option').forEach(btn => {
      btn.addEventListener('click', () => {
        const optId = btn.dataset.id;
        const opt = iv.options.find(o => o.id === optId);
        onChoose(iv, opt);
      });
    });
  }

  function onChoose(iv, opt) {
    // 锁住按钮
    document.querySelectorAll('#iv-options .qa-option').forEach(b => b.disabled = true);

    // 特殊事件判定
    const special = maybeSpecialEvent(iv);
    if (special === 'end') {
      // 面试官提前结束，本场直接失败
      return failCurrent(iv, opt, '面试官中途退出了会议，直接挂掉。', -3);
    }
    if (special === 'skip') {
      // 跳过问题，零分
      return settleCurrent(iv, opt, 0, '面试官跳过了这个问题，你失去了回答机会。');
    }

    // 选 B 时按概率触发压力追问
    if (opt.id === 'B' && Random.chance(0.5)) {
      Render.popFeedback({
        title: '⚡ 突然压力题！',
        body: '面试官紧跟着追问："你刚才说的，能不能再用 30 秒总结一下？"<br>请立即选择：',
        delta: [],
        onClose: () => {
          renderStressFollowup(iv, opt);
        }
      });
      return;
    }

    // 计算
    return settleCurrent(iv, opt, null, null);
  }

  function renderStressFollowup(iv, firstOpt) {
    const s = GameState.get();
    const stressOpts = [
      { id: 'A', text: '深呼吸，重新结构化（EQ+2，Like+1）', effects: { like: +1, eq: +2 } },
      { id: 'B', text: '硬着头皮重复一遍（EQ+0，Like-1）', effects: { like: -1, eq: 0 } },
      { id: 'C', text: '"其实我更想展开讲第二点……"（EQ+1，Like-2 高风险）', risk: 'high', effects: { like: -2, eq: +1 } },
    ];
    const html = `
      <div class="interview-stage stage-fade-in">
        <div class="dialog-box">
          <div class="who">⚡ 压力追问</div>
          <div class="say">"再给我 30 秒的精华版。"</div>
        </div>
        <div class="options">
          ${stressOpts.map(o => {
            // 移除选项文案里所有 EQ/Like 数值与多余右括号，保留主体内容
            const cleanText = String(o.text)
              .replace(/（[^）)]*(?:EQ|Like)[^）)]*）/g, '')
              .replace(/[）)\s]+$/, '')
              .trim();
            const keyClass = o.id === 'A' ? 'orange' : (o.id === 'B' ? 'teal' : 'purple');
            return `<button class="qa-option ${keyClass} ${o.risk === 'high' ? 'risk' : ''}" data-id="${o.id}">
              <span class="qa-key">${o.id}</span>
              <span class="qa-text">${cleanText}</span>
            </button>`;
          }).join('')}
        </div>
      </div>
    `;
    Render.mount(html);
    document.querySelectorAll('.qa-option').forEach(btn => {
      btn.addEventListener('click', () => {
        const o = stressOpts.find(x => x.id === btn.dataset.id);
        // 合并 firstOpt 与 follow-up
        const merged = {
          id: firstOpt.id + '+' + o.id,
          text: firstOpt.text + ' ＋ ' + o.text,
          risk: o.risk || firstOpt.risk,
          effects: mergeEffects(firstOpt.effects, o.effects),
        };
        settleCurrent(iv, merged, null, null);
      });
    });
  }

  function mergeEffects(a, b) {
    const out = { like: 0, eq: 0, exp: 0 };
    for (const k of Object.keys(a || {})) out[k] = (out[k] || 0) + a[k];
    for (const k of Object.keys(b || {})) out[k] = (out[k] || 0) + b[k];
    return out;
  }

  function failCurrent(iv, opt, msg, likeDelta) {
    const merged = { id: opt.id, text: opt.text, effects: { ...opt.effects, like: (opt.effects.like || 0) + (likeDelta || -3) } };
    settleCurrent(iv, merged, -100, msg);
  }

  function settleCurrent(iv, opt, forceScore, overrideFeedback) {
    // 计算得分
    const cvTotal = GameState.totalCV();
    const e = opt.effects || {};
    const like = (e.like || 0);
    const eqDelta = (e.eq || 0);
    const expDelta = (e.exp || 0);
    const mood = iv.mood || 0;
    const randomDelta = Random.randInt(-3, 3);
    // mean 面试官的负面选项再放大
    let likeAdjusted = like;
    if ((iv.type === 'mean' || iv.type === 'toxic') && like < 0) {
      likeAdjusted = like - 1;
    }
    // kind 面试官的正面选项额外 +Like
    if (iv.type === 'kind' && like > 0) {
      likeAdjusted = like + 1;
    }

    const score = (forceScore != null)
      ? forceScore
      : (cvTotal + exp + eq + likeAdjusted + mood + randomDelta);

    // 写入累计
    const finalLike = clampLike(likeAdjusted);
    exp += expDelta;
    eq += eqDelta;
    likeSum += finalLike;
    likeCount += 1;
    if (opt.risk === 'high') riskyChoices += 1;

    // 判定
    let result;
    if (forceScore != null && forceScore < 0) result = 'fail';
    else if (score >= 15) result = 'pass';
    else if (score >= 10) result = Random.chance(0.5) ? 'pass' : 'fail';
    else result = 'fail';

    if (result === 'pass') passedCount += 1;

    // 日志
    const log = {
      interviewer: iv.name,
      mood,
      likeDelta: likeAdjusted,
      likeTotal: finalLike,
      eqDelta, expDelta,
      score, result,
      randomDelta,
      cvAtTime: cvTotal,
    };
    logs.push(log);

    // 反馈
    const feedbackText = overrideFeedback || opt.feedback || iv.feedback || '';
    const titleSuffix = result === 'pass' ? '✅ 通过' : (result === 'fail' ? '❌ 淘汰' : '待定');
    Render.popFeedback({
      title: titleSuffix,
      body: `<div class="fb-meta">面试官反馈：</div><div class="fb-quote">${feedbackText}</div>`,
      delta: [],
      onClose: () => {
        idx += 1;
        nextInterview();
      },
    });
  }

  function clampLike(like) {
    // 限制到 -5 ~ +5
    if (like > 5) return 5;
    if (like < -5) return -5;
    return like;
  }

  function maybeSpecialEvent(iv) {
    if (Random.chance(0.1)) {
      const r = Random.chance(0.5) ? 'end' : (Random.chance(0.5) ? 'skip' : 'stress');
      // 只对 mean/toxic 触发 end；stress 更常见
      if (r === 'end' && (iv.type === 'mean' || iv.type === 'toxic')) return 'end';
      if (r === 'skip') return 'skip';
      return 'stress';
    }
    return null;
  }

  function generateMood(type) {
    const range = MOOD_RANGES[type] || [-2, 2];
    return Random.randInt(range[0], range[1]);
  }

  function renderStatusBar() {
    return `
      <div class="stat-tile-card blue">
        <div class="tile-emoji">🎓</div>
        <div class="tile-meta">
          <div class="tile-label">毕业值</div>
          <div class="tile-value">${GameState.get().graduation} <span class="tile-max">/ 10</span></div>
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
