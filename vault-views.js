// =============================================================
// vault-views.js — HOUSE DAMULA's renderers.
//
//   window.HD
//
// Every function here BUILDS A STRING. Nothing in this file
// listens to anything, writes anything, or knows the router
// exists; vault-app.js owns behaviour and vault-data.js owns
// truth. That split is why a view can be rebuilt four hundred
// cards at a time on a keystroke without leaking a listener.
//
// ONE GROUND, ONE CARD.
// Every band is .hd-night now — the neutral warm black #0b0907,
// the colour the About page was already on. It ran ivory, then
// Sepia Black, then this; the ground-flip machinery survived both
// changes untouched because no component ever names a colour, it
// names --hd-bg. .hd-sepia is still DEFINED in the stylesheet and
// no band uses it: re-grounding one is still a single word.
//
// So card() takes a SHAPE, not a palette. There is no second card
// component and there must never be one.
//
// EVERY VIEW OPENS ON pageHero(). Full-bleed, edge to edge, with
// the floating pill nav over it. See
// Downloads/cb92e312e4b74cf8d1acc513866185e1.mp4.
//
// There is no home page any more: #/ IS THE ARCHIVE. The credo
// band and the four shelf tiles that used to stand in front of
// the library now open the About page — see §THE HOUSE PAGE WAS
// REMOVED.
// =============================================================

