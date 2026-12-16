/* ============================================================================
   AULA NAV & FULLSCREEN DOCK (3° "A" · Escuela Primaria Federal "José Clemente Orozco")
   - Dock flotante compacto y táctil en la esquina inferior izquierda con:
     1) 🏠 Volver al Portal de Juegos (presente en TODOS los juegos).
     2) ↩  Volver al menú del juego (aparece automáticamente SOLO en juegos con
           menú previo interno cuando el alumno está dentro de un nivel/módulo).
     3) ⛶  Pantalla completa (oculta barra de URL y pestañas de Chrome; respeta
           botones nativos existentes para no duplicarlos).
   - 100% Vanilla JS, cero dependencias externas, cero SVG, inmune a TTS (.aula-tts-ignore).
   ============================================================================ */
(function (global) {
  'use strict';

  if (global.__aulaFullscreenLoaded) return;
  global.__aulaFullscreenLoaded = true;

  const DOCK_ID = 'aulaNavDock';
  const PORTAL_BTN_ID = 'aulaPortalFab';
  const MENU_BTN_ID = 'aulaMenuBackFab';
  const FS_BTN_ID = 'aulaFullscreenFab';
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
      document.querySelector('[data-aula-fullscreen="native"]') ||
      document.querySelector('[onclick*="toggleFullscreen"]')
    );
  }

  function resolvePortalUrl() {
    const loc = global.location;
    if (/\/juegos-interactivos(\/|$)/i.test(loc.pathname)) {
      return loc.origin + '/juegos-interactivos/';
    }
    if (document.referrer) {
      try {
        const ref = new URL(document.referrer);
        if (ref.origin === loc.origin && /\/(juegos-interactivos\/)?(index\.html)?$/i.test(ref.pathname)) {
          return ref.href;
        }
      } catch (e) {}
    }
    if (/\/(minijuegos|recursos_apoyo)\//i.test(loc.pathname)) {
      return '../../../index.html';
    }
    if (/\/(permanentes|proyecto-\d+|Proyecto%20\d+|Proyecto \d+)\//i.test(loc.pathname)) {
      return '../../index.html';
    }
    return 'https://pualpls.github.io/juegos-interactivos/';
  }

  function isElementVisible(el) {
    if (!el) return false;
    if (el.hidden) return false;
    const style = global.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    return Boolean(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
  }

  function findInternalMenuAction() {
    // 1. Suite de Pensamiento Matemático
    const btnBackMenu = document.getElementById('btn-back-menu');
    const viewMenuMat = document.getElementById('view-menu');
    if (btnBackMenu && viewMenuMat && !isElementVisible(viewMenuMat)) {
      return function () { btnBackMenu.click(); };
    }

    // 2. Suite de Lectoescritura Mecánica
    const btnBackHub = document.getElementById('btn-back-hub');
    if (btnBackHub && isElementVisible(btnBackHub)) {
      return function () { btnBackHub.click(); };
    }

    // 3. Rimas y Calaveritas
    const btnRimasMenu = document.getElementById('btn-regresar-menu');
    if (btnRimasMenu && isElementVisible(btnRimasMenu)) {
      return function () { btnRimasMenu.click(); };
    }

    // 4. Fluidez Lectora
    const viewMenuFl = document.getElementById('viewMenu');
    const btnLogoHome = document.getElementById('btnLogoHome');
    if (viewMenuFl && btnLogoHome && !viewMenuFl.classList.contains('active') && !isElementVisible(viewMenuFl)) {
      return function () { btnLogoHome.click(); };
    }

    // 5. Conteo y Valor Posicional
    const homeNavBtn = document.getElementById('homeNavBtn');
    if (viewMenuFl && homeNavBtn && !viewMenuFl.classList.contains('active') && !isElementVisible(viewMenuFl)) {
      return function () { homeNavBtn.click(); };
    }

    // 6. Loki Runner Cálculo Mental (u otros con #view-menu y botón de regreso)
    if (viewMenuMat && !isElementVisible(viewMenuMat)) {
      const lokiBack = document.querySelector('[onclick*="returnToMenu"], [onclick*="goToMenu"], [onclick*="showMenu"], [onclick*="backToMenu"], #btn-menu-hud, #btn-back-to-menu');
      if (lokiBack) {
        return function () { lokiBack.click(); };
      }
      if (typeof global.showMenu === 'function') {
        return function () { global.showMenu(); };
      }
      if (typeof global.returnToMenu === 'function') {
        return function () { global.returnToMenu(); };
      }
    }

    // 7. Biblioteca Causa-Efecto (#screen-intro)
    const screenIntro = document.getElementById('screen-intro');
    if (screenIntro && !isElementVisible(screenIntro)) {
      return function () {
        document.querySelectorAll('.screen, [id^="screen-"]').forEach(function (s) {
          s.classList.remove('active');
        });
        screenIntro.classList.add('active');
        global.scrollTo({ top: 0, behavior: 'auto' });
      };
    }

    return null;
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      #${DOCK_ID} {
        position: fixed;
        bottom: 12px;
        left: 12px;
        z-index: 2147483000;
        display: flex;
        align-items: center;
        gap: 6px;
        pointer-events: auto;
      }
      #${DOCK_ID} .aula-dock-btn {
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
        text-decoration: none;
      }
      #${DOCK_ID} .aula-dock-btn:hover,
      #${DOCK_ID} .aula-dock-btn:focus-visible {
        opacity: 1;
        transform: scale(1.06);
        background: rgba(30, 58, 138, 0.94);
        border-color: rgba(147, 197, 253, 0.85);
        outline: none;
      }
      #${DOCK_ID} .aula-dock-btn:active {
        transform: scale(0.96);
      }
      #${DOCK_ID} .aula-dock-btn.is-fs {
        opacity: 0.68;
        background: rgba(15, 118, 110, 0.84);
        border-color: rgba(94, 234, 212, 0.7);
      }
      #${DOCK_ID} .aula-dock-btn.is-fs:hover,
      #${DOCK_ID} .aula-dock-btn.is-fs:focus-visible {
        opacity: 1;
      }
      #${DOCK_ID} .aula-dock-btn.aula-menu-back-btn {
        background: rgba(79, 70, 229, 0.86);
        border-color: rgba(199, 210, 254, 0.7);
      }
      #${DOCK_ID} .aula-dock-btn.aula-menu-back-btn:hover,
      #${DOCK_ID} .aula-dock-btn.aula-menu-back-btn:focus-visible {
        background: rgba(67, 56, 202, 0.96);
      }
      #${DOCK_ID} .aula-dock-btn[hidden] {
        display: none !important;
      }
      @media print {
        #${DOCK_ID} { display: none !important; }
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  function updateFullscreenButtonState(btn) {
    if (!btn) return;
    const active = isFullscreen();
    btn.classList.toggle('is-fs', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    btn.setAttribute('aria-label', active ? 'Salir de pantalla completa' : 'Pantalla completa');
    btn.title = active ? 'Salir de pantalla completa (Esc)' : 'Pantalla completa (ocultar barra y pestañas)';
    btn.textContent = active ? '⤡' : '⛶';
  }

  function init() {
    if (document.getElementById(DOCK_ID)) return;

    injectStyles();

    const dock = document.createElement('div');
    dock.id = DOCK_ID;
    dock.className = 'aula-nav-dock aula-tts-ignore';
    dock.setAttribute('role', 'toolbar');
    dock.setAttribute('aria-label', 'Navegación rápida del aula');

    // 1. Botón Volver al Portal (en TODOS los juegos)
    const portalBtn = document.createElement('button');
    portalBtn.id = PORTAL_BTN_ID;
    portalBtn.type = 'button';
    portalBtn.className = 'aula-dock-btn aula-portal-btn aula-tts-ignore';
    portalBtn.setAttribute('aria-label', 'Volver al Portal de Juegos');
    portalBtn.title = 'Volver al Portal de Juegos';
    portalBtn.textContent = '🏠';
    portalBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      global.location.href = resolvePortalUrl();
    });
    dock.appendChild(portalBtn);

    // 2. Botón Menú anterior del juego (contextual: solo si el juego tiene menú previo y está fuera de él)
    const menuBackBtn = document.createElement('button');
    menuBackBtn.id = MENU_BTN_ID;
    menuBackBtn.type = 'button';
    menuBackBtn.className = 'aula-dock-btn aula-menu-back-btn aula-tts-ignore';
    menuBackBtn.setAttribute('aria-label', 'Regresar al menú del juego');
    menuBackBtn.title = 'Regresar al menú del juego';
    menuBackBtn.textContent = '↩';
    menuBackBtn.hidden = true;
    menuBackBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      const action = findInternalMenuAction();
      if (action) action();
    });
    dock.appendChild(menuBackBtn);

    function syncMenuBackButton() {
      menuBackBtn.hidden = !findInternalMenuAction();
    }

    // 3. Botón Pantalla Completa (si el juego no tiene uno nativo)
    if (supportsFullscreen() && !hasNativeFullscreenButton()) {
      const fsBtn = document.createElement('button');
      fsBtn.id = FS_BTN_ID;
      fsBtn.type = 'button';
      fsBtn.className = 'aula-dock-btn aula-fullscreen-fab aula-tts-ignore';
      fsBtn.setAttribute('data-aula-fullscreen', '1');
      updateFullscreenButtonState(fsBtn);

      fsBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        toggleFullscreen();
      });

      const syncFs = function () { updateFullscreenButtonState(fsBtn); };
      document.addEventListener('fullscreenchange', syncFs);
      document.addEventListener('webkitfullscreenchange', syncFs);
      document.addEventListener('mozfullscreenchange', syncFs);
      document.addEventListener('MSFullscreenChange', syncFs);

      dock.appendChild(fsBtn);
    }

    (document.body || document.documentElement).appendChild(dock);

    // Observar cambios de vista para mostrar/ocultar el botón de menú previo
    syncMenuBackButton();
    let debounceTimer = null;
    const scheduleSync = function () {
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(syncMenuBackButton, 120);
    };
    document.addEventListener('click', scheduleSync, { capture: true, passive: true });
    if (typeof MutationObserver !== 'undefined' && document.body) {
      const obs = new MutationObserver(scheduleSync);
      obs.observe(document.body, {
        attributes: true,
        attributeFilter: ['class', 'style', 'hidden'],
        subtree: true
      });
    }
  }

  global.AulaFullscreen = {
    toggle: toggleFullscreen,
    isFullscreen: isFullscreen,
    goPortal: function () { global.location.href = resolvePortalUrl(); }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})(window);
