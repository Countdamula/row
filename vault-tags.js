// =============================================================
// vault-tags.js — what each entry is ABOUT, read off its words.
//
//   window.HDTags
//
// The glowing pill row under every hero (All / Sleep / Focus /
// Rain …) and the badge on a card both come from here. Nothing is
// stored: a tag is a pattern matched against the title, the
// creator, the notes and the category, so a new entry is tagged
// the moment it exists and a tag nobody uses simply never shows.
//
// THIS IS THE FILE MEANT TO BE EDITED. A row is
//
//   [key, label, icon, tone, pattern]
//
// `icon` names a symbol in vault.html's sprite (ti-*); `tone` is one
// of the four neon tones — violet, magenta, teal, indigo — so a row
// of pills stays inside the palette whatever it holds. Order is the
// tie-break and the badge's preference: earlier wins.
// =============================================================

(function (global) {
  'use strict';

  var TAGS = [
    ['sleep',    'Sleep',          'moon',     'indigo',  /\bsleep|insomnia|bed ?time|night owls?|fall asleep|dreamy|lullab/i],
    ['focus',    'Focus',          'target',   'teal',    /focus|study|deep work|productiv|concentrat|\badhd\b|gamma|beta waves/i],
    ['calm',     'Anxiety Relief', 'lotus',    'magenta', /anxiety|stress|cortisol|overthinking|healing|calm\b|calm your|let go/i],
    ['lofi',     'Lo-Fi',          'vinyl',    'violet',  /lo-?fi|chillhop|beats to (relax|study|chill)/i],
    ['rain',     'Rain',           'rain',     'teal',    /\brain(y|fall)?\b|storm|thunder/i],
    ['ambient',  'Ambient',        'spark',    'indigo',  /ambien(t|ce)|soundscape|atmospher|lounge|chillout/i],
    ['8d',       '8D Audio',       'phones',   'magenta', /\b8d\b|3d triggers|spatial audio/i],
    ['binaural', 'Binaural',       'rings',    'teal',    /binaural|solfeggio|\d{2,4} ?hz\b|frequenc|brainwave|theta|delta waves|neural|sound bath|sound therapy/i],
    ['tapping',  'Tapping',        'tap',      'teal',    /tapping|scratch|ear clean|triggers|no talking|\bmic\b(?! content)/i],
    ['whisper',  'Whisper',        'whisper',  'violet',  /whisper|soft ?spoken|tingl|\basmr\b/i],
    ['roleplay', 'Roleplay',       'heart',    'magenta', /roleplay|\brp\b|girlfriend|boyfriend|friends to lovers|comfort|mommy|older women|best friend|lovers/i],
    ['anime',    'Anime',          'sakura',   'magenta', /anime|dandadan|manga|ghibli|puppycat|otaku/i],
    ['gaming',   'Gaming',         'pad',      'teal',    /\bgam(e|es|ing|er)\b|minecraft|zelda|pok[eé]mon|playthrough|let'?s play|speedrun|elden|skyrim|pixel|nintendo|xbox|playstation|walkthrough/i],
    ['halo',     'Halo',           'pad',      'teal',    /\bhalo\b/i],
    ['amongus',  'Among Us',       'pad',      'magenta', /among us|impostor|imposter|venting|proximity/i],
    ['souls',    'Elden Ring',     'castle',   'indigo',  /elden|fromsoftware|seamless co-?op|souls ?like|dark souls/i],
    ['multi',    'Multiplayer',    'pad',      'violet',  /custom games|multiplayer|public match|lobby|co-?op|with friends|\bmatch\b/i],
    ['prank',    'Pranks',         'spark',    'magenta', /prank|challenge|snuck|we get caught|do not try/i],
    ['horror',   'Horror',         'eye',      'magenta', /horror|scary|creepy|haunt|paranormal|ghost|terrif|nightmare|disturbing|spooky|unsettling/i],
    ['pasta',    'Creepypasta',    'book',     'indigo',  /creepypasta|nosleep|no sleep|reddit stor/i],
    ['crime',    'True Crime',     'search',   'magenta', /true crime|murder|killer|unsolved|cold case|missing|disappear|crime/i],
    ['rnb',      'R&B',            'note',     'magenta', /r&b|\brnb\b|\bsoul\b|neo-?soul/i],
    ['hiphop',   'Hip-Hop',        'note',     'violet',  /hip ?hop|\brap\b|boom ?bap|trap\b/i],
    ['edm',      'EDM',            'bolt',     'violet',  /\bedm\b|techno|trance|dubstep|synthwave|\bbass\b|\brave\b|electronic|house music|deep house|\bedc\b|\bdj\b/i],
    ['fantasy',  'Fantasy',        'castle',   'teal',    /fantasy|tavern|medieval|celtic|elven|dungeon|\bbard|dragon|witcher/i],
    ['gothic',   'Gothic',         'moon',     'magenta', /gothic|vampire|dark academia|victorian|witch|halloween|requiem|romance/i],
    ['cozy',     'Cozy',           'leaf',     'violet',  /cozy|cosy|autumn|\bfall\b|pumpkin|cabin|fireplace|winter|christmas|caf[eé]/i],
    ['night',    'Late Night',     'moon',     'indigo',  /\b(late )?night\b|midnight|\b3 ?am\b|\blate\b|nocturn|after dark/i],
    ['meditate', 'Meditation',     'lotus',    'teal',    /meditat|mindful|guided|yoga|breath/i],
    ['vlog',     'Vlog',           'camera',   'teal',    /vlog|day in (my|the) life|routine|come with me|living (in|alone)|travel|vanlife|camping|road ?trip|overnight/i],
    ['podcast',  'Podcast',        'mic',      'violet',  /podcast|episode|\bep\.? ?\d|interview|conversation/i],
    ['learn',    'Learning',       'book',     'teal',    /learn|explain|history|science|how to|guide|tutorial|documentar|lesson/i],
    ['business', 'Business',       'target',   'indigo',  /business|money|entrepreneur|marketing|startup|financ|\binvest(ing|ment|or)s?\b/i],
    ['writing',  'Writing',        'pen',      'violet',  /writ(ing|er)|author|novel|story ?telling|publish/i],
    ['photo',    'Photo & Film',   'camera',   'indigo',  /photo|camera|filmmak|videograph|cinemat|lens/i],
    ['compil',   'Compilations',   'stack',    'indigo',  /compilation|\btop \d+|\d+ (scary|creepy|true|disturbing)/i],
    ['comedy',   'Comedy',         'spark',    'magenta', /funny|comedy|meme|laugh|sketch/i]
  ];

  var BY_KEY = {};
  TAGS.forEach(function (t) { BY_KEY[t[0]] = { key: t[0], label: t[1], icon: t[2], tone: t[3], re: t[4] }; });
  // A flag, not a pattern: the record says it streams.
  BY_KEY.live = { key: 'live', label: 'Live', icon: 'dot', tone: 'magenta', re: null };

  // Memoised per record VERSION, so four hundred cards re-tag only
  // what changed since the last paint.
  var memo = {};
  function tagsOf(d) {
    var k = d.shelf + '|' + d.id + '|' + (d.updated || 0) + '|' + d.title + '|' + d.cat;
    if (memo[k]) return memo[k];
    var text = [d.title, d.creator, d.desc].join(' • ');
    var out = [];
    TAGS.forEach(function (t) { if (t[4].test(text)) out.push(t[0]); });
    if (d.live) out.unshift('live');
    return (memo[k] = out);
  }

  // THE PILLS FOR A PAGE. Only tags that turn up at least twice, and
  // never one that every entry on the page carries — a pill that
  // filters nothing out is decoration. Most common first, capped so
  // the row stays one glance long.
  function pageTags(items, cap) {
    var n = {};
    items.forEach(function (d) { tagsOf(d).forEach(function (k) { n[k] = (n[k] || 0) + 1; }); });
    var order = Object.keys(BY_KEY);
    return Object.keys(n)
      .filter(function (k) { return n[k] >= 2 && n[k] < items.length; })
      .sort(function (a, b) { return n[b] - n[a] || order.indexOf(a) - order.indexOf(b); })
      .slice(0, cap || 10)
      .map(function (k) { return Object.assign({ n: n[k] }, BY_KEY[k]); });
  }

  // A page the vocabulary says little about — Podcasts, Scary Videos —
  // still has creators it returns to. Those top the row up, on the
  // same two rules: at least twice, and never every entry.
  function pageCreators(items, cap) {
    var n = {};
    items.forEach(function (d) { if (d.creator) n[d.creator] = (n[d.creator] || 0) + 1; });
    return Object.keys(n)
      .filter(function (c) { return n[c] >= 2 && n[c] < items.length; })
      .sort(function (a, b) { return n[b] - n[a] || a.localeCompare(b); })
      .slice(0, cap || 4)
      .map(function (c) { return { key: 'by:' + c, label: c, icon: 'person', tone: 'indigo', n: n[c], creator: c }; });
  }

  function has(d, key) {
    if (key.indexOf('by:') === 0) return d.creator === key.slice(3);
    return tagsOf(d).indexOf(key) >= 0;
  }

  // The first tag on a record that says something the page does not
  // already say. `skip` is a set of keys the page is made of.
  function topTag(d, skip) {
    var all = tagsOf(d);
    for (var i = 0; i < all.length; i++) {
      if (all[i] === 'live') continue;
      if (!skip || !skip[all[i]]) return BY_KEY[all[i]];
    }
    return null;
  }

  global.HDTags = {
    TAGS: TAGS, BY_KEY: BY_KEY, tagsOf: tagsOf, pageTags: pageTags,
    pageCreators: pageCreators, has: has, topTag: topTag
  };
})(window);
