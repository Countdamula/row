// =============================================================
// palaestra-data.js — data layer for FITNESS STUDIO
// (palaestra.html + palaestra-workout.html).
//
// Built as "The Palaestra" — the Greek training ground attached to the
// gymnasium, the counterpart to this app's Athenaeum — and renamed on
// 2026-08-21. DISPLAY NAME ONLY: the filenames, the `pal:` prefix, the
// appKey 'palaestra' and window.Pal are all unchanged, so no stored
// record and no bookmark moved.
//
// It was built as a PARALLEL page alongside two that already existed:
//
//   - index.html's embedded fitness tab  → `fitness:`  prefix
//   - fitnessstudio.html                 → `fitstudio:` prefix
//
// The second was deleted in the 2026-08-21 tidy-up and the first lost
// its nav link in the same pass; both are otherwise untouched on disk,
// and their keys are still readable by importPrograms(). Everything here
// is `pal:`-prefixed, so one
//   initCloudSync({ appKey: 'palaestra', syncedPrefixes: ['pal:'] })
// call per page covers the whole namespace — no per-key wiring. The
// ONLY contact with the older pages is importPrograms() below, which
// READS `fitstudio:templates` / `fitness:templates` / `fitness:
// equipment` straight out of localStorage and never writes to them —
// the same "read another page's storage directly, never call its
// sync, never write back" precedent as fitnessstudio-data.js's own
// importExercisesFromOtherFitnessStudios() and topbar.js's
// buildLearningTopicItems().
//
// WHAT IS STORED AND WHAT IS DERIVED
// Streaks, the weekly scorecard, volume-per-muscle, step averages,
// PR history and the bodyweight progress bar are all pure functions
// over pal:sessions + pal:days + pal:body. None of them is written
// to storage. A stored copy of a computed number is how two figures
// on the same screen end up disagreeing after one is recalculated
// and the other isn't.
//
// MEDIA IS NEVER BASE64 IN A SYNCED KEY. Photos are compressed and
// then handed to PhotoStore.upload(); videos go up as a raw Blob.
// Until the hosted URL comes back the record holds an object URL
// marked sessionOnly, which is dropped on write. A base64 video in
// a `pal:` key would push a multi-megabyte string into the Supabase
// row on every save.
// =============================================================

