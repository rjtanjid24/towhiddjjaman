(function () {
  'use strict';

  var bn = document.documentElement.lang === 'bn';
  var data = window.SITE_DATA || { gallery: [], videos: [] };
  var T = bn
    ? { open: 'মেনু খুলুন', close: 'মেনু বন্ধ করুন', play: 'ভিডিও চালান: ', thumb: 'ভিডিওর থাম্বনেইল: ', watch: 'ইউটিউবে দেখুন', talk: 'ভিডিও ' }
    : { open: 'Open menu', close: 'Close menu', play: 'Play video: ', thumb: 'Video thumbnail: ', watch: 'Watch on YouTube', talk: 'Video ' };
  function num(n) { return bn ? String(n).replace(/\d/g, function (d) { return '০১২৩৪৫৬৭৮৯'[d]; }) : String(n); }
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { node.setAttribute(k, attrs[k]); });
    (children || []).forEach(function (c) { node.append(c); });
    return node;
  }
  function icon(id) {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg'), use = document.createElementNS(ns, 'use');
    svg.setAttribute('class', 'icon'); svg.setAttribute('aria-hidden', 'true');
    use.setAttribute('href', '#' + id); svg.append(use);
    return svg;
  }

  // Build videos and gallery from data.js
  var videoBox = document.getElementById('video-list');
  data.videos.forEach(function (v, i) {
    if (!/^[\w-]{11}$/.test(v.id)) return;
    var title = (bn ? v.titleBn || v.title : v.title) || T.talk + num(i + 1);
    videoBox.append(el('article', { 'class': 'video', 'data-id': v.id }, [
      el('div', { 'class': 'player' }, [
        el('button', { type: 'button', 'aria-label': T.play + title }, [
          el('img', { src: 'https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg', alt: T.thumb + title, width: '480', height: '360', loading: 'lazy', referrerpolicy: 'no-referrer' }),
          el('span', { 'class': 'play', 'aria-hidden': 'true' }, [icon('i-play')])
        ])
      ]),
      el('div', { 'class': 'video-info' }, [
        el('h3', {}, [title]),
        el('a', { href: 'https://www.youtube.com/watch?v=' + v.id, target: '_blank', rel: 'noopener noreferrer' }, [T.watch])
      ])
    ]));
  });
  var galleryBox = document.getElementById('gallery-list');
  data.gallery.forEach(function (g, i) {
    var alt = bn ? g.altBn || g.alt : g.alt;
    galleryBox.append(el('a', { 'class': 'shot', href: g.src, 'data-fallback': (bn ? 'ছবি ' : 'Photo ') + num(i + 1) }, [
      el('img', { src: g.src, alt: alt, loading: 'lazy', decoding: 'async' })
    ]));
  });

  // Tidy placeholder when a photo file is missing
  document.querySelectorAll('.portrait, .shot').forEach(function (box, i) {
    var img = box.querySelector('img');
    if (!box.dataset.fallback) box.dataset.fallback = 'Photo ' + i;
    function mark() { box.classList.add('missing'); }
    if (img.complete && !img.naturalWidth) mark(); else img.addEventListener('error', mark);
  });

  // Mobile menu
  var nav = document.querySelector('.nav');
  var toggle = document.getElementById('menu-toggle');
  var menu = document.getElementById('menu');

  function setMenu(open) {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? T.close : T.open);
  }
  toggle.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); toggle.focus(); }
  });
  document.addEventListener('click', function (e) { if (!nav.contains(e.target)) setMenu(false); });
  nav.addEventListener('focusout', function (e) {
    if (e.relatedTarget && !nav.contains(e.relatedTarget)) setMenu(false);
  });

  window.addEventListener('scroll', function () {
    nav.classList.toggle('scrolled', window.scrollY > 10);
  }, { passive: true });

  // Highlight the current section in the navbar
  if ('IntersectionObserver' in window) {
    var links = menu.querySelectorAll('a:not(.btn)');
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) {
          if (a.getAttribute('href') === '#' + entry.target.id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { spy.observe(s); });
  }

  // YouTube facades: the player loads only after a click
  var cards = document.querySelectorAll('.video');
  cards.forEach(function (card) {
    var button = card.querySelector('.player button');
    button.addEventListener('click', function () {
      var frame = document.createElement('iframe');
      frame.src = 'https://www.youtube-nocookie.com/embed/' + card.dataset.id + '?autoplay=1';
      frame.title = card.querySelector('h3').textContent;
      frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.allowFullscreen = true;
      button.replaceWith(frame);
      frame.focus();
    });
  });

  // Real video titles, fetched only when the section is near the screen
  function loadTitle(card) {
    var item = data.videos.filter(function (v) { return v.id === card.dataset.id; })[0];
    if (item && (item.title || item.titleBn)) return;
    var url = 'https://www.youtube.com/watch?v=' + card.dataset.id;
    fetch('https://noembed.com/embed?url=' + encodeURIComponent(url), { referrerPolicy: 'no-referrer', credentials: 'omit' })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
      .then(function (info) {
        if (!info.title) return;
        var heading = card.querySelector('h3');
        heading.textContent = info.title;
        if (/[\u0980-\u09FF]/.test(info.title)) heading.lang = 'bn';
        var button = card.querySelector('.player button');
        if (button) {
          button.setAttribute('aria-label', T.play + info.title);
          button.querySelector('img').alt = T.thumb + info.title;
        }
      })
      .catch(function () { /* Fallback titles stay visible */ });
  }
  if ('IntersectionObserver' in window) {
    var titles = new IntersectionObserver(function (entries) {
      if (entries.some(function (e) { return e.isIntersecting; })) {
        cards.forEach(loadTitle);
        titles.disconnect();
      }
    }, { rootMargin: '300px' });
    titles.observe(document.getElementById('media'));
  } else {
    cards.forEach(loadTitle);
  }

  // Gallery lightbox
  var box = document.getElementById('lightbox');
  if (typeof box.showModal !== 'function') return; // Older browsers open the image directly

  var shots = Array.prototype.slice.call(document.querySelectorAll('.shot'));
  var boxImg = document.getElementById('lb-img');
  var caption = document.getElementById('lb-caption');
  var current = 0;
  var opener = null;

  function show(i) {
    current = (i + shots.length) % shots.length;
    var img = shots[current].querySelector('img');
    boxImg.src = shots[current].getAttribute('href');
    boxImg.alt = img.alt;
    caption.textContent = img.alt + ' (' + num(current + 1) + ' / ' + num(shots.length) + ')';
  }
  shots.forEach(function (shot, i) {
    shot.setAttribute('aria-haspopup', 'dialog');
    shot.addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      opener = shot;
      show(i);
      box.showModal();
      document.body.style.overflow = 'hidden';
    });
  });
  document.getElementById('lb-prev').addEventListener('click', function () { show(current - 1); });
  document.getElementById('lb-next').addEventListener('click', function () { show(current + 1); });
  document.getElementById('lb-close').addEventListener('click', function () { box.close(); });
  box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
  box.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });
  box.addEventListener('close', function () {
    document.body.style.overflow = '';
    if (opener) opener.focus();
  });
})();
