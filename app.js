// Agent WolfPack — page behaviour (ported from the design's Component class).
(function () {
  'use strict';
  var AUTOPLAY_DELAY = 20; // seconds before the VSL starts muted
  var WISTIA_ID = 'rvqf4iz70g';
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var show = function (el, on) { if (el) el.hidden = !on; };

  // ── Scroll reveal ──
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  $$('[data-reveal]').forEach(function (el) { io.observe(el); });

  // ── Back to top ──
  var totop = $('[data-if="totop"]');
  var onScroll = function () { show(totop, window.scrollY > 600); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ── Hero VSL (Wistia) ──
  var mount = $('[data-wistia-mount]');
  var cover = $('[data-if="hero-cover"]');
  var sound = $('[data-if="hero-sound"]');
  var player = null;
  var autoT;
  if (mount) {
    player = document.createElement('wistia-player');
    player.setAttribute('media-id', WISTIA_ID);
    player.setAttribute('aspect', '1.7777777777777777');
    player.setAttribute('autoplay', 'false');
    player.setAttribute('muted', 'true');
    player.setAttribute('play-pause-notifier', 'false');
    player.setAttribute('big-play-button', 'false');
    player.setAttribute('player-color', 'E4C15A');
    player.style.cssText = 'position:absolute; inset:0; width:100%; height:100%; display:block;';
    mount.appendChild(player);
    autoT = setTimeout(function () { startHero(true); }, AUTOPLAY_DELAY * 1000);
  }
  function startHero(muted) {
    clearTimeout(autoT);
    if (player) {
      try {
        player.muted = !!muted;
        if (!muted) player.volume = 1;
        if (typeof player.play === 'function') player.play();
      } catch (err) { /* player not ready */ }
    }
    show(cover, false);
    show(sound, !!muted);
  }
  function unmuteHero() {
    if (player) {
      try {
        player.muted = false; player.volume = 1;
        if (typeof player.play === 'function') player.play();
      } catch (err) { /* player not ready */ }
    }
    show(sound, false);
  }

  // ── Booking modal ──
  var modal = $('[data-if="modal"]');
  function openForm() {
    var f = $('#follow-f-appel-decouverte-wolfpack-modal');
    if (f && !f.getAttribute('src')) f.setAttribute('src', f.getAttribute('data-src'));
    show(modal, true);
  }
  function closeForm() { show(modal, false); }

  // ── FAQ (one open at a time, first open by default) ──
  var faqItems = $$('[data-faq-toggle]').map(function (btn) {
    return { btn: btn, panel: btn.parentNode.querySelector('[data-if="faq-panel"]'), icon: btn.lastElementChild };
  });
  function toggleFaq(btn) {
    faqItems.forEach(function (it) {
      var open = it.btn === btn && it.panel.hidden;
      show(it.panel, open);
      it.btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      it.icon.textContent = open ? '−' : '+';
    });
  }

  // ── Free resources: play YouTube inline (one at a time) ──
  var playing = null;
  function stopResource() {
    if (!playing) return;
    playing.iframe.remove();
    show(playing.idle, true);
    playing = null;
  }
  function playResource(btn) {
    var idle = btn.closest('[data-if="yt-idle"]');
    var frame = idle.parentNode;
    var id = btn.getAttribute('data-play-yt');
    var title = idle.querySelector('img') ? idle.querySelector('img').alt : '';
    stopResource();
    var ifr = document.createElement('iframe');
    ifr.src = 'https://www.youtube.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1&origin=' + encodeURIComponent(location.origin);
    ifr.title = title;
    ifr.referrerPolicy = 'strict-origin-when-cross-origin';
    ifr.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen';
    ifr.allowFullscreen = true;
    ifr.style.cssText = 'position:absolute; inset:0; width:100%; height:100%;';
    frame.insertBefore(ifr, idle);
    show(idle, false);
    playing = { iframe: ifr, idle: idle };
  }

  // ── Delegated clicks ──
  document.addEventListener('click', function (e) {
    var t = e.target;
    var el;
    // Modal: the nearest of card / close hook wins, so clicks inside the card
    // stay open while the × button and the backdrop close it.
    if ((el = t.closest('[data-stop],[data-close-form]'))) {
      if (el.hasAttribute('data-close-form')) closeForm();
      return;
    }
    if ((el = t.closest('[data-open-form]'))) { e.preventDefault(); openForm(); return; }
    if ((el = t.closest('[data-play-yt]'))) { e.preventDefault(); playResource(el); return; }
    if ((el = t.closest('[data-faq-toggle]'))) { toggleFaq(el); return; }
    if ((el = t.closest('[data-unmute-hero]'))) { unmuteHero(); return; }
    if ((el = t.closest('[data-start-hero]'))) { startHero(false); return; }
    if ((el = t.closest('[data-to-top]'))) { window.scrollTo({ top: 0, behavior: 'smooth' }); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal && !modal.hidden) closeForm();
  });

  // ── Follow form auto-height ──
  window.addEventListener('message', function (e) {
    if (!e.data || e.data.type !== 'follow:height') return;
    ['follow-f-appel-decouverte-wolfpack', 'follow-f-appel-decouverte-wolfpack-modal'].forEach(function (id) {
      var f = document.getElementById(id);
      if (f && e.source === f.contentWindow) f.style.height = e.data.height + 'px';
    });
  });
})();
