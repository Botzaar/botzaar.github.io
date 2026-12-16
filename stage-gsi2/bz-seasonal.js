/* Botzaar seasonal layer - Christmas decor + 17 Dec Avengers guests.
 *
 * Self-contained: one module, one assets folder, no edits to any existing page.
 * Written to be wired into the app's existing draw loop with a few lines; see README.md.
 *
 * Time: the date gates read the server's clock from the HTTP `Date` response header
 * of a same-origin file (assets/bz-ping.txt). The device clock is only a fallback when
 * that probe fails, and status().timeSource says which one was used.
 *
 * Nothing here writes to the office: theme state lives in this module's own storage keys,
 * so switching the decor off restores the office exactly as it was.
 */
(function (root) {
  'use strict';

  var VERSION = '1.0.0';

  var DEFAULTS = {
    base: 'assets/',
    ping: 'assets/bz-ping.txt',
    // optional: Firestore REST URL of this project. GitHub Pages sends no readable Date
    // header, so on botzaar.github.io this is the probe that answers: Firestore's response
    // exposes `date` to this origin. Built from firebaseKey when given.
    firestoreTime: null,
    themeStart: '2026-12-17T00:00:00+02:00',    // decor window opens with the 17 Dec event
    avengersStart: '2026-12-17T00:00:00+02:00',  // Doom / Thor / Hulk + the builder tab
    santaArrival: '2026-12-28T00:00:00+02:00',   // Santa drops in at the boss spot
    themeEnd: '2027-01-07T00:00:00+02:00',       // decor turns itself off
    timeTtlMs: 10 * 60 * 1000,                   // re-probe the server clock every 10 min
    dropMs: 900,                                 // guest drop-in duration
    scale: { santa: 1.35, hulk: 1.35, thor: 1, doom: 1 },
    // ground line inside the 280x420 sprite cell, so every figure's feet sit on the tile
    groundY: 366
  };

  var KEY_THEME = 'bz-seasonal-theme';        // '1' | '0' | absent = auto (on inside the window)
  var KEY_AVENGERS = 'bz-seasonal-avengers';  // 'closed' = he closed the tab after the gate opened

  var cfg = {}, assets = {}, hatMeta = null, mem = {};
  var server = { ms: 0, at: 0, source: 'device', ok: false };
  var simNow = null;           // test-only clock override
  var appeared = {};           // guest id -> ms first drawn
  var readyP = null;

  // ---------- storage (file:// and private modes can throw) ----------
  function get(k) {
    try { var v = localStorage.getItem(k); if (v !== null) return v; } catch (e) {}
    return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null;
  }
  function set(k, v) {
    mem[k] = v;
    try { localStorage.setItem(k, v); } catch (e) {}
  }

  // ---------- clock ----------
  function deviceNow() { return Date.now(); }

  function readDateHeader(url, opts) {
    return fetch(url, opts).then(function (r) {
      var h = r.headers.get('date');
      if (!h) return null;
      var ms = Date.parse(h);
      return isFinite(ms) ? ms : null;
    }).catch(function () { return null; });
  }

  // Order: the page's own host first, then the app's Firestore backend, then the device.
  function probe() {
    var bust = (cfg.ping.indexOf('?') < 0 ? '?' : '&') + 't=' + deviceNow();
    return readDateHeader(cfg.ping + bust, { method: 'GET', cache: 'no-store', credentials: 'same-origin' })
      .then(function (ms) {
        if (ms !== null) return { ms: ms, source: 'server' };
        if (!cfg.firestoreTime) return null;
        return readDateHeader(cfg.firestoreTime, { method: 'GET', cache: 'no-store', mode: 'cors' })
          .then(function (ms2) { return ms2 === null ? null : { ms: ms2, source: 'firestore' }; });
      });
  }

  function syncClock() {
    return probe().then(function (r) {
      if (!r) server = { ms: 0, at: 0, source: 'device', ok: false };
      else server = { ms: r.ms, at: deviceNow(), source: r.source, ok: true };
      return server;
    });
  }

  function now() {
    if (simNow !== null) return simNow;
    if (server.ok) return server.ms + (deviceNow() - server.at);
    return deviceNow();
  }

  // ---------- gates ----------
  function themeWanted() {
    var v = get(KEY_THEME);
    return v === null ? true : v === '1';   // default: on, while inside the window
  }
  function inWindow() {
    var t = now();
    return t >= Date.parse(cfg.themeStart) && t < Date.parse(cfg.themeEnd);
  }
  function themeOn() { return themeWanted() && inWindow(); }
  function avengersOpen() {
    return now() >= Date.parse(cfg.avengersStart) && get(KEY_AVENGERS) !== 'closed';
  }
  function santaIn() { return themeOn() && now() >= Date.parse(cfg.santaArrival); }

  // ---------- assets ----------
  function img(src) {
    var im = new Image();
    im.src = src;
    return im;
  }
  function load() {
    var b = cfg.base;
    assets.santa = img(b + 'santa.png');
    assets.doom = img(b + 'doom.png');
    assets.thor = img(b + 'thor.png');
    assets.hulk = img(b + 'hulk.png');
    assets.hat = img(b + 'bz-hat.png');
    var waits = ['santa', 'doom', 'thor', 'hulk', 'hat'].map(function (k) {
      return new Promise(function (res) {
        var im = assets[k];
        if (im.complete && im.naturalWidth) return res();
        im.onload = function () { res(); };
        im.onerror = function () { res(); };   // a missing hat must not block the map
      });
    });
    var metaP = fetch(b + 'bz-hat.json', { cache: 'no-cache' })
      .then(function (r) { return r.json(); })
      .then(function (j) { hatMeta = j; })
      .catch(function () { hatMeta = null; });
    return Promise.all(waits.concat([metaP]));
  }

  // ---------- character drawing ----------
  // Mirrors the app's drawSprite: the sprite cell is 280x420, the figure's feet are
  // moved onto the ground line, and `scale` multiplies the standard ts*2.9 height.
  function figure(ctx, id, x, y, ts, opts) {
    opts = opts || {};
    var im = assets[id];
    if (!im || !im.complete || !im.naturalWidth) return;
    var sc = (opts.scale || cfg.scale[id] || 1);
    var hPx = (opts.h || ts * 2.9) * sc;
    var wPx = hPx * (280 / 420);
    var k = hPx / 420;
    var dy = ((opts.bbBottom || cfg.groundY) - cfg.groundY) * k;
    ctx.save();
    ctx.translate(x, y + (opts.dy || 0));
    if (opts.alpha != null) ctx.globalAlpha = opts.alpha;
    ctx.drawImage(im, -wPx / 2, -hPx - dy, wPx, hPx);
    ctx.restore();
  }

  // Santa hat overlay. Call inside the same transform as the app's drawSprite:
  // the context must already be translated to the figure's base point.
  function hatOverlay(ctx, name, wPx, hPx, o) {
    if (!themeOn() || !hatMeta || !assets.hat.complete || !assets.hat.naturalWidth) return;
    var a = hatMeta.anchors[name];
    if (!a) return;                        // unknown sprite: no hat, nothing breaks
    var k = hPx / 420;                     // sprite px -> screen px
    var c = hatMeta.canvas;
    var s = (a.hw / c.hw) * k;             // hat is one sprite, scaled per head width
    var cx = -wPx / 2 + a.cx * k;
    var by = -hPx + a.brimTop * k;
    if (o && o.bigHead) {
      // the app draws the boss's head 1.4x around y=185: same transform here
      var hs = 1.4, cut = 185;
      cx = (a.cx - 140) * hs * k;   // the 1.4x head is centred on the figure, not on the cell
      by = -hPx + cut * k - (cut - a.brimTop) * hs * k + 1;
      s = (a.hw / c.hw) * hs * k;
    }
    ctx.drawImage(assets.hat, cx - c.cx * s, by - c.brimTop * s, c.w * s, c.h * s);
  }

  // ---------- decor ----------
  // Procedural, in the app's own isometric language (same as its desks and chairs),
  // so the trees stay crisp at any zoom and no per-zoom art is needed.
  var LAYOUT = {
    bigTree: [8, 4],
    smallTrees: [[3, 2], [12, 3], [5, 8], [13, 8]],
    bossSpot: [7, 6]
  };

  function shade(hex, f) {
    var n = parseInt(hex.slice(1), 16);
    var r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * f)));
    var g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * f)));
    var b = Math.min(255, Math.max(0, Math.round((n & 255) * f)));
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  function cone(ctx, cx, baseY, hw, h, dark, mid, light) {
    var steps = Math.max(1, Math.round(h));
    for (var i = 0; i < steps; i++) {
      var w = hw * (i + 1) / steps;
      var y = baseY - h + i;
      ctx.fillStyle = mid;
      ctx.fillRect(cx - w, y, w * 2, 1);
      ctx.fillStyle = light;
      ctx.fillRect(cx - w, y, w * 0.75, 1);
      ctx.fillStyle = dark;
      ctx.fillRect(cx + w * 0.45, y, w * 0.55, 1);
    }
  }

  function tree(ctx, x, y, ts, big) {
    var s = ts / 16;
    var tw = (big ? 3 : 1.2) * s;
    ctx.fillStyle = 'rgba(0,0,0,.32)';
    ctx.beginPath();
    ctx.ellipse(x, y, (big ? 2.6 : 1.1) * ts * 0.5, ts * 0.28, 0, 0, 7);
    ctx.fill();
    var trunkH = (big ? 1.0 : 0.55) * ts;
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(x - tw, y - trunkH, tw * 2, trunkH);
    ctx.fillStyle = '#8a6a45';
    ctx.fillRect(x - tw, y - trunkH, Math.max(1, tw * 0.6), trunkH);
    var tiers = big ? [[2.6, 1.9], [2.15, 1.7], [1.65, 1.45], [1.1, 1.2]] : [[1.05, 0.8], [0.8, 0.7], [0.55, 0.55]];
    var base = y - trunkH * 0.9;
    for (var i = 0; i < tiers.length; i++) {
      cone(ctx, x, base - i * (big ? 1.0 : 0.55) * ts, tiers[i][0] * ts * 0.55, tiers[i][1] * ts * 0.62,
        '#124a28', '#1a6434', '#2c8446');
    }
    // snow along the tiers and a gold star
    for (var j = 0; j < tiers.length; j++) {
      var cy = base - j * (big ? 1.0 : 0.55) * ts - tiers[j][1] * ts * 0.62;
      ctx.fillStyle = 'rgba(238,245,252,.9)';
      ctx.fillRect(x - tiers[j][0] * ts * 0.3, cy + 1, tiers[j][0] * ts * 0.55, Math.max(1, s));
    }
    var top = base - (tiers.length - 1) * (big ? 1.0 : 0.55) * ts - tiers[tiers.length - 1][1] * ts * 0.62;
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(x - 1, top - 5 * s, 2 * s, 6 * s);
    ctx.fillRect(x - 3 * s, top - 3 * s, 6 * s, 2 * s);
    if (big) {
      var bulbs = [[-1.2, -1.4, '#ff5d5d'], [1.0, -2.0, '#5dd8ff'], [-0.3, -2.7, '#ffd166'], [1.4, -0.9, '#b06bff']];
      for (var b = 0; b < bulbs.length; b++) {
        ctx.fillStyle = bulbs[b][2];
        ctx.fillRect(x + bulbs[b][0] * ts, y + bulbs[b][1] * ts, 2 * s, 2 * s);
      }
    }
  }

  function drawDecor(ctx, P, ts, opts) {
    opts = opts || {};
    if (!themeOn()) return;
    var L = opts.layout || LAYOUT;
    for (var i = 0; i < L.smallTrees.length; i++) {
      var p = P(L.smallTrees[i][0], L.smallTrees[i][1]);
      tree(ctx, p[0], p[1], ts, false);
    }
    if (L.bigTree) {
      var q = P(L.bigTree[0], L.bigTree[1]);
      tree(ctx, q[0], q[1], ts, true);
    }
    if (santaIn() && L.bossSpot) {
      var b = P(L.bossSpot[0], L.bossSpot[1]);
      var bob = Math.sin(now() / 900) * -1;
      ctx.fillStyle = 'rgba(0,0,0,.35)';
      ctx.beginPath();
      ctx.ellipse(b[0], b[1], ts * 1.05, ts * 0.5, 0, 0, 7);
      ctx.fill();
      figure(ctx, 'santa', b[0], b[1], ts, { dy: bob });
    }
  }

  // ---------- guests ----------
  var GUEST_SPOTS = [[9, 7], [10, 8], [8, 9]];
  var GUEST_ORDER = ['doom', 'thor', 'hulk'];

  function guests() {
    if (!avengersOpen()) return [];
    return GUEST_ORDER.map(function (id, i) {
      return { id: id, gx: GUEST_SPOTS[i][0], gy: GUEST_SPOTS[i][1], scale: cfg.scale[id] };
    });
  }

  function drawGuests(ctx, P, ts, opts) {
    opts = opts || {};
    var list = guests();
    if (opts.only) list = list.filter(function (g) { return g.id === opts.only; });
    if (!list.length) return;
    var t = now();
    for (var i = 0; i < list.length; i++) {
      var g = list[i];
      var p = P(g.gx, g.gy);
      var first = appeared[g.id];
      if (first == null) {
        // drop in only in the few seconds after the gate opens; a page opened later
        // finds the guests already standing on the floor
        first = appeared[g.id] = (t - Date.parse(cfg.avengersStart) < 5000) ? t : t - 1e6;
      }
      var prog = opts.dropOverride != null ? opts.dropOverride : Math.min(1, (t - first) / (cfg.dropMs + i * 140));
      var ease = prog >= 1 ? 1 : 1 - Math.pow(1 - prog, 3);
      var dy = (1 - ease) * -ts * 3.2;
      var alpha = prog >= 1 ? 1 : Math.max(0, ease);
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,' + (0.35 * ease).toFixed(3) + ')';
      ctx.beginPath();
      ctx.ellipse(p[0], p[1], ts * 0.55 * ease, ts * 0.26 * ease, 0, 0, 7);
      ctx.fill();
      ctx.restore();
      var bob = prog >= 1 ? Math.sin((t + i * 700) / 1000) * -0.8 : 0;
      figure(ctx, g.id, p[0], p[1], ts, { dy: dy + bob, alpha: alpha, bbBottom: g.id === 'thor' ? 366 : 387 });
    }
  }

  // ---------- snow ----------
  // Light flakes over the map rect only; deterministic from the clock, no state to keep.
  function drawSnow(ctx, x, y, w, h, opts) {
    if (!themeOn()) return;
    opts = opts || {};
    var t = (opts.t != null ? opts.t : now()) / 1000;
    var n = Math.max(40, Math.min(120, Math.round(w * h / 5200)));
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    for (var i = 0; i < n; i++) {
      var sx = ((i * 73.13) % w + Math.sin(t * 0.5 + i) * 6) + x;
      var sy = ((i * 137.7 + t * (16 + (i % 5) * 6)) % (h + 20)) + y - 10;
      var sz = 1 + (i % 3) * 0.7;
      ctx.fillStyle = 'rgba(255,255,255,' + (0.22 + (i % 4) * 0.12).toFixed(2) + ')';
      ctx.fillRect(sx, sy, sz, sz);
    }
    ctx.restore();
  }

  // ---------- builder tab ----------
  function builderTabs() {
    if (!avengersOpen()) return [];
    return [{ id: 'avengers', label: 'Avengers', badge: cfg.base + 'bz-avengers-badge.png', locked: false }];
  }

  // ---------- public ----------
  var api = {
    version: VERSION,
    init: function (opts) {
      if (readyP) return readyP;
      cfg = {};
      for (var k in DEFAULTS) cfg[k] = DEFAULTS[k];
      for (var k2 in (opts || {})) cfg[k2] = opts[k2];
      if (opts && opts.now != null) simNow = opts.now;     // test only
      if (opts && opts.firebaseKey && !cfg.firestoreTime) {
        cfg.firestoreTime = 'https://firestore.googleapis.com/v1/projects/' + (opts.firebaseProject || 'agent-hq-a5d21') +
          '/databases/(default)/documents/users?pageSize=1&key=' + opts.firebaseKey;
      }
      readyP = syncClock().then(function () {
        // if the gate is already open when the page loads, the guests have long landed:
        // the drop-in plays only when the gate opens while the app is running
        if (avengersOpen()) {
          var t0 = now() - 1e6;
          for (var gi = 0; gi < GUEST_ORDER.length; gi++) appeared[GUEST_ORDER[gi]] = t0;
        }
        setInterval(function () { if (simNow === null) syncClock(); }, cfg.timeTtlMs);
        return load();
      }).then(function () { return api.status(); });
      return readyP;
    },
    status: function () {
      return {
        timeSource: simNow !== null ? 'simulated' : server.source,
        now: now(),
        nowIso: new Date(now()).toISOString(),
        themeOn: themeOn(),
        themeWanted: themeWanted(),
        inWindow: inWindow(),
        santaIn: santaIn(),
        avengersOpen: avengersOpen(),
        guests: guests().map(function (g) { return g.id; }),
        tabs: builderTabs().length,
        assetsReady: !!(assets.santa && assets.santa.complete && assets.santa.naturalWidth)
      };
    },
    now: now,
    simulate: function (ms) { simNow = ms; return api.status(); },
    realtime: function () { simNow = null; return api.status(); },
    setTheme: function (on) { set(KEY_THEME, on ? '1' : '0'); return api.status(); },
    closeAvengers: function () { set(KEY_AVENGERS, 'closed'); return api.status(); },
    openAvengers: function () { set(KEY_AVENGERS, 'open'); return api.status(); },
    guests: guests,
    setGuestSpots: function (spots) { if (spots && spots.length) GUEST_SPOTS = spots; },
    setLayout: function (l) { for (var k in l) LAYOUT[k] = l[k]; },
    builderTabs: builderTabs,
    figure: figure,
    hatOverlay: hatOverlay,
    drawTree: function (ctx, P, ts, gx, gy, big) {
      if (!themeOn()) return;
      var p = P(gx, gy);
      tree(ctx, p[0], p[1], ts, !!big);
    },
    drawSanta: function (ctx, P, ts, gx, gy) {
      if (!santaIn()) return;
      var b = P(gx, gy);
      ctx.fillStyle = 'rgba(0,0,0,.35)';
      ctx.beginPath();
      ctx.ellipse(b[0], b[1], ts * 1.05, ts * 0.5, 0, 0, 7);
      ctx.fill();
      figure(ctx, 'santa', b[0], b[1], ts, { dy: Math.sin(now() / 900) * -1 });
    },
    drawDecor: drawDecor,
    drawGuests: drawGuests,
    drawSnow: drawSnow,
    assets: assets,
    config: function () { return cfg; }
  };

  root.BZSeasonal = api;
})(typeof window !== 'undefined' ? window : this);
