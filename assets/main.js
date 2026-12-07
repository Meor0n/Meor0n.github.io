// UI strings for scripts. The page language comes from <html lang>.
var UI = {
  en: { toLight: 'Switch to light theme', toDark: 'Switch to dark theme', openMenu: 'Open menu', closeMenu: 'Close menu',
        showAll: 'Show all', hide: 'Hide', fullScreen: 'Play full screen: ', video: 'video' },
  uk: { toLight: 'Увімкнути світлу тему', toDark: 'Увімкнути темну тему', openMenu: 'Відкрити меню', closeMenu: 'Закрити меню',
        showAll: 'Показати все', hide: 'Згорнути', fullScreen: 'Відкрити на весь екран: ', video: 'відео' }
}[document.documentElement.lang === 'uk' ? 'uk' : 'en'];

// Theme toggle. The choice is saved, so the next visit opens in the same theme.
(function () {
  var root = document.documentElement;
  var btn = document.querySelector('.theme-toggle');
  var meta = document.querySelector('meta[name="theme-color"]');
  function apply(t) {
    root.setAttribute('data-theme', t);
    btn.setAttribute('aria-label', t === 'light' ? UI.toDark : UI.toLight);
    meta.setAttribute('content', t === 'light' ? '#f6f8fb' : '#0d1117');
  }
  apply(root.getAttribute('data-theme') || 'dark');
  btn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    apply(next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  });
})();

// Skills: an open sidebar on wide screens, a collapsed block on narrow ones.
(function () {
  var box = document.querySelector('.skills-box');
  var hint = box.querySelector('.skills-hint');
  var wide = window.matchMedia('(min-width: 981px)');
  function sync() {
    box.classList.toggle('static', wide.matches);
    box.open = wide.matches;
  }
  box.querySelector('summary').addEventListener('click', function (e) { if (wide.matches) e.preventDefault(); });
  box.addEventListener('toggle', function () { hint.textContent = box.open ? UI.hide : UI.showAll; });
  if (wide.addEventListener) wide.addEventListener('change', sync); else wide.addListener(sync);
  sync();
})();

// Mobile menu.
(function () {
  var btn = document.querySelector('.menu-toggle');
  var menu = document.getElementById('nav-menu');
  function set(open) {
    menu.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open);
    btn.setAttribute('aria-label', open ? UI.closeMenu : UI.openMenu);
  }
  btn.addEventListener('click', function () { set(!menu.classList.contains('open')); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  document.addEventListener('click', function (e) { if (!e.target.closest('header.nav')) set(false); });
})();

// Every link that leaves the page opens in a new tab. Section links (#...), mailto: and the language switch stay as they are.
document.querySelectorAll('a[href]').forEach(function (a) {
  var href = a.getAttribute('href');
  if (href.charAt(0) === '#' || href.indexOf('mailto:') === 0 || a.hasAttribute('hreflang')) return;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
});

// Showcase videos play only while on screen. With reduced motion they wait for a click.
(function () {
  var videos = document.querySelectorAll('.clip video');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    videos.forEach(function (v) { v.controls = true; v.preload = 'metadata'; });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.play().catch(function () { e.target.controls = true; }); }
      else { e.target.pause(); }
    });
  }, { threshold: 0.35 });
  videos.forEach(function (v) { io.observe(v); });
})();

// Full screen: a button on each clip, or a click on the video itself.
(function () {
  var icon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h6v2H6v4H4V4zm10 0h6v6h-2V6h-4V4zM4 14h2v4h4v2H4v-6zm14 0h2v6h-6v-2h4v-4z"/></svg>';

  function openFull(v) {
    v.controls = true;
    v.play().catch(function () {});
    if (v.requestFullscreen) v.requestFullscreen().catch(function () {});
    else if (v.webkitRequestFullscreen) v.webkitRequestFullscreen();
    else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); // iPhone Safari
  }

  document.querySelectorAll('.clip').forEach(function (clip) {
    var v = clip.querySelector('video');
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'zoom';
    btn.setAttribute('aria-label', UI.fullScreen + (v.getAttribute('aria-label') || UI.video));
    btn.innerHTML = icon;
    btn.addEventListener('click', function () { openFull(v); });
    v.addEventListener('click', function () {
      if (!document.fullscreenElement && !document.webkitFullscreenElement) openFull(v);
    });
    v.addEventListener('webkitendfullscreen', function () { v.controls = false; });
    clip.appendChild(btn);
  });

  function onExit() {
    if (document.fullscreenElement || document.webkitFullscreenElement) return;
    document.querySelectorAll('.clip video').forEach(function (v) {
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) v.controls = false;
    });
  }
  document.addEventListener('fullscreenchange', onExit);
  document.addEventListener('webkitfullscreenchange', onExit);
})();

// Opened from disk (file://), a link to a folder shows the file list instead of the page.
// Point the language links at index.html there. GitHub Pages needs no fix.
if (location.protocol === 'file:') {
  document.querySelectorAll('a[hreflang]').forEach(function (a) {
    var href = a.getAttribute('href');
    if (href.slice(-1) === '/') a.setAttribute('href', href + 'index.html');
  });
}
