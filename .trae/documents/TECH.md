# 技术架构 — 《测测你能拿到几个Offer？》

## 1. 总体架构

### 1.1 设计目标
- **零依赖**：不引入任何 npm 依赖，不使用任何前端框架。
- **单页可运行**：直接打开 `index.html` 即可玩，无需构建工具。
- **状态驱动**：所有页面通过一个状态机切换。
- **数据驱动**：所有题目、面试官、结局文案放在 JS 数据文件里，方便扩展。

### 1.2 文件结构
```
e:\offer小测试\
├── index.html              # 单页入口
├── css/
│   ├── base.css            # 重置 + 字体 + 配色变量
│   ├── layout.css          # 整体布局
│   ├── components.css      # 按钮、卡片、对话框、雷达图
│   └── animations.css      # 动效
├── js/
│   ├── data/
│   │   ├── campus.js       # 校园阶段题目数据
│   │   ├── interviewers.js # 10 个面试官 + 事件库
│   │   └── endings.js      # 9 种结局文案 + 判定逻辑
│   ├── core/
│   │   ├── state.js        # 全局游戏状态 + 持久化
│   │   ├── random.js       # 随机数工具（带 seed）
│   │   └── renderer.js     # 通用 DOM 渲染工具
│   ├── stages/
│   │   ├── title.js        # 首页
│   │   ├── campus.js       # 阶段一
│   │   ├── apply.js        # 阶段二
│   │   ├── interview.js    # 阶段三
│   │   ├── settle.js       # 阶段四
│   │   └── ending.js       # 阶段五
│   └── main.js             # 入口 + 路由
├── assets/
│   └── (optional)          # 像素图（用 emoji / CSS 替代）
└── .trae/
    └── documents/
        ├── PRD.md
        └── TECH.md
```

### 1.3 技术栈
| 层 | 技术 | 说明 |
|---|------|------|
| HTML | HTML5 | 语义化标签 + ARIA |
| CSS | 原生 CSS3 | CSS 变量、Grid、Flex、动画 |
| JS | 原生 ES2020+ | 无打包，浏览器原生运行 |
| 字体 | Google Fonts: ZCOOL KuaiLe / DotGothic16 / Press Start 2P | 像素字体 |
| 像素图 | CSS / SVG / Emoji 组合 | 不依赖图片资源 |
| 存储 | localStorage | 最高纪录 / 分享链接 |

---

## 2. 核心数据模型

### 2.1 游戏状态
```js
const state = {
  // 阶段
  stage: 'title' | 'campus' | 'apply' | 'interview' | 'settle' | 'ending',
  stageIndex: 0, // 0~4

  // 第一阶段产物
  graduation: 5,        // 毕业值
  cv: {
    education: 0,       // 学历 0~2
    network: 0,         // 人脉资源 0~2
    internship: 0,      // 实习经历 0~2
    skill: 0,           // 核心技能 0~2
    ai: 0,              // AI 技能 0~2
  },
  eqBase: 0,            // EQ 初始修正

  // 第二阶段产物
  applyCount: 0,        // 投递数量
  interviewQueue: [],   // 面试官队列

  // 第三阶段累计
  exp: 0,               // 面试经验
  eq: 0,                // 沟通应变
  likeSum: 0,           // 好感总和
  likeCount: 0,         // 有效场次
  passedCount: 0,       // 通过场次
  riskyChoices: 0,      // 高风险选择数

  // 当前面试
  currentInterview: null,
  currentEvent: null,
  currentRound: 0,

  // 第四阶段
  offerCount: 0,

  // 第五阶段
  ending: null,
};
```

### 2.2 题目数据结构

#### 校园题
```js
{
  id: 'c1',
  question: '是否翘课实习？',
  options: [
    { id: 'A', text: '翘！先把实习搞到手',
      effects: { graduation: -2, cv: { internship: 2, network: 1 } },
      riskEvent: { probability: 0.3, event: '老师点名没到', effect: { graduation: -1 } },
      flavor: '' },
    { id: 'B', text: '不翘，先稳住学分', ... }
  ]
}
```

#### 面试事件
```js
{
  id: 'i1',
  interviewer: {
    name: '不露脸的 Mean 面试官',
    avatar: '😶',          // emoji 头像
    type: 'mean',          // mean / kind / busy / picky / ...
  },
  question: '请你打开一下摄像头',
  options: [
    { id: 'A', text: '微笑打开并迅速自我介绍',
      effects: { like: +2, eq: +1, exp: 0 } },
    { id: 'B', text: '委婉说摄像头坏了',
      effects: { like: -1, eq: 0, exp: +1 } },
    { id: 'C', text: '反问面试官摄像头是不是坏了',
      effects: { like: -3, eq: +2, exp: 0 },
      risk: 'high' },
  ],
  feedback: {
    A: '面试官点了点头："好，那我们开始。"',
    B: '面试官眉头微皱，接受了你的解释。',
    C: '面试官冷冷地说："我是面试官，你是候选人。"',
  }
}
```