(function (global) {
  'use strict';

  var U = function () { return global.AscUI; };
  var esc = function (s) { return U().esc(s); };
  var attr = function (s) { return U().attr(s); };

  // ── §GROUPS ────────────────────────────────────────────────
  // ONE TAXONOMY. Until 2026-10-18 this page had two: ten storage
  // shelves grouped into six tabs, and nineteen free-text
  // categories, describing the same four hundred records along
  // different axes. "True Crime" was a category on the podcasts
  // shelf; "Compilations" was a category on the trueHorror shelf.
  // Browsing meant knowing which axis a thing had been filed on.
  //
  // Now the CATEGORY is the taxonomy and the shelf is plumbing.
  // `reads` is the list of categories a tab shows — usually one,
  // but Music shows all five of the music categories, because
  // Damian asked for one Music tab and five would be a wall.
  //
  // Nothing is `hidden` any more. A tab is derived from what the
  // data actually holds, so a record cannot sit in the store with
  // no way to reach it, which is what happened to the reading and
  // anime shelves under the old table.
  //
  // `noun` is what a hero calls this group when it is the
  // featured thing — "FEATURED FILM" in the reference.
  var GROUPS = [
    // 2026-12-03, Damian: the playlists he keeps coming back to, first
    // in My Collections with a line of its own. Two ways in: the
    // category (his four new playlists live nowhere else), or the
    // `comeback` switch on any record's detail sheet — which is how
    // Late Night Vibez, FAV'S and Horror Stories ~ For Later sit here
    // AND in their own collections, the way a stream sits on Live.
    { key: 'keep', label: 'Some I Keep Coming Back To', noun: 'Featured', sigil: 'sg-spark', band: 'keep',
      flag: 'comeback', tint: '#ff2e88', verb: 'Play', reads: ['Some I Keep Coming Back To'],
      switchLabel: 'Keep coming back' },
    // 2026-12-06, Damian: what he watches lying down, right under it and
    // in the same block. Built the same way — its own six channels by
    // category, and Hollow, Tylenul, H2O, CaRtOoNz and the rest by the
    // `laydown` switch, so they stay in Gaming too. Opens on Channels.
    { key: 'laydown', label: 'For Laying Down', noun: 'Featured', sigil: 'sg-moon', band: 'keep',
      flag: 'laydown', tint: '#2ee6ff', verb: 'Watch', reads: ['For Laying Down'],
      switchLabel: 'For laying down' },
    // 2026-12-04, Damian: Stories the way Relaxation is — his own three
    // playlists on top, set apart by a line (`rule`), then true stories,
    // then fiction, then the ASMR roleplays. Plain 'Stories' stays last
    // as the catch-all, so a new capture still lands on this page.
    { key: 'stories', label: 'Stories', noun: 'Featured tale', sigil: 'sg-eye',
      tint: '#ff2e88', verb: 'Watch', rule: 'My Playlists',
      reads: ['My Playlists', 'True Stories', 'Creepypasta & Fiction', 'ASMR & Roleplay', 'Stories'] },
    { key: 'podcasts', label: 'Podcasts', noun: 'Featured series', sigil: 'sg-wave',
      tint: '#8fb2ff', verb: 'Listen', reads: ['Podcasts'] },
    { key: 'gaming', label: 'Gaming', noun: 'Current obsession', sigil: 'sg-pad',
      tint: '#2ee6ff', verb: 'Play', reads: ['Gaming'] },
    { key: 'scary', label: 'Scary Videos', noun: 'Featured', sigil: 'sg-orn',
      tint: '#ff3d6e', verb: 'Watch', reads: ['Scary Videos'] },
    { key: 'vlogs', label: 'Vlog-Like', noun: 'Featured', sigil: 'sg-play',
      tint: '#ff5fa8', verb: 'Watch', reads: ['Vlog-Like'] },
    { key: 'episodes', label: 'Favorite Videos & Episodes', noun: 'Featured',
      sigil: 'sg-spark', tint: '#ff2e88', verb: 'Watch',
      reads: ['Favorite Videos & Episodes'] },
    { key: 'asmr', label: 'ASMR & Immersive', noun: 'Featured', sigil: 'sg-flame',
      tint: '#ff5fa8', verb: 'Listen', reads: ['ASMR & Immersive Experience'] },
    // THE MOOD BLOCK. 2026-12-03, Damian: Music is gone — its Chill and
    // Binaural Beats entries were deleted at his request, and its other
    // three categories are collections of their own — and they sit
    // with Relaxation at the foot of My Collections, below a line.
    // `band` is what draws that line (sideNav).
    //
    // Relaxation is chosen Chill, Binaural and ASMR entries, as three
    // categories of its own — see vault-data.js §RELAXATION.
    { key: 'relax', label: 'Relaxation', noun: 'Featured', sigil: 'sg-lotus', band: 'mood',
      tint: '#2ee6ff', verb: 'Play', reads: ['Lo-Fi & Chill', 'Sound Therapy', 'Relaxing ASMR'] },
    { key: 'dark', label: 'Dark / Gothic / Horror / Romance', noun: 'Featured record', sigil: 'sg-moon', band: 'mood',
      tint: '#ff3d6e', verb: 'Play', reads: ['Dark / Gothic / Horror / Romance'] },
    { key: 'edm', label: 'EDM / Electronic', noun: 'Featured record', sigil: 'sg-spark', band: 'mood',
      tint: '#ff2e88', verb: 'Play', reads: ['EDM / Electronic'] },
    { key: 'fantasy', label: 'Fantasy', noun: 'Featured record', sigil: 'sg-moon', band: 'mood',
      tint: '#2ee6ff', verb: 'Play', reads: ['Fantasy'] }
  ];

  // Which group owns a category. Built once, because it is asked
  // on every one of four hundred cards.
  var GROUP_OF_CAT = {};
  GROUPS.forEach(function (g) {
    g.reads.forEach(function (c) { GROUP_OF_CAT[c] = g.key; });
  });

  // Every category actually present that no group claims. Nothing
  // declares these; they are whatever turns up in the data — a
  // category typed by hand, or a record on a shelf that used to be
  // hidden. They get their own tab rather than being folded into
  // someone else's, because a record no tab can reach is the only
  // way this page could lose something.
  function strayCats() {
    var seen = {};
    global.Vault.SHELVES.forEach(function (sh) {
      global.Vault.list(sh).forEach(function (v) {
        var c = catName(v.category || 'Uncategorised');
        if (!GROUP_OF_CAT[c]) seen[c] = 1;
      });
    });
    return Object.keys(seen).sort();
  }

  // The tab strip: the eight declared groups, plus Unfiled only
  // when there is something in it.
  var UNFILED = { key: 'unfiled', label: 'Unfiled', noun: 'Featured', sigil: 'sg-all',
    tint: '#b4a9c0', verb: 'Open', reads: [], stray: true };

  var LIVE = function () {
    var stray = strayCats();
    if (!stray.length) return GROUPS;
    return GROUPS.concat([Object.assign({}, UNFILED, { reads: stray })]);
  };

  // WHICH STORAGE SHELF A NEW RECORD GOES ON.
  //
  // The category is the taxonomy; the shelf is still the localStorage
  // key, so something has to choose one. Existing records keep
  // whatever shelf they are already on — this only answers for new
  // ones, from the composer and from the Capture page.
  //
  // Games is deliberately absent: a game is not a link and never
  // arrives through either of those paths.
  var HOME_SHELF = {
    'Some I Keep Coming Back To': 'playlists',
    'For Laying Down': 'watch',
    'My Playlists': 'creepypasta',
    'True Stories': 'trueHorror',
    'Creepypasta & Fiction': 'creepypasta',
    'ASMR & Roleplay': 'immersive',
    'Stories': 'creepypasta',
    'Podcasts': 'podcasts',
    'ASMR & Immersive Experience': 'immersive',
    'Lo-Fi & Chill': 'playlists',
    'Sound Therapy': 'playlists',
    'Relaxing ASMR': 'immersive',
    'Dark / Gothic / Horror / Romance': 'playlists',
    'EDM / Electronic': 'playlists',
    'Fantasy': 'playlists',
    'Gaming': 'watch',
    'Scary Videos': 'watch',
    'Vlog-Like': 'watch',
    'Favorite Videos & Episodes': 'watch'
  };
  var homeShelf = function (c) { return HOME_SHELF[catName(c)] || 'watch'; };

  // Every category the composer and the Capture page offer: the
  // twelve declared, plus anything already in the data that is not
  // one of them, so an existing name is never silently unofferable.
  function allCats() {
    var seen = {}, out = CAT_ORDER.slice();
    CAT_ORDER.forEach(function (c) { seen[c] = 1; });
    strayCats().forEach(function (c) { if (!seen[c]) { seen[c] = 1; out.push(c); } });
    return out;
  }

  // Counts are per CATEGORY now, not per storage shelf: a group is
  // a set of categories and the two no longer line up.
  function catCounts() {
    var n = {};
    global.Vault.SHELVES.forEach(function (sh) {
      global.Vault.list(sh).forEach(function (v) {
        var c = catName(v.category || 'Uncategorised');
        n[c] = (n[c] || 0) + 1;
      });
    });
    return n;
  }
  function countOfGroup(g, n) {
    return g.reads.reduce(function (a, c) { return a + (n[c] || 0); }, 0);
  }

  // Every hash this page has ever answered to. The three on the
  // left are storage shelves that stopped being tabs when Horror
  // and Spicy merged; the rest are view routes two rebuilds have
  // now removed. A bookmark to any of them lands somewhere real.
  //
  // `favorites` is NOT in here any more. It is a real view again
  // as of this build, and parseHash answers both spellings of it
  // before tabKey is ever consulted.
  var TAB_ALIAS = {
    // The tabs the shelf era had.
    horror: 'stories', spicy: 'asmr', games: 'gaming',
    // Music was split into Dark, EDM and Fantasy on 2026-12-03 and has
    // no single successor, so its old links open the whole Library.
    music: 'all', playlists: 'all',
    // Storage shelves, which were briefly hashes of their own.
    creepypasta: 'stories', trueHorror: 'stories', immersive: 'asmr',
    // 'watch' held four categories that are now four separate tabs,
    // so it has no single successor and answers with the whole archive.
    watch: 'all', reading: 'all', anime: 'all',
    // View routes two rebuilds have removed.
    home: 'all', discover: 'all', stats: 'all'
  };

  // Bookmarks to a collection that was merged away on 2026-10-18.
  // poolFor matches the category string exactly, so without this an
  // old link lands on a real page showing nothing at all. It also
  // covers a record the migration has not reached yet — a second
  // device still on the old names reads correctly here.
  var CAT_ALIAS = {
    'Creepypasta': 'Stories', 'Compilations': 'Stories', 'True Crime': 'Stories',
    'Learning': 'Podcasts', 'Photography / Videography': 'Podcasts',
    'Business': 'Podcasts', 'Writing': 'Podcasts',
    'ASMR': 'ASMR & Immersive Experience',
    'Immersive Experience': 'ASMR & Immersive Experience',
    'Favorite Videos': 'Favorite Videos & Episodes',
    'Other': 'Favorite Videos & Episodes'
  };
  var catName = function (c) { return CAT_ALIAS[c] || c; };

  var SHELF_NAME = {
    podcasts: 'Podcasts', creepypasta: 'Creepypasta', trueHorror: 'True stories',
    spicy: 'Spicy', immersive: 'Immersive', watch: 'Watching',
    playlists: 'Music', reading: 'Reading', anime: 'Anime', games: 'Games'
  };

  // Category order, so collections land in the sequence Damian
  // chose rather than alphabetically. Anything not named here
  // ranks last and sorts alphabetically among its own kind.
  var CAT_ORDER = [
    'Some I Keep Coming Back To', 'For Laying Down',
    'My Playlists', 'True Stories', 'Creepypasta & Fiction', 'ASMR & Roleplay', 'Stories', 'Podcasts', 'Lo-Fi & Chill', 'Sound Therapy', 'Relaxing ASMR',
    'ASMR & Immersive Experience',
    'Gaming', 'Scary Videos', 'Vlog-Like', 'Favorite Videos & Episodes',
    'Dark / Gothic / Horror / Romance', 'EDM / Electronic', 'Fantasy'
  ];
  function catRank(k) { var i = CAT_ORDER.indexOf(k); return i < 0 ? 99 : i; }

  var tabKey = function (k) { return TAB_ALIAS[k] || k; };
  // Still called shelfOf at every call site: it answers the same
  // question ("which tab does this card belong to") and renaming it
  // across four files would be churn, not clarity.
  var shelfOf = function (k) {
    var want = tabKey(k);
    return LIVE().filter(function (g) { return g.key === want; })[0] || GROUPS[0];
  };
  var readsOf = function (t) { return (typeof t === 'string' ? shelfOf(t) : t).reads || []; };
  // Which group a record belongs to, from its category alone.
  var groupKeyOfCat = function (c) { return GROUP_OF_CAT[catName(c)] || 'unfiled'; };

  function sig(id, sz) {
    return '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 16 16" fill="none" ' +
      'stroke="currentColor" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round" ' +
      'aria-hidden="true"><use href="#' + id + '"></use></svg>';
  }

  // ── §THE RECORD, AS A CARD ─────────────────────────────────
  // Adapting here rather than reaching into the record everywhere
  // keeps the views readable and the storage shape free to move.
  function toCard(v, shelf, tabk) {
    return {
      id: v.id, shelf: shelf, tab: tabk,
      url: v.url || '', title: v.title || 'Untitled', creator: v.creator || '',
      cover: v.cover || '', len: v.lengthText || '',
      rating: Number(v.rating) || 0,
      fav: v.favorite === true, queued: v.queued === true, live: v.live === true,
      cat: catName(v.category || 'Uncategorised'), desc: v.description || '',
      opened: v.lastOpenedAt || 0, opens: v.openCount || 0, made: v.createdAt || 0,
      hero: v.hero || '', updated: v.updatedAt || 0, comeback: v.comeback === true, laydown: v.laydown === true,
      // Where Damian put it in its section (vault-data.js §OPS refile).
      place: typeof v.place === 'number' ? v.place : null,
      // 'auto' — and ABSENT, which is all four hundred and eight
      // records that came in with the seed — means classifyKind()
      // reads it off the shelf and the link instead.
      kind: v.kind || 'auto'
    };
  }

  // Everything, as cards. Reads at CALL time, never at parse time:
  // the IndexedDB shim hydrates asynchronously, so an array
  // captured when this file first runs is the pre-hydration
  // snapshot. Hidden shelves are skipped so every count on screen
  // matches what is on screen.
  function allCards() {
    var out = [];
    // EVERY storage shelf, including the two that used to be hidden.
    // A shelf is plumbing now — the CATEGORY decides which tab a
    // record shows under — so nothing can sit in the store
    // unreachable the way reading and anime did.
    global.Vault.SHELVES.forEach(function (sh) {
      global.Vault.list(sh).forEach(function (v) {
        out.push(toCard(v, sh, groupKeyOfCat(v.category)));
      });
    });
    return out;
  }

  var recordOf = function (shelf, id) {
    return (global.Vault.list(shelf) || []).filter(function (x) { return x.id === id; })[0] || null;
  };

  // ── §ART ───────────────────────────────────────────────────
  // The references are full of 1920px cinematic stills. Damian's
  // covers are mostly 480x360 YouTube thumbnails, and a 480px
  // image stretched across a 900px hero looks like a mistake
  // rather than a photograph.
  //
  // YouTube keeps a 1280x720 maxresdefault for most videos at a
  // derivable URL, so a big surface asks for that and falls back
  // to the hqdefault it already has when the big one 404s. The
  // fallback is an attribute, not a closure: `error` does not
  // bubble, so vault-app.js catches it in the CAPTURE phase for
  // the whole page at once. Nothing here calls out to a metadata
  // service — the same rule the composer has always followed.
  function ytId(u) {
    try {
      var url = new URL(u), h = url.hostname.replace(/^www\./, '');
      if (h === 'youtu.be') return url.pathname.slice(1).split('/')[0] || '';
      if (!/youtube\.com$/.test(h)) return '';
      if (url.searchParams.get('v')) return url.searchParams.get('v');
      var m = url.pathname.match(/\/(shorts|embed|live)\/([^/?#]+)/);
      return m ? m[2] : '';
    } catch (e) { return ''; }
  }

  // The best art this item can offer at a large size, and what to
  // fall back to when it does not exist.
  function bigArt(d) {
    if (d.hero) return { src: d.hero, alt: d.cover || '' };
    var id = ytId(d.url);
    if (id) return { src: 'https://i.ytimg.com/vi/' + id + '/maxresdefault.jpg', alt: d.cover || '' };
    return { src: d.cover, alt: '' };
  }

  // ── §SINGLE OR COLLECTION ──────────────────────────────────
  // What the Favourites page cuts on. Derived from the LINK,
  // because that is where the truth already is and nobody is
  // going to label four hundred items by hand.
  //
  // But a link is not always honest: `watch?v=X&list=Y` is ONE
  // VIDEO that happens to have been opened out of a playlist, and
  // tapping it plays that video. So the video wins over the
  // playlist it came from, and the record carries a manual
  // override for the handful this still reads wrong.
  //
  // Returns 'single' or 'collection'. Never 'auto' — that is a
  // STORED value, not an answer.
  function classifyKind(d) {
    var own = d.kind || 'auto';
    if (own === 'single' || own === 'collection') return own;

    // A shelf can settle it before the link is read. Music and
    // Podcasts are shelves of records and series rather than of
    // single things, and a game is a world. `shelf` is the storage
    // key and `tab` the merged name; both are asked, so this
    // answers for a card built either way.
    // The storage shelf still settles games — a game is a world, and
    // 'games' is a shelf rather than a category. Music and Podcasts
    // are settled by the GROUP now, because that is where those
    // records live since the categories replaced the shelves.
    var sh = d.shelf || '', tab = d.tab || '';
    if (sh === 'games' || /^(music|podcasts)$/.test(tab)) return 'collection';

    var u = String(d.url || '');
    if (!u) return 'single';
    var host, path, qs;
    try {
      var url = new URL(u);
      host = url.hostname.replace(/^www\./, '').toLowerCase();
      path = url.pathname.toLowerCase();
      qs = url.searchParams;
    } catch (e) { return 'single'; }

    if (/^(youtube\.com|m\.youtube\.com|music\.youtube\.com|youtu\.be)$/.test(host)) {
      if (host === 'youtu.be') return 'single';
      // The same three single-video paths ytId() already reads, so
      // a link that HAS a derivable video id is never called a set.
      if (/^\/(shorts|embed|live)\//.test(path)) return 'single';
      if (qs.get('v')) return 'single';
      if (/^\/playlist/.test(path) || qs.get('list')) return 'collection';
      // A channel, an @handle, /c/, /user/ — a body of work.
      return 'collection';
    }
    if (/^(open\.spotify\.com|spotify\.com)$/.test(host)) {
      if (/^\/(album|playlist|show|artist|collection)\//.test(path)) return 'collection';
      if (/^\/(track|episode)\//.test(path)) return 'single';
      return 'collection';
    }
    if (/^(m\.)?soundcloud\.com$/.test(host)) {
      return /\/sets\//.test(path) ? 'collection' : 'single';
    }

    // Everything else is one thing until it says otherwise.
    return 'single';
  }

  function artImg(d, cls, eager) {
    var a = bigArt(d);
    if (!a.src) return '';
    return '<img class="' + cls + '" src="' + attr(a.src) + '" alt=""' +
      (a.alt ? ' data-fallback="' + attr(a.alt) + '"' : '') +
      (eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">';
  }

  // The link, as something you can read. A card that hides where
  // it goes is a card you have to click to find out.
  function shownUrl(u) {
    if (!u) return '';
    try {
      var url = new URL(u);
      var seg = url.pathname.split('/').filter(Boolean)[0] || '';
      var s = url.hostname.replace(/^www\./, '') + (seg ? '/' + seg : '');
      return s.length > 34 ? s.slice(0, 33) + '…' : s;
    } catch (e) {
      return String(u).replace(/^https?:\/\/(www\.)?/, '').slice(0, 34);
    }
  }

  // The card's version of the same thing: the host in full, and
  // the rest squeezed to its two ends — "open.spotify.com" then a
  // dim "pla…3748b4" — because the host is what you recognise and
  // the tail is what tells two links from one host apart.
  function urlParts(u) {
    if (!u) return null;
    try {
      var url = new URL(u);
      var rest = (url.pathname + url.search).replace(/^\/+/, '');
      if (rest.length > 14) rest = rest.slice(0, 3) + '…' + rest.slice(-6);
      return { host: url.hostname.replace(/^www\./, ''), rest: rest ? '/' + rest : '' };
    } catch (e) {
      return { host: String(u).replace(/^https?:\/\/(www\.)?/, '').slice(0, 30), rest: '' };
    }
  }

  var yearOf = function (d) { return d.made ? new Date(d.made).getFullYear() : ''; };

  // ── §ORNAMENT ──────────────────────────────────────────────
  // A hairline with a four-point star on it. The one drawn
  // flourish in this design, and it earns its place by marking
  // exactly one thing: the end of a page's title block.
  function orn(cls) {
    return '<div class="hd-orn ' + (cls || '') + '" aria-hidden="true">' +
      '<i></i><svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" ' +
      'stroke-width="1" stroke-linejoin="round"><use href="#sg-orn"></use></svg><i></i></div>';
  }

  function eyebrow(text) { return '<p class="hd-eyebrow">' + esc(text) + '</p>'; }

  // ── §THE HERO ──────────────────────────────────────────
  // The photographic full-viewport hero, its featured-item card and
  // its chips were retired on 2026-12-03 for the drawn neon hero —
  // see neonHero() in §THE PAGES. pageHero() survives there under its
  // old name, because the About page still calls it.

  function arrow(label) {
    return '<span class="hd-arrow">' + (label ? esc(label) + ' ' : '') +
      '<svg width="26" height="8" viewBox="0 0 26 8" fill="none" stroke="currentColor" ' +
      'stroke-width="1" stroke-linecap="round" aria-hidden="true">' +
      '<path d="M0 4h24M20.5 1 24 4l-3.5 3"></path></svg></span>';
  }

  // ── §THE CARD ──────────────────────────────────────────────
  // ONE component, one shape — and there must never be a second.
  //
  // 2026-12-03: THE NEON CARD, after Damian's reference
  // (Pictures/Screenshots/Screenshot 2026-12-03 190437.png). The
  // cover fills the tile; over it, top-left, a BADGE saying what
  // kind of thing this is, and top-right a FORMAT corner where the
  // reference has a duration — none of the 426 records carries a
  // length, so the corner says Playlist / Video / Live instead of
  // printing an empty clock. Under the title: who made it and what
  // it is about. Along the foot, where the reference has playback
  // progress, a glowing RATING bar — drawn only when rated, because
  // an empty bar would claim something nobody measured.
  //
  // Both corners AUTOFILL. On a page made of several categories
  // (the Library, Music, Relaxation, Favorites, Live) the badge is
  // the record's own category; on a one-category page that would
  // just repeat the page's title, so it is the strongest TAG
  // instead (vault-tags.js) — Halo, Among Us, Horror, Roleplay.
  //
  // Same hit button, same three controls, same data-act /
  // data-shelf / data-id on each, so every action in vault-app.js
  // works on it unchanged. The star is drawn as a heart, as in the
  // reference; the record field is still `favorite`.
  var SHORT_CAT = {
    'Dark / Gothic / Horror / Romance': 'Dark & Gothic', 'EDM / Electronic': 'EDM',
    'Favorite Videos & Episodes': 'Favorite', 'Some I Keep Coming Back To': 'Keep Coming Back',
    'For Laying Down': 'Laying Down',
    'ASMR & Immersive Experience': 'ASMR', 'Relaxing ASMR': 'ASMR', 'Lo-Fi & Chill': 'Lo-Fi',
    'Creepypasta & Fiction': 'Creepypasta', 'ASMR & Roleplay': 'ASMR',
    'Scary Videos': 'Scary', 'Vlog-Like': 'Vlog', 'Podcasts': 'Podcast'
  };
  var shortCat = function (c) { return SHORT_CAT[c] || c; };

  // Each category's icon and neon tone — the badge's look.
  var CAT_LOOK = {
    'Some I Keep Coming Back To': ['ti-repeat', 'pink'],
    'For Laying Down': ['ti-moon', 'cyan'],
    'My Playlists': ['ti-heart', 'pink'], 'True Stories': ['ti-eye', 'rose'],
    'Creepypasta & Fiction': ['ti-book', 'pink'], 'ASMR & Roleplay': ['ti-whisper', 'cyan'],
    'Stories': ['ti-book', 'rose'], 'Podcasts': ['ti-mic', 'pink'],
    'Lo-Fi & Chill': ['ti-vinyl', 'pink'], 'Sound Therapy': ['ti-rings', 'cyan'],
    'Relaxing ASMR': ['ti-whisper', 'cyan'], 'ASMR & Immersive Experience': ['ti-whisper', 'cyan'],
    'Dark / Gothic / Horror / Romance': ['ti-moon', 'rose'], 'EDM / Electronic': ['ti-bolt', 'pink'],
    'Fantasy': ['ti-castle', 'cyan'], 'Gaming': ['ti-pad', 'cyan'], 'Scary Videos': ['ti-eye', 'rose'],
    'Vlog-Like': ['ti-camera', 'cyan'], 'Favorite Videos & Episodes': ['ti-heart', 'rose']
  };
  var catLook = function (c) { return CAT_LOOK[c] || ['ti-stack', 'blue']; };

  // A collection's mark in the sidebar and on the hero.
  var GROUP_ICON = {
    keep: 'ti-repeat', laydown: 'ti-moon', stories: 'ti-book', podcasts: 'ti-mic', relax: 'sg-lotus', asmr: 'ti-whisper',
    dark: 'ti-moon', edm: 'ti-bolt', fantasy: 'ti-castle', gaming: 'ti-pad', scary: 'ti-eye', vlogs: 'ti-camera',
    episodes: 'ti-heart', unfiled: 'ti-stack'
  };
  var groupIcon = function (k) { return GROUP_ICON[k] || 'ti-stack'; };

  // A tag that only repeats the page it is on says nothing there.
  var PAGE_SKIP = {
    gaming: { gaming: 1 }, podcasts: { podcast: 1 }, vlogs: { vlog: 1 },
    scary: { horror: 1 }, stories: {}, episodes: {},
    dark: { gothic: 1 }, edm: { edm: 1 }, fantasy: { fantasy: 1 }, keep: {}, laydown: {}
  };

  // WHAT SHAPE OF THING the link is — the card's top-right corner,
  // and the tab row on a one-category page. Read off the link, the
  // way classifyKind() is, but without its shelf shortcut: that
  // answers "is this a collection" for the Favourites split, and
  // called every Music video a playlist.
  var FMT = {
    live: ['Live', 'Live'], game: ['Game', 'Games'], video: ['Video', 'Videos'],
    playlist: ['Playlist', 'Playlists'], channel: ['Channel', 'Channels'],
    track: ['Track', 'Tracks'], link: ['Link', 'Links']
  };
  var FMT_ORDER = ['video', 'playlist', 'channel', 'track', 'live', 'game', 'link'];
  function fmtOf(d) {
    if (d.live) return 'live';
    if (d.shelf === 'games') return 'game';
    if (d.kind === 'single') return 'video';
    if (d.kind === 'collection') return 'playlist';
    var u = String(d.url || ''), host, path, qs;
    if (!u) return 'link';
    try {
      var url = new URL(u);
      host = url.hostname.replace(/^(www|m)\./, '').toLowerCase();
      path = url.pathname.toLowerCase();
      qs = url.searchParams;
    } catch (e) { return 'link'; }
    if (host === 'youtu.be') return 'video';
    if (/(^|\.)youtube\.com$/.test(host)) {
      if (/^\/(shorts|embed|live)\//.test(path) || qs.get('v')) return 'video';
      if (/^\/playlist/.test(path) || qs.get('list')) return 'playlist';
      return 'channel';
    }
    if (/spotify\.com$/.test(host)) return /^\/(track|episode)\//.test(path) ? 'track' : 'playlist';
    if (/soundcloud\.com$/.test(host)) return /\/sets\//.test(path) ? 'playlist' : 'track';
    return 'link';
  }

  // Is this card on a page made of ONE category?
  var singleCatPage = function (page) {
    return !!page && page.kind === 'group' && page.group.reads.length === 1 && !page.group.flag;
  };

  function badgeOf(d, page) {
    if (!singleCatPage(page)) {
      var look = catLook(d.cat);
      return { label: shortCat(d.cat), icon: look[0], tone: look[1] };
    }
    var t = global.HDTags.topTag(d, PAGE_SKIP[page.key]);
    if (t) return { label: t.label, icon: 'ti-' + t.icon, tone: t.tone };
    // Nothing more specific to say: the category, never the format —
    // the format is already in the corner opposite.
    return { label: shortCat(d.cat), icon: catLook(d.cat)[0], tone: catLook(d.cat)[1] };
  }

  // "Creator • what it is about", skipping whatever the badge said.
  function subOf(d, badge, page) {
    var skip = Object.assign({ live: 1 }, (page && PAGE_SKIP[page.key]) || {});
    var tags = global.HDTags.tagsOf(d), tag = '';
    for (var i = 0; i < tags.length; i++) {
      var t = global.HDTags.BY_KEY[tags[i]];
      if (!skip[tags[i]] && t && t.label !== badge.label) { tag = t.label; break; }
    }
    if (!tag && singleCatPage(page) === false && d.cat && shortCat(d.cat) !== badge.label) tag = shortCat(d.cat);
    return [d.creator, tag].filter(Boolean);
  }

  function use(id, sz) {
    return '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 16 16" fill="none" stroke="currentColor" ' +
      'stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      '<use href="#' + id + '"></use></svg>';
  }

  function card(d, i, page, crew) {
    if (fmtOf(d) === 'channel') return chanCard(d, i, crew || { n: {} });
    var t = shelfOf(d.tab);
    var badge = badgeOf(d, page);
    var fmt = fmtOf(d);
    var sub = subOf(d, badge, page);
    var stars = Math.max(0, Math.min(5, Math.round(d.rating)));
    var tick = 'M3.6 8.4 6.5 11.3 12.4 5.2', plus = 'M8 3.6v8.8M3.6 8h8.8';
    // THE COVER, NOT THE BIG ART: a ~300px tile never upscales the
    // 480x360 hqdefault, and maxresdefault sometimes answers a
    // missing video with a grey placeholder and a 200.
    var art = d.cover
      ? '<img class="ms-card__img" src="' + attr(d.cover) + '" alt="" loading="lazy" decoding="async">'
      : global.HDArt.mini(d.tab, t.sigil);
    var ids = ' data-shelf="' + attr(d.shelf) + '" data-id="' + attr(d.id) + '"';

    // The stagger is capped: 160 x 26ms is a four-second wait.
    return '<article class="ms-card ' + U().rvlClass() + '"' + U().rvlStyle(Math.min(i, 11)) + '>' +
      '<button type="button" class="ms-card__hit" data-act="open"' + ids + ' data-url="' + attr(d.url) + '"' +
        ' aria-label="' + attr(t.verb + ': ' + d.title) + '">' +
        '<span class="ms-card__art">' + art + '</span>' +
        '<span class="ms-card__badge" data-tone="' + badge.tone + '">' + use(badge.icon, 13) +
          esc(badge.label) + '</span>' +
        '<span class="ms-card__fmt' + (fmt === 'live' ? ' is-live' : '') + '">' +
          (fmt === 'live' ? '<i aria-hidden="true"></i>' : '') + FMT[fmt][0] + '</span>' +
        '<span class="ms-card__foot">' +
          '<span class="ms-card__play" aria-hidden="true">' + use('ti-play', 14) + '</span>' +
          '<span class="ms-card__words">' +
            '<span class="ms-card__t">' + esc(d.title) + '</span>' +
            (sub.length ? '<span class="ms-card__s">' + sub.map(esc).join('<i aria-hidden="true">•</i>') + '</span>' : '') +
          '</span>' +
        '</span>' +
        (stars ? '<span class="ms-card__bar" role="img" aria-label="Rated ' + stars + ' of 5" ' +
          'style="--r:' + (stars / 5) + '"></span>' : '') +
      '</button>' +
      '<span class="ms-card__acts">' +
        '<button type="button" class="ms-act' + (d.fav ? ' is-on' : '') + '" data-act="star"' + ids +
          ' aria-pressed="' + d.fav + '" aria-label="' + (d.fav ? 'Remove from favourites' : 'Add to favourites') + '">' +
          '<svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" stroke-width="1.4" ' +
          'stroke-linejoin="round" aria-hidden="true"><use href="#ti-heart"></use></svg></button>' +
        '<button type="button" class="ms-act' + (d.queued ? ' is-on' : '') + '" data-act="queue"' + ids +
          ' aria-pressed="' + d.queued + '" aria-label="' + (d.queued ? 'Take out of Tonight' : 'Add to Tonight') + '">' +
          '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" ' +
          'stroke-linecap="round" aria-hidden="true"><path d="' + (d.queued ? tick : plus) + '"></path></svg></button>' +
        '<button type="button" class="ms-act" data-act="info"' + ids +
          ' aria-label="Details about ' + attr(d.title) + '">' + use('ti-info', 15) + '</button>' +
      '</span>' +
    '</article>';
  }

  // ── §PROMINENCE ────────────────────────────────────────────
  // What earns the big tile. Rated first, then things with a
  // cover (a mosaic slot filled by a sigil is a hole), then
  // recently opened. Deterministic, so the Archive does not
  // reshuffle itself under you between two repaints.
  // Still used, but only by the Collections index, to pick the two
  // covers that stand for a category. It stopped choosing tile
  // SIZES when the mosaic was retired.
  function byProminence(list) {
    return list.slice().sort(function (a, b) {
      return (b.rating - a.rating) ||
        ((b.cover ? 1 : 0) - (a.cover ? 1 : 0)) ||
        (b.opened - a.opened) ||
        a.title.localeCompare(b.title);
    });
  }

  // =============================================================
  // §THE HOUSE — #/
  // =============================================================
  // The home page had a hero of its own — asymmetric, with the
  // featured item's own artwork behind it — until 2026-09-03. It
  // is gone: every view now opens on the same pageHero(), which
  // is what "all of the pages look like this" has to mean if it
  // means anything. The featured item was the part worth keeping
  // and it is now the hero's card, on every page rather than one.

  // The four ways in. Each tile's art is the best-rated cover on
  // that shelf, so the home page illustrates itself out of the
  // collection instead of out of an assets folder.
  function wayTile(t, counts) {
    // `reads` names CATEGORIES since 2026-10-18, not storage shelves,
    // so the pool is every card in the group — reading the names as
    // shelves found nothing, and every tile drew an empty frame.
    var pool = allCards().filter(function (d) { return t.reads.indexOf(d.cat) >= 0; });
    var pick = byProminence(pool.filter(function (d) { return d.cover; }))[0];
    var n = countOfGroup(t, counts);
    return '<a class="hd-way" href="#/c/' + t.key + '">' +
      '<span class="hd-way__art" aria-hidden="true">' +
        (pick ? artImg(pick, 'hd-way__img', false)
              : '<span class="hd-card__none" style="color:' + t.tint + '">' + sig(t.sigil, 34) + '</span>') +
      '</span>' +
      '<span class="hd-way__in">' +
        '<span class="hd-way__name">' + esc(t.label) + '</span>' +
        '<span class="hd-way__n">' + n + (n === 1 ? ' entry' : ' entries') + '</span>' +
        arrow('') +
      '</span></a>';
  }

  // THE HOUSE PAGE WAS REMOVED — #/ IS THE ARCHIVE NOW.
  //
  // It was a credo paragraph, an editable set of keywords and four
  // tiles into four shelves, and it sat in front of the library
  // every single time the page was opened. The library is what
  // this page is FOR, and it was one tap behind a cover.
  //
  // What was worth keeping is the HOUSE'S OWN WORDS, and they are
  // not gone: the credo band below, markup unchanged, now opens
  // the About page — which is the page that edits them, and which
  // was already the house talking about itself. `vault:house` is
  // untouched, still read, still written by the same form.
  //
  // wayTile() survives with it. Only viewHome() is gone.

  function credoBand() {
    var counts = catCounts();
    var house = HOUSE();
    var ways = ['stories', 'podcasts', 'relax', 'gaming'].map(shelfOf);

    return '<section class="hd-band hd-night hd-credo">' +
        '<div class="hd-credo__say">' +
          eyebrow('A private entertainment collection') +
          '<h2 class="hd-display hd-display--mid">' + esc(house.credo) + '</h2>' +
          '<p class="hd-prose">' + esc(house.blurb) + '</p>' +
          '<div class="hd-credo__seal">' +
            '<span class="hd-mono hd-mono--big" aria-hidden="true">' +
              '<svg viewBox="0 0 40 34" fill="none" stroke="currentColor" stroke-width="1.15" ' +
              'stroke-linecap="round" stroke-linejoin="round">' +
              '<path d="M4 3.5v27M17.5 3.5v27M4 17h13.5"></path>' +
              '<path d="M17.5 3.5h5.6a12 13.5 0 0 1 0 27h-5.6"></path></svg></span>' +
            '<span class="hd-credo__bar" aria-hidden="true"></span>' +
            '<span class="hd-credo__words">' +
              house.words.map(function (row) {
                return '<span>' + row.map(function (w) {
                  return '<b>' + esc(w) + '</b>';
                }).join('<i aria-hidden="true">•</i>') + '</span>';
              }).join('') +
            '</span>' +
          '</div>' +
        // The inline "Edit this page's words" link that used to
        // close this block is GONE. It belonged to a standalone
        // home page; here the band sits a screen above About's
        // own "This page's words" panel, which offers the same
        // action and explains it. Two identical buttons four
        // hundred pixels apart is one too many.
        '</div>' +
        '<div class="hd-ways">' + ways.map(function (t) { return wayTile(t, counts); }).join('') + '</div>' +
      '</section>';
  }


  // ── §A GROUP, AS A HEADING ─────────────────────────────────
  // The archive's own caption voice, one step under the utility
  // line: .hd-eyebrow for the name, .hd-util__n for the count.
  //
  // .hd-util__n sets a COLOUR and nothing else — it takes its
  // 10.5px and its tracking from .hd-util, which is not its
  // parent here — so .hd-ghead carries the caption type itself.
  //
  // Not .hd-plate (the display face, and the sheet's voice), and
  // not .hd-orn, which marks the end of a page's title block and
  // exactly one thing. Spending it on four list heads a page is
  // how an ornament stops meaning anything.
  function groupHead(label, n) {
    return '<div class="hd-ghead">' +
      '<h2 class="hd-eyebrow">' + esc(label) + '</h2>' +
      '<span class="hd-util__n">' + n + (n === 1 ? ' entry' : ' entries') + '</span>' +
    '</div>';
  }

  // ── §A GROUP OF CARDS ──────────────────────────────────────
  // One list, one grid, one card. This was viewArchive's whole
  // tail until the starred split; it is lifted out so the archive
  // can show TWO of them — starred above, the rest below —
  // without a second card component or a second sort.
  //
  // 2026-10-18: THE MOSAIC IS GONE. It cut the first seven items
  // into feature/tall/wide/row tiles with the titles laid over the
  // artwork, and it had two problems that were really one. The
  // small one: it only tiled cleanly at exactly seven or more, so
  // every short list had a hole in it. The real one: Damian's
  // reference is a uniform grid of 16:9 thumbnails with the title
  // underneath, which is how every video library he actually uses
  // draws one, and a page that varies tile size is a page making a
  // claim about importance that it has no way to know.
  //
  // What that deletes: MOSAIC, the four extra shapes, and
  // byProminence's role here. The reader's sort is now the only
  // thing deciding order, which is also the first time the Sort
  // control has been the only answer.
  function cardGroup(items, o) {
    o = o || {};
    // ONE SHAPE. The mosaic cut the first seven items into four
    // different tiles with their titles laid over the artwork; the
    // reference Damian asked for is a uniform grid of 16:9
    // thumbnails with the title underneath, the way every video
    // library he actually uses draws one. So prominence no longer
    // decides anything about size, the reader's sort is the only
    // order, and the add-a-game tile just takes the first cell.
    return '<section class="hd-group' + (o.cls ? ' ' + o.cls : '') + '">' +
      (o.label ? groupHead(o.label, items.length) : '') +
      (items.length || o.lead
        ? '<div class="hd-grid">' + (o.lead || '') +
            items.map(function (d, i) { return card(d, i, o.page); }).join('') +
          '</div>'
        : '') +
    '</section>';
  }

  // =============================================================
  // §THE PAGES — #/, #/c/<collection>, #/favourites, #/live
  // =============================================================
  // 2026-12-03: THE NEON LIBRARY, after Damian's reference
  // (Downloads/50e55caf-7d18-4882-b762-64a3147cee00.png). Main's
  // three stacked sections — Favorites, Live Streams, the Media
  // Library — became PAGES, each reached from the sidebar, and
  // every one of them is the same template:
  //
  //     the hero          drawn night, title, "A • B • C", a line
  //     the pill row      glowing tags, AUTOFILLED from the page
  //     the tab row       counted; collections, kinds or formats
  //     the toolbar       sort, surprise, grid / list
  //     the grid          one card component
  //
  // NOTHING ON IT IS DECLARED PER PAGE. The pills are the tags that
  // actually occur there (vault-tags.js); the tabs are whatever the
  // page is made of — its categories when it has several (Music,
  // Relaxation), the collections on a mixed page (the Library,
  // Favorites, Live), and otherwise the link formats (Videos,
  // Playlists, Channels). A row with only one choice is not drawn.
  //
  // Each record is on every page it qualifies for. The 2026-10-23
  // "live wins" rule existed so Main's three sections never showed a
  // card twice; on separate pages a stream is IN its collection and
  // ALSO on Live. Favorites keeps its own rule: starred, or anything
  // in Favorite Videos & Episodes.
  var FAV_CAT = 'Favorite Videos & Episodes';

  var LINES = {
    keep: 'The playlists you keep coming back to.',
    relax: 'Lo-fi, sound baths and soft triggers — for winding down, focusing, or falling asleep.',
    stories: 'True stories, creepypasta and the roleplays you keep coming back to.',
    podcasts: 'Conversations about the craft, the business and everything in between.',
    asmr: 'Everything that was here moved on 3 December 2026 — the calm into Relaxation, the roleplays into Stories.',
    dark: 'Gothic romance, dark academia and candlelit requiems.',
    edm: 'Festival sets, synthwave and late-night bass.',
    fantasy: 'Taverns, bards and the long road through the old forest.',
    gaming: 'The channels, runs and lobbies worth watching again.',
    scary: 'The footage that keeps the lights on.',
    vlogs: 'Overnights, road trips and other people’s lives.',
    episodes: 'The single videos and episodes worth keeping.',
    unfiled: 'Entries whose category no collection claims yet.',
    fav: 'Everything you’ve hearted, plus every favourite video and episode.',
    live: 'Streams that are always on — radio, lofi and late-night broadcasts.'
  };

  function pageOf(state) {
    if (state.route === 'fav') return { key: 'fav', kind: 'fav', title: 'Favorites', icon: 'ti-heart' };
    if (state.route === 'live') return { key: 'live', kind: 'live', title: 'Live Streams', icon: 'ti-radio' };
    if (state.route === 'group') {
      var g = shelfOf(state.page);
      return { key: g.key, kind: 'group', group: g, title: g.label, icon: groupIcon(g.key) };
    }
    return { key: 'all', kind: 'library', title: 'Damula Library', icon: 'ti-grid' };
  }

  function inPage(d, page) {
    if (page.kind === 'fav') return d.fav || d.cat === FAV_CAT;
    if (page.kind === 'live') return d.live;
    if (page.kind === 'group') return inGroup(d, page.group);
    return true;
  }
  // A record is in a group by its category, or — for a group with a
  // `flag` — by carrying that switch, whatever its category.
  function inGroup(d, g) {
    return g.reads.indexOf(d.cat) >= 0 || !!(g.flag && d[g.flag]);
  }

  // The page's records, searched and sorted — before any pill or tab.
  function pagePool(page, state) {
    var q = String(state.q || '').trim().toLowerCase();
    var out = allCards().filter(function (d) {
      if (!inPage(d, page)) return false;
      return !q || (d.title + ' ' + d.creator + ' ' + d.cat + ' ' + d.desc).toLowerCase().indexOf(q) >= 0;
    });
    return sortItems(out, state.sort);
  }

  // ── the pill row ──
  function pillsFor(page, items, state) {
    // A pill that only repeats the page's own name — Gaming on the
    // Gaming page — filters by what every visitor already knows.
    var skip = PAGE_SKIP[page.key] || {};
    var tags = global.HDTags.pageTags(items, 12).filter(function (t) { return !skip[t.key]; }).slice(0, 7);
    // A page the vocabulary says little about is topped up with the
    // creators it keeps returning to.
    if (tags.length < 4) tags = tags.concat(global.HDTags.pageCreators(items, 6 - tags.length));
    // The lit pill is always drawn, even when a search has just taken
    // its last match away — otherwise the page is filtered by a pill
    // you cannot see, and cannot switch off.
    if (state.tag !== 'all' && !tags.some(function (t) { return t.key === state.tag; })) {
      var k = state.tag, by = global.HDTags.BY_KEY[k];
      tags.push(k.indexOf('by:') === 0
        ? { key: k, label: k.slice(3), icon: 'person', tone: 'blue', n: 0 }
        : Object.assign({ n: 0 }, by || { key: k, label: k, icon: 'spark', tone: 'pink' }));
    }
    return tags;
  }

  function pillsHtml(tags, state) {
    var pill = function (key, label, icon, tone, n) {
      var on = state.tag === key;
      return '<button type="button" class="ms-pill' + (on ? ' is-on' : '') + '" data-act="pill" data-tag="' +
        attr(key) + '" data-tone="' + tone + '" aria-pressed="' + on + '"' +
        (n !== undefined ? ' title="' + n + (n === 1 ? ' entry' : ' entries') + '"' : '') + '>' +
        use(icon, 17) + '<span>' + esc(label) + '</span></button>';
    };
    return pill('all', 'All', 'ti-grid', 'pink') +
      tags.map(function (t) { return pill(t.key, t.label, 'ti-' + t.icon, t.tone, t.n); }).join('');
  }

  // ── the tab row ──
  function subMatch(d, sub, page) {
    if (page && SLOTTED[page.key]) return slotOf(d) === slotOfTab(page.key, sub);
    if (!sub || sub === 'all') return true;
    var k = sub.slice(2);
    if (sub.indexOf('g:') === 0) { var g = shelfOf(k); return d.tab === k || !!(g.key === k && g.flag && d[g.flag]); }
    if (sub.indexOf('c:') === 0) return d.cat === k;
    if (sub.indexOf('f:') === 0) return fmtOf(d) === k;
    return true;
  }
  function subLabel(sub) {
    var k = sub.slice(2);
    if (sub.indexOf('g:') === 0) return shelfOf(k).label;
    if (sub.indexOf('f:') === 0) return (FMT[k] || [k, k])[1];
    return k;
  }

  function tabsFor(page, items, state) {
    if (SLOTTED[page.key]) {
      var n = { video: 0, channel: 0, game: 0 };
      items.forEach(function (d) { n[slotOf(d)]++; });
      return SLOTTED[page.key].tabs.map(function (t) { return { key: t[0], label: t[1], n: n[t[2]] }; });
    }
    var tabs = [];
    var count = function (fn) { return items.filter(fn).length; };
    if (page.kind !== 'group') {
      LIVE().forEach(function (g) {
        var n = count(function (d) { return d.tab === g.key || !!(g.flag && d[g.flag]); });
        if (n) tabs.push({ key: 'g:' + g.key, label: g.label, n: n });
      });
    } else if (page.group.reads.length > 1) {
      page.group.reads.forEach(function (c) {
        var n = count(function (d) { return d.cat === c; });
        if (n) tabs.push({ key: 'c:' + c, label: c, n: n });
      });
    } else {
      FMT_ORDER.forEach(function (f) {
        var n = count(function (d) { return fmtOf(d) === f; });
        if (n) tabs.push({ key: 'f:' + f, label: FMT[f][1], n: n });
      });
    }
    if (tabs.length < 2) tabs = [];
    // Same promise as the lit pill: the chosen tab never disappears.
    if (state.sub !== 'all' && !tabs.some(function (t) { return t.key === state.sub; })) {
      tabs.push({ key: state.sub, label: subLabel(state.sub), n: 0 });
    }
    return [{ key: 'all', label: page.kind === 'library' ? 'All Media' : 'All', n: items.length }].concat(tabs);
  }

  function tabsHtml(tabs, state) {
    return tabs.map(function (t) {
      var on = state.sub === t.key;
      return '<button type="button" class="ms-tab' + (on ? ' is-on' : '') + '" data-act="tab" data-sub="' +
        attr(t.key) + '" aria-pressed="' + on + '">' + esc(t.label) + ' <i>(' + t.n.toLocaleString() + ')</i></button>';
    }).join('');
  }

  // ── the grid ──
  function grid(items, page, state, lead, crew) {
    return '<div class="ms-grid' + (state.view === 'list' ? ' ms-grid--list' : '') + '">' + (lead || '') +
      items.map(function (d, i) { return card(d, i, page, crew); }).join('') + '</div>';
  }

  // "As filed" on a collection honours the order Damian gave a
  // section (`place`); anything he has not placed follows, as filed.
  function byPlace(items, state) {
    if (state.sort !== 'shelf' || !items.some(function (d) { return d.place !== null; })) return items;
    return items.map(function (d, i) { return { d: d, i: i }; }).sort(function (a, b) {
      var pa = a.d.place === null ? Infinity : a.d.place, pb = b.d.place === null ? Infinity : b.d.place;
      return pa - pb || a.i - b.i;
    }).map(function (x) { return x.d; });
  }

  function listsHtml(page, items, state) {
    if (SLOTTED[page.key]) return slottedLists(page, items, state);
    if (!items.length) return emptyPage(page, state);
    if (page.kind === 'group') items = byPlace(items, state);
    // A collection of several categories, unfiltered, reads as one
    // headed grid per category — "Lo-Fi & Chill", "Sound Therapy" —
    // the way Music's five kinds always have.
    if (page.kind === 'group' && page.group.reads.length > 1 && state.sub === 'all') {
      var parts = page.group.reads.map(function (c) {
        var mine = items.filter(function (d) { return d.cat === c; });
        if (!mine.length) return '';
        var look = catLook(c);
        return '<section class="ms-group">' +
          '<h2 class="ms-ghead" data-tone="' + look[1] + '">' + use(look[0], 16) + esc(c) +
            '<i>' + entries(mine.length) + '</i></h2>' +
          grid(mine, page, state) + '</section>' +
          // The line under the section a collection sets apart...
          (c === page.group.rule ? '<hr class="ms-lead-rule">' : '');
      }).filter(Boolean);
      // ...unless nothing follows it.
      if (parts.length) parts[parts.length - 1] = parts[parts.length - 1].replace('<hr class="ms-lead-rule">', '');
      if (parts.length > 1) return parts.join('');
    }
    return grid(items, page, state);
  }

  // ── §SLOTTED PAGES: what they hold / Channels / (Games) ──
  // Damian, 2026-12-03: Gaming is three buttons and nothing else, and
  // Podcasts got "the exact same channel setup" the same night. The
  // first button is everything that is not a channel (or a game), read
  // BY CREATOR, so an entry added today lands beside everything else
  // that creator made rather than at one end of the grid. Channels are
  // entries whose link is a YouTube channel — fmtOf() already knew the
  // shape — and opening one opens the channel. Games are the game
  // records, Gaming's alone. 'all' is the first button, so arriving on
  // the page, or any reset, lands there.
  //
  // Each button names the slot it shows: [sub, label, slot]. 'all' is
  // whichever comes first — For Laying Down (2026-12-06) is mostly
  // channels, so it opens on them and its videos are the second button.
  var SLOTTED = {
    gaming: { tabs: [['all', 'Videos', 'video'], ['f:channel', 'Channels', 'channel'], ['f:game', 'Games', 'game']],
      noun: ['video', 'videos'], icon: 'ti-pad' },
    podcasts: { tabs: [['all', 'Playlists', 'video'], ['f:channel', 'For Strange Topics', 'channel']],
      noun: ['playlist', 'playlists'], icon: 'ti-mic' },
    laydown: { tabs: [['all', 'Channels', 'channel'], ['f:video', 'Videos', 'video']],
      noun: ['video', 'videos'], icon: 'ti-moon' }
  };
  // Which slot a button shows on a slotted page, and the reverse: which
  // button holds a slot there ('all' when it is the first).
  function slotOfTab(key, sub) {
    var t = SLOTTED[key] && SLOTTED[key].tabs.filter(function (x) { return x[0] === (sub || 'all'); })[0];
    return t ? t[2] : 'video';
  }
  function tabOfSlot(key, slot) {
    var t = SLOTTED[key] && SLOTTED[key].tabs.filter(function (x) { return x[2] === slot; })[0];
    return t ? t[0] : 'all';
  }
  function slotOf(d) {
    var f = fmtOf(d);
    return f === 'channel' || f === 'game' ? f : 'video';
  }
  // What a slotted page calls its channel button — "Channels", or
  // "For Strange Topics" on Podcasts.
  function chanLabel(key) {
    var t = SLOTTED[key] && SLOTTED[key].tabs.filter(function (x) { return x[2] === 'channel'; })[0];
    return t ? t[1] : 'Channels';
  }

  var crewKey = function (name) { return String(name || '').trim().toLowerCase(); };
  // A creator's section id — what the "videos" chip on a channel
  // card scrolls to.
  function crewId(name) {
    var k = crewKey(name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return 'msCr-' + (k || 'x');
  }

  // What a slotted page knows about its creators, read from ALL of
  // the page's categories rather than the filtered view: a pill should
  // not make a channel forget how many videos it has.
  function pageCrew(page) {
    var n = {}, chan = {}, cfg = SLOTTED[page.key];
    allCards().forEach(function (d) {
      if (!inGroup(d, page.group)) return;
      var slot = slotOf(d), k = crewKey(d.creator || (slot === 'channel' ? d.title : ''));
      if (slot === 'video' && k) n[k] = (n[k] || 0) + 1;
      if (slot === 'channel' && k && !chan[k]) chan[k] = d;
    });
    return { n: n, chan: chan, noun: cfg.noun, icon: cfg.icon };
  }

  function slottedLists(page, items, state) {
    var crew = pageCrew(page);
    var slot = slotOfTab(page.key, state.sub);
    if (slot === 'channel' || slot === 'game') {
      var isChan = slot === 'channel', label = chanLabel(page.key);
      var tile = isChan ? addChannelTile() : addGameTile();
      if (items.length) return grid(items, page, state, tile, crew);
      var note = state.q || state.tag !== 'all' ? emptyPage(page, state)
        : isChan
          ? '<div class="ms-empty"><strong>' + (label === 'Channels' ? 'No channels yet.' : 'No channels in ' + esc(label) + ' yet.') +
            '</strong><p>Add one with the tile below, or paste a YouTube channel link into Capture and file it under ' +
            esc(page.title) + '.</p></div>'
          : '<div class="ms-empty"><strong>No games yet.</strong><p>A game gets a page of its own, with videos, guides and a journal.</p></div>';
      return note + grid([], page, state, tile);
    }
    if (!items.length) return emptyPage(page, state);
    return crewSections(page, items, state, crew);
  }

  // One headed grid per creator, A–Z. A creator with a single entry
  // and no channel joins "More creators" at the end, sorted by name,
  // so the page is not a dozen one-card rows. Inside each section the
  // Sort menu still decides the order.
  function crewSections(page, items, state, crew) {
    var by = {}, keys = [];
    items.forEach(function (d) {
      var k = crewKey(d.creator);
      if (!by[k]) { by[k] = { name: String(d.creator || '').trim(), items: [] }; keys.push(k); }
      by[k].items.push(d);
    });
    var abc = function (a, b) { return by[a].name.localeCompare(by[b].name, undefined, { sensitivity: 'base' }); };
    var own = keys.filter(function (k) { return k && (by[k].items.length > 1 || crew.chan[k]); }).sort(abc);
    var rest = keys.filter(function (k) { return own.indexOf(k) < 0; })
      .sort(function (a, b) { return !a ? 1 : !b ? -1 : abc(a, b); });
    if (!own.length) return grid(items, page, state);

    var parts = own.map(function (k) {
      var c = by[k], ch = crew.chan[k], id = crewId(c.name);
      var face = ch
        ? (ch.cover
          ? '<img class="ms-crew__face" src="' + attr(ch.cover) + '" alt="" loading="lazy" decoding="async">'
          : '<span class="ms-crew__face ms-mono" aria-hidden="true">' + esc(monogram(ch.title)) + '</span>')
        : use('ti-person', 16);
      return '<section class="ms-group ms-crew" id="' + id + '" tabindex="-1" aria-labelledby="' + id + '-t">' +
        '<div class="ms-crew__head">' +
          '<h2 class="ms-ghead" id="' + id + '-t" data-tone="cyan">' + face + '<span>' + esc(c.name) + '</span>' +
            '<i>' + entries(c.items.length) + '</i></h2>' +
          (ch ? '<button type="button" class="ms-chanlink" data-act="open" data-shelf="' + attr(ch.shelf) +
            '" data-id="' + attr(ch.id) + '" aria-label="' + attr('Open ' + c.name + '’s channel on YouTube') + '">' +
            use('ti-ext', 14) + '<span>Open channel</span></button>' : '') +
        '</div>' +
        grid(c.items, page, state) + '</section>';
    });
    if (rest.length) {
      var more = [];
      rest.forEach(function (k) { more = more.concat(by[k].items); });
      parts.push('<section class="ms-group ms-crew" id="msCr-more" aria-labelledby="msCr-more-t">' +
        '<div class="ms-crew__head"><h2 class="ms-ghead" id="msCr-more-t" data-tone="blue">' + use('ti-stack', 16) +
          '<span>More creators</span><i>' + entries(more.length) + '</i></h2></div>' +
        grid(more, page, state) + '</section>');
    }
    return parts.join('');
  }

  var monogram = function (name) { return (String(name || '?').replace(/^@/, '').trim().charAt(0) || '?').toUpperCase(); };

  // The handle under a channel's name — "@HollowPoiint" says which
  // Hollow this is.
  function handleOf(url) {
    var m = String(url || '').match(/youtube\.com\/(@[^/?#]+|channel\/[^/?#]+|c\/[^/?#]+|user\/[^/?#]+)/i);
    if (!m) return '';
    try { return decodeURIComponent(m[1]).replace(/^(channel|c|user)\//i, ''); } catch (e) { return m[1]; }
  }

  // A CHANNEL is a face, not a thumbnail: the avatar, round, on a
  // blurred wash of itself. The hit opens the channel (the ordinary
  // `open` action); the chip where a badge would sit jumps to that
  // creator's videos on this page. Heart, queue and info are every
  // card's own.
  function chanCard(d, i, crew) {
    var n = crew.n[crewKey(d.creator || d.title)] || 0;
    var noun = crew.noun || ['video', 'videos'];
    var count = n + ' ' + noun[n === 1 ? 0 : 1];
    var ids = ' data-shelf="' + attr(d.shelf) + '" data-id="' + attr(d.id) + '"';
    var face = d.cover
      ? '<img class="ms-card__wash" src="' + attr(d.cover) + '" alt="" loading="lazy" decoding="async">' +
        '<img class="ms-card__face" src="' + attr(d.cover) + '" alt="" loading="lazy" decoding="async">'
      : '<span class="ms-card__face ms-mono" aria-hidden="true">' + esc(monogram(d.title)) + '</span>';
    var handle = handleOf(d.url);
    var tick = 'M3.6 8.4 6.5 11.3 12.4 5.2', plus = 'M8 3.6v8.8M3.6 8h8.8';
    return '<article class="ms-card ms-card--chan ' + U().rvlClass() + '"' + U().rvlStyle(Math.min(i, 11)) + '>' +
      '<button type="button" class="ms-card__hit" data-act="open"' + ids + ' data-url="' + attr(d.url) + '"' +
        ' aria-label="' + attr('Open channel: ' + d.title) + '">' +
        '<span class="ms-card__art">' + face + '</span>' +
        '<span class="ms-card__fmt">Channel</span>' +
        '<span class="ms-card__foot">' +
          '<span class="ms-card__play" aria-hidden="true">' + use('ti-ext', 14) + '</span>' +
          '<span class="ms-card__words">' +
            '<span class="ms-card__t">' + esc(d.title) + '</span>' +
            '<span class="ms-card__s">' + esc(handle && handle.toLowerCase() !== d.title.toLowerCase() ? handle : 'YouTube') + '</span>' +
          '</span>' +
        '</span>' +
      '</button>' +
      (n ? '<button type="button" class="ms-card__crew" data-act="creator" data-creator="' + attr(d.creator || d.title) + '"' +
        ' aria-label="' + attr('Show ' + d.title + '’s ' + count + ' on this page') + '">' +
        use(crew.icon || 'ti-pad', 13) + '<span>' + count + '</span></button>' : '') +
      '<span class="ms-card__acts">' +
        '<button type="button" class="ms-act' + (d.fav ? ' is-on' : '') + '" data-act="star"' + ids +
          ' aria-pressed="' + d.fav + '" aria-label="' + (d.fav ? 'Remove from favourites' : 'Add to favourites') + '">' +
          '<svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" stroke-width="1.4" ' +
          'stroke-linejoin="round" aria-hidden="true"><use href="#ti-heart"></use></svg></button>' +
        '<button type="button" class="ms-act' + (d.queued ? ' is-on' : '') + '" data-act="queue"' + ids +
          ' aria-pressed="' + d.queued + '" aria-label="' + (d.queued ? 'Take out of Tonight' : 'Add to Tonight') + '">' +
          '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" ' +
          'stroke-linecap="round" aria-hidden="true"><path d="' + (d.queued ? tick : plus) + '"></path></svg></button>' +
        '<button type="button" class="ms-act" data-act="info"' + ids +
          ' aria-label="Details about ' + attr(d.title) + '">' + use('ti-info', 15) + '</button>' +
      '</span>' +
    '</article>';
  }

  function addChannelTile() {
    return '<button type="button" class="hd-addgame" data-act="add-channel">' +
      '<span class="hd-addgame__mark" aria-hidden="true">' + sig('ti-person', 26) + '</span>' +
      '<span class="hd-addgame__t">Add a channel</span>' +
      '<span class="hd-addgame__d">Paste a YouTube channel link, and it opens that channel from here on.</span>' +
    '</button>';
  }

  function emptyPage(page, state) {
    if (page.key === 'asmr') {
      return '<div class="ms-empty"><strong>This collection moved.</strong>' +
        '<p>The calm entries — Hypnotic Dreams, ASMR Bakery, ASMR Zeitgeist — are in Relaxation. ' +
        'The roleplays and the rest are in Stories.</p>' +
        '<p class="ms-empty__go"><a class="ms-btn" href="#/c/relax">Open Relaxation</a>' +
        '<a class="ms-btn ms-btn--quiet" href="#/c/stories">Open Stories</a></p></div>';
    }
    if (state.q) {
      return '<div class="ms-empty"><strong>Nothing on this page matches “' + esc(state.q) + '”.</strong>' +
        '<p class="ms-empty__go"><button type="button" class="ms-btn" data-act="clear-q">Clear the search</button></p></div>';
    }
    if (state.tag !== 'all' || state.sub !== 'all') {
      return '<div class="ms-empty"><strong>Nothing here matches both filters.</strong>' +
        '<p class="ms-empty__go"><button type="button" class="ms-btn" data-act="pill" data-tag="all">Show everything</button></p></div>';
    }
    if (page.kind === 'fav') return '<div class="ms-empty"><strong>Nothing hearted yet.</strong><p>The ♡ on any card puts it here.</p></div>';
    if (page.kind === 'live') return '<div class="ms-empty"><strong>No live streams yet.</strong><p>Open a card’s details and switch Live stream on.</p></div>';
    return '<div class="ms-empty"><strong>Nothing in this collection yet.</strong>' +
      '<p>Paste a link into Capture, or press ＋ to fill one in by hand.</p></div>';
  }

  // EVERYTHING THAT A PILL, A TAB, A SEARCH OR A STAR CHANGES, in
  // one pass. vault-app.js writes each part into its own host and
  // leaves the hero, the toolbar and the focused field where they are.
  function pageParts(state) {
    var page = pageOf(state);
    var base = pagePool(page, state);
    var pills = pillsFor(page, base, state);
    var tagged = state.tag === 'all' ? base : base.filter(function (d) { return global.HDTags.has(d, state.tag); });
    var tabs = tabsFor(page, tagged, state);
    var shown = tagged.filter(function (d) { return subMatch(d, state.sub, page); });
    return {
      page: page, base: base, shown: shown,
      pills: pillsHtml(pills, state),
      tabs: tabsHtml(tabs, state),
      lists: listsHtml(page, shown, state),
      token: state.q
        ? '<button type="button" class="ms-token" data-act="clear-q">Results for “' + esc(state.q) +
          '” <i aria-hidden="true">×</i><span class="hd-sr">Clear the search</span></button>'
        : '',
      n: shown.length
    };
  }

  // ── the hero ──
  // The "A • B • C" line, autofilled: the categories of a several-
  // category page, the biggest collections of a mixed one, and the
  // most common tags of a one-category page.
  function subline(page, base) {
    if (page.kind === 'group' && page.group.reads.length > 1) {
      var n = {};
      base.forEach(function (d) { n[d.cat] = (n[d.cat] || 0) + 1; });
      return page.group.reads.filter(function (c) { return n[c]; })
        .sort(function (a, b) { return n[b] - n[a]; }).slice(0, 3);
    }
    // A switch-built page draws from many collections: name the ones
    // its entries come from, not its own category again.
    if (page.kind === 'group' && page.group.flag) {
      var from = {};
      base.forEach(function (d) { if (page.group.reads.indexOf(d.cat) < 0) from[d.cat] = (from[d.cat] || 0) + 1; });
      return Object.keys(from).sort(function (a, b) { return from[b] - from[a] || catRank(a) - catRank(b); }).slice(0, 3);
    }
    if (page.kind !== 'group') {
      var g = {};
      base.forEach(function (d) { g[d.tab] = (g[d.tab] || 0) + 1; });
      return Object.keys(g).sort(function (a, b) { return g[b] - g[a]; }).slice(0, 3)
        .map(function (k) { return shelfOf(k).label; });
    }
    var skip = PAGE_SKIP[page.key] || {};
    return global.HDTags.pageTags(base, 8).filter(function (t) { return !skip[t.key]; })
      .slice(0, 3).map(function (t) { return t.label; });
  }

  // ONE hero for every page, the About page included (pageHero
  // below). The art is drawn — vault-neon-art.js — and toned by page.
  //
  // 2026-12-03, second pass: the art is Damian's fractal
  // (images_by_admin/vault/bg-fractal.webp), the same picture the
  // whole page sits on. It is a portrait image in a landscape frame,
  // so a banner shows ONE horizontal band of it — and each page names
  // its own band, so Relaxation, Gaming and Stories never look alike.
  // Values are object-position Y, read off the picture's bright spots.
  var HERO_BAND = {
    all: 52, keep: 6, laydown: 92, relax: 66, stories: 27, podcasts: 40, asmr: 75, dark: 12, edm: 58, fantasy: 79,
    gaming: 47, scary: 20, vlogs: 84, episodes: 34, unfiled: 90, fav: 62, live: 71
  };
  function neonHero(o) {
    var line = (o.sub || []).map(esc).join('<i aria-hidden="true">•</i>');
    var band = HERO_BAND[o.key] !== undefined ? HERO_BAND[o.key] : 52;
    return '<header class="ms-hero" data-parallax data-page="' + attr(o.key) + '">' +
      '<div class="ms-hero__art" aria-hidden="true">' +
        '<img class="ms-hero__img" src="images_by_admin/vault/bg-fractal.webp" alt="" width="992" height="1586" ' +
          'style="object-position:50% ' + band + '%" fetchpriority="high" decoding="async">' +
      '</div>' +
      '<div class="ms-hero__in">' +
        (o.back ? '<a class="ms-hero__back" href="' + attr(o.back.href) + '">' + esc(o.back.label) + '</a>' : '') +
        '<h1 class="ms-hero__t">' + esc(o.title) + '</h1>' +
        (line ? '<p class="ms-hero__sub">' + line + '</p>' : '') +
        (o.caption ? '<p class="ms-hero__c">' + U().escLines(o.caption) + '</p>' : '') +
      '</div>' +
      (o.pills !== undefined
        ? '<div class="ms-pills" id="msPills" role="toolbar" aria-label="Filter this page">' + o.pills + '</div>'
        : '') +
    '</header>';
  }

  // About still calls this by its old name and shape.
  function pageHero(o) {
    return neonHero({ key: o.key || 'all', title: o.title, sub: o.sub || (o.eyebrow ? [o.eyebrow] : []),
      caption: o.caption, back: o.back });
  }

  function viewPage(state) {
    var p = pageParts(state);
    var page = p.page;
    var opt = function (v, l) {
      return '<option value="' + v + '"' + (state.sort === v ? ' selected' : '') + '>' + l + '</option>';
    };
    var vbtn = function (v, icon, label) {
      var on = (state.view || 'grid') === v;
      return '<button type="button" class="ms-vbtn' + (on ? ' is-on' : '') + '" data-act="view" data-view="' + v +
        '" aria-pressed="' + on + '" aria-label="' + label + '">' + use(icon, 17) + '</button>';
    };
    var caption = page.kind === 'library' ? HOUSE().blurb : LINES[page.key] || '';
    return neonHero({ key: page.key, title: page.title, sub: subline(page, p.base), caption: caption, pills: p.pills }) +
      '<section class="ms-lib hd-night" aria-labelledby="msLibT">' +
        '<h2 class="hd-sr" id="msLibT">' + esc(page.title) + '</h2>' +
        '<div class="ms-bar">' +
          '<nav class="ms-tabs" id="msTabs" aria-label="Narrow this page">' + p.tabs + '</nav>' +
          '<div class="ms-tools">' +
            '<label class="ms-sort"><span>Sort by:</span>' +
              '<select data-act="sort" id="hdSort">' +
                opt('shelf', 'As filed') + opt('new', 'Newest') + opt('az', 'A–Z') +
                opt('rating', 'Top rated') + opt('opened', 'Last opened') +
              '</select>' + use('ti-chev', 14) + '</label>' +
            '<button type="button" class="ms-vbtn" data-act="surprise" aria-label="Surprise me — open something at random from this page">' +
              use('ti-dice', 17) + '</button>' +
            '<span class="ms-vsep" aria-hidden="true"></span>' +
            vbtn('grid', 'ti-grid', 'Show as a grid') + vbtn('list', 'ti-list', 'Show as a list') +
          '</div>' +
        '</div>' +
        '<div class="ms-qtok" id="msQTok">' + p.token + '</div>' +
        '<div class="ms-lists" id="hdLists">' + p.lists + '</div>' +
      '</section>';
  }

  // Borrows .hd-vid--add's dashed outline from the game page's own
  // video rail rather than inventing a second "add" vocabulary.
  function addGameTile() {
    return '<button type="button" class="hd-addgame" data-act="add-game">' +
      '<span class="hd-addgame__mark" aria-hidden="true">' + sig('sg-pad', 26) + '</span>' +
      '<span class="hd-addgame__t">Add a game</span>' +
      '<span class="hd-addgame__d">Title, studio, status, playtime — then its own page.</span>' +
    '</button>';
  }

  // =============================================================
  // §THE CHROME — the sidebar and the top bar
  // =============================================================
  // Painted from the data on every repaint, so a count is never
  // stale and a collection that empties simply leaves the list
  // (ASMR & Immersive did, on 3 December 2026). The page you are on
  // is lit in both.
  var NAV = [
    { href: '#/', label: 'Library', icon: 'ti-grid', on: ['library', 'group', 'game', 'article'] },
    { href: '#/favourites', label: 'Favorites', icon: 'ti-heart', on: ['fav'] },
    { href: '#/live', label: 'Live', icon: 'ti-radio', on: ['live'] },
    { href: '#/capture', label: 'Capture', icon: 'ti-link', on: ['capture'] },
    { href: '#/about', label: 'About', icon: 'ti-info', on: ['about'] }
  ];

  function topNav(state) {
    return NAV.map(function (n) {
      var on = n.on.indexOf(state.route) >= 0;
      return '<a href="' + n.href + '" class="ms-nav__a' + (on ? ' is-on' : '') + '"' +
        (on ? ' aria-current="page"' : '') + '>' + use(n.icon, 18) + '<span>' + n.label + '</span></a>';
    }).join('');
  }

  function sideNav(state) {
    var all = allCards();
    var n = {}, fav = 0, live = 0, q = 0;
    var flagged = LIVE().filter(function (g) { return g.flag; });
    all.forEach(function (d) {
      n[d.tab] = (n[d.tab] || 0) + 1;
      flagged.forEach(function (g) { if (d.tab !== g.key && d[g.flag]) n[g.key] = (n[g.key] || 0) + 1; });
      if (d.fav || d.cat === FAV_CAT) fav++;
      if (d.live) live++;
      if (d.queued) q++;
    });
    var games = global.Vault.list('games').slice().sort(function (a, b) {
      return String(a.title || '').localeCompare(String(b.title || ''));
    });
    var row = function (href, icon, label, count, on) {
      return '<li><a class="ms-side__a' + (on ? ' is-on' : '') + '" href="' + href + '"' +
        (on ? ' aria-current="page"' : '') + '>' + use(icon, 17) + '<span>' + esc(label) + '</span>' +
        '<i>' + count.toLocaleString() + '</i></a></li>';
    };
    return '<a class="ms-side__lib' + (state.route === 'library' ? ' is-on' : '') + '" href="#/"' +
        (state.route === 'library' ? ' aria-current="page"' : '') + '>' + use('ti-grid', 18) +
        '<span>Damula Library</span><i>' + all.length.toLocaleString() + '</i></a>' +
      '<section class="ms-side__sec" aria-labelledby="msSideCol">' +
        '<h2 class="ms-side__h" id="msSideCol">' + use('ti-stack', 17) + 'My Collections</h2>' +
        '<ul>' + LIVE().filter(function (g) { return n[g.key]; }).map(function (g, i, shown) {
          // A line wherever the band changes: under the playlists he
          // keeps coming back to, and above the mood block (Relaxation
          // and the music). Only between rows actually shown.
          var rule = i > 0 && (g.band || '') !== (shown[i - 1].band || '')
            ? '<li class="ms-side__rule" role="separator"></li>' : '';
          return rule + row('#/c/' + g.key, groupIcon(g.key), g.label, n[g.key],
            state.route === 'group' && state.page === g.key);
        }).join('') + '</ul>' +
      '</section>' +
      '<section class="ms-side__sec" aria-labelledby="msSideGames">' +
        '<h2 class="ms-side__h" id="msSideGames">' + use('ti-pad', 17) + 'My Games</h2>' +
        '<ul>' + games.map(function (g) {
          var on = state.route === 'game' && state.gameId === g.id;
          return '<li><a class="ms-side__game' + (on ? ' is-on' : '') + '" href="#/game/' + encodeURIComponent(g.id) + '">' +
            '<span class="ms-side__thumb">' + (g.cover ? '<img src="' + attr(g.cover) + '" alt="" loading="lazy" decoding="async">'
              : use('ti-pad', 14)) + '</span>' +
            '<span>' + esc(g.title || 'Untitled game') + '</span></a></li>';
        }).join('') + '</ul>' +
        '<button type="button" class="ms-side__add" data-act="add-game">' + use('ti-plus', 15) + 'Add a game</button>' +
      '</section>' +
      '<section class="ms-side__sec" aria-labelledby="msSideQuick">' +
        '<h2 class="ms-side__h" id="msSideQuick">' + use('ti-spark', 17) + 'Quick access</h2>' +
        '<ul>' +
          row('#/favourites', 'ti-heart', 'Favorites', fav, state.route === 'fav') +
          row('#/live', 'ti-radio', 'Live Streams', live, state.route === 'live') +
          '<li><button type="button" class="ms-side__a" data-act="tonight">' + use('ti-queue', 17) +
            '<span>Tonight</span><i>' + q + '</i></button></li>' +
        '</ul>' +
      '</section>';
  }

  var entries = function (n) { return n.toLocaleString() + (n === 1 ? ' entry' : ' entries'); };

  // =============================================================
  // §THE JOURNAL WAS REMOVED — 2026-09-03
  // =============================================================
  // `#/journal` was a dated feed of every game's entries, merged
  // across the shelf. It is gone: the route, the nav item, the
  // mosaic tile that advertised it and every link into it.
  //
  // THE ENTRIES THEMSELVES ARE NOT GONE. `record.entries` is
  // untouched on every game, and the game page's fourth column
  // still lists them, still writes them, and now reads the full
  // set in a sheet instead of sending you to a page. Removing a
  // view is not the same as removing what it was a view OF.
  //
  // prettyDate stays because that column still dates its rows.
  function prettyDate(iso) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso || ''))) return String(iso || '');
    var p = iso.split('-');
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]))
      .toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
  }

  // =============================================================
  // §THE HOUSE'S NUMBERS — #/about
  // =============================================================
  // What the old ledger band carried, given a home rather than
  // deleted: the counts, the rating histogram, the queue.
  function viewAbout() {
    var all = allCards();
    var counts = global.Vault.counts();
    var shelves = Object.keys(counts).filter(function (k) { return counts[k] > 0; }).length;
    var starred = all.filter(function (d) { return d.fav; }).length;
    var queued = all.filter(function (d) { return d.queued; });
    var scored = all.filter(function (d) { return d.rating > 0; });
    var buckets = [5, 4, 3, 2, 1].map(function (n) {
      return { n: n, c: scored.filter(function (d) { return Math.round(d.rating) === n; }).length };
    });
    var top = Math.max.apply(null, [1].concat(buckets.map(function (b) { return b.c; })));
    var house = HOUSE();
    var read = function (v, l) { return '<div class="hd-read"><b>' + v + '</b><span>' + l + '</span></div>'; };

    // The hero carries the editable HEADLINE now, and the blurb
    // under it, so all four of `vault:house`'s fields are visible
    // on the one page that edits them. It was the home hero's
    // title until #/ became the Archive.
    return pageHero({
        eyebrow: 'House Damula', title: house.headline, caption: house.blurb
      }) +
      // Moved here from the house page. Words first, then figures:
      // .hd-credo's own padding is tighter than a standard band,
      // so the two stacked do not double a 110px gutter.
      credoBand() +
      '<section class="hd-band hd-night hd-archive hd-about">' +
      '<div class="hd-reads">' +
        read(all.length, 'Entries') + read(shelves, 'Shelves') +
        read(starred, 'Starred') + read(queued.length, 'Tonight') +
      '</div>' +
      '<div class="hd-about__two">' +
        '<div class="hd-panel">' +
          '<h2 class="hd-eyebrow">How you have been scoring things</h2>' +
          '<div class="hd-scale">' + buckets.map(function (b) {
            return '<div class="hd-scale__row"><span>' + '★'.repeat(b.n) + '</span>' +
              '<span class="hd-scale__t"><i style="--w:' + Math.round(b.c / top * 100) + '%"></i></span>' +
              '<b>' + b.c + '</b></div>';
          }).join('') + '</div>' +
          '<p class="hd-note">' + (scored.length ? scored.length + ' of ' + all.length + ' rated'
            : 'Nothing rated yet') + '.</p>' +
        '</div>' +
        '<div class="hd-panel">' +
          '<h2 class="hd-eyebrow">Tonight</h2>' +
          (queued.length
            ? '<ul class="hd-queue">' + queued.slice(0, 8).map(function (d) {
                return '<li><button type="button" data-act="open" data-shelf="' + attr(d.shelf) +
                  '" data-id="' + attr(d.id) + '" data-url="' + attr(d.url) + '">' +
                  esc(d.title) + '</button></li>';
              }).join('') + '</ul>' +
              (queued.length > 8 ? '<p class="hd-note">and ' + (queued.length - 8) + ' more.</p>' : '') +
              '<button type="button" class="hd-link hd-link--quiet" data-act="clearqueue">' +
              'Clear the queue</button>'
            : '<p class="hd-note">Nothing queued. The ＋ on any card puts it here.</p>') +
        '</div>' +
      '</div>' +
      '<div class="hd-panel">' +
        '<h2 class="hd-eyebrow">This page’s words</h2>' +
        '<p class="hd-note">The headline, the credo and the keywords on this page are yours. ' +
        'Nothing here is hard-coded.</p>' +
        '<button type="button" class="hd-link" data-act="edit-house">' + arrow('Edit them') + '</button>' +
      '</div>' +
    '</section>';
  }

  // =============================================================
  // §HOUSE TEXT + FEATURED
  // =============================================================
  // Two small keys under the SAME `vault:` prefix, so the
  // snapshot, export, trash and shrink-guard layers all cover
  // them with no registration change.
  function store(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw == null ? fallback : JSON.parse(raw);
    } catch (e) { return fallback; }
  }

  var HOUSE_DEFAULT = {
    headline: 'Stories worth disappearing into.',
    credo: 'Curated with intention. Kept for a lifetime.',
    blurb: 'A personal archive for the stories, worlds, and ideas that move you. ' +
      'Organize, rediscover, and return to what matters.',
    words: [['Memory', 'Discovery', 'Inspiration'], ['Beauty', 'Depth', 'Meaning']]
  };

  function HOUSE() {
    var h = store('vault:house', null) || {};
    return {
      headline: h.headline || HOUSE_DEFAULT.headline,
      credo: h.credo || HOUSE_DEFAULT.credo,
      blurb: h.blurb || HOUSE_DEFAULT.blurb,
      words: Array.isArray(h.words) && h.words.length ? h.words : HOUSE_DEFAULT.words
    };
  }

  // Nothing featured means the archive picks: highest rated, with
  // a cover, deterministically. A house with an empty frame over
  // the fireplace is worse than one that chose for you.
  function featuredCard() {
    var pin = store('vault:featured', null);
    if (pin && pin.shelf && pin.id) {
      var r = recordOf(pin.shelf, pin.id);
      if (r) return toCard(r, pin.shelf, groupKeyOfCat(r.category));
    }
    var withArt = allCards().filter(function (d) { return d.cover; });
    return byProminence(withArt)[0] || null;
  }

  // =============================================================
  // §THE POOL
  // =============================================================
  function poolFor(state) {
    // ONE pool, filtered — not a pool assembled per tab. A group is
    // a set of CATEGORIES now, and a single category can hold records
    // sitting on several different storage shelves, so walking a tab's
    // shelves would both miss records and show them twice.
    var out = allCards();
    if (state.collection) {
      var want = catName(state.collection);
      out = out.filter(function (d) { return d.cat === want; });
    } else if (state.group && state.group !== 'all') {
      // 'cat:<name>' narrows to ONE category rather than a whole
      // group. Only Music needs it — its five categories are a
      // genuine second level, and the other seven groups are one
      // category each, so a sub-row there would be the same list
      // twice.
      if (state.group.indexOf('cat:') === 0) {
        var one = catName(state.group.slice(4));
        out = out.filter(function (d) { return d.cat === one; });
      } else {
        var set = {};
        shelfOf(state.group).reads.forEach(function (c) { set[c] = 1; });
        out = out.filter(function (d) { return set[d.cat]; });
      }
    }
    var q = String(state.q || '').trim().toLowerCase();
    if (q) {
      out = out.filter(function (d) {
        return (d.title + ' ' + d.creator + ' ' + d.cat + ' ' + d.desc).toLowerCase().indexOf(q) >= 0;
      });
    }
    return sortItems(out, state.sort);
  }

  function sortItems(list, s) {
    if (s === 'new') return list.slice().sort(function (a, b) { return b.made - a.made; });
    if (s === 'az') return list.slice().sort(function (a, b) { return a.title.localeCompare(b.title); });
    if (s === 'rating') return list.slice().sort(function (a, b) {
      return b.rating - a.rating || a.title.localeCompare(b.title);
    });
    if (s === 'opened') return list.slice().sort(function (a, b) { return b.opened - a.opened; });
    return list;
  }

  global.HD = {
    GROUPS: GROUPS, LIVE: LIVE, inGroup: inGroup, TAB_ALIAS: TAB_ALIAS, SHELF_NAME: SHELF_NAME,
    CAT_ALIAS: CAT_ALIAS, catName: catName, GROUP_OF_CAT: GROUP_OF_CAT,
    HOME_SHELF: HOME_SHELF, homeShelf: homeShelf, allCats: allCats,
    groupKeyOfCat: groupKeyOfCat, catCounts: catCounts, countOfGroup: countOfGroup,
    strayCats: strayCats,
    CAT_ORDER: CAT_ORDER, catRank: catRank,
    tabKey: tabKey, shelfOf: shelfOf, readsOf: readsOf,
    toCard: toCard, allCards: allCards, recordOf: recordOf, poolFor: poolFor,
    byProminence: byProminence, sortItems: sortItems,
    sig: sig, use: use, orn: orn, eyebrow: eyebrow, arrow: arrow, card: card,
    groupHead: groupHead, cardGroup: cardGroup, addGameTile: addGameTile, addChannelTile: addChannelTile,
    crewId: crewId, handleOf: handleOf, slotOf: slotOf, gamingSlot: slotOf, SLOTTED: SLOTTED, slotOfTab: slotOfTab, tabOfSlot: tabOfSlot, chanLabel: chanLabel,
    ytId: ytId, bigArt: bigArt, artImg: artImg, shownUrl: shownUrl, yearOf: yearOf,
    classifyKind: classifyKind, fmtOf: fmtOf, shortCat: shortCat, catLook: catLook, groupIcon: groupIcon,
    prettyDate: prettyDate, pageHero: pageHero, neonHero: neonHero,
    store: store, HOUSE: HOUSE, HOUSE_DEFAULT: HOUSE_DEFAULT, featuredCard: featuredCard,
    credoBand: credoBand, viewAbout: viewAbout, urlParts: urlParts,
    FAV_CAT: FAV_CAT, pageOf: pageOf, pageParts: pageParts, viewPage: viewPage,
    topNav: topNav, sideNav: sideNav
  };
})(window);
