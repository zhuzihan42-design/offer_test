// state.js — 全局游戏状态 + 操作

const GameState = (() => {
  let state = null;
  const listeners = [];

  function defaultState() {
    return {
      // 阶段
      stage: 'title',     // title | campus | apply | interview | settle | ending
      stageIndex: -1,     // 0=campus, 1=apply, 2=interview, 3=settle, 4=ending

      // 玩家
      playerName: '我',

      // 第一阶段
      graduation: 8,
      cv: {
        education: 0,    // 学历 0~2
        network: 0,      // 人脉资源 0~2
        internship: 0,   // 实习经历 0~2
        skill: 0,        // 核心技能 0~2
        ai: 0,           // AI 技能 0~2
      },
      eqBase: 0,         // EQ 初始修正
      campusRandomLog: [],

      // 第二阶段
      applyCount: 0,         // 3 / 5 / 10
      interviewQueue: [],    // [{interviewerId, eventId}]
      interviewMeanBoost: 0, // mean 面试官出现概率加成

      // 第三阶段累计
      exp: 0,
      eq: 0,
      likeSum: 0,
      likeCount: 0,
      passedCount: 0,
      riskyChoices: 0,
      interviewLog: [],     // 每场记录

      // 当前面试
      currentInterviewIdx: 0,
      currentInterview: null,
      currentEvent: null,
      currentRound: 0,

      // 第四阶段
      offerCount: 0,
      luckNote: '',         // 隐藏事件说明

      // 第五阶段
      ending: null,         // ending object

      // 最高纪录
      bestOffer: 0,
    };
  }

  function get() { return state; }

  function set(updater) {
    if (typeof updater === 'function') state = updater(state);
    else state = { ...state, ...updater };
    listeners.forEach(fn => fn(state));
  }

  function reset() {
    const oldBest = state && state.bestOffer || 0;
    state = defaultState();
    state.bestOffer = oldBest;
    listeners.forEach(fn => fn(state));
  }

  function subscribe(fn) {
    listeners.push(fn);
    return () => { listeners.splice(listeners.indexOf(fn), 1); };
  }

  // CV 操作：每项 0~2 上限
  function addCV(key, delta) {
    state.cv[key] = Math.max(0, Math.min(2, (state.cv[key] || 0) + delta));
  }
  function totalCV() {
    return state.cv.education + state.cv.network + state.cv.internship + state.cv.skill + state.cv.ai;
  }
  function addGraduation(d) {
    state.graduation = Math.max(0, Math.min(10, state.graduation + d));
  }

  function init() {
    state = defaultState();
    const saved = localStorage.getItem('offer-game-best');
    if (saved) state.bestOffer = parseInt(saved, 10) || 0;
  }

  function saveBest() {
    if (state.offerCount > state.bestOffer) {
      state.bestOffer = state.offerCount;
      localStorage.setItem('offer-game-best', String(state.bestOffer));
    }
  }

  return { get, set, reset, subscribe, addCV, totalCV, addGraduation, init, saveBest, defaultState };
})();
