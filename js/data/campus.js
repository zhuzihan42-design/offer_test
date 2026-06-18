// campus.js — 校园阶段题目数据（5 道二选一）

const CAMPUS_QUESTIONS = [
  {
    id: 'c1',
    title: '🎒 选课季的诱惑',
    question: '大三下，你找到了一份含金量较高的实习，但是和一门重要课程冲突。',
    options: [
      {
        id: 'A',
        text: '翘！先把实习搞到手',
        flavor: '赌狗赌狗，什么都会有！',
        effects: { graduation: -2, cv: { internship: 2, network: 1 } },
        riskEvent: {
          probability: 0.3,
          event: '老师点名没到',
          effect: { graduation: -1 },
          flavor: '老师点名你不在，平时分扣光',
        },
      },
      {
        id: 'B',
        text: '不翘，先稳住学分',
        flavor: '你把课本和咖啡都摆在桌上，做一个按时毕业的好同学。',
        effects: { graduation: 2, cv: { education: 1 } },
        riskEvent: {
          probability: 0.2,
          event: '错过一段好实习',
          effect: { graduation: 2, cv: { education: 1 } },
          flavor: '"那家组后来直接招了别人，你听说是你的同学 A。"',
        },
      },
    ],
  },
  {
    id: 'c2',
    title: '📜 那一摞证书',
    question: '舍友正在考一个证书，你要不要也考一下？',
    options: [
      {
        id: 'A',
        text: '考，闲着也是闲着',
        flavor: '你拥有了一个 HR 看了也不一定点开的证书。',
        effects: { graduation: -1, cv: { skill: 1 } },
        riskEvent: {
          probability: 0.4,
          event: '证书含金量一般',
          effect: { graduation: -1 },
          flavor: '该证书在行业内认可度基本为0',
        },
      },
      {
        id: 'B',
        text: '不考，把时间留给主线任务',
        flavor: '你选择相信实力，但简历空白处也选择相信你。',
        effects: { graduation: 1 },
        riskEvent: { probability: 0, event: '' },
      },
    ],
  },
  {
    id: 'c3',
    title: '🫂 朋友圈的"学姐"',
    question: '你听了学长学姐的就业分享讲座，要不要去主动加联系方式？',
    options: [
      {
        id: 'A',
        text: '主动社交，多个人脉多个机会',
        flavor: '你终于明白，人脉不是关系，是信息差。',
        effects: { cv: { network: 2 } },
        riskEvent: {
          probability: 0.3,
          event: '遇到靠谱学姐',
          effect: { cv: { internship: 1 } },
          flavor: '"学姐：我这正好在招实习生，要不要来试试？"',
        },
      },
      {
        id: 'B',
        text: '不社交，做一匹校园孤狼',
        flavor: '你不是没有朋友，你只是选择了低噪音求职。',
        effects: { graduation: -1, cv: { network: -1, skill: 1 } },
        riskEvent: { probability: 0, event: '' },
      },
    ],
  },
  {
    id: 'c4',
    title: '⏰ 八爪鱼日常',
    question: '是卷成八爪鱼--实习、科研、成绩样样抓，还是保持低能量老鼠人作息？',
    options: [
      {
        id: 'A',
        text: '当！我命由我不由 ddl',
        flavor: '你一天像有 48 小时，但其中 24 小时在崩溃。',
        effects: { graduation: 1, cv: { internship: 1, skill: 1, ai: 1 } },
        riskEvent: { probability: 0, event: '' },
      },
      {
        id: 'B',
        text: '不当，保持人类作息',
        flavor: '你守住了作息，也守住了最后一点人样。',
        effects: { graduation: -1, eqBase: 1, cv: { skill: -1, ai: -1 } },
        riskEvent: { probability: 0, event: '' },
      },
    ],
  },
  {
    id: 'c5',
    title: '🤖 当 AI 走进简历',
    question: 'AI 工具这两年太火了，要不要专门花时间学一下，往简历上写"精通 AI"？',
    options: [
      {
        id: 'A',
        text: '学，不然我会被 AI 替代',
        flavor: '你的简历看起来像大厂总监写的，但你本人还没同步升级。',
        effects: { graduation: -1, cv: { ai: 2, skill: 1 } },
        riskEvent: { probability: 0, event: '' },
      },
      {
        id: 'B',
        text: '不学，先靠自己硬扛',
        flavor: '你选择纯手工求职，主打一个非遗精神。',
        effects: { graduation: 1, cv: { skill: 1 } },
        riskEvent: { probability: 0, event: '' },
      },
    ],
  },
];