(function (global) {
  'use strict';

  // ============================================================
  // STORAGE
  // ============================================================
  function storeGet(key) {
    try { var raw = localStorage.getItem(key); return raw == null ? null : JSON.parse(raw); }
    catch (e) { return null; }
  }
  function storeSet(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      try { global.dispatchEvent(new CustomEvent('pal:save', { detail: { key: key, ok: true } })); } catch (e2) {}
      return true;
    } catch (e) {
      try { global.dispatchEvent(new CustomEvent('pal:save', { detail: { key: key, ok: false, error: e } })); } catch (e2) {}
      return false;
    }
  }
  // Reads another page's key without ever writing it. Used only by
  // importPrograms().
  function foreignGet(key) {
    try { var raw = localStorage.getItem(key); return raw == null ? null : JSON.parse(raw); }
    catch (e) { return null; }
  }
  function uid(prefix) {
    return (prefix || 'pal') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  }
  function str(v, max) { return String(v == null ? '' : v).slice(0, max == null ? 400 : max); }
  // A PHOTOGRAPH FIELD. Ported from larder-data.js, 2026-12-13. The
  // picker saves the compressed data: URL FIRST and swaps in the hosted
  // link when PhotoStore answers, matching the stored value against the
  // full data URL. str(v, 2000) cut that local copy to a fragment at the
  // save step — a broken image, and a swap that could never match, so
  // the fragment stayed forever. A data URL is kept whole up to 2MB and
  // DROPPED above that, never truncated; a hosted link is capped as before.
  var DATA_PHOTO_CAP = 2000000;
  function photoUrl(v, max) {
    var s = v == null ? '' : String(v);
    if (s.indexOf('data:image/') === 0) return s.length <= DATA_PHOTO_CAP && !isCutPhoto(s) ? s : '';
    return s.slice(0, max || 2000);
  }
  // THE OLD BUG'S FINGERPRINT. Before the fix above, every photo saved
  // here was cut to EXACTLY 2000 characters: 25 of Damian's, 24 Aug–6 Sep
  // 2026, all unreadable and all removed from the row on 2026-12-13. This
  // drops that shape on any re-save, so an old copy pushed from a device
  // that never pulled the clean row cannot bring them back. It matches
  // only a 2000-char data URL that is NOT a whole image (base64 cut mid-
  // group, or a JPEG / PNG without its end marker) — a real photo that
  // happens to be 2000 characters long is kept.
  var B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  function b64Tail(p) {
    // The last whole 4-char group, decoded: up to 3 bytes.
    var g = p.slice(-4), pad = (g.match(/=+$/) || [''])[0].length, n = 0;
    for (var i = 0; i < 4; i++) {
      var c = g.charAt(i) === '=' ? 0 : B64.indexOf(g.charAt(i));
      if (c < 0) return null;
      n = n * 64 + c;
    }
    var bytes = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    return bytes.slice(0, 3 - pad);
  }
  function isCutPhoto(s) {
    if (s.length !== 2000) return false;
    var comma = s.indexOf(',');
    if (comma < 0 || s.slice(0, comma).indexOf(';base64') === -1) return false;
    var p = s.slice(comma + 1);
    if (p.length % 4 !== 0) return true;
    var tail = b64Tail(p);
    if (!tail || !tail.length) return true;
    var last = tail[tail.length - 1], prev = tail.length > 1 ? tail[tail.length - 2] : -1;
    if (s.indexOf('data:image/jpeg') === 0 || s.indexOf('data:image/jpg') === 0) return !(prev === 0xFF && last === 0xD9);
    if (s.indexOf('data:image/png') === 0) return last !== 0x82;   // IEND's CRC ends AE 42 60 82
    return false;
  }
  function num(v, dflt) {
    var n = typeof v === 'number' ? v : parseFloat(v);
    return isFinite(n) ? n : (dflt || 0);
  }
  function clamp(n, lo, hi) { return n < lo ? lo : (n > hi ? hi : n); }

  var KEYS = {
    settings:  'pal:settings',
    exercises: 'pal:exercises',
    templates: 'pal:templates',
    sessions:  'pal:sessions',
    schedule:  'pal:schedule',
    days:      'pal:days',
    body:      'pal:body',
    notes:     'pal:notes',
    goals:     'pal:goals',
    live:      'pal:live',
    seeded:    'pal:seeded',
    // Synced deliberately: the offer is answered once, on whichever device
    // sees it first, and the others should not ask again.
    swept:     'pal:orphanSwept',
    imported:  'pal:importedAt',
    // Which effort level was chosen for a given date: { 'YYYY-MM-DD': 'low' }.
    // ONE key, an object, trimmed on write — same shape and the same reason
    // as pal:days.
    levels:    'pal:levels',
    // One-shot migration flags. Synced deliberately: a migration answered on
    // one device must not run again on the next.
    schedMigrated: 'pal:scheduleMigrated',
    // The training week itself was replaced, not edited — see §PROGRAM RESET.
    programReset: 'pal:programReset',
    // GOJO's own done-marker. pal:programReset is left saying
    // 'supersets-2026-08-25' ON PURPOSE: that is the value under which the
    // code deployed before 2026-12-13 believes its reset already ran, so an
    // old copy of the page (a cached tab, an old checkout) can never put
    // HIGH/MID/LOW back over GOJO.
    gojoReset: 'pal:gojoReset',
    programsAt:    'pal:programsInstalledAt',
    // How routines are FILED, and what the studio calls itself. Both
    // sit under the existing `pal:` prefix, and initCloudSync is
    // called with syncedPrefixes: ['pal:'] rather than a key list, so
    // they ride the existing row with no sync change at all.
    groups:    'pal:groups',
    house:     'pal:house',
    // PROJECT GOJO's three settings — start date, Intro/Full, rounds.
    gojo:      'pal:gojo'
  };

  // ============================================================
  // DATES — all local, never UTC.
  //
  // toISOString() converts to UTC first, so at 21:00 in Berlin it
  // already reads tomorrow. A page whose whole job is "what did you
  // do today" cannot use it, and it silently mislabels which Monday
  // a week starts on. Verbatim from chrysalis-data.js, same reason.
  // ============================================================
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function localISO(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function today() { return localISO(new Date()); }
  function parseISO(s) {
    var d = new Date(String(s) + 'T00:00:00');
    return isNaN(d) ? null : d;
  }
  function addDays(dateStr, n) {
    var d = parseISO(dateStr); if (!d) return dateStr;
    return localISO(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n));
  }
  function mondayOf(dateStr) {
    var d = parseISO(dateStr); if (!d) return '';
    var day = (d.getDay() + 6) % 7;                 // Monday = 0
    return localISO(new Date(d.getFullYear(), d.getMonth(), d.getDate() - day));
  }
  // A stable integer per calendar day, built through Date.UTC from the
  // date PARTS, so a daylight-saving shift can never make two days
  // share a number or skip one.
  function dayNumber(dateStr) {
    var p = String(dateStr || today()).split('-');
    var n = Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    return isNaN(n) ? 0 : Math.floor(n / 86400000);
  }
  function daysBetween(a, b) { return dayNumber(b) - dayNumber(a); }

  var WEEKDAYS = [
    { key: 'mon', label: 'Monday', short: 'Mon' },
    { key: 'tue', label: 'Tuesday', short: 'Tue' },
    { key: 'wed', label: 'Wednesday', short: 'Wed' },
    { key: 'thu', label: 'Thursday', short: 'Thu' },
    { key: 'fri', label: 'Friday', short: 'Fri' },
    { key: 'sat', label: 'Saturday', short: 'Sat' },
    { key: 'sun', label: 'Sunday', short: 'Sun' }
  ];
  function weekdayKey(dateStr) {
    var d = parseISO(dateStr); if (!d) return 'mon';
    return WEEKDAYS[(d.getDay() + 6) % 7].key;
  }
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
                'July', 'August', 'September', 'October', 'November', 'December'];
  function prettyDate(dateStr) {
    var d = parseISO(dateStr); if (!d) return String(dateStr || '');
    return MONTHS[d.getMonth()].slice(0, 3) + ' ' + d.getDate();
  }
  function prettyLong(dateStr) {
    var d = parseISO(dateStr); if (!d) return String(dateStr || '');
    return WEEKDAYS[(d.getDay() + 6) % 7].label + ', ' + MONTHS[d.getMonth()] + ' ' + d.getDate();
  }

  // ============================================================
  // CONSTANTS
  // ============================================================
  // A workout TYPE is what you call the session. Its LANE is what the
  // calendar colours it by, so nine types collapse into four colours
  // and the month grid stays readable.
  var TYPES = [
    { key: 'Push',      lane: 'strength' },
    { key: 'Pull',      lane: 'strength' },
    { key: 'Legs',      lane: 'strength' },
    { key: 'Upper',     lane: 'strength' },
    { key: 'Lower',     lane: 'strength' },
    { key: 'Full Body', lane: 'strength' },
    { key: 'Cardio',    lane: 'cardio'   },
    { key: 'Mobility',  lane: 'mobility' },
    { key: 'Custom',    lane: 'strength' },
    { key: 'Rest',      lane: 'rest'     }
  ];
  var TYPE_KEYS = TYPES.map(function (t) { return t.key; });
  var DAY_KEYS = WEEKDAYS.map(function (w) { return w.key; });
  function laneOf(type) {
    for (var i = 0; i < TYPES.length; i++) if (TYPES[i].key === type) return TYPES[i].lane;
    return 'strength';
  }

  var MUSCLES = ['Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps', 'Legs',
                 'Glutes', 'Core', 'Forearms', 'Calves', 'Cardio', 'Full Body'];
  var EQUIPMENT = ['Barbell', 'Dumbbell', 'Machine', 'Cable', 'Bodyweight',
                   'Kettlebell', 'Band', 'Bench', 'Treadmill', 'Bike', 'Rower',
                   // Added for the HIGH/MID/LOW programs. `equipment` is a free
                   // string on the record; this list is only what the picker
                   // offers, so adding to it cannot invalidate anything stored.
                   'Rings', 'Pull-up Bar', 'Jump Rope', 'Mat', 'Wall', 'None',
                   'Other'];
  var REST_PRESETS = [30, 45, 60, 75, 90, 120, 180];

  // ============================================================
  // EFFORT LEVELS
  //
  // MID and LOW are NOT failed versions of HIGH. They are programmed
  // options, and the app has to say so everywhere it offers them — a
  // schedule that greys out the short session, or a streak that breaks on
  // one, has quietly turned "which version am I capable of today" back into
  // "am I working out today", which is the question this whole scheme
  // exists to stop asking.
  //
  // Nothing derived may penalise a level. dayFollowedPlan() counts any
  // chosen level as following the plan; see §STREAKS.
  // ============================================================
  var LEVELS = [
    { key: 'high', label: 'HIGH', title: 'Progress Day',  mins: '55–75 min',
      blurb: 'The full session. Push progression — add reps or weight where the top of the range is clean.',
      when: 'Energy, sleep, motivation and time are all good.', dot: '🟢' },
    { key: 'mid',  label: 'MID',  title: 'Maintenance',   mins: '30–45 min',
      blurb: 'Keeps the highest-return exercises and cuts accessory volume and conditioning.',
      when: 'Tired, busy, mediocre sleep — but functional.', dot: '🟡' },
    { key: 'low',  label: 'LOW',  title: 'Consistency',   mins: '10–20 min',
      blurb: 'The minimum effective dose: the important movement patterns, some blood moving, then leave.',
      when: 'Exhausted, stressed, very short on time.', dot: '🔴' }
  ];
  var LEVEL_KEYS = LEVELS.map(function (l) { return l.key; });
  function levelInfo(key) {
    for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].key === key) return LEVELS[i];
    return LEVELS[0];
  }

  // ============================================================
  // §GROUPS — how routines are FILED, and it is DATA
  //
  // A routine's shelf used to be its `type`, and `type` is a frozen
  // ten: Push, Pull, Legs, Upper, Lower, Full Body, Cardio,
  // Mobility, Custom, Rest. You could not add "Deload", rename
  // "Custom" to "Garage days", or put the two Saturday sessions
  // next to each other, because the filing system was a constant in
  // this file.
  //
  // TYPE AND GROUP COME APART HERE, and that is the whole idea.
  //   type  — what the session IS. laneOf() reads it, and the lane
  //           drives rest defaults, estimatedDuration() and the four
  //           colours the week is drawn in. It stays frozen, because
  //           every logged session carries a copy of it and a lane
  //           that changed meaning would rewrite history.
  //   group — where the routine is FILED. Editable on anything, any
  //           time: rename it, recolour it, reorder it, add one,
  //           delete one.
  // So "Wednesday Recovery" can be typed Mobility and filed under
  // "Days that don't feel like training", next to a walk.
  //
  // NOTHING MIGRATES. The seed uses ten ids derived from the ten
  // type keys, and a routine with no groupId falls back to
  // GROUP_FOR_TYPE[type] — not to the catch-all — so a library
  // written before this existed files itself exactly where it did
  // yesterday. That fallback IS the upgrade path; get it wrong and
  // every routine on the phone lands in Custom on first load and
  // reads as though the filing had been thrown away.
  // ============================================================

  // THE PALETTE A GROUP CAN BE GIVEN. Eighteen values, and not one
  // of them is a chosen colour: they are sampled band by band out of
  // this studio's own hero photograph — the baroque staircase, its
  // candles, its marble figure, its painted ceiling and the cold
  // daylight coming through the window behind it. A group picks from
  // these rather than from a free colour wheel, because every one of
  // them clears 3:1 on the ground and a free picker is how a group
  // ends up invisible.
  var GROUP_HUES = [
    { hue: '#d8cdb8', name: 'Marble' },      { hue: '#c6b9a2', name: 'Figure' },
    { hue: '#e3ae6b', name: 'Candle' },      { hue: '#d09a55', name: 'Lantern' },
    { hue: '#c08a4a', name: 'Gilding' },     { hue: '#a8763f', name: 'Old brass' },
    { hue: '#8d6338', name: 'Deep bronze' }, { hue: '#b8795f', name: 'Ember' },
    { hue: '#a2604d', name: 'Terracotta' },  { hue: '#7d5a46', name: 'Walnut' },
    { hue: '#b7bcbe', name: 'Daylight' },    { hue: '#9aa5a8', name: 'Cold window' },
    { hue: '#7f9089', name: 'Ceiling green' },{ hue: '#94a08f', name: 'Verdigris' },
    { hue: '#a9a091', name: 'Cool stone' },  { hue: '#8b8172', name: 'Balustrade' },
    { hue: '#6f6558', name: 'Ground' },      { hue: '#b09a86', name: 'Plaster' }
  ];

  // The id every unresolved group falls back to. `custom` is this
  // studio's own catch-all — it is already where a hand-built
  // routine lands — and it is protected: it cannot be deleted and it
  // is re-seeded if it goes missing, because something has to catch
  // a routine whose group was deleted on another device this one has
  // not heard from yet.
  var FALLBACK_GROUP = 'custom';

  // THE TEN THIS STUDIO HAS ALWAYS HAD, in their original order and
  // under ids derived from the type keys. This is a SEED, not a
  // constant: it is written to pal:groups once and never consulted
  // again.
  var GROUP_SEED = [
    { id: 'push',      label: 'Push',      hue: '#e3ae6b' },
    { id: 'pull',      label: 'Pull',      hue: '#9aa5a8' },
    { id: 'legs',      label: 'Legs',      hue: '#7f9089' },
    { id: 'upper',     label: 'Upper',     hue: '#d09a55' },
    { id: 'lower',     label: 'Lower',     hue: '#94a08f' },
    { id: 'full-body', label: 'Full Body', hue: '#c6b9a2' },
    { id: 'cardio',    label: 'Cardio',    hue: '#a2604d' },
    { id: 'mobility',  label: 'Mobility',  hue: '#b7bcbe' },
    { id: 'custom',    label: 'Custom',    hue: '#a9a091' },
    { id: 'rest',      label: 'Rest',      hue: '#6f6558' }
  ];

  // WHERE A ROUTINE WITH NO groupId GOES. Keyed by the type it
  // already carries, which is what filed it before this existed.
  // Read by templateModel() and by everything that groups the
  // library, so a routine written yesterday files itself today
  // exactly where it always did.
  var GROUP_FOR_TYPE = {
    'Push': 'push', 'Pull': 'pull', 'Legs': 'legs', 'Upper': 'upper',
    'Lower': 'lower', 'Full Body': 'full-body', 'Cardio': 'cardio',
    'Mobility': 'mobility', 'Custom': 'custom', 'Rest': 'rest'
  };

  function arrOf(v) { return Array.isArray(v) ? v : []; }
  function stripControl(s) {
    return String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]/g, ' ').trim();
  }
  function byOrder(a, b) { return (a.order || 0) - (b.order || 0); }

  function slugId(label, taken) {
    var base = String(label || '').toLowerCase().replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+/, '').replace(/-+$/, '').slice(0, 32) || 'group';
    var id = base, n = 2;
    while (taken && taken.indexOf(id) !== -1) id = base + '-' + (n++);
    return id;
  }

  function groupModel(d) {
    d = d || {};
    return {
      id: str(d.id, 60) || slugId(d.label),
      label: stripControl(d.label == null ? 'Untitled group' : d.label).slice(0, 40) || 'Untitled group',
      hue: /^#[0-9a-fA-F]{6}$/.test(d.hue) ? d.hue : GROUP_HUES[0].hue,
      order: d.order == null ? 0 : Math.round(num(d.order, 0)),
      createdAt: Math.round(num(d.createdAt, Date.now())),
      updatedAt: d.updatedAt == null ? 0 : Math.round(num(d.updatedAt, 0))
    };
  }

  function seedGroupList(parsed) {
    var out = arrOf(parsed).map(groupModel), i, hasFallback = false;
    if (!out.length) {
      out = GROUP_SEED.map(function (g, n) {
        return groupModel({ id: g.id, label: g.label, hue: g.hue, order: n });
      });
    }
    for (i = 0; i < out.length; i++) if (out[i].id === FALLBACK_GROUP) hasFallback = true;
    if (!hasFallback) {
      out.push(groupModel({ id: FALLBACK_GROUP, label: 'Custom', hue: '#a9a091', order: 9999 }));
    }
    return out.sort(byOrder);
  }

  // CACHED ON THE RAW STRING, and that is load-bearing rather than a
  // micro-optimisation. groupById() is called once per card and once
  // per schedule row on every paint: with no cache that is a
  // JSON.parse per routine on every keystroke of a filter.
  //
  // Keying the cache on the raw localStorage string rather than on a
  // dirty flag is what makes it correct under EVERY writer — this
  // file, a cloud pull applying straight through sync.js's
  // localStorage patch, or another tab — because the string IS the
  // source of truth and a dirty flag set in here would never hear
  // about the other two.
  var gRaw = null, gVal = null;

  function groups() {
    var raw = null;
    try { raw = localStorage.getItem(KEYS.groups); } catch (e) {}
    if (raw !== null && raw === gRaw && gVal) return gVal;
    var parsed = null;
    try { parsed = raw == null ? null : JSON.parse(raw); } catch (e) {}
    gVal = seedGroupList(parsed);
    gRaw = raw;
    return gVal;
  }

  // Writes the seed out the first time anything asks, so the Settings
  // panel and the routine editor's select edit something real rather
  // than a list that exists only in memory. Called once from boot,
  // AFTER the cloud has had its say — same rule as seeding.
  function ensureGroups() {
    var raw = null;
    try { raw = localStorage.getItem(KEYS.groups); } catch (e) {}
    var parsed = null;
    try { parsed = raw == null ? null : JSON.parse(raw); } catch (e) {}
    var seeded = seedGroupList(parsed);
    if (!Array.isArray(parsed) || parsed.length !== seeded.length) {
      storeSet(KEYS.groups, seeded);
      gRaw = null;
    }
    return groups();
  }

  // THE FALLBACK IS EXPLICIT. Look up the id, then the catch-all BY
  // ID, then whatever is last — so a routine pointing at a group
  // deleted on another device renders as Custom rather than as a
  // blank pill. Never `all[all.length - 1]` alone: that relies on the
  // catch-all being last, which is true of a frozen constant and
  // false the moment a group can be reordered.
  function groupById(id) {
    var all = groups(), i;
    for (i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    for (i = 0; i < all.length; i++) if (all[i].id === FALLBACK_GROUP) return all[i];
    return all[all.length - 1] || { id: FALLBACK_GROUP, label: 'Custom', hue: '#a9a091', order: 0 };
  }

  // What a model stores. An id is kept VERBATIM whenever the caller
  // supplied one, including one that names no group here yet:
  // resolving it to the catch-all at write time would quietly re-file
  // every routine whose group has not arrived from another device.
  // Resolution for DISPLAY happens in groupById(); this only fills in
  // the blank, and it fills it from the TYPE.
  function groupIdFor(v, type) {
    return str(v, 60) || GROUP_FOR_TYPE[type] || FALLBACK_GROUP;
  }

  // WHAT GROUP A ROUTINE IS IN. Every reader asks this and none of
  // them touches t.groupId, because makeCollection's list() and get()
  // return the RAW stored objects — no model runs on read. A routine
  // saved before groups existed therefore carries no groupId at all
  // until something next writes it, and reading the field directly
  // would file it nowhere. Resolving from the TYPE here is what makes
  // the upgrade invisible.
  function templateGroup(t) {
    return groupIdFor(t && t.groupId, t && t.type);
  }

  function addGroup(label, hue) {
    var all = groups(), max = 0;
    var taken = all.map(function (g) { return g.id; });
    all.forEach(function (g) { if ((g.order || 0) > max) max = g.order || 0; });
    var rec = groupModel({ id: slugId(label, taken), label: label, hue: hue, order: max + 1 });
    storeSet(KEYS.groups, all.concat([rec]));
    gRaw = null;
    return rec;
  }

  function updateGroup(id, patch) {
    var all = groups().slice(), idx = -1, i, k;
    for (i = 0; i < all.length; i++) if (all[i].id === id) { idx = i; break; }
    if (idx < 0) return null;
    var merged = {};
    for (k in all[idx]) merged[k] = all[idx][k];
    for (k in (patch || {})) merged[k] = patch[k];
    merged.id = id;                  // an id is never edited: routines point at it
    merged.updatedAt = Date.now();
    all[idx] = groupModel(merged);
    storeSet(KEYS.groups, all);
    gRaw = null;
    return all[idx];
  }

  function reorderGroups(ids) {
    var all = groups(), by = {}, out = [];
    all.forEach(function (g) { by[g.id] = g; });
    function push(g) {
      out.push(groupModel({ id: g.id, label: g.label, hue: g.hue, order: out.length,
                            createdAt: g.createdAt, updatedAt: g.updatedAt }));
    }
    arrOf(ids).forEach(function (id) { if (by[id]) { push(by[id]); delete by[id]; } });
    // Anything the caller did not name keeps its place at the end
    // rather than being dropped. A reorder is not a delete, and a
    // drag handler that misses a row must not be able to destroy it.
    Object.keys(by).forEach(function (id) { push(by[id]); });
    storeSet(KEYS.groups, out);
    gRaw = null;
    return out;
  }

  // DELETING A GROUP RE-FILES EVERYTHING IN IT FIRST. Nothing is ever
  // silently un-filed. Only routines carry a group — exercises are
  // filed by MUSCLE, which is a different axis and deliberately not
  // this one — so Templates is the whole sweep.
  function removeGroup(id, moveTo) {
    if (id === FALLBACK_GROUP) return { ok: false, reason: 'protected' };
    var all = groups(), found = false, destOk = false, i;
    for (i = 0; i < all.length; i++) {
      if (all[i].id === id) found = true;
      if (all[i].id === moveTo) destOk = true;
    }
    if (!found) return { ok: false, reason: 'missing' };
    var dest = (destOk && moveTo !== id) ? moveTo : FALLBACK_GROUP;

    var moved = 0;
    Templates.list().forEach(function (t) {
      if (templateGroup(t) === id) {
        Templates.update(t.id, { groupId: dest });
        moved++;
      }
    });

    storeSet(KEYS.groups, all.filter(function (g) { return g.id !== id; }));
    gRaw = null;
    return { ok: true, moved: moved, dest: dest };
  }

  // How many routines each group holds. The group bar, the Settings
  // panel and the delete confirmation all ask, and a confirmation
  // that under-reports what it is about to move is worse than none.
  function groupCounts() {
    var counts = {};
    Templates.list().forEach(function (t) {
      var g = templateGroup(t);
      counts[g] = (counts[g] || 0) + 1;
    });
    return counts;
  }

  // Not every prescription is a number of reps. Jump rope is five minutes,
  // a wall sit is forty-five seconds, an L-sit is "as long as you can", and
  // a split squat is ten PER LEG. Storing all of those as repMin/repMax and
  // hoping the reader remembers which is which is how "3 × 45" ends up
  // meaning three sets of forty-five repetitions.
  var UNITS = ['reps', 'sec', 'min', 'max'];

  // ============================================================
  // MEDIA
  //
  // sessionOnly means "this URL is an object URL for a file still
  // uploading" — it is stripped on write, so it never reaches storage
  // or the Supabase row. Same handling as dreamboard.html's video
  // slots.
  // ============================================================
  function mediaModel(d) {
    d = d || {};
    return {
      id: d.id || uid('pmed'),
      kind: d.kind === 'video' ? 'video' : 'image',
      url: d.kind === 'video' ? str(d.url, 2000) : photoUrl(d.url),
      name: str(d.name, 160),
      sessionOnly: d.sessionOnly === true,
      addedAt: num(d.addedAt, Date.now())
    };
  }
  function cleanMedia(list) {
    return (Array.isArray(list) ? list : [])
      .map(mediaModel)
      .filter(function (m) { return m.url && !m.sessionOnly; })
      .slice(0, 24);
  }

  // ============================================================
  // MODELS — whitelists. Anything not named here is dropped on every
  // write, so a stray field can never quietly become part of a record.
  // ============================================================
  function exerciseModel(d) {
    d = d || {};
    return {
      id: d.id || uid('pex'),
      name: str(d.name, 120),
      muscle: MUSCLES.indexOf(d.muscle) !== -1 ? d.muscle : 'Full Body',
      equipment: str(d.equipment, 60),
      sets: clamp(Math.round(num(d.sets, 3)), 1, 20),
      repMin: clamp(Math.round(num(d.repMin, 8)), 1, 200),
      repMax: clamp(Math.round(num(d.repMax, 12)), 1, 200),
      restSec: clamp(Math.round(num(d.restSec, 90)), 0, 900),
      unit: UNITS.indexOf(d.unit) !== -1 ? d.unit : 'reps',
      perSide: d.perSide === true,
      rpe: clamp(num(d.rpe, 0), 0, 10),
      notes: str(d.notes, 1200),
      media: cleanMedia(d.media),
      trackId: str(d.trackId, 80),      // a pinned track from The Vault
      order: num(d.order, 0),
      importSource: str(d.importSource, 40),
      importSourceId: str(d.importSourceId, 80),
      createdAt: num(d.createdAt, Date.now())
    };
  }
  // A template holds REFERENCES into the exercise library plus its own
  // per-routine overrides, so editing "Dumbbell Row" once fixes it in
  // every routine that uses it — but Pull day can still call for 4 sets
  // where Upper day calls for 3.
  // §BLOCKS. `block` groups consecutive items into a superset: same number,
  // same block. 0 means the item stands alone.
  //
  // The number is the ORDER of the block within the routine, not an id, so
  // "Block 2" is the second thing you do and the routine reads the way the
  // reference table is written. Items are stored in order and a block is
  // always contiguous — a block interrupted by an unrelated exercise is not a
  // superset, it is a mistake, and nothing here tries to reassemble one.
  function templateItemModel(d) {
    d = d || {};
    return {
      id: d.id || uid('pti'),
      exerciseId: str(d.exerciseId, 80),
      sets: d.sets == null ? null : clamp(Math.round(num(d.sets, 3)), 1, 20),
      repMin: d.repMin == null ? null : clamp(Math.round(num(d.repMin, 8)), 1, 200),
      repMax: d.repMax == null ? null : clamp(Math.round(num(d.repMax, 12)), 1, 200),
      restSec: d.restSec == null ? null : clamp(Math.round(num(d.restSec, 90)), 0, 900),
      unit: UNITS.indexOf(d.unit) !== -1 ? d.unit : null,
      perSide: d.perSide == null ? null : d.perSide === true,
      block: clamp(Math.round(num(d.block, 0)), 0, 20),
      note: str(d.note, 400),
      // Which PROJECT GOJO card this item is ('thursday-c1'), or empty
      // for a routine built by hand. See palaestra-gojo.js.
      ref: str(d.ref, 40)
    };
  }
  function templateModel(d) {
    d = d || {};
    // §SCHEDULE-ON-THE-ROUTINE. Which weekdays a routine runs on, and at
    // which effort level, live HERE and nowhere else. The weekly schedule is
    // derived from these two fields — see getSchedule() — so there is no
    // second store to drift out of step, and renaming a routine renames it on
    // the schedule for free.
    //
    // `days` is a list, not one day, because a routine can legitimately run
    // twice a week. `level` empty means "this one applies whichever level is
    // chosen" — which is what a rest day is.
    var days = (Array.isArray(d.days) ? d.days : (d.day ? [d.day] : []))
      .map(function (x) { return str(x, 3); })
      .filter(function (x, i, a) { return DAY_KEYS.indexOf(x) !== -1 && a.indexOf(x) === i; });
    return {
      id: d.id || uid('ptpl'),
      name: str(d.name, 120),
      type: TYPE_KEYS.indexOf(d.type) !== -1 ? d.type : 'Custom',
      // WHERE IT IS FILED — see §GROUPS. Kept verbatim when the caller
      // supplied one, even an id no group here answers to yet; blank
      // falls back to the routine's TYPE, which is what filed it
      // before groups existed.
      groupId: groupIdFor(d.groupId, TYPE_KEYS.indexOf(d.type) !== -1 ? d.type : 'Custom'),
      // ONE photograph for the card, and nothing is ever drawn over
      // it. Separate from the exercise media[] this routine's card
      // used to aggregate: that was a strip of thumbnails, this is
      // the card. Empty means the card has no image area at all.
      cover: photoUrl(d.cover, 900),
      days: days,
      level: LEVEL_KEYS.indexOf(d.level) !== -1 ? d.level : '',
      items: (Array.isArray(d.items) ? d.items : []).map(templateItemModel).slice(0, 60),
      notes: str(d.notes, 1200),
      trackId: str(d.trackId, 80),
      order: num(d.order, 0),
      importSource: str(d.importSource, 40),
      importSourceId: str(d.importSourceId, 80),
      createdAt: num(d.createdAt, Date.now())
    };
  }
  function setModel(d) {
    d = d || {};
    return {
      id: d.id || uid('pset'),
      weight: num(d.weight, 0),
      reps: clamp(Math.round(num(d.reps, 0)), 0, 1000),
      rpe: clamp(num(d.rpe, 0), 0, 10),
      // REPS IN RESERVE — how many more you could have done. null means
      // "not recorded", which is a different answer from 0 (to failure),
      // so it is never defaulted.
      rir: d.rir == null || d.rir === '' ? null : clamp(Math.round(num(d.rir, 0)), 0, 10),
      // How an assisted exercise was helped: "feet on bench", "band", a
      // number. Free text, because assistance has no single unit.
      assist: str(d.assist, 40),
      done: d.done === true,
      at: d.at == null ? null : num(d.at, 0)
    };
  }
  // An entry is one exercise INSIDE one session. It carries a copy of
  // the name/muscle/equipment rather than only an id, so a session
  // logged in March still reads correctly after the exercise is
  // renamed or deleted from the library in June.
  function entryModel(d) {
    d = d || {};
    return {
      id: d.id || uid('pent'),
      exerciseId: str(d.exerciseId, 80),
      name: str(d.name, 120),
      muscle: MUSCLES.indexOf(d.muscle) !== -1 ? d.muscle : 'Full Body',
      equipment: str(d.equipment, 60),
      restSec: clamp(Math.round(num(d.restSec, 90)), 0, 900),
      // Copied, not looked up: a session logged today still reads as a
      // superset after the routine behind it is re-paired tomorrow.
      block: clamp(Math.round(num(d.block, 0)), 0, 20),
      targetReps: str(d.targetReps, 24),
      sets: (Array.isArray(d.sets) ? d.sets : []).map(setModel).slice(0, 30),
      notes: str(d.notes, 1200),
      media: cleanMedia(d.media),
      trackId: str(d.trackId, 80),
      done: d.done === true,
      // Copied from the routine item, like the name: a session logged
      // today still finds its GOJO card after the routine is edited.
      ref: str(d.ref, 40),
      // Skipped on purpose, with an optional reason. Not the same as
      // "not done": a skip is an answer.
      skipped: d.skipped === true,
      skipReason: str(d.skipReason, 200)
    };
  }
  // §READINESS — asked before a GOJO session starts. Recorded on the
  // session so a hard day can be read against how it began. Every field
  // may be blank: a skipped question is not a "fine".
  var READY_BACK = ['', 'none', 'mild', 'concerning'];
  function scale5(v) { return v == null || v === '' ? null : clamp(Math.round(num(v, 0)), 1, 5); }
  function readinessModel(d) {
    if (!d || typeof d !== 'object') return null;
    return {
      energy: scale5(d.energy),
      sleepH: d.sleepH == null || d.sleepH === '' ? null : clamp(Math.round(num(d.sleepH, 0) * 2) / 2, 0, 16),
      workFatigue: scale5(d.workFatigue),
      soreness: scale5(d.soreness),
      back: READY_BACK.indexOf(d.back) !== -1 ? d.back : '',
      breath: d.breath === true,
      dizzy: d.dizzy === true,
      nerve: d.nerve === true,
      at: num(d.at, Date.now())
    };
  }
  function symptomsModel(d) {
    if (!d || typeof d !== 'object') return null;
    return {
      back: READY_BACK.indexOf(d.back) !== -1 ? d.back : '',
      breath: clamp(Math.round(num(d.breath, 0)), 0, 3),   // 0 none · 1 normal for the effort · 2 more than usual · 3 unusual
      exertion: d.exertion == null || d.exertion === '' ? null : clamp(Math.round(num(d.exertion, 0)), 1, 10),
      note: str(d.note, 600)
    };
  }
  function sessionModel(d) {
    d = d || {};
    return {
      id: d.id || uid('pses'),
      date: str(d.date, 10) || today(),
      templateId: str(d.templateId, 80),
      name: str(d.name, 120),
      type: TYPE_KEYS.indexOf(d.type) !== -1 ? d.type : 'Custom',
      // Which version of the day this was. Recorded so History can say "Push,
      // LOW" rather than leaving a 12-minute session looking like a bad full
      // one. Empty on everything logged before levels existed.
      level: LEVEL_KEYS.indexOf(d.level) !== -1 ? d.level : '',
      status: d.status === 'done' ? 'done' : (d.status === 'abandoned' ? 'abandoned' : 'live'),
      entries: (Array.isArray(d.entries) ? d.entries : []).map(entryModel).slice(0, 60),
      startedAt: num(d.startedAt, Date.now()),
      endedAt: d.endedAt == null ? null : num(d.endedAt, 0),
      // Elapsed seconds accumulated while the workout was actually
      // running. Wall-clock between startedAt and endedAt would count
      // the hour a session sat open on a locked phone as training time.
      elapsedSec: clamp(Math.round(num(d.elapsedSec, 0)), 0, 86400),
      cardioMin: clamp(Math.round(num(d.cardioMin, 0)), 0, 1440),
      notes: str(d.notes, 4000),
      media: cleanMedia(d.media),
      trackId: str(d.trackId, 80),
      // PROJECT GOJO. Which volume the session was PLANNED at, and how
      // many working sets that came to — so History can say "planned 8,
      // did 8" for an Introductory day instead of "8 of 18".
      mode: d.mode === 'intro' || d.mode === 'full' ? d.mode : '',
      plannedSets: clamp(Math.round(num(d.plannedSets, 0)), 0, 200),
      prescribedSets: clamp(Math.round(num(d.prescribedSets, 0)), 0, 200),
      readiness: readinessModel(d.readiness),
      symptoms: symptomsModel(d.symptoms)
    };
  }
  function bodyModel(d) {
    d = d || {};
    function meas(v) { var n = num(v, 0); return n > 0 ? Math.round(n * 10) / 10 : 0; }
    return {
      id: d.id || uid('pbody'),
      date: str(d.date, 10) || today(),
      weight: meas(d.weight),
      waist: meas(d.waist),
      chest: meas(d.chest),
      arms: meas(d.arms),
      thighs: meas(d.thighs),
      hips: meas(d.hips),
      bodyFat: meas(d.bodyFat),
      photos: cleanMedia(d.photos),
      note: str(d.note, 1200),
      createdAt: num(d.createdAt, Date.now())
    };
  }
  function noteModel(d) {
    d = d || {};
    return {
      id: d.id || uid('pnote'),
      date: str(d.date, 10) || today(),
      body: str(d.body, 4000),
      createdAt: num(d.createdAt, Date.now())
    };
  }
  function goalModel(d) {
    d = d || {};
    return {
      id: d.id || uid('pgoal'),
      title: str(d.title, 200),
      detail: str(d.detail, 1200),
      target: str(d.target, 80),
      due: str(d.due, 10),
      done: d.done === true,
      createdAt: num(d.createdAt, Date.now())
    };
  }
  // waterGoalMl, trackMacros, kcalGoal, proteinGoal, carbGoal and
  // fatGoal retired 2026-08-26 with the day fields they described.
  // The Larder owns those targets now, under lar:targets — asking
  // the same question in two places gets two answers.
  var SETTINGS_DEFAULTS = {
    name: '', weightUnit: 'lb', lengthUnit: 'in',
    stepGoal: 10000,
    weeklyWorkoutGoal: 4, weeklyCardioGoal: 2,
    startWeight: 0, goalWeight: 0
  };
  function settingsModel(d) {
    d = d || {};
    return {
      name: str(d.name, 60),
      weightUnit: d.weightUnit === 'kg' ? 'kg' : 'lb',
      lengthUnit: d.lengthUnit === 'cm' ? 'cm' : 'in',
      stepGoal: clamp(Math.round(num(d.stepGoal, 10000)), 100, 200000),
      weeklyWorkoutGoal: clamp(Math.round(num(d.weeklyWorkoutGoal, 4)), 1, 14),
      weeklyCardioGoal: clamp(Math.round(num(d.weeklyCardioGoal, 2)), 0, 14),
      startWeight: Math.round(num(d.startWeight, 0) * 10) / 10,
      goalWeight: Math.round(num(d.goalWeight, 0) * 10) / 10
    };
  }

  // ============================================================
  // GENERIC COLLECTION CRUD — same shape every -data.js in this app
  // uses (fitnessstudio-data.js's makeCollection).
  // ============================================================
  function makeCollection(key, model) {
    function list() { var v = storeGet(key); return Array.isArray(v) ? v : []; }
    function get(id) {
      var all = list();
      for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
      return null;
    }
    function add(data) { var rec = model(data); var all = list(); all.push(rec); storeSet(key, all); return rec; }
    function update(id, patch) {
      var all = list();
      for (var i = 0; i < all.length; i++) {
        if (all[i].id !== id) continue;
        all[i] = model(Object.assign({}, all[i], patch, { id: id }));
        storeSet(key, all);
        return all[i];
      }
      return null;
    }
    function remove(id) {
      var all = list();
      var next = all.filter(function (x) { return x.id !== id; });
      storeSet(key, next);
      return next.length !== all.length;
    }
    function replaceAll(recs) { storeSet(key, (Array.isArray(recs) ? recs : []).map(model)); }
    // add() mints a new id; this puts a record back under the one it already
    // has. Used when a remote apply has erased a record the page is still
    // working in — see palaestra-workout.html's restoreSession().
    function restore(rec) {
      if (!rec || !rec.id) return null;
      var all = list();
      for (var i = 0; i < all.length; i++) if (all[i].id === rec.id) return all[i];
      var kept = model(rec);
      kept.id = rec.id;
      all.push(kept); storeSet(key, all);
      return kept;
    }
    function nextOrder() {
      var all = list();
      return all.length ? Math.max.apply(null, all.map(function (x) { return num(x.order, 0); })) + 1 : 0;
    }
    return { key: key, list: list, get: get, add: add, update: update,
             remove: remove, replaceAll: replaceAll, restore: restore,
             nextOrder: nextOrder };
  }

  var Exercises = makeCollection(KEYS.exercises, exerciseModel);
  var Templates = makeCollection(KEYS.templates, templateModel);
  var Sessions  = makeCollection(KEYS.sessions,  sessionModel);
  var Body      = makeCollection(KEYS.body,      bodyModel);
  var Notes     = makeCollection(KEYS.notes,     noteModel);
  var Goals     = makeCollection(KEYS.goals,     goalModel);

  function exercisesSorted() {
    return Exercises.list().slice().sort(function (a, b) {
      return num(a.order, 0) - num(b.order, 0) || String(a.name).localeCompare(String(b.name));
    });
  }
  function templatesSorted() {
    return Templates.list().slice().sort(function (a, b) { return num(a.order, 0) - num(b.order, 0); });
  }
  function sessionsSorted() {
    return Sessions.list().slice().sort(function (a, b) {
      return String(b.date).localeCompare(String(a.date)) || num(b.startedAt, 0) - num(a.startedAt, 0);
    });
  }
  function bodySorted() {
    return Body.list().slice().sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });
  }

  // ============================================================
  // SETTINGS
  // ============================================================
  function getSettings() { return settingsModel(storeGet(KEYS.settings) || SETTINGS_DEFAULTS); }
  function saveSettings(patch) {
    var next = settingsModel(Object.assign({}, getSettings(), patch || {}));
    storeSet(KEYS.settings, next);
    return next;
  }

  // ============================================================
  // §SCHEDULE — DERIVED, never stored.
  //
  // The weekly schedule used to be its own key, pal:schedule, holding
  // template ids per weekday. Two stores meant two truths: renaming a
  // routine left the old name on the schedule, deleting one left a slot
  // pointing at nothing, and the two could be edited on different devices
  // and merged into nonsense.
  //
  // So it is now a pure function over the routines themselves. A routine
  // carries `days` and `level` (see templateModel §SCHEDULE-ON-THE-ROUTINE)
  // and the schedule is simply those fields read back the other way round.
  // Set a routine's days in Workouts and it appears here; rename it and it
  // renames here; delete it and its slot is empty rather than broken.
  //
  // Shape: { mon: { high: tpl|null, mid: …, low: …, any: tpl|null }, … }
  // where `any` is a routine with no level, which stands in at every level.
  // ============================================================
  function getSchedule() {
    var out = {};
    WEEKDAYS.forEach(function (w) { out[w.key] = { high: null, mid: null, low: null, any: null }; });
    templatesSorted().forEach(function (t) {
      (t.days || []).forEach(function (dk) {
        var slot = out[dk];
        if (!slot) return;
        var bucket = t.level || 'any';
        // First one wins, and templatesSorted is ordered, so which routine
        // wins a contested slot is stable rather than whichever was saved last.
        if (!slot[bucket]) slot[bucket] = t;
      });
    });
    return out;
  }

  /**
   * The routine for one weekday at one level, with a deliberate fallback.
   *
   * A day with only a HIGH routine written should still start something when
   * LOW is chosen — refusing to would make picking LOW cost you the workout,
   * which is exactly the pressure this scheme removes. Order: the exact
   * level, then the level-less routine, then the nearest others.
   */
  function resolveForDay(dayKey, level) {
    var slot = getSchedule()[dayKey];
    if (!slot) return null;
    var order = [level, 'any'].concat(LEVEL_KEYS.filter(function (k) { return k !== level; }));
    for (var i = 0; i < order.length; i++) {
      if (slot[order[i]]) return slot[order[i]];
    }
    return null;
  }

  // ------------------------------------------------------------
  // THE CHOSEN LEVEL, per date.
  // ------------------------------------------------------------
  function allLevels() {
    var raw = storeGet(KEYS.levels);
    return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  }
  /** The level chosen for a date, defaulting to HIGH when nothing was said. */
  function getLevel(dateStr) {
    var v = allLevels()[dateStr];
    return LEVEL_KEYS.indexOf(v) !== -1 ? v : 'high';
  }
  /** Whether a level was actually chosen, as against defaulted. */
  function hasLevel(dateStr) { return LEVEL_KEYS.indexOf(allLevels()[dateStr]) !== -1; }
  function setLevel(dateStr, level) {
    var all = allLevels();
    if (LEVEL_KEYS.indexOf(level) === -1) delete all[dateStr];
    else all[dateStr] = level;
    // Trimmed like pal:days, and for the same reason: one key holding every
    // date forever eventually becomes the largest thing in the row.
    var keys = Object.keys(all).sort();
    while (keys.length > 730) delete all[keys.shift()];
    storeSet(KEYS.levels, all);
    return level;
  }

  // What the plan says for one date: a routine, an explicit rest day, or
  // nothing scheduled at all. Three different states, coloured differently.
  function plannedFor(dateStr) {
    var level = getLevel(dateStr);
    var tpl = resolveForDay(weekdayKey(dateStr), level);
    if (!tpl) return null;
    if (tpl.type === 'Rest') {
      return { rest: true, type: 'Rest', name: tpl.name || 'Rest', templateId: tpl.id, template: tpl, level: level };
    }
    return { rest: false, type: tpl.type, name: tpl.name, templateId: tpl.id, template: tpl, level: level };
  }

  /**
   * Fold the retired pal:schedule key into the routines, once.
   *
   * Additive and idempotent: a day already named by a routine is left alone,
   * and the flag is inside the synced prefix so the second device does not
   * repeat it. The old key is removed afterwards rather than left behind,
   * because a store nothing reads is a store that will eventually be trusted
   * by mistake.
   */
  function migrateSchedule() {
    if (storeGet(KEYS.schedMigrated)) return false;
    var raw = storeGet(KEYS.schedule);
    if (!raw || typeof raw !== 'object') { storeSet(KEYS.schedMigrated, true); return false; }
    var restDays = [];
    var touched = 0;
    DAY_KEYS.forEach(function (dk) {
      var v = raw[dk];
      if (!v) return;
      if (v.rest === true || v.templateId === 'rest') { restDays.push(dk); return; }
      var tpl = Templates.get(str(v.templateId, 80));
      if (!tpl) return;
      if ((tpl.days || []).indexOf(dk) !== -1) return;
      Templates.update(tpl.id, { days: (tpl.days || []).concat([dk]) });
      touched++;
    });
    if (restDays.length) {
      var existing = Templates.list().filter(function (t) { return t.type === 'Rest'; })[0];
      if (existing) {
        Templates.update(existing.id, {
          days: (existing.days || []).concat(restDays.filter(function (d) { return (existing.days || []).indexOf(d) === -1; }))
        });
      } else {
        Templates.add({ name: 'Rest', type: 'Rest', days: restDays, level: '', order: 900 });
      }
      touched++;
    }
    storeSet(KEYS.schedMigrated, true);
    try { localStorage.removeItem(KEYS.schedule); } catch (e) {}
    return touched > 0;
  }

  // ============================================================
  // DAILY METRICS — ONE key, `pal:days`, an object keyed YYYY-MM-DD.
  //
  // Deliberately not `pal:day:<date>` × 365. The heatmap, the 7- and
  // 30-day averages and the weekly scorecard each need a whole span in
  // one read; per-date keys would make every one of them a full scan
  // of localStorage. Trimmed to the most recent 730 days on write so
  // the synced blob cannot grow without bound.
  // ============================================================
  // RETIRED 2026-08-26: water, kcal, protein, carbs and fat moved
  // to The Larder, which is now the sole owner of what you ate and
  // drank. They had had no UI here since the settings screens were
  // removed on 2026-08-25, and two apps holding the same answer is
  // how the two answers start to differ.
  //
  // The history was NOT thrown away. larder-data.js's
  // migratePalDays() copies every one of these dates into
  // larlog:days — water as water, the macros as a `legacy` block —
  // before this list was shortened, and it is guarded by
  // lar:migratedPalDays so it runs once per device and merges
  // rather than overwrites.
  //
  // dayModel() rebuilds a record from THIS list on every write, so
  // a device still running the old copy of this file will re-add
  // the five fields as zeros until it reloads. That is harmless —
  // the migration merges and never overwrites a value The Larder
  // already holds — but it is why the ?v= on this file must be
  // bumped in ALL FOUR documents that load it: index.html,
  // palaestra.html, palaestra-workout.html and weeklyreview.html.
  var DAY_FIELDS = ['steps', 'weight', 'cardioMin'];
  var DAY_CAP = 730;

  function allDays() {
    var raw = storeGet(KEYS.days);
    return (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
  }
  function dayModel(d) {
    d = d || {};
    var out = {};
    DAY_FIELDS.forEach(function (f) { out[f] = Math.max(0, num(d[f], 0)); });
    return out;
  }
  function getDay(dateStr) { return dayModel(allDays()[dateStr || today()]); }
  function patchDay(dateStr, patch) {
    var date = dateStr || today();
    var days = allDays();
    days[date] = dayModel(Object.assign({}, days[date] || {}, patch || {}));
    var keys = Object.keys(days).sort();
    if (keys.length > DAY_CAP) {
      keys.slice(0, keys.length - DAY_CAP).forEach(function (k) { delete days[k]; });
    }
    storeSet(KEYS.days, days);
    return days[date];
  }
  function addToDay(dateStr, field, amount) {
    if (DAY_FIELDS.indexOf(field) === -1) return null;
    var date = dateStr || today();
    var cur = getDay(date);
    var patch = {}; patch[field] = Math.max(0, cur[field] + num(amount, 0));
    return patchDay(date, patch);
  }
  // Inclusive both ends, oldest first, with zero-filled gaps — so a
  // heatmap or an average never has to guess what a missing day meant.
  function daysRange(fromISO, toISO) {
    var days = allDays(), out = [];
    var cursor = fromISO, guard = 0;
    while (daysBetween(cursor, toISO) >= 0 && guard++ < 1200) {
      out.push(Object.assign({ date: cursor }, dayModel(days[cursor])));
      cursor = addDays(cursor, 1);
    }
    return out;
  }

  // ============================================================
  // LIVE WORKOUT — its own key so a cloud pull, another tab, or a
  // re-render can never stomp mid-set state, and a reload mid-workout
  // resumes rather than resets.
  //
  // restEndsAt is an absolute timestamp, not a counter that ticks in
  // memory: a locked phone stops firing intervals, so a decrementing
  // counter would be wrong by exactly however long the screen was off.
  // ============================================================
  function getLive() {
    var raw = storeGet(KEYS.live);
    if (!raw || !raw.sessionId) return null;
    var ses = Sessions.get(raw.sessionId);
    if (!ses || ses.status !== 'live') { storeSet(KEYS.live, null); return null; }
    return {
      sessionId: raw.sessionId,
      focusIndex: clamp(Math.round(num(raw.focusIndex, 0)), 0, 59),
      restEndsAt: raw.restEndsAt == null ? null : num(raw.restEndsAt, 0),
      restSec: clamp(Math.round(num(raw.restSec, 0)), 0, 900),
      // WHICH BLOCK IS RESTING. The logger draws a timer at the foot of
      // every superset block, and the fixed bar at the bottom of the
      // window shows the same rest — two views of ONE clock, never two
      // clocks. This is the id of the block's FIRST ENTRY, not blocksOf's
      // `block` number: that number is a run marker, and a session whose
      // blocks are not consecutive can hand out the same one twice.
      restFor: str(raw.restFor, 80),
      runningSince: raw.runningSince == null ? null : num(raw.runningSince, 0)
    };
  }
  // The clock's version. getLive() validates against pal:sessions, which
  // means parsing every session ever logged — fine once, ruinous at 2Hz
  // on a page whose whole job is to tick. This reads only the small
  // `pal:live` record and trusts the caller to have validated it once.
  function getLiveRaw() {
    var raw = storeGet(KEYS.live);
    if (!raw || !raw.sessionId) return null;
    return {
      sessionId: raw.sessionId,
      focusIndex: clamp(Math.round(num(raw.focusIndex, 0)), 0, 59),
      restEndsAt: raw.restEndsAt == null ? null : num(raw.restEndsAt, 0),
      restSec: clamp(Math.round(num(raw.restSec, 0)), 0, 900),
      // WHICH BLOCK IS RESTING. The logger draws a timer at the foot of
      // every superset block, and the fixed bar at the bottom of the
      // window shows the same rest — two views of ONE clock, never two
      // clocks. This is the id of the block's FIRST ENTRY, not blocksOf's
      // `block` number: that number is a run marker, and a session whose
      // blocks are not consecutive can hand out the same one twice.
      restFor: str(raw.restFor, 80),
      runningSince: raw.runningSince == null ? null : num(raw.runningSince, 0)
    };
  }
  function setLive(patch) {
    var cur = storeGet(KEYS.live) || {};
    var next = Object.assign({}, cur, patch || {});
    storeSet(KEYS.live, next);
    return next;
  }
  function clearLive() { storeSet(KEYS.live, null); }

  // ============================================================
  // STARTING A WORKOUT
  // ============================================================
  // opts.mode 'intro' caps every exercise at opts.introRounds sets — the
  // PLANNED volume, so the logger draws only the rows you meant to do.
  function entriesFromTemplate(tpl, opts) {
    if (!tpl) return [];
    opts = opts || {};
    var cap = opts.mode === 'intro' ? (opts.introRounds === 1 ? 1 : 2) : 0;
    return (tpl.items || []).map(function (item) {
      var ex = Exercises.get(item.exerciseId);
      var sets = item.sets == null ? (ex ? ex.sets : 3) : item.sets;
      var repMin = item.repMin == null ? (ex ? ex.repMin : 8) : item.repMin;
      var repMax = item.repMax == null ? (ex ? ex.repMax : 12) : item.repMax;
      var rest = item.restSec == null ? (ex ? ex.restSec : 90) : item.restSec;
      // A per-item null means "inherit"; only an explicit value overrides. The
      // unit and the per-side flag follow the same rule as the numbers, or a
      // routine could show "3 × 45" for a wall sit measured in seconds.
      var unit = item.unit == null ? (ex ? ex.unit : 'reps') : item.unit;
      var perSide = item.perSide == null ? (ex ? ex.perSide : false) : item.perSide;
      if (cap) sets = Math.min(sets, cap);
      var blank = [];
      for (var i = 0; i < sets; i++) blank.push(setModel({}));
      return entryModel({
        exerciseId: item.exerciseId,
        name: ex ? ex.name : 'Exercise',
        muscle: ex ? ex.muscle : 'Full Body',
        equipment: ex ? ex.equipment : '',
        restSec: rest,
        block: item.block || 0,
        targetReps: repRange({ repMin: repMin, repMax: repMax, unit: unit, perSide: perSide }),
        sets: blank,
        notes: item.note || (ex ? ex.notes : ''),
        media: ex ? ex.media : [],
        trackId: ex ? ex.trackId : '',
        ref: item.ref || ''
      });
    });
  }
  // One live session at a time. Starting a second resumes the first
  // rather than silently orphaning a half-logged workout.
  // A session left at status 'live' with no pointer at it and nothing logged
  // in it. These were being minted one per failed start: the pal:sessions
  // write landed, the pal:live write did not, and the next attempt found no
  // live session and added another. History filters them out, so they were
  // invisible while still riding in every sync push.
  function orphanLiveSessions() {
    var raw = storeGet(KEYS.live);
    var liveId = raw && raw.sessionId ? raw.sessionId : '';
    return Sessions.list().filter(function (s) {
      if (s.status !== 'live' || s.id === liveId) return false;
      return !(s.entries || []).some(function (e) {
        return (e.sets || []).some(function (x) { return x.done; });
      });
    });
  }
  // Removes them. Never touches a session with a single completed set in it —
  // that is a workout someone did, however it ended.
  function orphanSweepDone() { return !!storeGet(KEYS.swept); }
  function setOrphanSweepDone() { storeSet(KEYS.swept, Date.now()); }
  function sweepOrphanLiveSessions() {
    var doomed = orphanLiveSessions();
    if (!doomed.length) return 0;
    var ids = {};
    doomed.forEach(function (s) { ids[s.id] = true; });
    Sessions.replaceAll(Sessions.list().filter(function (s) { return !ids[s.id]; }));
    return doomed.length;
  }

  function startWorkout(opts) {
    opts = opts || {};
    var existing = getLive();
    if (existing) return Sessions.get(existing.sessionId);

    // Adopt an empty live session started moments ago rather than adding a
    // second one. Belt to the braces of the durable navigation: if a pal:live
    // write is ever lost again, this is what stops it turning into a pile of
    // orphans.
    // Only a genuinely EMPTY freestyle shell qualifies. An orphan built from
    // a template carries that template's exercises and its name, and handing
    // it back to someone who asked for a freestyle workout would be a worse
    // answer than a clean one.
    var recent = orphanLiveSessions().filter(function (s) {
      if (s.templateId || (s.entries || []).length) return false;
      return Date.now() - num(s.startedAt, 0) < 10 * 60 * 1000;
    }).sort(function (a, b) { return num(b.startedAt, 0) - num(a.startedAt, 0); })[0];
    if (recent && !opts.templateId) {
      setLive({ sessionId: recent.id, focusIndex: 0, restEndsAt: null, restSec: 0, runningSince: Date.now() });
      return recent;
    }

    var tpl = opts.templateId ? Templates.get(opts.templateId) : null;
    var ses = Sessions.add({
      date: opts.date || today(),
      templateId: tpl ? tpl.id : '',
      name: opts.name || (tpl ? tpl.name : 'Freestyle workout'),
      type: opts.type || (tpl ? tpl.type : 'Custom'),
      // Whatever was chosen at the moment Start was pressed — which may not be
      // what the schedule was showing an hour ago. The last choice wins, and
      // this is where it is recorded.
      level: opts.level || (tpl ? tpl.level : '') || '',
      status: 'live',
      entries: tpl ? entriesFromTemplate(tpl, opts) : [],
      startedAt: Date.now(),
      trackId: tpl ? tpl.trackId : '',
      mode: opts.mode || '',
      plannedSets: tpl && opts.mode ? plannedSets(tpl, opts.mode, opts.introRounds).planned : 0,
      prescribedSets: tpl && opts.mode ? plannedSets(tpl, 'full').prescribed : 0,
      readiness: opts.readiness || null
    });
    setLive({ sessionId: ses.id, focusIndex: 0, restEndsAt: null, restSec: 0, runningSince: Date.now() });
    return ses;
  }
  function finishWorkout(sessionId, patch) {
    var ses = Sessions.get(sessionId);
    if (!ses) return null;
    var live = getLive();
    var extra = (live && live.runningSince) ? Math.round((Date.now() - live.runningSince) / 1000) : 0;
    var done = Sessions.update(sessionId, Object.assign({
      status: 'done',
      endedAt: Date.now(),
      elapsedSec: ses.elapsedSec + extra
    }, patch || {}));
    if (live && live.sessionId === sessionId) clearLive();
    // A finished session's cardio minutes belong to the day record too,
    // so the steps and scorecard surfaces don't have to re-scan sessions.
    if (done && done.cardioMin > 0) addToDay(done.date, 'cardioMin', done.cardioMin);
    return done;
  }
  function abandonWorkout(sessionId) {
    var live = getLive();
    if (live && live.sessionId === sessionId) clearLive();
    return Sessions.update(sessionId, { status: 'abandoned', endedAt: Date.now() });
  }

  // ============================================================
  // DERIVATIONS — nothing below is ever written to storage.
  // ============================================================
  function doneSessions() {
    return Sessions.list().filter(function (s) { return s.status === 'done'; });
  }
  function sessionsOn(dateStr) {
    return doneSessions().filter(function (s) { return s.date === dateStr; });
  }
  function doneSetsOf(ses) {
    var out = [];
    (ses.entries || []).forEach(function (e) {
      (e.sets || []).forEach(function (st) { if (st.done) out.push({ entry: e, set: st }); });
    });
    return out;
  }
  function sessionVolume(ses) {
    return doneSetsOf(ses).reduce(function (sum, x) { return sum + x.set.weight * x.set.reps; }, 0);
  }
  function sessionSetCount(ses) { return doneSetsOf(ses).length; }
  // Epley. One comparable number per set, so "was that a PR" has an
  // answer when the reps differ — an estimate, not a measurement, and
  // labelled as one everywhere it is shown.
  function e1rm(weight, reps) {
    var w = num(weight, 0), r = num(reps, 0);
    if (w <= 0 || r <= 0) return 0;
    return Math.round(w * (1 + r / 30));
  }
  function estimatedDuration(entriesOrTemplate) {
    var entries = Array.isArray(entriesOrTemplate) ? entriesOrTemplate : entriesFromTemplate(entriesOrTemplate);
    // ~40 working seconds a set, plus rest. Rough by design and labelled
    // "est." wherever it is shown.
    //
    // Rest is charged ONCE PER ROUND OF A BLOCK, not once per exercise:
    // that is the entire point of pairing, and charging it twice made a
    // 30-minute session estimate at 44. A block's rest is the LAST
    // exercise's, because that is the one the rest actually follows.
    // How long ONE set of a thing takes. Forty seconds is a fair guess for a
    // set of reps and nonsense for a 15-minute treadmill walk — which is why
    // Wednesday used to estimate at five minutes for a twenty-six minute
    // session. targetReps is written by repRange() below, so its shape is
    // known: "15 min", "45–60 sec", "10–12", "Max".
    function setSec(e) {
      var m = /^(\d+)(?:–(\d+))?\s*(min|sec)\b/.exec(e.targetReps || '');
      if (!m) return 40;
      var n = m[2] ? (parseInt(m[1], 10) + parseInt(m[2], 10)) / 2 : parseInt(m[1], 10);
      return m[3] === 'min' ? n * 60 : n;
    }
    var work = 0, rest = 0, i = 0;
    while (i < entries.length) {
      var e = entries[i];
      var b = e.block || 0;
      if (!b) {
        var n = (e.sets || []).length || 1;
        work += n * setSec(e);
        rest += n * (e.restSec == null ? 90 : e.restSec);
        i++;
        continue;
      }
      var group = [];
      while (i < entries.length && (entries[i].block || 0) === b) { group.push(entries[i]); i++; }
      var rounds = group.reduce(function (m, g) { return Math.max(m, (g.sets || []).length || 1); }, 1);
      group.forEach(function (g) { work += ((g.sets || []).length || 1) * setSec(g); });
      var last = group[group.length - 1];
      rest += rounds * (last.restSec == null ? 90 : last.restSec);
    }
    return Math.round((work + rest) / 60);
  }

  // The entries of one routine or session, split into the blocks they were
  // written as. Shared by the hub's two lists and the logger, so a superset
  // can never be drawn as a pair in one place and a flat list in another.
  // A run of items with block 0 comes back as single-entry groups.
  function blocksOf(entries) {
    var out = [], i = 0;
    entries = entries || [];
    while (i < entries.length) {
      var b = entries[i].block || 0;
      if (!b) { out.push({ block: 0, entries: [entries[i]] }); i++; continue; }
      var group = [];
      while (i < entries.length && (entries[i].block || 0) === b) { group.push(entries[i]); i++; }
      out.push({ block: b, entries: group });
    }
    return out;
  }
  // The rest a block actually takes: the last exercise's, because that is
  // the one it follows.
  function blockRest(group) {
    var last = group[group.length - 1];
    return last ? (last.restSec == null ? 90 : last.restSec) : 90;
  }

  // --- personal records ------------------------------------------------
  // Walks every done session oldest-first and records each moment an
  // exercise's best estimated 1RM was beaten. Derived, so it can never
  // disagree with the sessions it came from.
  function prTimeline() {
    var best = {}, out = [];
    doneSessions()
      .slice()
      .sort(function (a, b) { return String(a.date).localeCompare(String(b.date)) || a.startedAt - b.startedAt; })
      .forEach(function (ses) {
        doneSetsOf(ses).forEach(function (x) {
          var name = x.entry.name;
          if (!name) return;
          var v = e1rm(x.set.weight, x.set.reps);
          if (v <= 0) return;
          if (best[name] == null || v > best[name]) {
            best[name] = v;
            out.push({ exercise: name, e1rm: v, weight: x.set.weight, reps: x.set.reps,
                       date: ses.date, sessionId: ses.id });
          }
        });
      });
    return out;
  }
  function personalBests() {
    var by = {};
    prTimeline().forEach(function (p) { by[p.exercise] = p; });
    return Object.keys(by).sort().map(function (k) { return by[k]; });
  }
  function prsBetween(fromISO, toISO) {
    return prTimeline().filter(function (p) {
      return daysBetween(fromISO, p.date) >= 0 && daysBetween(p.date, toISO) >= 0;
    });
  }

  // --- volume ----------------------------------------------------------
  function volumeByMuscle(fromISO, toISO) {
    var out = {};
    MUSCLES.forEach(function (m) { out[m] = { sets: 0, volume: 0, reps: 0 }; });
    doneSessions().forEach(function (ses) {
      if (daysBetween(fromISO, ses.date) < 0 || daysBetween(ses.date, toISO) < 0) return;
      doneSetsOf(ses).forEach(function (x) {
        var m = out[x.entry.muscle] || (out[x.entry.muscle] = { sets: 0, volume: 0, reps: 0 });
        m.sets += 1;
        m.reps += x.set.reps;
        m.volume += x.set.weight * x.set.reps;
      });
    });
    return out;
  }
  function volumeComparison(weekStartISO) {
    var start = mondayOf(weekStartISO || today());
    var a = volumeByMuscle(start, addDays(start, 6));
    var b = volumeByMuscle(addDays(start, -7), addDays(start, -1));
    return MUSCLES.map(function (m) {
      return { muscle: m, thisWeek: a[m].sets, lastWeek: b[m].sets,
               thisVolume: a[m].volume, lastVolume: b[m].volume };
    }).filter(function (r) { return r.thisWeek || r.lastWeek; });
  }

  // --- steps -----------------------------------------------------------
  function stepStats() {
    var s = getSettings(), t = today();
    var rows = daysRange(addDays(t, -364), t);
    var byDate = {};
    rows.forEach(function (r) { byDate[r.date] = r.steps; });
    function avg(n) {
      var span = rows.slice(-n);
      if (!span.length) return 0;
      return Math.round(span.reduce(function (a, r) { return a + r.steps; }, 0) / span.length);
    }
    var best = rows.reduce(function (b, r) { return r.steps > b.steps ? r : b; }, { date: t, steps: 0 });

    // The streak counts back from today ONLY if today's goal is already
    // met — otherwise from yesterday. Counting from today unconditionally
    // would show a hard-won 40-day streak as 0 every morning until the
    // first walk, which is exactly when it matters that it still reads 40.
    var cursor = byDate[t] >= s.stepGoal ? t : addDays(t, -1);
    var streak = 0, guard = 0;
    while (guard++ < 400 && (byDate[cursor] || 0) >= s.stepGoal) {
      streak++; cursor = addDays(cursor, -1);
    }
    return { goal: s.stepGoal, today: byDate[t] || 0, avg7: avg(7), avg30: avg(30),
             best: best, streak: streak, rows: rows };
  }

  // --- bodyweight ------------------------------------------------------
  function latestWeight() {
    var log = bodySorted();
    for (var i = log.length - 1; i >= 0; i--) if (log[i].weight > 0) return { weight: log[i].weight, date: log[i].date };
    var t = today();
    var rows = daysRange(addDays(t, -364), t);
    for (var j = rows.length - 1; j >= 0; j--) if (rows[j].weight > 0) return { weight: rows[j].weight, date: rows[j].date };
    return null;
  }
  // The most recent reading on or before a date — a week with no
  // weigh-in should read as "unchanged", not as a drop to zero.
  function weightOn(dateStr) {
    var log = bodySorted().filter(function (b) { return b.weight > 0 && daysBetween(b.date, dateStr) >= 0; });
    if (log.length) return log[log.length - 1].weight;
    var days = allDays(), keys = Object.keys(days).sort();
    for (var i = keys.length - 1; i >= 0; i--) {
      if (daysBetween(keys[i], dateStr) >= 0 && num(days[keys[i]].weight, 0) > 0) return num(days[keys[i]].weight, 0);
    }
    return 0;
  }
  function bodyProgress() {
    var s = getSettings();
    var cur = latestWeight();
    var log = bodySorted().filter(function (b) { return b.weight > 0; });
    var start = s.startWeight > 0 ? s.startWeight : (log.length ? log[0].weight : 0);
    var goal = s.goalWeight;
    var current = cur ? cur.weight : start;
    var target = Math.abs(start - goal);
    var moved = start === 0 ? 0 : Math.abs(start - current);
    // Only movement in the intended direction counts. Losing 15 of 50
    // and then putting 3 back on is 12, not 18.
    if (goal && ((goal < start && current > start) || (goal > start && current < start))) moved = 0;
    return {
      unit: s.weightUnit,
      current: current, start: start, goal: goal,
      moved: Math.round(moved * 10) / 10,
      target: Math.round(target * 10) / 10,
      pct: target > 0 ? clamp(Math.round((moved / target) * 100), 0, 100) : 0,
      direction: goal && goal < start ? 'lost' : 'gained',
      asOf: cur ? cur.date : ''
    };
  }
  var MEASURE_FIELDS = [
    { key: 'weight',  label: 'Weight',   unit: 'weight' },
    { key: 'waist',   label: 'Waist',    unit: 'length' },
    { key: 'chest',   label: 'Chest',    unit: 'length' },
    { key: 'arms',    label: 'Arms',     unit: 'length' },
    { key: 'thighs',  label: 'Thighs',   unit: 'length' },
    { key: 'hips',    label: 'Hips',     unit: 'length' },
    { key: 'bodyFat', label: 'Body fat', unit: 'pct'    }
  ];

  // --- streaks ---------------------------------------------------------
  // The workout streak counts consecutive days you did WHAT THE PLAN
  // SAID: a scheduled rest day you rested on keeps it alive, a
  // scheduled workout you skipped breaks it. A plain "days trained in a
  // row" counter tops out at 2 for anyone training four times a week,
  // which makes it useless as the number on the front page.
  function dayFollowedPlan(dateStr) {
    var planned = plannedFor(dateStr);
    if (sessionsOn(dateStr).length > 0) return true;
    if (!planned) return null;          // nothing planned, nothing done — neutral
    return planned.rest === true;
  }
  function streaks() {
    var s = getSettings(), t = today();

    var cursor = t, workout = 0, guard = 0;
    // Today is not counted against you until it is over.
    if (dayFollowedPlan(t) !== true) cursor = addDays(t, -1);
    while (guard++ < 400) {
      var v = dayFollowedPlan(cursor);
      if (v === false) break;
      if (v === true) workout++;
      cursor = addDays(cursor, -1);
    }

    var wkStart = mondayOf(t);
    var done = doneSessions();
    var weekSessions = done.filter(function (x) {
      return daysBetween(wkStart, x.date) >= 0 && daysBetween(x.date, addDays(wkStart, 6)) >= 0;
    });
    var monthPrefix = t.slice(0, 7);
    var monthSessions = done.filter(function (x) { return String(x.date).slice(0, 7) === monthPrefix; });

    // Cardio and PRs are counted by WEEK, not by day. Two cardio
    // sessions a week is a target you can hit; a daily cardio streak
    // would read 0 almost always and mean nothing when it didn't.
    function weeklyStreak(test) {
      var wk = wkStart, n = 0, g = 0;
      if (!test(wk)) wk = addDays(wk, -7);      // the current week is still open
      while (g++ < 200 && test(wk)) { n++; wk = addDays(wk, -7); }
      return n;
    }
    var cardioStreak = s.weeklyCardioGoal > 0 ? weeklyStreak(function (wk) {
      var end = addDays(wk, 6);
      var n = done.filter(function (x) {
        return laneOf(x.type) === 'cardio' && daysBetween(wk, x.date) >= 0 && daysBetween(x.date, end) >= 0;
      }).length;
      return n >= s.weeklyCardioGoal;
    }) : 0;
    var prStreak = weeklyStreak(function (wk) { return prsBetween(wk, addDays(wk, 6)).length > 0; });

    return {
      workout: workout,
      weekDone: weekSessions.length, weekGoal: s.weeklyWorkoutGoal,
      monthDone: monthSessions.length,
      steps: stepStats().streak,
      cardio: cardioStreak,
      pr: prStreak
    };
  }

  // --- the weekly scorecard --------------------------------------------
  // Derived on demand for any week. Nothing about it is stored, so
  // correcting a session's date on Sunday corrects the scorecard too.
  function scorecard(weekStartISO) {
    var s = getSettings();
    var start = mondayOf(weekStartISO || today());
    var end = addDays(start, 6);
    var t = today();
    function inWeek(d) { return daysBetween(start, d) >= 0 && daysBetween(d, end) >= 0; }

    var sessions = doneSessions().filter(function (x) { return inWeek(x.date); });
    var cardio = sessions.filter(function (x) { return laneOf(x.type) === 'cardio'; });
    var rows = daysRange(start, end);
    var stepsTotal = rows.reduce(function (a, r) { return a + r.steps; }, 0);

    var wFrom = weightOn(addDays(start, -1)) || weightOn(start);
    var wTo = weightOn(daysBetween(t, end) >= 0 ? t : end);

    var parts = [];
    parts.push(Math.min(1, s.weeklyWorkoutGoal ? sessions.length / s.weeklyWorkoutGoal : 0));
    parts.push(Math.min(1, s.stepGoal ? stepsTotal / (s.stepGoal * 7) : 0));
    if (s.weeklyCardioGoal > 0) parts.push(Math.min(1, cardio.length / s.weeklyCardioGoal));

    return {
      weekStart: start, weekEnd: end, isCurrent: inWeek(t),
      training: { done: sessions.length, goal: s.weeklyWorkoutGoal },
      steps: { total: stepsTotal, goal: s.stepGoal * 7 },
      cardio: { done: cardio.length, goal: s.weeklyCardioGoal },
      weight: { from: wFrom, to: wTo, delta: Math.round((wTo - wFrom) * 10) / 10, unit: s.weightUnit },
      prs: prsBetween(start, end).length,
      volume: sessions.reduce(function (a, x) { return a + sessionVolume(x); }, 0),
      sessions: sessions,
      overall: parts.length ? Math.round((parts.reduce(function (a, b) { return a + b; }, 0) / parts.length) * 100) : 0
    };
  }

  // --- the calendar ----------------------------------------------------
  // status is one of: done · missed · rest · planned · future · open
  function dayStatus(dateStr) {
    var t = today();
    var did = sessionsOn(dateStr);
    var planned = plannedFor(dateStr);
    if (did.length) return { status: 'done', sessions: did, planned: planned };
    var past = daysBetween(dateStr, t) > 0;
    if (planned && planned.rest) return { status: 'rest', sessions: [], planned: planned };
    if (planned) return { status: past ? 'missed' : 'planned', sessions: [], planned: planned };
    return { status: past ? 'open' : 'future', sessions: [], planned: null };
  }
  // The seven cells of the Week Bar: type, status, and the day's volume
  // as a fraction of the best day in that week.
  function weekBar(weekStartISO) {
    var start = mondayOf(weekStartISO || today());
    var cells = WEEKDAYS.map(function (w, i) {
      var d = addDays(start, i);
      var info = dayStatus(d);
      var vol = info.sessions.reduce(function (a, s) { return a + sessionVolume(s); }, 0);
      return {
        date: d, key: w.key, short: w.short,
        status: info.status,
        lane: info.status === 'done' ? laneOf(info.sessions[0].type)
            : (info.planned ? laneOf(info.planned.type) : 'none'),
        name: info.status === 'done' ? info.sessions[0].name : (info.planned ? info.planned.name : ''),
        volume: vol,
        steps: getDay(d).steps,
        sets: info.sessions.reduce(function (a, s) { return a + sessionSetCount(s); }, 0),
        isToday: d === today()
      };
    });
    var peak = Math.max.apply(null, cells.map(function (c) { return c.volume; }).concat([1]));
    cells.forEach(function (c) { c.fill = c.volume > 0 ? clamp(c.volume / peak, 0.14, 1) : 0; });
    return { weekStart: start, cells: cells, peak: peak };
  }

  // ============================================================
  // IMPORT — one-time, read-only, and never automatic.
  //
  // Reads the two older fitness pages' own storage keys directly and
  // copies each routine in as a Palaestra template plus whatever
  // exercises it needs. Dedupe is per record via importSource +
  // importSourceId, so re-running only ever adds what is genuinely
  // new: a program since renamed or re-ordered here is left alone.
  // Nothing is ever written back to `fitstudio:` or `fitness:`.
  // ============================================================
  function guessMuscle(name) {
    var n = String(name || '').toLowerCase();
    if (/bench|chest|fly|pec|push.?up|dip/.test(n)) return 'Chest';
    if (/row|pull.?up|chin|lat|deadlift|shrug|pulldown/.test(n)) return 'Back';
    if (/shoulder|overhead press|ohp|lateral|rear delt|upright/.test(n)) return 'Shoulders';
    if (/curl/.test(n)) return /leg curl|hamstring/.test(n) ? 'Legs' : 'Biceps';
    if (/tricep|skull|pushdown|kickback/.test(n)) return 'Triceps';
    if (/squat|lunge|leg press|leg extension|hack|quad|hamstring/.test(n)) return 'Legs';
    if (/glute|hip thrust|bridge/.test(n)) return 'Glutes';
    if (/calf|calves/.test(n)) return 'Calves';
    if (/plank|crunch|\bab\b|\babs\b|core|sit.?up|hanging/.test(n)) return 'Core';
    if (/carry|grip|wrist|forearm/.test(n)) return 'Forearms';
    if (/run|jog|bike|cycle|rower|rowing|treadmill|cardio|walk|sprint|hiit/.test(n)) return 'Cardio';
    return 'Full Body';
  }
  function guessType(name, category) {
    var n = (String(name || '') + ' ' + String(category || '')).toLowerCase();
    if (/push/.test(n)) return 'Push';
    if (/pull/.test(n)) return 'Pull';
    if (/lower/.test(n)) return 'Lower';
    if (/leg/.test(n)) return 'Legs';
    if (/upper/.test(n)) return 'Upper';
    if (/full.?body/.test(n)) return 'Full Body';
    if (/cardio|run|hiit|conditioning/.test(n)) return 'Cardio';
    if (/mobility|stretch|yoga|flexib/.test(n)) return 'Mobility';
    return 'Custom';
  }
  // Finds an existing library exercise by import identity first, then by
  // name — so importing from both older pages does not create two
  // "Dumbbell Row" records.
  function ensureExercise(spec, source, sourceId) {
    var all = Exercises.list();
    var byImport = all.filter(function (x) {
      return sourceId && x.importSource === source && x.importSourceId === sourceId;
    })[0];
    if (byImport) return byImport;
    var lower = String(spec.name || '').trim().toLowerCase();
    var byName = all.filter(function (x) { return lower && String(x.name).trim().toLowerCase() === lower; })[0];
    if (byName) return byName;
    var media = [];
    if (spec.photo) media.push(mediaModel({ kind: 'image', url: spec.photo, name: 'Imported photo' }));
    if (spec.video) media.push(mediaModel({ kind: 'video', url: spec.video, name: 'Imported video' }));
    return Exercises.add({
      name: spec.name,
      muscle: guessMuscle(spec.name),
      equipment: spec.equipment || '',
      sets: spec.sets, repMin: spec.repMin, repMax: spec.repMax, restSec: spec.restSec,
      notes: spec.notes || '',
      media: media,
      order: Exercises.nextOrder(),
      importSource: source, importSourceId: sourceId || ''
    });
  }
  function importPrograms() {
    var added = { templates: 0, exercises: 0, skipped: 0 };
    var before = Exercises.list().length;
    var existing = Templates.list();
    function alreadyImported(source, id) {
      return existing.some(function (t) { return t.importSource === source && t.importSourceId === id; });
    }

    // --- fitnessstudio.html -------------------------------------------
    var fsTemplates = foreignGet('fitstudio:templates');
    (Array.isArray(fsTemplates) ? fsTemplates : []).forEach(function (t) {
      if (!t || !t.id) return;
      if (alreadyImported('fitstudio', t.id)) { added.skipped++; return; }
      var items = (Array.isArray(t.exercises) ? t.exercises : []).map(function (e) {
        var ex = ensureExercise({
          name: e.name, equipment: e.equipment, sets: e.sets, repMin: e.repMin,
          repMax: e.repMax, restSec: e.restSec, notes: e.notes, photo: e.photo, video: e.video
        }, 'fitstudio', e.id);
        return { exerciseId: ex.id, sets: e.sets, repMin: e.repMin, repMax: e.repMax, restSec: e.restSec };
      });
      Templates.add({
        name: t.name || 'Imported program',
        type: guessType(t.name, t.category),
        items: items,
        order: Templates.nextOrder(),
        importSource: 'fitstudio', importSourceId: t.id
      });
      added.templates++;
    });

    // --- index.html's Fitness Studio tab -------------------------------
    var equipment = foreignGet('fitness:equipment');
    var eqById = {};
    (Array.isArray(equipment) ? equipment : []).forEach(function (q) { if (q && q.id) eqById[q.id] = q.name || ''; });
    var fTemplates = foreignGet('fitness:templates');
    (Array.isArray(fTemplates) ? fTemplates : []).forEach(function (t) {
      if (!t || !t.id) return;
      if (alreadyImported('fitness', t.id)) { added.skipped++; return; }
      var items = (Array.isArray(t.exercises) ? t.exercises : []).map(function (e) {
        var ex = ensureExercise({
          name: e.name, equipment: eqById[e.equipmentId] || '', sets: e.sets, repMin: e.repMin,
          repMax: e.repMax, restSec: e.restSec, notes: e.notes, photo: e.photoUrl, video: e.videoUrl
        }, 'fitness', e.id);
        return { exerciseId: ex.id, sets: e.sets, repMin: e.repMin, repMax: e.repMax, restSec: e.restSec };
      });
      Templates.add({
        name: t.name || 'Imported program',
        type: guessType(t.name, t.gymType),
        items: items,
        order: Templates.nextOrder(),
        importSource: 'fitness', importSourceId: t.id
      });
      added.templates++;
    });

    added.exercises = Exercises.list().length - before;
    storeSet(KEYS.imported, Date.now());
    return added;
  }
  function importAvailable() {
    var a = foreignGet('fitstudio:templates'), b = foreignGet('fitness:templates');
    return (Array.isArray(a) ? a.length : 0) + (Array.isArray(b) ? b.length : 0);
  }

  // ============================================================
  // SEEDING — a starter exercise library only, and never before the
  // cloud has had its chance.
  //
  // On a fresh device the local store is empty until the first pull
  // lands. Seeding immediately would write starter rows locally, sync
  // would push them, and the push would overwrite the real 'palaestra'
  // row. Same guard, same reason, as resource-data.js's and
  // chrysalis-data.js's own.
  //
  // Exercises only — no templates, no schedule, no invented history. A
  // routine is a decision; the app does not get to make it for you.
  // ============================================================
  var STARTER_EXERCISES = [
    ['Barbell Bench Press', 'Chest', 'Barbell', 4, 5, 8, 150],
    ['Incline Dumbbell Press', 'Chest', 'Dumbbell', 3, 8, 12, 90],
    ['Cable Fly', 'Chest', 'Cable', 3, 12, 15, 60],
    ['Dumbbell Row', 'Back', 'Dumbbell', 4, 8, 12, 90],
    ['Pull-Up', 'Back', 'Bodyweight', 4, 5, 10, 120],
    ['Lat Pulldown', 'Back', 'Cable', 3, 10, 12, 90],
    ['Overhead Press', 'Shoulders', 'Barbell', 4, 5, 8, 120],
    ['Lateral Raise', 'Shoulders', 'Dumbbell', 3, 12, 15, 60],
    ['Rear Delt Fly', 'Shoulders', 'Dumbbell', 3, 12, 15, 60],
    ['Dumbbell Curl', 'Biceps', 'Dumbbell', 3, 8, 12, 60],
    ['Hammer Curl', 'Biceps', 'Dumbbell', 3, 10, 12, 60],
    ['Triceps Pushdown', 'Triceps', 'Cable', 3, 10, 15, 60],
    ['Back Squat', 'Legs', 'Barbell', 4, 5, 8, 180],
    ['Romanian Deadlift', 'Legs', 'Barbell', 3, 8, 10, 150],
    ['Leg Press', 'Legs', 'Machine', 3, 10, 15, 90],
    ['Hip Thrust', 'Glutes', 'Barbell', 3, 8, 12, 90],
    ['Standing Calf Raise', 'Calves', 'Machine', 4, 12, 20, 45],
    ['Farmer Carry', 'Forearms', 'Dumbbell', 3, 1, 1, 90],
    ['Plank', 'Core', 'Bodyweight', 3, 1, 1, 45],
    ['Treadmill Walk', 'Cardio', 'Treadmill', 1, 1, 1, 0],
    ['Stationary Bike', 'Cardio', 'Bike', 1, 1, 1, 0]
  ];
  // ============================================================
  // §PROGRAMS — PROJECT GOJO (2026-12-13).
  //
  // Replaces the HIGH / MID / LOW superset week. Damian chose to
  // REPLACE it: the old routines are snapshotted (see §PROGRAM RESET)
  // and removed, every logged session stays exactly as it was.
  //
  // THE PROGRAM IS NOT IN THIS FILE. It lives in palaestra-gojo.js
  // (window.PalGojo), generated from docs/gojo/gojo-program.json, and
  // this section only turns it into routines. Pages that load this file
  // without palaestra-gojo.js (Main, Future Self) never install
  // anything, and resetProgramsOnce() refuses to run without it rather
  // than mark a reset done that it could not do.
  //
  // A routine item carries `ref` ('thursday-c1'), the join back to its
  // card: technique, research and physique note are looked up, never
  // copied into storage.
  //
  // THE LEVEL IS NOT THE VOLUME KNOB ANY MORE. Every GOJO routine has
  // level '' ("stands in at every level"), so plannedFor() and Main's
  // Today card keep working whatever pal:levels says. GOJO's own knob
  // is Introductory / Full volume, in pal:gojo — see §GOJO.
  // ============================================================
  var GOJO_SOURCE = 'program-gojo';
  var GOJO_TYPE = { mon: 'Upper', tue: 'Lower', thu: 'Upper', sat: 'Lower' };
  function gojo() {
    var G = global.PalGojo;
    return G && Array.isArray(G.days) && G.moves ? G : null;
  }
  // The day records, or [] where palaestra-gojo.js is not loaded.
  function programRoutines() { var G = gojo(); return G ? G.days : []; }
  function gojoDay(dayKey) {
    var days = programRoutines();
    for (var i = 0; i < days.length; i++) if (days[i].key === dayKey) return days[i];
    return null;
  }
  // Every card by ref, with its block and day alongside.
  function gojoCard(ref) {
    var days = programRoutines();
    for (var i = 0; i < days.length; i++) {
      for (var j = 0; j < days[i].blocks.length; j++) {
        var b = days[i].blocks[j];
        for (var k = 0; k < b.exercises.length; k++) {
          if (b.exercises[k].ref === ref) return { day: days[i], block: b, ex: b.exercises[k] };
        }
      }
    }
    return null;
  }
  // The installed routine for a GOJO day, or null when it has been deleted.
  function gojoTemplate(dayKey) {
    var id = 'gojo:' + dayKey;
    return Templates.list().filter(function (t) {
      return t.importSource === GOJO_SOURCE && t.importSourceId === id;
    })[0] || null;
  }
  function gojoResearch(id) {
    var G = gojo();
    if (!G) return null;
    for (var i = 0; i < G.research.length; i++) if (G.research[i].id === id) return G.research[i];
    return null;
  }
  // The first card that uses a movement — its prescription seeds a NEW
  // library exercise. An existing one keeps its own defaults; the routine
  // items override them explicitly anyway.
  function firstUseOf(G, move) {
    for (var i = 0; i < G.days.length; i++) {
      for (var j = 0; j < G.days[i].blocks.length; j++) {
        var b = G.days[i].blocks[j];
        for (var k = 0; k < b.exercises.length; k++) {
          if (b.exercises[k].move === move) return { block: b, ex: b.exercises[k] };
        }
      }
    }
    return null;
  }

  // Matching a program exercise to one already in the library. Normalised
  // rather than exact, because "Incline DB Press" and "Incline Dumbbell
  // Press" are the same movement and a library holding both is a library
  // whose history is split down the middle.
  function exMatchKey(name) {
    return String(name || '').toLowerCase()
      .replace(/\bdb\b/g, 'dumbbell')
      .replace(/flyes/g, 'fly')
      .replace(/[^a-z]/g, '')
      .replace(/s$/, '');
  }
  function findExerciseByName(name) {
    var want = exMatchKey(name);
    return Exercises.list().filter(function (e) { return exMatchKey(e.name) === want; })[0] || null;
  }
  // A record still carrying only what ensureSeeded() gave it. Filling in the
  // cues and the unit on one of these is an improvement; doing it to a record
  // the reader has edited would be an overwrite, so it is never done.
  function looksUntouched(e) {
    return !e.notes && !(e.media || []).length && !e.trackId && !e.importSource;
  }

  /**
   * Install (or repair) the PROJECT GOJO routines.
   *
   * Additive and idempotent, exactly as the HIGH/MID/LOW installer was:
   * a library exercise is found by normalised name — then by its
   * aliases, so "Dumbbell Lateral Raise" adopts the "Lateral Raises"
   * you already have and its history comes with it — and only a missing
   * one is created. A routine is keyed by importSourceId, so one you have
   * since edited is left exactly as it is.
   *
   * @returns {{exercises:number, exercisesEnriched:number, routines:number}}
   */
  function installPrograms() {
    var res = { exercises: 0, exercisesEnriched: 0, routines: 0 };
    var G = gojo();
    if (!G) return res;
    var byMove = {};

    Object.keys(G.moves).forEach(function (key, i) {
      var m = G.moves[key];
      var byImport = Exercises.list().filter(function (x) {
        return x.importSource === GOJO_SOURCE && x.importSourceId === 'ex:' + key;
      })[0];
      var found = byImport || findExerciseByName(m.name);
      if (!found) {
        (m.aliases || []).some(function (a) { found = findExerciseByName(a); return !!found; });
      }
      if (found) { byMove[key] = found; return; }
      var first = firstUseOf(G, key);
      if (!first) return;
      byMove[key] = Exercises.add({
        name: m.name, muscle: m.muscle, equipment: m.equipment,
        sets: first.ex.sets, repMin: first.ex.repMin, repMax: first.ex.repMax,
        restSec: first.block.restMin, unit: first.ex.unit, perSide: first.ex.perSide,
        notes: first.ex.technique,
        order: 1000 + i,
        importSource: GOJO_SOURCE, importSourceId: 'ex:' + key
      });
      res.exercises++;
    });

    var have = {};
    Templates.list().forEach(function (t) {
      if (t.importSource === GOJO_SOURCE && t.importSourceId) have[t.importSourceId] = true;
    });

    G.days.forEach(function (d, i) {
      var sourceId = 'gojo:' + d.key;
      if (have[sourceId]) return;
      var items = [];
      d.blocks.forEach(function (b, bi) {
        b.exercises.forEach(function (e) {
          var ex = byMove[e.move];
          items.push({
            exerciseId: ex ? ex.id : '',
            sets: e.sets, repMin: e.repMin, repMax: e.repMax,
            // The LOWER bound of the block's range: the timer starts there
            // and the logger offers +30s up to the top of it.
            restSec: b.restMin,
            unit: e.unit, perSide: e.perSide,
            // A block of one is not a superset, so it is left unblocked —
            // the same rule the superset week used. A finisher stays a
            // finisher; it never grows a fictional partner.
            block: b.exercises.length > 1 ? bi + 1 : 0,
            note: '',
            ref: e.ref
          });
        });
      });
      Templates.add({
        name: d.day + ' — ' + d.title,
        type: GOJO_TYPE[d.key] || 'Custom',
        days: [d.key], level: '',
        notes: d.objective + ' ' + G.warmup,
        order: i,
        importSource: GOJO_SOURCE, importSourceId: sourceId,
        items: items
      });
      res.routines++;
    });

    // The other three days, as the program's own schedule has them:
    // Wednesday an easy walk, Friday recovery, Sunday rest. A REST routine,
    // because that is what Main's Today card and the streak read — a rest
    // day taken keeps the plan, where "nothing scheduled" is merely silent.
    if (!have['gojo:rest']) {
      Templates.add({
        name: 'Recovery — easy walk or rest', type: 'Rest',
        days: ['wed', 'fri', 'sun'], level: '',
        notes: 'Nothing required. An easy 10–20 minute walk if you feel like it; adjust for work fatigue.',
        order: G.days.length,
        importSource: GOJO_SOURCE, importSourceId: 'gojo:rest',
        items: []
      });
      res.routines++;
    }

    if (res.routines || res.exercises) storeSet(KEYS.programsAt, Date.now());
    return res;
  }
  // The four TRAINING routines (the rest day is not counted).
  function programsInstalled() {
    return Templates.list().filter(function (t) {
      return t.importSource === GOJO_SOURCE && t.type !== 'Rest';
    }).length;
  }

  // ============================================================
  // §PROGRAM RESET
  //
  // installPrograms() is additive on purpose: a routine you have since
  // edited is yours, and it never overwrites one. That is exactly wrong for
  // a week that has been REPLACED. The superset program is not a correction
  // of the eight-exercises-a-day week that came before it, it is a
  // different week, and leaving the old routines beside the new ones would
  // put two Monday Pushes on one schedule row.
  //
  // So this removes every routine and writes the program fresh. It is
  // destructive by design, which is why:
  //
  //   - it snapshots first, through PalBackup, under `palbak:` where no
  //     sync can reach it — the old week stays one Restore away at #/data;
  //   - the "done" marker is SYNCED (pal:), so the device that runs it
  //     pushes both the new routines and the marker, and every other device
  //     pulls them and skips;
  //   - it never runs before the cloud's first word, for the same reason
  //     seeding and migrateSchedule() do not: a decision made against a
  //     store that has not been filled in yet is a decision about the wrong
  //     data.
  //
  // Sessions, the exercise library, levels and days are untouched. Only
  // Templates are replaced.
  // ============================================================
  // 2026-12-13: the second reset, to PROJECT GOJO. Gentler than the
  // first in one way: it removes only routines a PROGRAM installed
  // (program-hml, or an older GOJO install), and a routine you built by
  // hand is KEPT, just taken off the schedule — GOJO owns the week now,
  // and two routines on one Monday is the problem a reset exists to stop.
  var PROGRAM_RESET_ID = 'gojo-2026-12';
  var LEGACY_RESET_DONE = 'supersets-2026-08-25';
  function programResetDone() { return storeGet(KEYS.gojoReset) === PROGRAM_RESET_ID; }
  function replacePrograms() {
    if (!gojo()) return null;
    if (global.PalBackup && global.PalBackup.snapshot) {
      global.PalBackup.snapshot('before-drop', { force: true, pinned: true });
    }
    var removed = 0, unscheduled = 0;
    Templates.list().forEach(function (t) {
      if (t.importSource === 'program-hml' || t.importSource === GOJO_SOURCE) {
        Templates.remove(t.id); removed++;
      } else if ((t.days || []).length) {
        Templates.update(t.id, { days: [] }); unscheduled++;
      }
    });
    var r = installPrograms();
    storeSet(KEYS.gojoReset, PROGRAM_RESET_ID);
    storeSet(KEYS.programReset, LEGACY_RESET_DONE);
    return { removed: removed, unscheduled: unscheduled, routines: r.routines, exercises: r.exercises };
  }
  // Called once, after the cloud has spoken. Returns null when there was
  // nothing to do, so a caller can tell "ran" from "already done". Never
  // marks itself done on a page without the program to install.
  function resetProgramsOnce() {
    if (!gojo() || programResetDone()) return null;
    return replacePrograms();
  }

  // ============================================================
  // §GOJO — the program's settings, and everything derived from them.
  //
  // pal:gojo holds THREE answers and nothing else:
  //   startDate    — when week 1 began. Blank until Damian sets it; the
  //                  page asks rather than assuming today.
  //   mode         — 'intro' or 'full'. Introductory is the default, as
  //                  the program's own weeks 1–2 say. It NEVER changes by
  //                  itself: a week passing is not evidence of readiness.
  //   introRounds  — 1 or 2 rounds per block while Introductory.
  //
  // Not written until something is set, and under `pal:`, so it rides the
  // existing row with no sync change. Deliberately NOT in data-registry's
  // `counted` list, same as pal:house: a key that is legitimately absent
  // would read as a fault.
  //
  // Week, phase, checkpoints, adherence, the last comparable session and
  // the progression hint are all computed on read. None is stored.
  // ============================================================
  function gojoSettingsModel(d) {
    d = d || {};
    var s = str(d.startDate, 10);
    return {
      startDate: /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : '',
      mode: d.mode === 'full' ? 'full' : 'intro',
      introRounds: Math.round(num(d.introRounds, 2)) === 1 ? 1 : 2
    };
  }
  function getGojo() { return gojoSettingsModel(storeGet(KEYS.gojo)); }
  function hasGojoSettings() { return storeGet(KEYS.gojo) != null; }
  function setGojo(patch) {
    var next = gojoSettingsModel(Object.assign({}, getGojo(), patch || {}));
    storeSet(KEYS.gojo, next);
    return next;
  }

  /**
   * Where a date sits in the 12 weeks.
   * null — no start date set.
   * { before: true, daysToStart } — the start is still ahead.
   * { week: 1..12, complete: false } — inside the block.
   * { week: 12, complete: true, over: n } — past it; time to reassess.
   */
  function gojoWeek(dateStr) {
    var s = getGojo().startDate;
    if (!s) return null;
    var d = daysBetween(s, dateStr || today());
    if (d < 0) return { before: true, daysToStart: -d, week: 0, complete: false };
    var w = Math.floor(d / 7) + 1;
    return { before: false, week: Math.min(w, 12), complete: w > 12, over: Math.max(0, w - 12), dayOfWeek: (d % 7) + 1 };
  }
  function gojoPhase(week) {
    var G = gojo();
    if (!G || !week) return null;
    for (var i = 0; i < G.roadmap.length; i++) {
      var p = G.roadmap[i];
      if (week >= p.weeks[0] && week <= p.weeks[1]) return p;
    }
    return G.roadmap[G.roadmap.length - 1];
  }
  // Baseline is the start date; every later check falls on the LAST day of
  // its week, because "the week-4 check" is the one you do after week 4.
  function gojoCheckpoints() {
    var G = gojo(), s = getGojo().startDate;
    if (!G) return [];
    return G.checkpoints.map(function (c) {
      var date = s ? (c.week === 1 ? s : addDays(s, c.week * 7 - 1)) : '';
      return { week: c.week, title: c.title, date: date, past: !!date && date < today() };
    });
  }
  function nextCheckpoint() {
    var t = today();
    return gojoCheckpoints().filter(function (c) { return c.date && c.date >= t; })[0] || null;
  }

  /**
   * How many working sets a routine comes to, at full volume and at the
   * mode asked for. Introductory caps every exercise at introRounds sets
   * and marks blocks after the second as optional — the program's own
   * "prioritise supersets A and B when limited to 30 minutes".
   */
  function plannedSets(tpl, mode, introRounds) {
    var out = { prescribed: 0, planned: 0, priority: 0 };
    if (!tpl) return out;
    var rounds = introRounds === 1 ? 1 : 2;
    var blockNo = 0, lastBlock = -1;
    (tpl.items || []).forEach(function (it, i) {
      var ex = Exercises.get(it.exerciseId);
      var sets = it.sets == null ? (ex ? ex.sets : 3) : it.sets;
      var b = it.block || 0;
      if (b === 0 || b !== lastBlock) blockNo++;
      lastBlock = b === 0 ? -1 - i : b;
      var mine = mode === 'intro' ? Math.min(sets, rounds) : sets;
      out.prescribed += sets;
      out.planned += mine;
      if (blockNo <= 2) out.priority += mine;
    });
    return out;
  }
  // The letter of a GOJO block ('A'…'D') from an entry or item's ref, or ''.
  function blockLetter(ref) {
    var m = /-([a-z])\d+$/.exec(String(ref || ''));
    return m ? m[1].toUpperCase() : '';
  }

  /**
   * This week, Monday first: which days GOJO schedules, which are done.
   * "Done" is any finished session on that date — starting Thursday's
   * routine on a Wednesday is still training, and nothing here may read
   * an honest answer as a failure.
   */
  function weekAdherence(dateStr) {
    var t = dateStr || today();
    var mon = mondayOf(t);
    var sched = getSchedule();
    var days = DAY_KEYS.map(function (dk, i) {
      var date = addDays(mon, i);
      var tpl = sched[dk] ? (sched[dk].any || sched[dk].high || sched[dk].mid || sched[dk].low) : null;
      var scheduled = !!(tpl && tpl.type !== 'Rest');
      return { key: dk, date: date, scheduled: scheduled, template: scheduled ? tpl : null,
               done: sessionsOn(date).length > 0, past: date < t, today: date === t };
    });
    var scheduled = days.filter(function (d) { return d.scheduled; });
    return {
      days: days,
      scheduled: scheduled.length,
      dueSoFar: scheduled.filter(function (d) { return d.date <= t; }).length,
      doneScheduled: scheduled.filter(function (d) { return d.done; }).length,
      doneAny: days.filter(function (d) { return d.done; }).length
    };
  }

  // The next GOJO training day on or after a date (today if it is one).
  function nextTrainingDay(dateStr) {
    var t = dateStr || today();
    var sched = getSchedule();
    for (var i = 0; i < 7; i++) {
      var date = addDays(t, i), dk = weekdayKey(date), slot = sched[dk];
      var tpl = slot ? (slot.any || slot.high || slot.mid || slot.low) : null;
      if (tpl && tpl.type !== 'Rest') return { date: date, key: dk, template: tpl, isToday: i === 0 };
    }
    return null;
  }

  /**
   * The most recent FINISHED session that logged this exercise, with the
   * sets actually done. Matched by exerciseId, so an aliased library
   * record ("Lateral Raises") brings its pre-GOJO history with it.
   */
  function lastComparable(exerciseId, exceptSessionId) {
    if (!exerciseId) return null;
    var list = sessionsSorted();
    for (var i = 0; i < list.length; i++) {
      var s = list[i];
      if (s.status !== 'done' || s.id === exceptSessionId) continue;
      var entry = (s.entries || []).filter(function (e) {
        return e.exerciseId === exerciseId && (e.sets || []).some(function (x) { return x.done; });
      })[0];
      if (!entry) continue;
      return {
        sessionId: s.id, date: s.date, entry: entry,
        sets: entry.sets.filter(function (x) { return x.done; }).map(function (x) {
          return { weight: x.weight, reps: x.reps, rir: x.rir == null ? null : x.rir, assist: x.assist || '' };
        })
      };
    }
    return null;
  }
  function recentComparable(exerciseId, n) {
    var out = [], seen = {};
    var list = sessionsSorted();
    for (var i = 0; i < list.length && out.length < n; i++) {
      var s = list[i];
      if (s.status !== 'done' || seen[s.id]) continue;
      var entry = (s.entries || []).filter(function (e) {
        return e.exerciseId === exerciseId && (e.sets || []).some(function (x) { return x.done; });
      })[0];
      if (!entry) continue;
      seen[s.id] = true;
      out.push({ date: s.date, sets: entry.sets.filter(function (x) { return x.done; }) });
    }
    return out;
  }

  var DUMBBELLS = [15, 25, 35, 45];
  function nextDumbbell(w) {
    w = num(w, 0);
    for (var i = 0; i < DUMBBELLS.length; i++) if (DUMBBELLS[i] > w) return DUMBBELLS[i];
    return 0;
  }

  /**
   * A SUGGESTION, never an action. Fires only when the top of the rep range
   * was reached on every working set in each of the last TWO sessions that
   * logged this exercise, and no set in them was taken to failure (RIR 0).
   * Nothing is changed by it: the reader decides.
   *
   * The dumbbells jump 10 lb at a time, so the next pair is offered with its
   * honest alternative — more reps, less assistance, a harder variation.
   */
  function progressionHint(exerciseId, repMax, unit) {
    var two = recentComparable(exerciseId, 2);
    if (two.length < 2 || !repMax) return null;
    var topped = two.every(function (s) {
      return s.sets.length > 0 && s.sets.every(function (x) {
        return x.reps >= repMax && x.rir !== 0;
      });
    });
    if (!topped) return null;
    var latest = two[0].sets;
    var assisted = latest.some(function (x) { return x.assist; });
    var w = latest.reduce(function (m, x) { return Math.max(m, num(x.weight, 0)); }, 0);
    var what = unit === 'sec' ? 'hold' : 'reps';
    if (assisted) {
      return { kind: 'assist', text: 'Top of the range twice running. Try a little less assistance next time.' };
    }
    if (w <= 0) {
      return { kind: 'variation', text: 'Top of the range twice running. Add ' + what + ' or move to a harder variation.' };
    }
    var next = nextDumbbell(w);
    if (!next) {
      return { kind: 'reps', text: 'Top of the range twice running at your heaviest pair. Add reps (up to 20–25) or a harder variation.' };
    }
    return { kind: 'weight', next: next,
      text: 'Top of the range twice running. Try the ' + next + ' lb pair — if it will not reach the bottom of the range, add reps at ' + w + ' lb instead.' };
  }

  function isEmptyEverywhere() {
    return !Exercises.list().length && !Templates.list().length &&
           !Sessions.list().length && !Body.list().length;
  }
  function ensureSeeded() {
    if (storeGet(KEYS.seeded)) return false;
    if (!isEmptyEverywhere()) { storeSet(KEYS.seeded, true); return false; }
    STARTER_EXERCISES.forEach(function (row, i) {
      Exercises.add({
        name: row[0], muscle: row[1], equipment: row[2],
        sets: row[3], repMin: row[4], repMax: row[5], restSec: row[6], order: i
      });
    });
    storeSet(KEYS.seeded, true);
    return true;
  }
  // Seeding decides "is this device genuinely empty?", and getting that
  // wrong on a slow connection is expensive: the seed's own writes are
  // pushed, sync.js replaces the row's whole data column, and an entire
  // account collapses to twenty-one starter exercises.
  //
  // It used to wait a flat 1200ms and then guess. Worse, the flag it checked
  // — remoteRef.applied — is set from onApplied, which fires only when the
  // incoming row DIFFERED. A row that matched, or a row that was legitimately
  // empty, looked identical to no answer at all, so the guess was taken far
  // more often than intended.
  //
  // sync.js now reports arrival separately (onPulled), so the wait is for a
  // real event. The timeout survives only as a backstop for the case where
  // there is no cloud at all — no supabase client, no network, sync.js never
  // mounted — because a first-run device offline forever still has to seed.
  function seedAfterSyncAttempt(remoteRef, onDone) {
    var fired = false;
    var run = function () {
      if (fired) return;
      fired = true;
      var seeded = ensureSeeded();
      if (typeof onDone === 'function') onDone(seeded);
    };
    if (remoteRef && (remoteRef.pulled || remoteRef.applied)) { run(); return; }
    if (remoteRef) remoteRef.onPulled = run;
    setTimeout(run, 8000);
  }

  // ============================================================
  // IMAGES — compress before storing, then hand to PhotoStore.
  // Verbatim recipe from businessdash-data.js / chrysalis-data.js.
  // ============================================================
  function compressImageDataUrl(dataUrl, maxDim, quality) {
    maxDim = maxDim || 1200; quality = quality || 0.82;
    return new Promise(function (resolve) {
      try {
        var img = new Image();
        img.onload = function () {
          var w = img.width, h = img.height;
          var scale = Math.min(1, maxDim / Math.max(w, h));
          var cw = Math.max(1, Math.round(w * scale)), ch = Math.max(1, Math.round(h * scale));
          var c = document.createElement('canvas');
          c.width = cw; c.height = ch;
          var ctx = c.getContext('2d');
          if (!ctx) { resolve(dataUrl); return; }
          ctx.drawImage(img, 0, 0, cw, ch);
          try { resolve(c.toDataURL('image/jpeg', quality)); }
          catch (e) { resolve(dataUrl); }
        };
        img.onerror = function () { resolve(dataUrl); };
        img.src = dataUrl;
      } catch (e) { resolve(dataUrl); }
    });
  }
  function readFileAsDataUrl(file) {
    return new Promise(function (resolve) {
      try {
        var r = new FileReader();
        r.onload = function () { resolve(String(r.result)); };
        r.onerror = function () { resolve(''); };
        r.readAsDataURL(file);
      } catch (e) { resolve(''); }
    });
  }

  // ============================================================
  // AUTOSAVE — per field, never one shared timer.
  //
  // A single timer shared across a form means typing in field A and
  // then field B within the debounce window clears A's timer and loses
  // A's edit. That was a real bug on The Chrysalis, not a hypothetical
  // one. Fires on debounced input (so a long note is durable WHILE
  // typing), on blur (which fires before the navigation a link click
  // starts, and is what actually saves the last sentence), and on
  // change — plus a sweep at pagehide as a backstop, never as the only
  // chance.
  // ============================================================
  var autosaves = [];
  function autosave(el, commit, ms) {
    if (!el || typeof commit !== 'function') return null;
    var timer = null, dirty = false, last = el.value;
    function fire() {
      if (timer) { clearTimeout(timer); timer = null; }
      if (!dirty) return;
      dirty = false; last = el.value;
      commit(last);
    }
    el.addEventListener('input', function () {
      if (el.value === last) return;
      dirty = true;
      if (timer) clearTimeout(timer);
      timer = setTimeout(fire, ms == null ? 260 : ms);
    });
    el.addEventListener('blur', fire);
    el.addEventListener('change', fire);
    if (autosaves.length > 64) autosaves = autosaves.filter(function (h) { return h.el.isConnected; });
    var handle = { el: el, flush: fire };
    autosaves.push(handle);
    return handle;
  }
  autosave.flushAll = function () {
    autosaves = autosaves.filter(function (h) { return h.el.isConnected; });
    autosaves.forEach(function (h) { h.flush(); });
  };
  document.addEventListener('visibilitychange', function () { if (document.hidden) autosave.flushAll(); });
  global.addEventListener('pagehide', function () { autosave.flushAll(); });

  // Cross-tab and cross-device live updates. In row/ the IndexedDB shim
  // re-fires the same 'storage' event, so this keeps working there.
  function onChange(fn) {
    global.addEventListener('storage', function (e) {
      if (!e.key || e.key.indexOf('pal:') === 0) fn(e.key || '');
    });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) fn(''); });
  }

  // ============================================================
  // FORMATTING
  // ============================================================
  function fmtInt(n) { return String(Math.round(num(n, 0))).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  // THE REP RANGE. Reps are stored as two integers and shown as one
  // string, with an EN DASH — and that derivation used to be written out
  // in three separate places, in two files, which is exactly how the
  // dash in one of them ends up a hyphen. It lives here now.
  //   { repMin: 5, repMax: 8 }  -> '5–8'
  //   { repMin: 5, repMax: 5 }  -> '5'
  var UNIT_SUFFIX = { reps: '', sec: ' sec', min: ' min', max: '' };
  function repRange(o) {
    if (!o) return '';
    var unit = UNITS.indexOf(o.unit) !== -1 ? o.unit : 'reps';
    if (unit === 'max') return 'Max';
    var lo = Math.round(num(o.repMin, 0)), hi = Math.round(num(o.repMax, 0));
    if (!lo && !hi) return '';
    var span = (!hi || lo === hi) ? String(lo || hi) : (lo + '\u2013' + hi);
    // '/leg' rather than '/side': every per-side movement in the programs
    // shipped with this app is a single-leg one. If an arm one is ever added
    // this becomes a label on the record rather than a constant here.
    return span + UNIT_SUFFIX[unit] + (o.perSide ? '/leg' : '');
  }

  // ============================================================
  // THE REP BUTTONS
  //
  // What numbers to offer for one set, so logging reps is a tap
  // rather than a typed number. Two sources, in this order:
  //
  //   the ROUTINE — `targetReps`, written by repRange() above, so its
  //   shape is known: '8–12', '10', '45–60 sec', '15 min', '10/leg',
  //   'Max';
  //   and LAST TIME — what was actually lifted for this set index,
  //   which is the strongest signal there is about the next one.
  //
  // A hold measured in seconds and a Max set have no rep range to
  // derive anything from. Those fall back to a plain ladder rather
  // than to numbers dressed up as if they meant something.
  // ============================================================
  var REP_LADDER = [5, 8, 10, 12, 15, 20];
  var REP_CHOICE_MAX = 6;
  function repChoices(entry, prevSet) {
    var target = entry && entry.targetReps ? String(entry.targetReps) : '';
    // The same reader estimatedDuration's setSec() uses: a leading
    // integer, an optional range, an optional unit. The separator is an
    // EN DASH because that is what repRange() writes — a hyphen here
    // matches nothing at all.
    var m = /^(\d+)(?:–(\d+))?\s*(min|sec)?\b/.exec(target);
    var out = [], i, n;
    if (m && !m[3]) {
      var lo = parseInt(m[1], 10);
      var hi = m[2] ? parseInt(m[2], 10) : 0;
      if (!hi || hi === lo) {
        // One number: it, with two either side. Never below 1.
        for (i = -2; i <= 2; i++) if (lo + i >= 1) out.push(lo + i);
      } else if (hi - lo + 1 <= REP_CHOICE_MAX) {
        for (n = lo; n <= hi; n++) out.push(n);
      } else {
        // Wider than the strip holds. Step it, and keep BOTH ends —
        // the top of the range is the one you are working towards.
        var step = (hi - lo) / (REP_CHOICE_MAX - 1);
        for (i = 0; i < REP_CHOICE_MAX; i++) out.push(Math.round(lo + step * i));
      }
    }
    if (!out.length) out = REP_LADDER.slice();

    var uniq = [], seen = {};
    out.sort(function (a, b) { return a - b; });
    for (i = 0; i < out.length; i++) {
      n = out[i];
      if (n < 1 || n > 1000 || seen[n]) continue;
      seen[n] = 1; uniq.push(n);
    }
    uniq = uniq.slice(0, REP_CHOICE_MAX);

    // Last time goes IN rather than on the end — and if the strip is
    // already full, it displaces whichever number is furthest from it,
    // because that is the one least likely to be tapped.
    var prev = prevSet ? Math.round(num(prevSet.reps, 0)) : 0;
    if (prev >= 1 && prev <= 1000 && uniq.indexOf(prev) === -1) {
      if (uniq.length >= REP_CHOICE_MAX) {
        var worst = 0;
        for (i = 1; i < uniq.length; i++) {
          if (Math.abs(uniq[i] - prev) > Math.abs(uniq[worst] - prev)) worst = i;
        }
        uniq.splice(worst, 1);
      }
      uniq.push(prev);
      uniq.sort(function (a, b) { return a - b; });
    }
    return uniq;
  }

  // '4 × 5–8'. The multiplication sign is U+00D7, not the letter x.
  function setsAndReps(o) {
    if (!o) return '';
    var reps = repRange(o);
    var sets = Math.round(num(o.sets, 0));
    if (!sets) return reps;
    return reps ? sets + ' \u00d7 ' + reps : String(sets);
  }

  // '90s' / '2m' / '2m 30s'. Rest of 0 is a real answer for cardio, and
  // reads better as a dash than as '0s'.
  function fmtRest(sec) {
    var s = Math.max(0, Math.round(num(sec, 0)));
    if (!s) return '\u2014';
    if (s < 60) return s + 's';
    var m = Math.floor(s / 60), r = s % 60;
    return r ? m + 'm ' + r + 's' : m + 'm';
  }

  function fmtWeight(n) {
    var v = Math.round(num(n, 0) * 10) / 10;
    return String(v).replace(/\.0$/, '');
  }
  function fmtClock(sec) {
    var s = Math.max(0, Math.round(num(sec, 0)));
    return Math.floor(s / 60) + ':' + pad2(s % 60);
  }
  function fmtDuration(sec) {
    var s = Math.max(0, Math.round(num(sec, 0)));
    var h = Math.floor(s / 3600), m = Math.round((s % 3600) / 60);
    return h ? (h + 'h ' + m + 'm') : (m + 'm');
  }
  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // ============================================================
  // §HOUSE — the studio's own words, and the photograph behind them
  //
  // Everything this page says about itself used to be typed into the
  // markup: the hero copy for each of the five scenes, the heading
  // over every band, the seven weekday names, and what HIGH, MID and
  // LOW are called. None of it could be changed without editing a
  // file.
  //
  // It is a record now, on the one row this studio already has.
  // Written once and changed rarely, which is why it sits beside the
  // library rather than beside the session log.
  //
  // THE DEFAULTS ARE THE STRINGS THAT WERE IN THE MARKUP, so the
  // first load after this ships looks exactly like the load before
  // it, and pal:house is not written at all until something is
  // actually edited. An emptied field falls back to its default
  // rather than rendering blank: a hero with no headline is not a
  // customisation, it is a broken page.
  //
  // WHAT IS DELIBERATELY NOT HERE. The three LEVEL KEYS (high / mid /
  // low), the ten TYPE keys and the twelve MUSCLES are not words, they
  // are identifiers: every routine and every logged session carries a
  // copy of them, and a renamed key would rewrite history rather than
  // relabel it. What those three levels are CALLED is a label, and
  // labels are editable. The keys are not.
  // ============================================================

  // 2026-12-13: Damian's own Gojo reference still, for PROJECT GOJO.
  // The old staircase photograph is still on disk, and a stored heroUrl
  // that is merely the OLD default reads as "the default" — houseModel
  // writes every field on any edit, so an untouched hero was stored too.
  var HERO_DEFAULT = 'images_by_admin/palaestra/gojo-hero.webp';
  var HERO_RETIRED = ['images_by_admin/palaestra/hero-house.jpg'];

  var HOUSE_DEFAULTS = {
    heroUrl: HERO_DEFAULT,
    footLine: 'Built one honest set at a time',
    // One scene per route, keyed by hash. The headline was three
    // separate lines in the old video hero because the words were
    // revealed one at a time; the house sets it as one string and
    // lets the measure break it.
    scenes: {
      '/': {
        eyebrow: 'The plan',
        title: 'Which version today?',
        caption: 'HIGH, MID or LOW — three real options, not one and two excuses. Rest days are part of the plan too: taking one keeps the streak, skipping a session breaks it.'
      },
      '/templates': {
        eyebrow: 'Routines',
        title: 'Decide once, lift many times',
        caption: 'A routine is a decision you already made, so the tired version of you does not have to make it again.'
      },
      '/exercises': {
        eyebrow: 'The library',
        title: 'Master the few',
        caption: 'A short list of movements you do well beats a long list you do once. This is that list.'
      },
      '/history': {
        eyebrow: 'Everything so far',
        title: 'You have already done this',
        caption: 'Every session you finished is still here, and so is every weight you have beaten.'
      },
      '/data': {
        eyebrow: 'Kept safe',
        title: 'Nothing here is lost',
        caption: 'Snapshots of every routine and every session, held on this device outside everything the cloud can reach. Taken whether or not you ever open this page.'
      },
      // The logger's own short hero. Its TITLE is the session's name
      // and is never stored here — only the words around it are.
      'log': {
        eyebrow: 'In session',
        title: 'Workout',
        caption: 'One set at a time. The clock keeps itself.'
      }
    },
    // The heading over each band. Keyed by view, not by route, because
    // the schedule view carries two.
    bands: {
      schedule:  'The week',
      workouts:  'Workouts',
      exercises: 'Exercise library',
      history:   'History',
      data:      'Safety net'
    },
    // Seven, in order, Monday first. The ORDER is not editable — a
    // week is a week — but what a day is called is a label like any
    // other, and a short form is derived from it rather than stored,
    // so renaming Monday to "Gym day" cannot leave "Mon" behind.
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    // What the three efforts are CALLED. The keys stay high/mid/low.
    levels: {
      high: { label: 'HIGH', title: 'Progress Day' },
      mid:  { label: 'MID',  title: 'Maintenance' },
      low:  { label: 'LOW',  title: 'Consistency' }
    }
  };

  function houseText(v, fallback, max) {
    var s = stripControl(v);
    return s ? s.slice(0, max) : fallback;
  }

  function houseModel(h) {
    h = h || {};
    var scenes = {}, bands = {}, levels = {}, k;
    var inScenes = h.scenes && typeof h.scenes === 'object' ? h.scenes : {};
    for (k in HOUSE_DEFAULTS.scenes) {
      var dflt = HOUSE_DEFAULTS.scenes[k];
      var got = inScenes[k] && typeof inScenes[k] === 'object' ? inScenes[k] : {};
      scenes[k] = {
        eyebrow: houseText(got.eyebrow, dflt.eyebrow, 60),
        title:   houseText(got.title,   dflt.title,   120),
        caption: houseText(got.caption, dflt.caption, 400)
      };
    }
    var inBands = h.bands && typeof h.bands === 'object' ? h.bands : {};
    for (k in HOUSE_DEFAULTS.bands) {
      bands[k] = houseText(inBands[k], HOUSE_DEFAULTS.bands[k], 60);
    }
    var inLevels = h.levels && typeof h.levels === 'object' ? h.levels : {};
    for (k in HOUSE_DEFAULTS.levels) {
      var ld = HOUSE_DEFAULTS.levels[k];
      var lg = inLevels[k] && typeof inLevels[k] === 'object' ? inLevels[k] : {};
      levels[k] = {
        label: houseText(lg.label, ld.label, 20),
        title: houseText(lg.title, ld.title, 40)
      };
    }
    var inDays = arrOf(h.days);
    var days = HOUSE_DEFAULTS.days.map(function (d, i) {
      return houseText(inDays[i], d, 24);
    });
    return {
      // A URL is NOT stripped of its case or trimmed to a word: it is
      // either a path in this repo or something PhotoStore handed
      // back. Empty means "the one that ships".
      heroUrl: (HERO_RETIRED.indexOf(h.heroUrl) === -1 && photoUrl(h.heroUrl, 900)) || HERO_DEFAULT,
      // The old default line was about HIGH/MID/LOW, which this page no
      // longer offers; stored unchanged, it falls back to the new one.
      footLine: h.footLine === 'Three real options, not one and two excuses' ? HOUSE_DEFAULTS.footLine : houseText(h.footLine, HOUSE_DEFAULTS.footLine, 80),
      scenes: scenes,
      bands: bands,
      days: days,
      levels: levels
    };
  }

  function getHouse() { return houseModel(storeGet(KEYS.house)); }

  function setHouse(patch) {
    var cur = getHouse(), next = {}, k;
    for (k in cur) next[k] = cur[k];
    for (k in (patch || {})) next[k] = patch[k];
    var rec = houseModel(next);
    storeSet(KEYS.house, rec);
    return rec;
  }

  // The scene for a route, with the schedule's as the fallback — a
  // hash this page does not answer resolves to `/` in the router, so
  // its hero has to resolve there too.
  function scene(hash) {
    var h = getHouse();
    return h.scenes[hash] || h.scenes['/'];
  }

  // The seven day records with the house's labels applied, and a
  // short form DERIVED rather than stored. WEEKDAYS itself is left
  // untouched: weekdayKey() and DAY_KEYS are identifiers.
  function weekdays() {
    var labels = getHouse().days;
    return WEEKDAYS.map(function (w, i) {
      var label = labels[i] || w.label;
      return { key: w.key, label: label, short: label.slice(0, 3) };
    });
  }

  // levelInfo() with the house's labels applied. Everything else on a
  // level — its minutes, its blurb, when to pick it — is guidance
  // this studio wrote and is not a name, so it stays in LEVELS.
  function levelLabel(key) {
    var base = levelInfo(key), h = getHouse().levels[key];
    if (!h) return base;
    return {
      key: base.key, label: h.label, title: h.title, mins: base.mins,
      blurb: base.blurb, when: base.when, dot: base.dot
    };
  }

  // ============================================================
  global.Pal = {
    KEYS: KEYS,
    // constants
    TYPES: TYPES, TYPE_KEYS: TYPE_KEYS, laneOf: laneOf,
    MUSCLES: MUSCLES, EQUIPMENT: EQUIPMENT, WEEKDAYS: WEEKDAYS, DAY_KEYS: DAY_KEYS,
    LEVELS: LEVELS, LEVEL_KEYS: LEVEL_KEYS, levelInfo: levelInfo, UNITS: UNITS,
    // groups — the filing system, and it is data
    GROUP_HUES: GROUP_HUES, GROUP_SEED: GROUP_SEED, FALLBACK_GROUP: FALLBACK_GROUP,
    GROUP_FOR_TYPE: GROUP_FOR_TYPE,
    groups: groups, ensureGroups: ensureGroups, groupById: groupById,
    groupIdFor: groupIdFor, templateGroup: templateGroup,
    addGroup: addGroup, updateGroup: updateGroup,
    reorderGroups: reorderGroups, removeGroup: removeGroup, groupCounts: groupCounts,
    // the house — the studio's own words
    HOUSE_DEFAULTS: HOUSE_DEFAULTS, HERO_DEFAULT: HERO_DEFAULT,
    getHouse: getHouse, setHouse: setHouse, scene: scene,
    weekdays: weekdays, levelLabel: levelLabel,
    MONTHS: MONTHS, REST_PRESETS: REST_PRESETS, MEASURE_FIELDS: MEASURE_FIELDS,
    // dates
    localISO: localISO, today: today, addDays: addDays, mondayOf: mondayOf,
    dayNumber: dayNumber, daysBetween: daysBetween, weekdayKey: weekdayKey,
    prettyDate: prettyDate, prettyLong: prettyLong, parseISO: parseISO,
    // collections
    Exercises: Exercises, Templates: Templates, Sessions: Sessions,
    Body: Body, Notes: Notes, Goals: Goals,
    exercisesSorted: exercisesSorted, templatesSorted: templatesSorted,
    sessionsSorted: sessionsSorted, bodySorted: bodySorted,
    // settings + schedule
    getSettings: getSettings, saveSettings: saveSettings,
    getSchedule: getSchedule, resolveForDay: resolveForDay, plannedFor: plannedFor,
    migrateSchedule: migrateSchedule,
    // levels
    getLevel: getLevel, hasLevel: hasLevel, setLevel: setLevel, allLevels: allLevels,
    // days
    allDays: allDays, getDay: getDay, patchDay: patchDay, addToDay: addToDay,
    daysRange: daysRange, DAY_FIELDS: DAY_FIELDS,
    // workouts
    getLive: getLive, getLiveRaw: getLiveRaw, setLive: setLive, clearLive: clearLive,
    entriesFromTemplate: entriesFromTemplate, startWorkout: startWorkout,
    finishWorkout: finishWorkout, abandonWorkout: abandonWorkout,
    // derivations
    doneSessions: doneSessions, sessionsOn: sessionsOn, doneSetsOf: doneSetsOf,
    sessionVolume: sessionVolume, sessionSetCount: sessionSetCount,
    e1rm: e1rm, estimatedDuration: estimatedDuration,
    prTimeline: prTimeline, personalBests: personalBests, prsBetween: prsBetween,
    volumeByMuscle: volumeByMuscle, volumeComparison: volumeComparison,
    stepStats: stepStats, latestWeight: latestWeight, weightOn: weightOn,
    bodyProgress: bodyProgress, streaks: streaks, scorecard: scorecard,
    dayStatus: dayStatus, weekBar: weekBar,
    // import + seed
    importPrograms: importPrograms, importAvailable: importAvailable,
    installPrograms: installPrograms, programsInstalled: programsInstalled,
    replacePrograms: replacePrograms,
    resetProgramsOnce: resetProgramsOnce,
    programResetDone: programResetDone,
    blocksOf: blocksOf,
    blockRest: blockRest,
    // PROJECT GOJO
    GOJO_SOURCE: GOJO_SOURCE, programRoutines: programRoutines, gojo: gojo,
    gojoDay: gojoDay, gojoTemplate: gojoTemplate, gojoCard: gojoCard, gojoResearch: gojoResearch,
    getGojo: getGojo, setGojo: setGojo, hasGojoSettings: hasGojoSettings,
    gojoWeek: gojoWeek, gojoPhase: gojoPhase, gojoCheckpoints: gojoCheckpoints,
    nextCheckpoint: nextCheckpoint, plannedSets: plannedSets, blockLetter: blockLetter,
    weekAdherence: weekAdherence, nextTrainingDay: nextTrainingDay,
    lastComparable: lastComparable, recentComparable: recentComparable,
    progressionHint: progressionHint, nextDumbbell: nextDumbbell, DUMBBELLS: DUMBBELLS,
    photoUrl: photoUrl,
    isCutPhoto: isCutPhoto,
    ensureSeeded: ensureSeeded, seedAfterSyncAttempt: seedAfterSyncAttempt,
    orphanLiveSessions: orphanLiveSessions, sweepOrphanLiveSessions: sweepOrphanLiveSessions,
    orphanSweepDone: orphanSweepDone, setOrphanSweepDone: setOrphanSweepDone,
    // media + utils
    mediaModel: mediaModel, compressImageDataUrl: compressImageDataUrl,
    readFileAsDataUrl: readFileAsDataUrl,
    autosave: autosave, onChange: onChange, uid: uid,
    fmtInt: fmtInt, fmtWeight: fmtWeight, fmtClock: fmtClock,
    repRange: repRange, setsAndReps: setsAndReps, fmtRest: fmtRest,
    repChoices: repChoices, REP_LADDER: REP_LADDER,
    fmtDuration: fmtDuration, escapeHtml: escapeHtml, clamp: clamp, num: num
  };
})(window);
