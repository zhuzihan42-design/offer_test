// main.js — 入口

(function () {
  function boot() {
    GameState.init();
    TitleStage.render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
