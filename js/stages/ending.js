// ending.js — 阶段五：结局 + 分享

const EndingStage = (() => {
  function render(isGraduationFail) {
    GameState.set({ stage: 'ending', stageIndex: 4 });
    const s = GameState.get();
    const cvTotal = GameState.totalCV();
    const stats = {
      graduation: s.graduation,
      cvTotal,
      cv: s.cv,
      passedCount: s.passedCount || 0,
      offerCount: s.offerCount || 0,
      avgLike: s.likeCount ? (s.likeSum / s.likeCount) : 0,
      avgEQ: s.eq || 0,
      riskyChoices: s.riskyChoices || 0,
    };
    const ending = pickEnding(stats);
    GameState.set({ ending });

    // 延毕结局特殊展示
    if (isGraduationFail) {
      renderFail();
      return;
    }

    const offerText = String(stats.offerCount);
    const html = `
      <div class="ending-card stage-fade-in">
        <div class="ending-tag">${ending.tag}</div>
        <div class="title-big" style="text-align:center; line-height:1.2; color:var(--primary); text-shadow:none;">${offerText}<small style="display:block; font-size:18px; color:var(--text-soft); letter-spacing:0;">个 Offer</small></div>
        <div class="ending-flavor">${ending.flavor}</div>
        <div class="ending-stats">
          <div class="stat-tile"><span class="k">毕业值</span><span class="v">${s.graduation}</span></div>
          <div class="stat-tile"><span class="k">CV 总分</span><span class="v">${cvTotal}</span></div>
          <div class="stat-tile"><span class="k">通过场次</span><span class="v">${stats.passedCount}</span></div>
        </div>
        ${s.luckNote ? `<div class="tag danger" style="margin-top:4px;">${s.luckNote}</div>` : ''}
        <div class="actions">
          <button class="pixel-btn" id="btn-share">🖼️ 生成分享图片</button>
          <button class="pixel-btn ghost" id="btn-restart">🔁 再来一局</button>
        </div>
      </div>
    `;
    Render.mount(html);
    Render.mountStatus('');

    document.getElementById('btn-share').addEventListener('click', async () => {
      try {
        await shareAsImage(ending, s, stats);
        Render.toast('已生成分享图片', 'good');
      } catch (e) {
        // 用户取消或失败
        console.warn(e);
      }
    });
    document.getElementById('btn-restart').addEventListener('click', restart);
  }

  function renderFail() {
    const s = GameState.get();
    const html = `
      <div class="ending-card stage-fade-in shake">
        <div class="ending-tag" style="background: var(--danger);">延毕结局</div>
        <div class="title-big" style="color: var(--primary); text-shadow: none; text-align:center;">毕业证还在路上</div>
        <div class="ending-flavor">"你把简历卷成了金箔纸，但毕业证还在路上。"</div>
        <div style="font-size:14px; color:var(--text-soft); text-align:center;">还没开始求职，就先延毕了 😭</div>
        <div class="actions">
          <button class="pixel-btn" id="btn-restart">🔁 重开一局</button>
        </div>
      </div>
    `;
    Render.mount(html);
    Render.mountStatus('');
    document.getElementById('btn-restart').addEventListener('click', restart);
  }

  async function shareAsImage(ending, s, stats) {
    // 600x780 像素海报
    const W = 600, H = 780;
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');

    // 背景（米色 + 细方格）
    ctx.fillStyle = '#fdf6e3';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#f0e6cf';
    for (let x = 0; x < W; x += 24) {
      for (let y = 0; y < H; y += 24) {
        ctx.fillRect(x, y, 12, 12);
      }
    }

    // 外黑边
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, W - 8, H - 8);

    // 顶部 tag 色块
    const tagColors = { good: '#7cb342', warn: '#ffb300', danger: '#e74c3c', info: '#3b8bd6', purple: '#8e6bd9' };
    let tagBg = '#3b8bd6';
    const m = ending.tag && ending.tag.match(/tag\s+(\w+)/);
    if (m && tagColors[m[1]]) tagBg = tagColors[m[1]];

    ctx.fillStyle = tagBg;
    ctx.fillRect(28, 28, W - 56, 56);
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 4;
    ctx.strokeRect(28, 28, W - 56, 56);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px "ZCOOL KuaiLe", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ending.tag || '结局', W / 2, 56);

    // 类型
    ctx.fillStyle = '#5a5a5a';
    ctx.font = '14px "ZCOOL KuaiLe", "Microsoft YaHei", sans-serif';
    ctx.fillText(ending.type || '', W / 2, 105);

    // 大数字
    ctx.fillStyle = '#ff8a3d';
    ctx.font = 'bold 96px "ZCOOL KuaiLe", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const offerText = String(stats.offerCount);
    ctx.fillText(offerText, W / 2, 200);
    ctx.fillStyle = '#5a5a5a';
    ctx.font = '20px "ZCOOL KuaiLe", "Microsoft YaHei", sans-serif';
    ctx.fillText('个 Offer', W / 2, 270);

    // flavor
    ctx.fillStyle = '#3a3a3a';
    ctx.font = '16px "ZCOOL KuaiLe", "Microsoft YaHei", sans-serif';
    const flavorLines = wrapText(ctx, `"${ending.flavor || ''}"`, W - 100);
    let fy = 320;
    flavorLines.slice(0, 3).forEach(line => {
      ctx.fillText(line, W / 2, fy);
      fy += 26;
    });

    // 统计方块
    const tiles = [
      { k: '毕业值', v: s.graduation },
      { k: 'CV 总分', v: stats.cvTotal },
      { k: '通过场次', v: stats.passedCount },
    ];
    const tw = 150, th = 90, gap = 16;
    const totalW = tiles.length * tw + (tiles.length - 1) * gap;
    const startX = (W - totalW) / 2;
    const tileY = 440;
    tiles.forEach((t, i) => {
      const x = startX + i * (tw + gap);
      ctx.fillStyle = '#fff';
      ctx.fillRect(x, tileY, tw, th);
      ctx.strokeStyle = '#1a1a1a';
      ctx.lineWidth = 4;
      ctx.strokeRect(x, tileY, tw, th);
      ctx.fillStyle = '#5a5a5a';
      ctx.font = '14px "ZCOOL KuaiLe", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(t.k, x + tw / 2, tileY + 24);
      ctx.fillStyle = '#ff8a3d';
      ctx.font = 'bold 36px "ZCOOL KuaiLe", "Microsoft YaHei", sans-serif';
      ctx.fillText(String(t.v), x + tw / 2, tileY + 62);
    });

    // 分享文案
    ctx.fillStyle = '#3a3a3a';
    ctx.font = '15px "ZCOOL KuaiLe", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    const share = `我刚玩了《测测你能拿到几个Offer？》——${stats.offerCount} 个 Offer｜${ending.type} 🎓`;
    const shareLines = wrapText(ctx, share, W - 80);
    let sy = 580;
    shareLines.slice(0, 2).forEach(line => {
      ctx.fillText(line, W / 2, sy);
      sy += 24;
    });

    // 底部装饰条
    ctx.fillStyle = '#ff8a3d';
    ctx.fillRect(28, H - 100, W - 56, 8);
    ctx.fillStyle = '#3a8bd6';
    ctx.fillRect(28, H - 90, W - 56, 8);

    // 底部水印
    ctx.fillStyle = '#1a1a1a';
    ctx.font = 'bold 16px "ZCOOL KuaiLe", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('—— 测测你能拿到几个 Offer？——', W / 2, H - 50);

    // 触发下载
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `我的Offer剧本杀_${stats.offerCount}个.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  function wrapText(ctx, text, maxWidth) {
    const out = [];
    // 先按换行分
    const paras = String(text || '').split(/\n/);
    for (const p of paras) {
      let line = '';
      for (const ch of p) {
        if (ctx.measureText(line + ch).width > maxWidth) {
          out.push(line);
          line = ch;
        } else {
          line += ch;
        }
      }
      if (line) out.push(line);
    }
    return out;
  }

  function restart() {
    GameState.reset();
    TitleStage.render();
  }

  return { render };
})();
