// =============================================================
// vault-neon-art.js — the hero's artwork, drawn rather than shot.
//
//   window.HDArt.hero(pageKey) -> '<svg …>'   (NOT drawn on the banners
//                                       since 2026-12-03 — they show
//                                       Damian's fractal; kept for reuse)
//   window.HDArt.mini(pageKey) -> a small plate for a cover-less card
//
// Damian's reference opens on a painted night: a nebula, a neon
// city, glowing mushrooms, and a figure in headphones. A painting
// at 1920px is a megabyte and looks soft on a phone either way, so
// this draws the same night in vectors — sharp at any width, a few
// kilobytes, and seeded by the page so Relaxation and Gaming each
// get their own skyline and their own sky without a file per page.
//
// The headphones become a ring of sound: an audio visualiser round
// a glowing moon. It is the one moving thing (a slow turn, plus the
// stars), and both stop under prefers-reduced-motion in the CSS.
//
// Everything is memoised by page key: a repaint re-uses the string.
// =============================================================

(function (global) {
  'use strict';

  // Every tone stays inside the reference's palette — violet,
  // magenta, teal, indigo — and only the lead changes per page.
  // 2026-12-03, second pass: pink and cyan on black, after
  // Downloads/dafcabf2….png. Only the lead changes per page.
  var TONES = {
    all:      ['#ff2e88', '#2ee6ff', '#8fb2ff'],
    relax:    ['#2ee6ff', '#ff2e88', '#8fb2ff'],
    stories:  ['#ff2e88', '#ff3d6e', '#2ee6ff'],
    podcasts: ['#8fb2ff', '#ff2e88', '#2ee6ff'],
    asmr:     ['#2ee6ff', '#ff5fa8', '#8fb2ff'],
    music:    ['#ff2e88', '#8fb2ff', '#2ee6ff'],
    gaming:   ['#2ee6ff', '#ff2e88', '#8fb2ff'],
    scary:    ['#ff3d6e', '#ff2e88', '#2ee6ff'],
    vlogs:    ['#ff5fa8', '#2ee6ff', '#8fb2ff'],
    episodes: ['#ff2e88', '#2ee6ff', '#ff5fa8'],
    fav:      ['#ff2e88', '#ff5fa8', '#2ee6ff'],
    live:     ['#ff3d6e', '#ff2e88', '#2ee6ff']
  };
  var tone = function (k) { return TONES[k] || TONES.all; };

  // A small, stable PRNG, so the same page draws the same night.
  function rng(seed) {
    var h = 2166136261;
    for (var i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () {
      h += 0x6D2B79F5;
      var t = h;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var f1 = function (n) { return Math.round(n * 10) / 10; };

  var W = 1600, Hh = 460, GROUND = 438;

  function stars(r, n) {
    var g = ['', '', ''];
    for (var i = 0; i < n; i++) {
      var x = r() * W, y = r() * 330, s = r();
      var rad = s > 0.94 ? 1.9 : s > 0.7 ? 1.2 : 0.7;
      g[i % 3] += '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + rad + '" opacity="' +
        f1(0.35 + r() * 0.65) + '"/>';
    }
    return g.map(function (s, i) { return '<g class="ms-art__tw ms-art__tw--' + i + '" fill="#efeaff">' + s + '</g>'; }).join('');
  }

  // The skyline: a block of towers at the right with lit windows.
  function city(r, t) {
    var out = '', win = '', x = 1300;
    while (x < W + 20) {
      var w = 34 + r() * 46, h = 90 + r() * 230;
      if (x > 1400 && x < 1520) h += 60;          // a taller middle
      var top = GROUND - h;
      out += '<rect x="' + f1(x) + '" y="' + f1(top) + '" width="' + f1(w) + '" height="' + f1(h + 30) + '"/>';
      if (r() > 0.55) out += '<rect x="' + f1(x + w / 2 - 1) + '" y="' + f1(top - 24) + '" width="2" height="24"/>';
      for (var wy = top + 10; wy < GROUND - 12; wy += 11) {
        for (var wx = x + 5; wx < x + w - 6; wx += 8) {
          if (r() > 0.78) {
            win += '<rect x="' + f1(wx) + '" y="' + f1(wy) + '" width="3" height="4" fill="' +
              (r() > 0.5 ? t[1] : t[2]) + '" opacity="' + f1(0.45 + r() * 0.55) + '"/>';
          }
        }
      }
      x += w + 2 + r() * 8;
    }
    return '<g fill="#0e0824">' + out + '</g><g>' + win + '</g>';
  }

  // The ring of sound: bars round a glowing moon, lengths from a sum
  // of sines so the shape reads as audio rather than as noise.
  function halo(r, cx, cy) {
    var bars = '', n = 96, a1 = r() * 6, a2 = r() * 6;
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2;
      var len = 8 + 26 * Math.abs(Math.sin(a * 3 + a1) * 0.6 + Math.sin(a * 7 + a2) * 0.4);
      var r0 = 96, r1 = r0 + len;
      bars += '<line x1="' + f1(cx + Math.cos(a) * r0) + '" y1="' + f1(cy + Math.sin(a) * r0) +
        '" x2="' + f1(cx + Math.cos(a) * r1) + '" y2="' + f1(cy + Math.sin(a) * r1) + '"/>';
    }
    return '<circle cx="' + cx + '" cy="' + cy + '" r="190" fill="url(#msOrbGlow)"/>' +
      '<g class="ms-art__ring" style="transform-origin:' + cx + 'px ' + cy + 'px">' +
        '<g stroke="url(#msRing)" stroke-width="3" stroke-linecap="round">' + bars + '</g>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="138" fill="none" stroke="url(#msRing)" stroke-width="1" opacity=".5" stroke-dasharray="2 7"/>' +
      '</g>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="78" fill="url(#msOrb)"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="78" fill="none" stroke="#f5f0ff" stroke-opacity=".35"/>';
  }

  // A glowing mushroom. Cap, gills lit from beneath, spots, and a
  // soft pool of light on the ground under it.
  function mushroom(x, s, t, r) {
    var capW = 74 * s, capH = 44 * s, stemH = 70 * s, stemW = 14 * s;
    var baseY = GROUND + 4, capY = baseY - stemH;
    var spots = '';
    for (var i = 0; i < 5; i++) {
      var sx = x + (r() - 0.5) * capW * 1.2, sy = capY - capH * (0.25 + r() * 0.55);
      spots += '<circle cx="' + f1(sx) + '" cy="' + f1(sy) + '" r="' + f1((2 + r() * 3) * s) + '" fill="#fdf4ff" opacity=".7"/>';
    }
    return '<ellipse cx="' + f1(x) + '" cy="' + f1(baseY) + '" rx="' + f1(capW * 1.4) + '" ry="' + f1(12 * s) +
        '" fill="' + t + '" opacity=".35" filter="url(#msSoft)"/>' +
      '<ellipse cx="' + f1(x) + '" cy="' + f1(capY - capH * 0.4) + '" rx="' + f1(capW * 1.25) + '" ry="' + f1(capH * 1.3) +
        '" fill="' + t + '" opacity=".28" filter="url(#msSoft)"/>' +
      '<path d="M' + f1(x - stemW / 2) + ' ' + f1(baseY) + 'C' + f1(x - stemW * 0.7) + ' ' + f1(capY + stemH * 0.4) + ' ' +
        f1(x - stemW * 0.3) + ' ' + f1(capY + 6) + ' ' + f1(x - stemW * 0.35) + ' ' + f1(capY) +
        'L' + f1(x + stemW * 0.35) + ' ' + f1(capY) + 'C' + f1(x + stemW * 0.3) + ' ' + f1(capY + 6) + ' ' +
        f1(x + stemW * 0.7) + ' ' + f1(capY + stemH * 0.4) + ' ' + f1(x + stemW / 2) + ' ' + f1(baseY) + 'Z" fill="url(#msStem)"/>' +
      '<path d="M' + f1(x - capW) + ' ' + f1(capY) + 'Q' + f1(x - capW) + ' ' + f1(capY - capH * 1.6) + ' ' + f1(x) + ' ' +
        f1(capY - capH * 1.5) + 'Q' + f1(x + capW) + ' ' + f1(capY - capH * 1.6) + ' ' + f1(x + capW) + ' ' + f1(capY) +
        'Q' + f1(x) + ' ' + f1(capY + capH * 0.35) + ' ' + f1(x - capW) + ' ' + f1(capY) + 'Z" fill="url(#msCap)"/>' +
      '<path d="M' + f1(x - capW * 0.92) + ' ' + f1(capY + 1) + 'Q' + f1(x) + ' ' + f1(capY + capH * 0.32) + ' ' +
        f1(x + capW * 0.92) + ' ' + f1(capY + 1) + '" stroke="#fdf4ff" stroke-opacity=".75" stroke-width="' + f1(1.6 * s) + '" fill="none"/>' +
      spots;
  }

  function spores(r, t) {
    var s = '';
    for (var i = 0; i < 26; i++) {
      s += '<circle cx="' + f1(700 + r() * 820) + '" cy="' + f1(250 + r() * 180) + '" r="' + f1(0.8 + r() * 1.8) +
        '" fill="' + (i % 2 ? t[2] : t[1]) + '"/>';
    }
    return '<g class="ms-art__tw ms-art__tw--1" opacity=".85">' + s + '</g>';
  }

  var memo = {};
  function hero(key) {
    key = key || 'all';
    if (memo[key]) return memo[key];
    var t = tone(key), r = rng('hd:' + key);
    var cx = 1160 + Math.round(r() * 60), cy = 186;

    var svg = '<svg class="ms-art" viewBox="0 0 ' + W + ' ' + Hh + '" preserveAspectRatio="xMaxYMid slice" ' +
      'aria-hidden="true" focusable="false">' +
      '<defs>' +
        '<linearGradient id="msSky" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#0a0618"/><stop offset=".55" stop-color="#170c38"/>' +
          '<stop offset="1" stop-color="#22104a"/></linearGradient>' +
        '<radialGradient id="msNebA"><stop offset="0" stop-color="' + t[0] + '" stop-opacity=".75"/>' +
          '<stop offset="1" stop-color="' + t[0] + '" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="msNebB"><stop offset="0" stop-color="' + t[1] + '" stop-opacity=".6"/>' +
          '<stop offset="1" stop-color="' + t[1] + '" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="msNebC"><stop offset="0" stop-color="' + t[2] + '" stop-opacity=".45"/>' +
          '<stop offset="1" stop-color="' + t[2] + '" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="msOrb" cx=".42" cy=".38"><stop offset="0" stop-color="#ffffff"/>' +
          '<stop offset=".35" stop-color="#e9d5ff"/><stop offset=".8" stop-color="' + t[0] + '"/>' +
          '<stop offset="1" stop-color="' + t[1] + '"/></radialGradient>' +
        '<radialGradient id="msOrbGlow"><stop offset="0" stop-color="' + t[0] + '" stop-opacity=".55"/>' +
          '<stop offset="1" stop-color="' + t[0] + '" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="msRing" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + t[2] + '"/>' +
          '<stop offset=".5" stop-color="' + t[0] + '"/><stop offset="1" stop-color="' + t[1] + '"/></linearGradient>' +
        '<radialGradient id="msCap" cx=".5" cy=".8" r=".8"><stop offset="0" stop-color="#fdf4ff"/>' +
          '<stop offset=".35" stop-color="' + t[1] + '"/><stop offset="1" stop-color="#3b0764"/></radialGradient>' +
        '<linearGradient id="msStem" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f5f3ff"/>' +
          '<stop offset="1" stop-color="' + t[0] + '" stop-opacity=".55"/></linearGradient>' +
        '<linearGradient id="msAur" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + t[2] + '" stop-opacity="0"/>' +
          '<stop offset=".4" stop-color="' + t[2] + '" stop-opacity=".5"/><stop offset=".75" stop-color="' + t[0] + '" stop-opacity=".45"/>' +
          '<stop offset="1" stop-color="' + t[1] + '" stop-opacity="0"/></linearGradient>' +
        '<linearGradient id="msHill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e1048"/>' +
          '<stop offset="1" stop-color="#0b0718"/></linearGradient>' +
        '<filter id="msSoft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10"/></filter>' +
      '</defs>' +
      '<rect width="' + W + '" height="' + Hh + '" fill="url(#msSky)"/>' +
      '<ellipse cx="' + (cx + 60) + '" cy="150" rx="520" ry="260" fill="url(#msNebA)"/>' +
      '<ellipse cx="1420" cy="290" rx="380" ry="200" fill="url(#msNebB)"/>' +
      '<ellipse cx="760" cy="330" rx="420" ry="170" fill="url(#msNebC)"/>' +
      '<ellipse cx="220" cy="60" rx="420" ry="160" fill="url(#msNebA)" opacity=".45"/>' +
      stars(r, 150) +
      // An aurora ribbon behind the ring, the one soft stroke in the sky.
      '<path d="M560 250C760 170 900 300 1100 230S1420 140 1600 210" stroke="url(#msAur)" stroke-width="46" ' +
        'fill="none" opacity=".55" filter="url(#msSoft)"/>' +
      halo(r, cx, cy) +
      '<path d="M0 ' + GROUND + 'L0 360C160 330 280 372 420 350S700 300 860 340 1080 322 1200 350 1460 330 1600 342L1600 ' +
        Hh + 'L0 ' + Hh + 'Z" fill="url(#msHill)" opacity=".9"/>' +
      city(r, t) +
      mushroom(1275, 0.75, t[1], r) + mushroom(1345, 1.15, t[0], r) + mushroom(990, 0.62, t[2], r) +
      mushroom(1540, 0.9, t[1], r) +
      spores(r, t) +
      '<rect y="' + GROUND + '" width="' + W + '" height="' + (Hh - GROUND) + '" fill="#0b0718"/>' +
    '</svg>';
    return (memo[key] = svg);
  }

  // A cover for a card that has none: the same sky, small, with the
  // collection's own mark in the middle.
  function mini(key, sigil) {
    var t = tone(key);
    return '<svg class="ms-mini" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs><radialGradient id="msMini' + key + '"><stop offset="0" stop-color="' + t[0] + '" stop-opacity=".8"/>' +
      '<stop offset="1" stop-color="' + t[0] + '" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="160" height="100" fill="#140b30"/>' +
      '<ellipse cx="80" cy="50" rx="90" ry="60" fill="url(#msMini' + key + ')"/>' +
      '<svg x="62" y="32" width="36" height="36" viewBox="0 0 16 16" fill="none" stroke="#f5f0ff" stroke-width="1.1" ' +
        'stroke-linecap="round" stroke-linejoin="round"><use href="#' + (sigil || 'sg-all') + '"></use></svg>' +
    '</svg>';
  }

  global.HDArt = { TONES: TONES, tone: tone, hero: hero, mini: mini };
})(window);
