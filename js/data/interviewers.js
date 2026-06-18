// interviewers.js — 10 个面试官 + 事件库

const INTERVIEWERS = [
  {
    id: 'i1',
    name: '不露脸的 Mean 面试官',
    avatar: '😶',
    type: 'mean',
    desc: '网线对面一片漆黑，能听到对面敲击键盘的声音。',
    question: '请把摄像头打开一下。',
    options: [
      {
        id: 'A',
        text: '微笑打开并迅速做一段自我介绍',
        effects: { like: +2, eq: +1, exp: 0 },
        feedback: '面试官点了点头："好，那我们开始。"',
      },
      {
        id: 'B',
        text: '心中怒骂，但委婉说摄像头坏了',
        effects: { like: -1, eq: 0, exp: +1 },
        feedback: '面试官沉默了两秒，没再追问。',
      },
      {
        id: 'C',
        text: '直接反问"你那边是摄像头坏了吗"',
        risk: 'high',
        effects: { like: -3, eq: +2, exp: 0 },
        feedback: '面试官冷冷地回："我是面试官，你是候选人。"',
      },
    ],
  },
  {
    id: 'i2',
    name: '接下来还有5场会议的面试官',
    avatar: '📅',
    type: 'busy',
    desc: '你说一句话他能被打断三次。',
    question: '讲一下你做过的这个用户增长项目（实际简历上根本没提）',
    options: [
      {
        id: 'A',
        text: '临场编一个顺着说',
        effects: { like: 0, eq: +1, exp: -1 },
        feedback: '他点了点头，但明显没听清。',
      },
      {
        id: 'B',
        text: '诚实说没做过，但讲一个体现用增思维的项目',
        effects: { like: +2, eq: +2, exp: 0 },
        feedback: '他终于从会议窗口抬起了头："嗯，有点意思。"',
      },
      {
        id: 'C',
        text: '开始讲一段完全无关的项目',
        effects: { like: -2, eq: 0, exp: +1 },
        feedback: '"这和用户增长有什么关系？"他的麦克风传来了别的会议声。',
      },
    ],
  },
  {
    id: 'i3',
    name: '温柔耐心的业务负责人',
    avatar: '🌸',
    type: 'kind',
    desc: '全程在微笑，会主动帮你打圆场。',
    question: '我觉得你和这个岗位挺 match 的，你怎么看？',
    options: [
      {
        id: 'A',
        text: '补充讲述具体的 match 点',
        effects: { like: +2, eq: +1, exp: 0 },
        feedback: '"嗯，对，你说的这个点我也在 JD 里写过。"',
      },
      {
        id: 'B',
        text: '谦虚感谢',
        effects: { like: +1, eq: +1, exp: 0 },
        feedback: '"哈哈不用客气，我们也觉得挺合适。"',
      },
      {
        id: 'C',
        text: '反问岗位的具体细节',
        effects: { like: -1, eq: 0, exp: +2 },
        feedback: '"问得挺细的，好，那我介绍一下……"',
      },
    ],
  },
  {
    id: 'i4',
    name: '爱挑刺的面试官',
    avatar: '🦔',
    type: 'picky',
    desc: '一开口就是"为什么"，像在法庭。',
    question: '你上一段实习为什么只做了 3 个月就离职？',
    options: [
      {
        id: 'A',
        text: '"实习下来和自己预期不太一致"',
        effects: { like: -1, eq: -1, exp: 0 },
        feedback: '"哦……你是说适应性问题，对吗？"（语气更冷）',
      },
      {
        id: 'B',
        text: '谎称学校临时有项目要做',
        effects: { like: 0, eq: +1, exp: 0 },
        feedback: '"嗯，可以理解。"（微微点头，担心稳定性）',
      },
      {
        id: 'C',
        text: '"我是学生，做 3 个月不是很正常？"',
        risk: 'high',
        effects: { like: -3, eq: -1, exp: 0 },
        feedback: '直接挂掉。',
      },
    ],
  },
  {
    id: 'i5',
    name: '随时打断人说话的面试官',
    avatar: '⏹️',
    type: 'mean',
    desc: '你讲到第 8 个字，他就会说"说重点"。',
    question: '你刚开始自我介绍就被打断："说重点。"',
    options: [
      {
        id: 'A',
        text: '临危不乱，立刻压缩表达',
        effects: { like: +2, eq: +2, exp: 0 },
        feedback: '"嗯，行，那这个我听明白了。"',
      },
      {
        id: 'B',
        text: '思绪中断，按逐字稿支支吾吾',
        effects: { like: -2, eq: 0, exp: +1 },
        feedback: '他在屏幕那边翻了一个身。',
      },
      {
        id: 'C',
        text: '直接盯着镜头说"可以等我先讲完吗？"',
        risk: 'high',
        effects: { like: -3, eq: +1, exp: -1 },
        feedback: '"……好，那你说。"（空气冷了）',
      },
    ],
  },
  {
    id: 'i6',
    name: '毒舌型面试官',
    avatar: '🐍',
    type: 'toxic',
    desc: '"准备好迎接风暴了吗？"',
    question: '"这段实习的产出听起来很普通啊。"',
    options: [
      {
        id: 'A',
        text: '快速接招，结合 JD 补充项目价值',
        effects: { like: +2, eq: +2, exp: 0 },
        feedback: '（仍然审视，但给机会继续）"那你在里面具体做了什么？"',
      },
      {
        id: 'B',
        text: '"嗯……主要是业务线原因，接下来会认真对待"',
        effects: { like: 0, eq: +1, exp: 0 },
        feedback: '"行吧。"（明显兴趣下降）',
      },
      {
        id: 'C',
        text: '沉默不语',
        risk: 'high',
        effects: { like: -3, eq: -1, exp: 0 },
        feedback: '（气氛变冷，进入对抗状态）',
      },
    ],
  },
  {
    id: 'i7',
    name: '偏好垂直经历的面试官',
    avatar: '📐',
    type: 'picky',
    desc: '一眼就看出来你"没想清楚"。',
    question: '你之前的经历不是很垂直，说说你的职业规划。',
    options: [
      {
        id: 'A',
        text: '综合每段实习的核心能力，论证能力匹配性',
        effects: { like: +2, eq: +2, exp: 0 },
        feedback: '"嗯，这个方向是清晰的。"',
      },
      {
        id: 'B',
        text: '"我希望通过实习多尝试不同方向"',
        effects: { like: -1, eq: -1, exp: 0 },
        feedback: '"也就是说目前还不太确定，对吗？"（心里在 PASS）',
      },
      {
        id: 'C',
        text: '努力包装，但越说越心虚',
        risk: 'high',
        effects: { like: -2, eq: -1, exp: 0 },
        feedback: '内心 OS："这个人还没想清楚。"',
      },
    ],
  },
  {
    id: 'i8',
    name: '极致数据导向的细节控',
    avatar: '📊',
    type: 'picky',
    desc: '不关心故事，只关心指标。',
    question: '你刚刚讲的这个项目，能说说具体结果怎么样吗？',
    options: [
      {
        id: 'A',
        text: '正好准备了，流畅答出一系列指标和数据',
        effects: { like: +3, eq: +1, exp: +2 },
        feedback: '"嗯，有具体指标。这个提升你怎么归因？"',
      },
      {
        id: 'B',
        text: '上段实习没权限接触数据，答"嗯……结果挺好的"',
        risk: 'high',
        effects: { like: -3, eq: -1, exp: +1 },
        feedback: '"我问的是数据，不是体感。"',
      },
      {
        id: 'C',
        text: '临场补救："我可以讲一下当时的指标口径和大概估计"',
        effects: { like: -1, eq: +1, exp: +2 },
        feedback: '"可以，也算有思考。"',
      },
    ],
  },
  {
    id: 'i9',
    name: 'JD 诈骗型面试官',
    avatar: '🪤',
    type: 'mean',
    desc: 'JD 写的是"加分项"，进来变成"必考题"。',
    question: '虽然 JD 没写，但我们这个岗位要求会 SQL，你现场写一下这个查询。',
    options: [
      {
        id: 'A',
        text: '硬着头皮写，写到一半语法全忘，解释平时更多 AI 辅助',
        effects: { like: -3, eq: -1, exp: 0 },
        feedback: '内心 OS："刚才还在介绍自己数分能力很强……"',
      },
      {
        id: 'B',
        text: '稳住心态，解释取数逻辑和分析思路',
        effects: { like: +1, eq: +2, exp: +2 },
        feedback: '"可以，先说思路。"',
      },
      {
        id: 'C',
        text: '反问"现在的 AI 不是都可以写 SQL 了吗？"',
        risk: 'high',
        effects: { like: -4, eq: +1, exp: +1 },
        feedback: '内心 OS："这个候选人没什么主动性。"',
      },
    ],
  },
  {
    id: 'i10',
    name: '很会 PUA 的面试官',
    avatar: '🎭',
    type: 'toxic',
    desc: '他笑眯眯的，但每一句都在试探你。',
    question: '我们这个岗位要经常加班出差，你能接受吗？',
    options: [
      {
        id: 'A',
        text: '求生欲拉满："可以接受，我抗压能力还不错"',
        effects: { like: +2, eq: +1, exp: +1 },
        feedback: '"嗯，我们确实需要比较能扛事的人。"',
      },
      {
        id: 'B',
        text: '旁敲侧击询问项目细节，判断值不值得',
        effects: { like: -1, eq: -2, exp: +2 },
        feedback: '"主要项目还在 0-1 起步，但肯定会出成果，上层非常重视。"',
      },
      {
        id: 'C',
        text: '犹豫了一会儿，但还是答应了',
        risk: 'high',
        effects: { like: -3, eq: -2, exp: -3 },
        feedback: '内心 OS："这人看起来不怎么抗压，PASS 掉。"',
      },
    ],
  },
];

// 面试官类型 → Mood 倾向
const MOOD_RANGES = {
  mean:  [-5, -1],
  toxic: [-4, 0],
  busy:  [-2, 2],
  picky: [-3, 1],
  kind:  [1, 5],
};

// 隐藏事件（结算阶段可能触发）
const HIDDEN_EVENTS = [
  { text: '🚨 业务线临时调整，HC 被锁了……' },
  { text: '🧊 横向 2 周后，HR 找到了一位更合适的候选人。' },
  { text: '📉 部门架构重组，你的 offer 流程被卡在流程中。' },
];
