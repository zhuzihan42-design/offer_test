// endings.js — 9 种结局文案 + 判定逻辑（按 PRD 优先级）

const ENDINGS = [
  {
    id: 'fail-graduation',
    type: '延毕结局',
    tag: '延毕生预备役',
    title: '延毕结局',
    flavor: '你把简历卷成了金箔纸，但毕业证还在路上。',
    shareText: '我刚玩了《测测你能拿到几个Offer？》——开局就延毕了，比现实还真实 😭',
    check: (s) => s.graduation < 5,
  },
  {
    id: 'unlucky-me',
    type: '怎么不幸的总是我',
    tag: '怎么不幸的总是我',
    title: '怎么不幸的总是我',
    flavor: '"说好的面试官失误一次就能把我招进去呢？"',
    shareText: '我刚玩了《测测你能拿到几个Offer？》——怎么不幸的总是我，CV 拉满但 Offer 0 个 🫠',
    check: (s) => s.offerCount === 0 && s.cvTotal >= 7,
  },
  {
    id: 'low-cv-rise',
    type: '低 CV 逆袭型',
    tag: '口才即战力',
    title: '低 CV 逆袭型',
    flavor: '简历平平无奇，一开口开始逆天改命。',
    shareText: '我刚玩了《测测你能拿到几个Offer？》——低 CV 逆袭型！原来真的会说话就能赢 ✨',
    check: (s) => s.cvTotal < 4 && s.offerCount >= 1,
  },
  {
    id: 'limit-graduate',
    type: '极限毕业型选手',
    tag: '踩线毕业人',
    title: '极限毕业型选手',
    flavor: '你差点没毕业，但简历是真的能打。',
    shareText: '我刚玩了《测测你能拿到几个Offer？》——极限毕业型，毕业论文和我一起上岸了 🎓',
    check: (s) => s.graduation === 5 && s.cvTotal >= 6,
  },
  {
    id: 'social-accident',
    type: '社交事故体',
    tag: '面试官记住了你',
    title: '社交事故体',
    flavor: '面试官记住了你，但不是以你希望的方式。',
    shareText: '我刚玩了《测测你能拿到几个Offer？》——解锁社交事故体，HR 估计要把我的名字挂在组内 😅',
    check: (s) => s.avgLike < 0 && s.riskyChoices >= 3,
  },
  {
    id: 'eq-harvester',
    type: '情商型 Offer 收割机',
    tag: '会说话的天选打工人',
    title: '情商型 Offer 收割机',
    flavor: '你可能不是最强的，但面试官都觉得"这人能处"。',
    shareText: '我刚玩了《测测你能拿到几个Offer？》——情商型 Offer 收割机，原来 EQ 才是版本答案 🤝',
    check: (s) => s.offerCount >= 2 && s.avgEQ >= 4,
  },
  {
    id: 'social-butterfly',
    type: '面试社交达人',
    tag: '已加微信',
    title: '面试社交达人',
    flavor: '面试不像面试，像你和面试官互加了个微信。',
    shareText: '我刚玩了《测测你能拿到几个Offer？》——面试社交达人，HR 都在问我要不要考虑其他岗 💬',
    check: (s) => s.offerCount >= 2 && s.cv.network >= 2,
  },
  {
    id: 'lucky-player',
    type: '运气型选手',
    tag: '老天爷喂饭吃',
    title: '运气型选手',
    flavor: '你也不知道怎么回事，但 Offer 它就是来了。',
    shareText: '我刚玩了《测测你能拿到几个Offer？》——运气型选手，简历一般，Offer 三个 🍀',
    check: (s) => s.offerCount >= 2 && s.cvTotal < 6,
  },
  {
    id: 'steady',
    type: '稳健型选手',
    tag: '擦线上岸',
    title: '稳健型选手',
    flavor: '没有炸裂的高光，也没有离谱的翻车，稳就是赢。',
    shareText: '我刚玩了《测测你能拿到几个Offer？》——稳健型选手，能平安到岸就是胜利 ⚓',
    check: (s) => true, // 默认
  },
];

function pickEnding(stats) {
  for (const e of ENDINGS) {
    if (e.check(stats)) return e;
  }
  return ENDINGS[ENDINGS.length - 1];
}