#### 结局
```js
{
  id: 'e1',
  type: '延毕结局',
  condition: state => state.graduation < 5,
  title: '延毕结局',
  tag: '延毕生预备役',
  flavor: '你把简历卷成了金箔纸，但毕业证还在路上。',
  shareText: '我刚玩了《测测你能拿到几个Offer？》，居然...',
}
```

---

## 3. 状态机与路由

### 3.1 状态机
```
title → campus → (graduationCheck)
                     ├─ fail → ending(延毕)
                     └─ pass → apply
                              → interview (循环 N 场)
                              → settle
                              → ending
ending → (点击重玩) → title
```

### 3.2 路由方式
不依赖 hash router，而是用一个简单 render 函数：
```js
function render() {
  const app = document.getElementById('app');
  app.innerHTML = '';
  switch (state.stage) {
    case 'title':     renderTitle(app); break;
    case 'campus':    renderCampus(app); break;
    case 'apply':     renderApply(app); break;
    case 'interview': renderInterview(app); break;
    case 'settle':    renderSettle(app); break;
    case 'ending':    renderEnding(app); break;
  }
  updateProgressBar();
}
```

---

## 4. 核心算法

### 4.1 海投 → 面邀
```js
function generateInterviews(applyCount, cv) {
  const base = { 3: 1, 5: 2, 10: 3 }[applyCount];
  const extra = Math.random() < 0.5 ? 1 : 0;
  const count = Math.min(5, base + extra);
  return shuffle(allInterviewers).slice(0, count);
}
```

### 4.2 Mood 生成
```js
function generateMood(type) {
  const range = {
    mean:  [-5, -1],
    kind:  [1, 5],
    busy:  [-2, 2],
    picky: [-3, 1],
    toxic: [-4, 0],
  }[type];
  return randInt(range[0], range[1]);
}
```

### 4.3 面试通过判定
```js
function judge(score) {
  if (score >= 15) return 'pass';
  if (score >= 10) return Math.random() < 0.5 ? 'pass' : 'waitlist-fail';
  return 'fail';
}
```

### 4.4 Offer 结算
```js
function calculateOffers(passed) {
  let base;
  if (passed === 0) base = 0;
  else if (passed === 1) base = Math.random() < 0.5 ? 1 : 0;
  else if (passed === 2) base = Math.random() < 0.5 ? 2 : 1;
  else base = Math.random() < 0.5 ? 3 : 2;
  // 30% 概率被横向
  if (base > 0 && Math.random() < 0.3) base -= 1;
  return Math.max(0, base);
}
```

### 4.5 结局判定
按 PRD 9 种结局优先级依次匹配。

---

## 5. 视觉与动效方案

### 5.1 CSS 变量
```css
:root {
  --bg: #fef6e4;
  --bg-card: #ffffff;
  --primary: #ff8a5b;       /* 粉橘 */
  --secondary: #8bd3dd;     /* 薄荷 */
  --accent: #f3d2c1;        /* 奶黄 */
  --danger: #f25c54;        /* 警示红 */
  --good: #70c1b3;          /* 正向绿 */
  --text: #172c66;
  --pixel: 'ZCOOL KuaiLe', 'DotGothic16', monospace;
}
```

### 5.2 像素风格
- 容器：`border: 4px solid var(--text); box-shadow: 6px 6px 0 var(--text);`
- 字体：ZCOOL KuaiLe（中文像素），DotGothic16（数字）
- 图标：emoji + CSS 装饰边框
- 头像：CSS 画 16x16 像素角色（圆头 + 表情）

### 5.3 关键动效
- 数值变化：`@keyframes float-up`
- 选项 hover：`@keyframes wiggle`
- 阶段切换：`@keyframes slide-in`
- Offer 揭晓：`@keyframes drop-bounce`

---

## 6. 性能与兼容

- 不依赖任何外部库（除 Google Fonts CDN）
- 兼容 Chrome / Edge / Safari / Firefox 最新版
- 移动端：响应式（媒体查询 ≤ 640px）
- 文件大小：HTML+CSS+JS < 100KB（不含字体）

---

## 7. 测试与验收

### 7.1 单元测试（手动）
- 完成 5 道校园题后，毕业值 < 5 → 延毕结局
- 投递 10 份 → 面邀 3~4 场，至少 1 个 mean 面试官
- 面试得分 ≥ 15 → 通过
- 通过 3 场 → Offer 2 或 3
- 9 种结局全部能复现

### 7.2 体验测试
- 单局时长 5~8 分钟
- 移动端单手可玩
- 像素风视觉统一，无 CSS bug
