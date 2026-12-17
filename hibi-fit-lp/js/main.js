/* Hibi Fit LP
   1. ファーストビューの写真スライド（6秒ごとにフェード）
   2. スクロールで見出しが下からスッと出る
   3. スマホの固定ボタンを、最後の申込エリアでは隠す
   「動きを減らす」設定の人には、スライドを自動で動かさない */

(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- 1. ファーストビューの写真スライド ---------- */
  function initHeroSlider() {
    var hero = document.querySelector('.hero');
    if (!hero) return;
    var slides = hero.querySelectorAll('.hero__slide');
    var controls = hero.querySelector('.hero__controls');
    var dots = hero.querySelectorAll('.hero__dot');
    var toggle = hero.querySelector('.hero__toggle');
    if (slides.length < 2 || !controls) return;

    var INTERVAL = 6000;
    var current = 0;
    var timer = null;
    var pausedByUser = false;
    var playedByUser = false; // 動きを減らす設定の人が、自分で再生を押したとき

    function show(index) {
      current = (index + slides.length) % slides.length;
      for (var i = 0; i < slides.length; i++) {
        var active = i === current;
        slides[i].classList.toggle('is-active', active);
        dots[i].classList.toggle('is-active', active);
        if (active) dots[i].setAttribute('aria-current', 'true');
        else dots[i].removeAttribute('aria-current');
      }
    }

    function canAutoplay() {
      return !pausedByUser && (!reduceMotion.matches || playedByUser) && !document.hidden;
    }

    function stop() {
      clearInterval(timer);
      timer = null;
    }

    function start() {
      stop();
      if (canAutoplay()) {
        timer = setInterval(function () { show(current + 1); }, INTERVAL);
      }
      updateToggle();
    }

    function updateToggle() {
      var playing = timer !== null;
      toggle.classList.toggle('is-paused', !playing);
      toggle.setAttribute('aria-label', playing ? '写真の自動切り替えを止める' : '写真の自動切り替えを再開する');
    }

    for (var i = 0; i < dots.length; i++) {
      dots[i].addEventListener('click', (function (index) {
        return function () {
          show(index);
          start(); // 押したところから、また6秒数え直す
        };
      })(i));
    }

    toggle.addEventListener('click', function () {
      if (timer !== null) {
        pausedByUser = true;
        playedByUser = false;
      } else {
        pausedByUser = false;
        // 動きを減らす設定の人でも、自分で押したときだけは動かす
        playedByUser = true;
      }
      start();
    });

    // 別のタブを見ている間は止める
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { stop(); updateToggle(); }
      else start();
    });

    // 設定が途中で変わったときにも合わせる
    var onChange = function () { playedByUser = false; start(); };
    if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', onChange);
    else if (reduceMotion.addListener) reduceMotion.addListener(onChange);

    controls.hidden = false;
    start();
  }

  /* ---------- 2. スクロールで見出しが下からスッと出る ---------- */
  function initReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      for (var i = 0; i < items.length; i++) items[i].classList.add('is-visible');
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    for (var j = 0; j < items.length; j++) io.observe(items[j]);
  }

  /* ---------- 3. スマホの固定ボタン ----------
     ファーストビューの予約ボタンや、最後の申込エリアが見えている間は
     同じボタンが2つ並ばないように隠す */
  function initStickyCta() {
    var cta = document.querySelector('.sp-cta');
    var targets = [document.querySelector('.hero .btn--primary'), document.getElementById('trial')];
    if (!cta || !('IntersectionObserver' in window)) return;
    var visible = new Set();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      });
      cta.classList.toggle('is-hidden', visible.size > 0);
    });
    targets.forEach(function (el) { if (el) io.observe(el); });
  }

  initHeroSlider();
  initReveal();
  initStickyCta();
})();
