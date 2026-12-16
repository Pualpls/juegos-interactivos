/* ============================================================================
   AULA FULLSCREEN HELPER (3° "A" · Escuela Primaria Federal "José Clemente Orozco")
   - Agrega un botón discreto y táctil de Pantalla Completa para ocultar la barra
     de URL y pestañas de Chrome/Chromium en pantallas interactivas y proyectores.
   - Respeta botones de pantalla completa nativos existentes (no duplica controles).
   - 100% Vanilla JS, cero dependencias externas, cero SVG, inmune a TTS (.aula-tts-ignore).
   ============================================================================ */
(function (global) {
  'use strict';

  if (global.__aulaFullscreenLoaded) return;
  global.__aulaFullscreenLoaded = true;

  const BTN_ID = 'aulaFullscreenFab';
  const STYLE_ID = 'aula-fullscreen-styles';

  function isFullscreen() {
    return Boolean(
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.mozFullScreenElement ||
      document.msFullscreenElement
    );
  }

  function supportsFullscreen() {
    const el = document.documentElement;
    return Boolean(
      el && (
        el.requestFullscreen ||
        el.webkitRequestFullscreen ||
        el.mozRequestFullScreen ||
        el.msRequestFullscreen
      )
    );
  }

  function toggleFullscreen() {
    if (!isFullscreen()) {
      const el = document.documentElement;
      const req = el.requestFullscreen || el.webkitRequestFullscreen || el.mozRequestFullScreen || el.msRequestFullscreen;
      if (req) {
        try {
          const res = req.call(el);
          if (res && typeof res.catch === 'function') res.catch(function () {});
        } catch (e) {}
      }
    } else {
      const exit = document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen || document.msExitFullscreen;
      if (exit) {
        try {
          const res = exit.call(document);
          if (res && typeof res.catch === 'function') res.catch(function () {});
        } catch (e) {}
      }
    }
  }

  function hasNativeFullscreenButton() {
    return Boolean(
      document.getElementById('btnFullscreen') ||
      document.getElementById('fullscreenToggleBtn') ||
      document.getElementById('btn-fullscreen') ||
      document.getElementById('btn-modo-proyector') ||
      document.querySelector('[data-aula-fullscreen]') ||
      document.querySelector('[onclick*="toggleFullscreen"]')
    );
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      #${BTN_ID} {
        position: fixed;
        bottom: 12px;
        left: 12px;
        z-index: 2147483000;
        width: 44px;
        height: 44px;
        border-radius: 12px;
        border: 2px solid rgba(255, 255, 255, 0.35);
        background: rgba(15, 23, 42, 0.82);
        color: #ffffff;
        font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Ubuntu', 'Noto Sans', sans-serif;
        font-size: 20px;
        font-weight: 800;
        line-height: 1;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        box-shadow: 0 4px 14px rgba(15, 23, 42, 0.35);
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        transition: transform 0.15s ease, background 0.15s ease, opacity 0.2s ease, border-color 0.15s ease;
        opacity: 0.88;
        padding: 0;
        touch-action: manipulation;
      }
      #${BTN_ID}:hover,
      #${BTN_ID}:focus-visible {
        opacity: 1;
        transform: scale(1.06);
        background: rgba(30, 58, 138, 0.94);
        border-color: rgba(147, 197, 253, 0.85);
        outline: none;
      }
      #${BTN_ID}:active {
        transform: scale(0.96);
      }
      #${BTN_ID}.is-fs {
        opacity: 0.62;
        background: rgba(15, 118, 110, 0.84);
        border-color: rgba(94, 234, 212, 0.7);
      }
      #${BTN_ID}.is-fs:hover,
      #${BTN_ID}.is-fs:focus-visible {
        opacity: 1;
      }
      @media print {
        #${BTN_ID} { display: none !important; }
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  function updateButtonState(btn) {
    if (!btn) return;
    const active = isFullscreen();
    btn.classList.toggle('is-fs', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    btn.setAttribute('aria-label', active ? 'Salir de pantalla completa' : 'Pantalla completa');
    btn.title = active ? 'Salir de pantalla completa (Esc)' : 'Pantalla completa (ocultar barra y pestañas)';
    btn.textContent = active ? '⤡' : '⛶';
  }

  function init() {
    if (!supportsFullscreen()) return;
    if (hasNativeFullscreenButton()) return;
    if (document.getElementById(BTN_ID)) return;

    injectStyles();

    const btn = document.createElement('button');
    btn.id = BTN_ID;
    btn.type = 'button';
    btn.className = 'aula-fullscreen-fab aula-tts-ignore';
    btn.setAttribute('data-aula-fullscreen', '1');
    updateButtonState(btn);

    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      toggleFullscreen();
    });

    const sync = function () { updateButtonState(btn); };
    document.addEventListener('fullscreenchange', sync);
    document.addEventListener('webkitfullscreenchange', sync);
    document.addEventListener('mozfullscreenchange', sync);
    document.addEventListener('MSFullscreenChange', sync);

    (document.body || document.documentElement).appendChild(btn);
  }

  global.AulaFullscreen = {
    toggle: toggleFullscreen,
    isFullscreen: isFullscreen
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})(window);
