/* Phoenix — Günlük Takip ve Disiplin Oyunlaştırma Uygulaması */
(function () {
  'use strict';

  /* ---------------------------------------------------------------- Sabitler */
  const APP_NAME = 'Phoenix';
  const STORAGE_KEY = 'phoenix-v1';
  const LEGACY_KEYS = ['disiplin-gunluk-v1'];
  const WP_MAX = 100;
  const WP_MISS = 20;
  const WP_SKIP = 12;
  const WP_BLOCK_DONE = 6;
  const WP_SIDE_DONE = 2;
  const SHIELD_COST = 80;
  const SHIELD_MAX = 3;
  const RANK_BONUS = 30;

  const RANKS = [
    { key: 'bronze', name: 'Bronz', min: 0, icon: 'star' },
    { key: 'silver', name: 'Gümüş', min: 300, icon: 'star' },
    { key: 'gold', name: 'Altın', min: 800, icon: 'star' },
    { key: 'platinum', name: 'Platin', min: 1600, icon: 'shield' },
    { key: 'obsidian', name: 'Obsidyen', min: 2800, icon: 'bolt' }
  ];
  const SIDE_REWARDS = {
    small: { xp: 10, coins: 3, label: 'Küçük' },
    medium: { xp: 20, coins: 6, label: 'Orta' },
    large: { xp: 35, coins: 11, label: 'Büyük' }
  };
  const ACHIEVEMENTS = [
    { id: 'first', title: 'İlk Kıvılcım', desc: 'İlk görevini tamamla.', emoji: '✨' },
    { id: 'blocks10', title: 'İstikrar', desc: '10 zaman bloğu tamamla.', emoji: '🔥' },
    { id: 'blocks50', title: 'Demir İrade', desc: '50 zaman bloğu tamamla.', emoji: '🛡️' },
    { id: 'sides10', title: 'Küçük İş Ustası', desc: '10 yan görev tamamla.', emoji: '✅' },
    { id: 'streak3', title: '3 Günlük Seri', desc: '3 gün üst üste başarılı ol.', emoji: '📈' },
    { id: 'streak7', title: 'Haftalık Alev', desc: '7 gün üst üste başarılı ol.', emoji: '🏆' },
    { id: 'streak30', title: 'Ay Tanrısı', desc: '30 gün üst üste başarılı ol.', emoji: '👑' },
    { id: 'recover1', title: 'Telafi Ustası', desc: 'Kaçan bir bloğu telafi et.', emoji: '🛠️' },
    { id: 'rank-silver', title: 'Gümüş Rütbe', desc: '300 XP’ye ulaş.', emoji: '🥈' },
    { id: 'rank-gold', title: 'Altın Rütbe', desc: '800 XP’ye ulaş.', emoji: '🥇' },
    { id: 'level5', title: 'Seviye 5', desc: 'Seviye 5’e ulaş.', emoji: '⭐' },
    { id: 'perfect', title: 'Kusursuz Gün', desc: 'Bir günün tüm bloklarını tamamla.', emoji: '🎯' }
  ];
  const QUESTS = [
    { id: 'blocks3', title: '3 zaman bloğunu tamamla', need: 3, coins: 15, icon: 'clock' },
    { id: 'sides2', title: '2 yan görevi tamamla', need: 2, coins: 8, icon: 'check' },
    { id: 'deep', title: '45 dakikalık bir bloğu tamamla', need: 1, coins: 12, icon: 'target' }
  ];
  const STATUSES = ['todo', 'done', 'missed', 'skipped'];
  const DOW_SHORT = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
  const DOW_LONG = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  const MONTH_SHORT = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
  const MONTH_LONG = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  const EMOJIS = ['🎮', '🍿', '☕', '🎬', '🛌', '📚', '🍫', '🍕', '🎧', '🏃', '🎨', '🛒', '💤', '🎁'];

  const ICONS = {
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    play: '<path d="M8 5.5v13l11-6.5z"/>',
    skip: '<path d="M6 6l8 6-8 6zM17 6v12"/>',
    edit: '<path d="M4 20h4l10.5-10.5-4-4L4 16zM13.5 6.5l4 4"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v6M14 11v6"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    flame: '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.3 1.5 1 2.2 2 2.7C10.5 8 11 5.5 12 3z"/>',
    shield: '<path d="M12 3l7 3v5.5c0 4.5-3 8-7 9.5-4-1.5-7-5-7-9.5V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
    coin: '<circle cx="12" cy="12" r="8.5"/><path d="M14.5 9.5a3 3 0 1 0 0 5M12 7.5v9"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    soundOn: '<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5zM15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
    soundOff: '<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"/>',
    download: '<path d="M12 4v11M7.5 11L12 15.5 16.5 11M5 20h14"/>',
    upload: '<path d="M12 16V5M7.5 9L12 4.5 16.5 9M5 20h14"/>',
    star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9-4.3-4.1 5.9-.8z"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="3"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    list: '<path d="M8 6.5h12M8 12h12M8 17.5h12M4 6.5h.01M4 12h.01M4 17.5h.01"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/>',
    bolt: '<path d="M13 3L5.5 13.5H11L10 21l8-11h-5.5z"/>',
    calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10h16M8 3.5v4M16 3.5v4"/>',
    arrowRight: '<path d="M5 12h14M13.5 6.5L19 12l-5.5 5.5"/>',
    refresh: '<path d="M19 12a7 7 0 1 1-2.2-5.1M19 4.5v4h-4"/>',
    stats: '<path d="M5 20V11M10 20V5M15 20v-7M20 20V8"/>',
    bell: '<path d="M6 17h12l-1.5-2.5V10a4.5 4.5 0 0 0-9 0v4.5zM10 20.5h4"/>',
    note: '<path d="M5 4.5h14v15H5zM8.5 9h7M8.5 12.5h7M8.5 16h4"/>',
    moon: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>'
  };

  function svgIcon(name, extraClass) {
    return `<svg viewBox="0 0 24 24" class="icon${extraClass ? ' ' + extraClass : ''}" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;
  }

  /* ---------------------------------------------------------------- Yardımcılar */
  function pad(n) { return String(n).padStart(2, '0'); }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function uid() {
    return 'id' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function clone(v) { return JSON.parse(JSON.stringify(v)); }

  function isObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }

  function isDateStr(s) { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(parseDate(s).getTime()); }

  function dateStr(d) {
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  function parseDate(s) {
    const p = String(s).split('-').map(Number);
    return new Date(p[0], (p[1] || 1) - 1, p[2] || 1);
  }

  function addDays(s, n) {
    const d = parseDate(s);
    d.setDate(d.getDate() + n);
    return dateStr(d);
  }

  function mondayOf(s) {
    const d = parseDate(s);
    const off = (d.getDay() + 6) % 7;
    return addDays(s, -off);
  }

  function isHM(s) { return typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s); }

  function hmToMin(s) {
    const p = String(s).split(':').map(Number);
    return (p[0] || 0) * 60 + (p[1] || 0);
  }

  function fmtTime(mins) {
    const m = Math.max(0, Math.min(1439, Math.round(mins)));
    return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
  }

  function atMin(date, mins) {
    const d = parseDate(date);
    d.setHours(0, 0, 0, 0);
    return new Date(d.getTime() + mins * 60000);
  }

  function nextMidnight(now) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    d.setDate(d.getDate() + 1);
    return d;
  }

  function fmtCountdown(ms) {
    if (ms <= 0) return '0:00';
    const total = Math.floor(ms / 1000);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
  }

  function fmtDateShort(s) {
    const d = parseDate(s);
    return `${d.getDate()} ${MONTH_SHORT[d.getMonth()]}`;
  }

  function fmtDateFull(s) {
    const d = parseDate(s);
    return `${DOW_LONG[d.getDay()]}, ${d.getDate()} ${MONTH_LONG[d.getMonth()]}`;
  }

  function fmtNow(d) { return `${pad(d.getHours())}:${pad(d.getMinutes())}`; }

  function greeting(d) {
    const h = d.getHours();
    if (h < 6) return 'İyi geceler';
    if (h < 12) return 'Günaydın';
    if (h < 18) return 'İyi günler';
    return 'İyi akşamlar';
  }

  function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }

  function toInt(v, fallback) {
    const n = Number(v);
    return Number.isFinite(n) ? Math.round(n) : fallback;
  }

  /* ---------------------------------------------------------------- Ödül / rütbe hesapları */
  function clamp5(n, lo, hi) { return clamp(Math.round(n / 5) * 5, lo, hi); }

  function blockXp(durationMin) {
    return clamp5((Number(durationMin) || 0) * 0.62, 15, 80);
  }

  function blockCoins(xp) {
    return clamp(Math.round(xp * 0.3), 4, 24);
  }

  function sideReward(size) {
    const r = SIDE_REWARDS[size] || SIDE_REWARDS.medium;
    return { xp: r.xp, coins: r.coins };
  }

  function rankOf(xp) {
    let r = RANKS[0];
    for (const x of RANKS) if (xp >= x.min) r = x;
    return r;
  }

  function nextRankOf(xp) {
    return RANKS.find((x) => x.min > xp) || null;
  }

  function levelOf(xp) { return Math.floor(xp / 120) + 1; }

  /* ---------------------------------------------------------------- Varsayılan veriler */
  function defaultTemplates() {
    return [
      {
        id: 'tpl-weekday',
        name: 'Hafta İçi Rutini',
        items: [
          { type: 'block', title: 'Sabah rutini ve kahvaltı', note: 'Telefonu 20 dakika uzak tut.', start: '07:30', end: '08:10' },
          { type: 'block', title: 'Derin çalışma 1', note: 'Tek işe odaklan.', start: '09:00', end: '10:30' },
          { type: 'block', title: 'Derin çalışma 2', note: '', start: '11:00', end: '12:00' },
          { type: 'block', title: 'Öğle molası', note: '', start: '12:30', end: '13:15' },
          { type: 'block', title: 'Günlük tekrar', note: '', start: '16:00', end: '16:40' },
          { type: 'block', title: 'Spor / yürüyüş', note: '', start: '18:00', end: '18:40' },
          { type: 'side', title: 'Masayı topla', note: '', size: 'small' },
          { type: 'side', title: 'Yarının planını yap', note: '', size: 'medium' }
        ]
      },
      {
        id: 'tpl-weekend',
        name: 'Hafta Sonu Rutini',
        items: [
          { type: 'block', title: 'Geç kahvaltı', note: '', start: '10:00', end: '10:40' },
          { type: 'block', title: 'Haftalık temizlik', note: '', start: '11:30', end: '12:30' },
          { type: 'block', title: 'Okuma saati', note: '30 sayfa yeter.', start: '15:00', end: '15:40' },
          { type: 'block', title: 'Haftalık plan', note: '', start: '20:00', end: '20:30' },
          { type: 'side', title: 'Bir arkadaşına yaz', note: '', size: 'small' },
          { type: 'side', title: 'Bir bölüm dizi izle', note: '', size: 'medium' }
        ]
      },
      {
        id: 'tpl-minimal',
        name: 'Minimal Gün',
        items: [
          { type: 'block', title: 'Günün en önemli işi', note: '', start: '10:00', end: '11:00' },
          { type: 'block', title: 'Hareket et', note: '', start: '17:30', end: '18:00' },
          { type: 'side', title: 'Günü kapatırken 3 satır not yaz', note: '', size: 'small' }
        ]
      }
    ];
  }

  function defaultRewards() {
    return [
      { id: 'r-game', title: '1 saat oyun', cost: 80, emoji: '🎮' },
      { id: 'r-snack', title: 'Sevdiğin bir atıştırmalık', cost: 35, emoji: '🍫' },
      { id: 'r-sidepass', title: 'Yan görev pas hakkı', cost: 60, emoji: '🎟️' },
      { id: 'r-movie', title: 'Film gecesi', cost: 120, emoji: '🎬' },
      { id: 'r-lie', title: '30 dakika tembellik', cost: 30, emoji: '🛌' }
    ];
  }

  function defaultState() {
    return {
      version: 2,
      tasks: [],
      templates: defaultTemplates(),
      xp: 0,
      coins: 0,
      rank: 'bronze',
      willpower: WP_MAX,
      streak: 0,
      bestStreak: 0,
      lastStreakDate: null,
      streakFreezes: 0,
      shieldArmedFor: null,
      rewards: defaultRewards(),
      redemptions: [],
      notes: {},
      achievements: [],
      quests: { date: null, claimed: [] },
      settings: {
        sound: true,
        vibrate: true,
        notify: false,
        tone: 'soft',
        quietStart: '',
        quietEnd: '',
        theme: 'light',
        textSize: 'normal',
        reduceMotion: false,
        lastBackup: null,
        pin: null
      },
      lastDailyReset: dateStr(new Date())
    };
  }

  /* ---------------------------------------------------------------- Normalizasyon */
  function normTask(raw) {
    if (!isObj(raw)) return null;
    const title = typeof raw.title === 'string' ? raw.title.trim().slice(0, 120) : '';
    if (!title) return null;
    const type = raw.type === 'side' ? 'side' : 'block';
    if (!isDateStr(raw.date)) return null;
    const date = raw.date;
    const status = STATUSES.includes(raw.status) ? raw.status : 'todo';
    const base = {
      id: typeof raw.id === 'string' && raw.id ? raw.id : uid(),
      type,
      title,
      note: typeof raw.note === 'string' ? raw.note.slice(0, 400) : '',
      date,
      status,
      repeat: ['daily', 'weekdays'].includes(raw.repeat) ? raw.repeat : 'none',
      createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString()
    };
    if (status === 'done') {
      base.completedAt = typeof raw.completedAt === 'string' ? raw.completedAt : null;
      base.awardedXp = Math.max(0, toInt(raw.awardedXp, 0));
      base.awardedCoins = Math.max(0, toInt(raw.awardedCoins, 0));
      base.recovered = !!raw.recovered;
    }
    if (status === 'missed') base.missedAt = typeof raw.missedAt === 'string' ? raw.missedAt : null;
    if (status === 'skipped') base.skippedAt = typeof raw.skippedAt === 'string' ? raw.skippedAt : null;

    if (type === 'block') {
      if (!isHM(raw.start) || !isHM(raw.end)) return null;
      const s = hmToMin(raw.start), e = hmToMin(raw.end);
      if (e <= s) return null;
      base.start = fmtTime(s);
      base.end = fmtTime(e);
      base.durationMin = e - s;
    } else {
      base.size = SIDE_REWARDS[raw.size] ? raw.size : 'medium';
    }
    return base;
  }

  function normTemplate(raw) {
    if (!isObj(raw)) return null;
    const name = typeof raw.name === 'string' ? raw.name.trim().slice(0, 50) : '';
    if (!name || !Array.isArray(raw.items)) return null;
    const items = [];
    for (const it of raw.items) {
      if (!isObj(it)) continue;
      const title = typeof it.title === 'string' ? it.title.trim().slice(0, 100) : '';
      if (!title) continue;
      const note = typeof it.note === 'string' ? it.note.slice(0, 300) : '';
      if (it.type === 'side') {
        items.push({ type: 'side', title, note, size: SIDE_REWARDS[it.size] ? it.size : 'medium' });
      } else if (isHM(it.start) && isHM(it.end) && hmToMin(it.end) > hmToMin(it.start)) {
        items.push({ type: 'block', title, note, start: fmtTime(hmToMin(it.start)), end: fmtTime(hmToMin(it.end)) });
      }
    }
    return { id: typeof raw.id === 'string' && raw.id ? raw.id : uid(), name, items };
  }

  function normReward(raw) {
    if (!isObj(raw)) return null;
    const title = typeof raw.title === 'string' ? raw.title.trim().slice(0, 80) : '';
    if (!title) return null;
    const cost = clamp(toInt(raw.cost, 30), 1, 9999);
    const emoji = typeof raw.emoji === 'string' && raw.emoji ? raw.emoji.slice(0, 8) : '🎁';
    return { id: typeof raw.id === 'string' && raw.id ? raw.id : uid(), title, cost, emoji };
  }

  function normRedemption(raw) {
    if (!isObj(raw)) return null;
    const title = typeof raw.title === 'string' ? raw.title.slice(0, 80) : '';
    if (!title) return null;
    return {
      id: typeof raw.id === 'string' && raw.id ? raw.id : uid(),
      rewardId: typeof raw.rewardId === 'string' ? raw.rewardId : null,
      title,
      emoji: typeof raw.emoji === 'string' && raw.emoji ? raw.emoji.slice(0, 8) : '🎁',
      cost: clamp(toInt(raw.cost, 0), 0, 9999),
      date: isDateStr(raw.date) ? raw.date : dateStr(new Date()),
      used: !!raw.used,
      usedAt: typeof raw.usedAt === 'string' ? raw.usedAt : null
    };
  }

  function normalizeState(raw) {
    const d = defaultState();
    if (!isObj(raw)) return d;
    const s = d;
    s.tasks = Array.isArray(raw.tasks) ? raw.tasks.map(normTask).filter(Boolean) : [];
    s.templates = Array.isArray(raw.templates) ? raw.templates.map(normTemplate).filter(Boolean) : d.templates;
    s.rewards = Array.isArray(raw.rewards) ? raw.rewards.map(normReward).filter(Boolean) : d.rewards;
    s.redemptions = Array.isArray(raw.redemptions) ? raw.redemptions.map(normRedemption).filter(Boolean) : [];
    s.notes = {};
    if (isObj(raw.notes)) {
      for (const k of Object.keys(raw.notes)) {
        if (isDateStr(k) && typeof raw.notes[k] === 'string' && raw.notes[k].trim()) s.notes[k] = raw.notes[k].slice(0, 1200);
      }
    }
    s.achievements = Array.isArray(raw.achievements) ? raw.achievements.filter((id) => ACHIEVEMENTS.some((a) => a.id === id)) : [];
    s.quests = { date: null, claimed: [] };
    if (isObj(raw.quests) && isDateStr(raw.quests.date) && Array.isArray(raw.quests.claimed)) {
      s.quests = { date: raw.quests.date, claimed: raw.quests.claimed.filter((id) => QUESTS.some((q) => q.id === id)) };
    }
    s.xp = Math.max(0, toInt(raw.xp, 0));
    s.coins = Math.max(0, toInt(raw.coins, 0));
    s.willpower = clamp(toInt(raw.willpower, WP_MAX), 0, WP_MAX);
    s.streak = Math.max(0, toInt(raw.streak, 0));
    s.bestStreak = Math.max(s.streak, toInt(raw.bestStreak, 0));
    s.lastStreakDate = isDateStr(raw.lastStreakDate) ? raw.lastStreakDate : null;
    s.streakFreezes = clamp(toInt(raw.streakFreezes, 0), 0, SHIELD_MAX);
    s.shieldArmedFor = isDateStr(raw.shieldArmedFor) ? raw.shieldArmedFor : null;
    const st = isObj(raw.settings) ? raw.settings : {};
    s.settings = {
      sound: st.sound !== false,
      vibrate: st.vibrate !== false,
      notify: !!st.notify,
      tone: ['soft', 'bright', 'deep'].includes(st.tone) ? st.tone : 'soft',
      quietStart: isHM(st.quietStart) ? st.quietStart : '',
      quietEnd: isHM(st.quietEnd) ? st.quietEnd : '',
      theme: ['light', 'dark', 'auto'].includes(st.theme) ? st.theme : 'light',
      textSize: ['small', 'normal', 'large'].includes(st.textSize) ? st.textSize : 'normal',
      reduceMotion: !!st.reduceMotion,
      lastBackup: isDateStr(st.lastBackup) ? st.lastBackup : null,
      pin: typeof st.pin === 'string' && st.pin ? st.pin : null
    };
    s.lastDailyReset = isDateStr(raw.lastDailyReset) ? raw.lastDailyReset : s.lastDailyReset;
    s.rank = rankOf(s.xp).key;
    s.version = 2;
    return s;
  }

  function loadState() {
    try {
      let raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        for (const k of LEGACY_KEYS) { const old = localStorage.getItem(k); if (old) { raw = old; break; } }
        if (raw) { try { localStorage.setItem(STORAGE_KEY, raw); } catch (e) { /* yok say */ } }
      }
      if (!raw) return defaultState();
      return normalizeState(JSON.parse(raw));
    } catch (err) {
      return defaultState();
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      /* Depolama birimi dolu veya kapalı olabilir; uygulama bellekte çalışmaya devam eder. */
    }
  }

  /* ---------------------------------------------------------------- Durum */
  let state = loadState();

  const ui = {
    view: 'today',
    selectedDate: dateStr(new Date()),
    weekStart: mondayOf(dateStr(new Date())),
    activeId: null,
    modalSubmit: null,
    tmpl: null
  };

  /* ---------------------------------------------------------------- Görev sorguları */
  function tasksFor(date) {
    return state.tasks.filter((t) => t.date === date);
  }

  function blocksOf(date) {
    return tasksFor(date).filter((t) => t.type === 'block').sort((a, b) => hmToMin(a.start) - hmToMin(b.start));
  }

  function sidesOf(date) {
    return tasksFor(date).filter((t) => t.type === 'side');
  }

  function findTask(id) {
    return state.tasks.find((t) => t.id === id) || null;
  }

  function nowMinutes(now) {
    return now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
  }

  function isStarted(task, now) {
    if (!task || task.type !== 'block') return false;
    return task.date === dateStr(now) && nowMinutes(now) >= hmToMin(task.start);
  }

  function currentActive(now) {
    const today = dateStr(now);
    const m = nowMinutes(now);
    return state.tasks.find((t) => t.type === 'block' && t.date === today && t.status === 'todo' && m >= hmToMin(t.start) && m < hmToMin(t.end)) || null;
  }

  /* ---------------------------------------------------------------- Gün dönümü ve geciken bloklar */
  function rollover(now) {
    const today = dateStr(now);
    const last = state.lastDailyReset;
    if (!last || last >= today) return [];
    const msgs = [];

    for (const t of state.tasks) {
      if (t.type === 'block' && t.status === 'todo' && t.date < today) {
        t.status = 'missed';
        t.missedAt = now.toISOString();
      }
    }

    const D = last;
    const dayTasks = state.tasks.filter((t) => t.date === D);
    const blocks = dayTasks.filter((t) => t.type === 'block');
    let result = 'empty';
    if (state.willpower <= 0) result = 'failed';
    else if (!dayTasks.length) result = 'empty';
    else if (blocks.length) result = blocks.every((t) => t.status === 'done') ? 'success' : 'failed';
    else result = dayTasks.some((t) => t.status === 'done') ? 'success' : 'failed';

    if (result === 'success') {
      if (state.lastStreakDate !== D) {
        state.streak += 1;
        state.lastStreakDate = D;
        state.bestStreak = Math.max(state.bestStreak, state.streak);
        msgs.push(`Dün başarılı geçti. Seri: ${state.streak} gün.`);
      }
    } else if (result === 'failed') {
      if (state.shieldArmedFor === D && state.streakFreezes > 0 && state.streak > 0) {
        state.streakFreezes -= 1;
        msgs.push(`Seri Dondurma Kalkanı kullanıldı. ${state.streak} günlük seri korundu. Kalan kalkan: ${state.streakFreezes}.`);
      } else if (state.streak > 0) {
        state.streak = 0;
        state.lastStreakDate = null;
        msgs.push('Dün başarısız geçti. Seri sıfırlandı.');
      }
    }

    state.shieldArmedFor = null;
    state.willpower = WP_MAX;
    state.lastDailyReset = today;
    msgs.push('Yeni gün başladı. İrade 100’e döndü.');
    return msgs;
  }

  function processOverdue(now) {
    const today = dateStr(now);
    const msgs = [];
    const prevWp = state.willpower;
    let hitLock = false;
    for (const t of state.tasks) {
      if (t.type !== 'block' || t.status !== 'todo') continue;
      if (t.date > today) continue;
      const end = atMin(t.date, hmToMin(t.end));
      if (now >= end) {
        t.status = 'missed';
        t.missedAt = now.toISOString();
        if (t.date === today) {
          if (state.willpower > 0) {
            state.willpower = Math.max(0, state.willpower - WP_MISS);
            msgs.push(`Süre doldu: "${t.title}" kaçtı. −${WP_MISS} irade.`);
          }
          if (state.willpower === 0) hitLock = true;
        }
      }
    }
    if (hitLock && prevWp > 0) msgs.push('İrade 0! Bugün XP, altın ve ödüller kilitlendi. Yarın 00:00’da açılır.');
    return msgs;
  }

  /* ---------------------------------------------------------------- Kaynak ve rütbe güncelleme */
  function grantResources(xp, coins) {
    const prev = rankOf(state.xp);
    state.xp = Math.max(0, state.xp + xp);
    state.coins = Math.max(0, state.coins + coins);
    const next = rankOf(state.xp);
    state.rank = next.key;
    if (prev.key !== next.key) {
      state.coins += RANK_BONUS;
      return { rank: next, bonus: RANK_BONUS };
    }
    return null;
  }

  /* ---------------------------------------------------------------- Yeni özellik yardımcıları */
  function hashPin(s) {
    let h = 5381;
    const str = String(s || '');
    for (let i = 0; i < str.length; i++) h = (((h << 5) + h) + str.charCodeAt(i)) >>> 0;
    return String(h);
  }

  function dayOfWeek(date) { return parseDate(date).getDay(); }
  function isWeekend(date) { const d = dayOfWeek(date); return d === 0 || d === 6; }
  function isDoubleCoinDay(date) { return dayOfWeek(date) === 3; }
  function coinMult(date) { return isDoubleCoinDay(date) ? 2 : 1; }
  function rewardPrice(r, date) { return isWeekend(date) ? Math.max(1, Math.round(r.cost * 0.8)) : r.cost; }

  function applyPrefs() {
    const root = document.documentElement;
    const st = state.settings;
    let theme = st.theme || 'light';
    if (theme === 'auto') {
      theme = (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
    }
    root.dataset.theme = theme;
    root.dataset.textsize = st.textSize || 'normal';
    root.dataset.motion = st.reduceMotion ? 'reduced' : 'auto';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#111713' : '#171e19');
  }

  function unlockAchievement(id) {
    if (state.achievements.includes(id)) return null;
    const a = ACHIEVEMENTS.find((x) => x.id === id);
    if (!a) return null;
    state.achievements.push(id);
    return a;
  }

  function checkAchievements(today) {
    const done = state.tasks.filter((t) => t.status === 'done');
    const blocksDone = done.filter((t) => t.type === 'block');
    const sidesDone = done.filter((t) => t.type === 'side');
    const todayBlocks = blocksOf(today);
    const unlocked = [];
    const add = (id, cond) => { if (cond) unlocked.push(unlockAchievement(id)); };
    add('first', done.length >= 1);
    add('blocks10', blocksDone.length >= 10);
    add('blocks50', blocksDone.length >= 50);
    add('sides10', sidesDone.length >= 10);
    add('streak3', state.streak >= 3 || state.bestStreak >= 3);
    add('streak7', state.streak >= 7 || state.bestStreak >= 7);
    add('streak30', state.streak >= 30 || state.bestStreak >= 30);
    add('recover1', done.some((t) => t.recovered));
    add('rank-silver', state.xp >= 300);
    add('rank-gold', state.xp >= 800);
    add('level5', levelOf(state.xp) >= 5);
    add('perfect', todayBlocks.length > 0 && todayBlocks.every((t) => t.status === 'done'));
    const fresh = unlocked.filter(Boolean);
    if (fresh.length) {
      save();
      fresh.forEach((a) => toast(`Başarım kazanıldı: ${a.emoji} ${a.title}`, 'rank'));
      playAlert();
      announce(fresh.map((a) => 'Başarım: ' + a.title).join('. '));
    }
    return fresh;
  }

  function questState(today) {
    if (!state.quests || state.quests.date !== today) state.quests = { date: today, claimed: [] };
    return state.quests;
  }

  function questProgress(today) {
    const blocks = blocksOf(today);
    const sides = sidesOf(today);
    const doneBlocks = blocks.filter((t) => t.status === 'done');
    return {
      blocks3: doneBlocks.length,
      sides2: sides.filter((t) => t.status === 'done').length,
      deep: doneBlocks.filter((t) => t.durationMin >= 45).length
    };
  }

  function checkQuests(today) {
    const q = questState(today);
    const prog = questProgress(today);
    let gained = 0;
    for (const quest of QUESTS) {
      if (q.claimed.includes(quest.id)) continue;
      if (prog[quest.id] >= quest.need) {
        q.claimed.push(quest.id);
        if (state.willpower > 0 || today !== dateStr(new Date())) {
          state.coins += quest.coins;
          gained++;
          toast(`Günlük görev tamam: ${quest.title}. +${quest.coins} altın.`, 'success', '🎯');
        }
      }
    }
    if (gained) { save(); playClick(); }
    return gained;
  }

  function ensureRecurring(today) {
    const recentFrom = addDays(today, -2);
    const candidates = state.tasks.filter((t) => t.repeat && t.repeat !== 'none' && t.date < today && t.date >= recentFrom);
    let added = 0;
    const dow = dayOfWeek(today);
    for (const t of candidates) {
      if (t.repeat === 'weekdays' && (dow === 0 || dow === 6)) continue;
      const exists = state.tasks.some((x) => x.date === today && x.type === t.type && x.title === t.title && x.start === t.start);
      if (exists) continue;
      const copy = {
        id: uid(), type: t.type, title: t.title, note: t.note || '', date: today,
        status: 'todo', repeat: t.repeat, createdAt: new Date().toISOString()
      };
      if (t.type === 'block') { copy.start = t.start; copy.end = t.end; copy.durationMin = t.durationMin; }
      else { copy.size = t.size || 'medium'; }
      state.tasks.push(copy);
      added++;
    }
    return added;
  }

  function dayStats(date) {
    const ds = state.tasks.filter((t) => t.date === date);
    const blocks = ds.filter((t) => t.type === 'block');
    const sides = ds.filter((t) => t.type === 'side');
    const done = ds.filter((t) => t.status === 'done');
    return {
      date,
      total: ds.length,
      done: done.length,
      blocks: blocks.length,
      blocksDone: blocks.filter((t) => t.status === 'done').length,
      sides: sides.length,
      sidesDone: sides.filter((t) => t.status === 'done').length,
      xp: done.reduce((sum, t) => sum + (t.awardedXp || 0), 0),
      coins: done.reduce((sum, t) => sum + (t.awardedCoins || 0), 0),
      success: blocks.length ? blocks.every((t) => t.status === 'done') : (sides.length ? sides.some((t) => t.status === 'done') : false)
    };
  }

  /* ---------------------------------------------------------------- Ses ve titreşim */
  let audioCtx = null;

  function getAudio() {
    if (!audioCtx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      try { audioCtx = new C(); } catch (err) { return null; }
    }
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function tone(freq, dur, type, gain, delay, slideTo) {
    const ctx = getAudio();
    if (!ctx) return;
    const t0 = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain || 0.05, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
  }

  function vibrate(pattern) {
    if (!state.settings.vibrate) return;
    if (navigator.vibrate) {
      try { navigator.vibrate(pattern); } catch (err) { /* yok say */ }
    }
  }

  function quietNow() {
    const qs = state.settings.quietStart, qe = state.settings.quietEnd;
    if (!isHM(qs) || !isHM(qe)) return false;
    const n = new Date();
    const m = n.getHours() * 60 + n.getMinutes();
    const s = hmToMin(qs), e = hmToMin(qe);
    return s <= e ? (m >= s && m < e) : (m >= s || m < e);
  }

  function soundAllowed() { return !!state.settings.sound && !quietNow(); }

  function playClick() {
    if (soundAllowed()) {
      try {
        tone(520, 0.055, 'triangle', 0.06, 0, 360);
      } catch (err) { /* ses çalınamadı */ }
    }
    vibrate(8);
  }

  function playAlert() {
    if (soundAllowed()) {
      try {
        const preset = state.settings.tone || 'soft';
        if (preset === 'bright') {
          tone(1040, 0.12, 'square', 0.04, 0);
          tone(780, 0.12, 'square', 0.04, 0.14);
          tone(1040, 0.2, 'square', 0.04, 0.28, 1170);
        } else if (preset === 'deep') {
          tone(392, 0.24, 'sine', 0.07, 0);
          tone(330, 0.24, 'sine', 0.07, 0.26);
          tone(392, 0.32, 'sine', 0.07, 0.52, 440);
        } else {
          tone(660, 0.18, 'triangle', 0.06, 0);
          tone(520, 0.18, 'triangle', 0.06, 0.2);
          tone(660, 0.26, 'triangle', 0.06, 0.4, 740);
        }
      } catch (err) { /* ses çalınamadı */ }
    }
    vibrate([40, 60, 40, 60, 40]);
  }

  /* ---------------------------------------------------------------- 3B buton basma fiziği */
  function releasePressed() {
    document.querySelectorAll('.is-pressed').forEach((el) => el.classList.remove('is-pressed'));
  }

  function initPushPhysics() {
    document.addEventListener('pointerdown', (e) => {
      const b = e.target.closest ? e.target.closest('.tb, .dock-add') : null;
      if (!b || b.disabled) return;
      b.classList.add('is-pressed');
    });
    document.addEventListener('pointerup', releasePressed);
    document.addEventListener('pointercancel', releasePressed);
    window.addEventListener('blur', releasePressed);
    document.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      const b = e.target.closest ? e.target.closest('.tb, .dock-add') : null;
      if (!b || b.disabled) return;
      if (e.code === 'Space') {
        e.preventDefault();
        b.classList.add('is-pressed');
        b.dataset.kbSpace = '1';
      } else if (e.code === 'Enter') {
        b.classList.add('is-pressed');
        setTimeout(() => b.classList.remove('is-pressed'), 110);
      }
    });
    document.addEventListener('keyup', (e) => {
      if (e.code !== 'Space') return;
      const b = e.target.closest ? e.target.closest('.tb, .dock-add') : null;
      if (!b || b.dataset.kbSpace !== '1') return;
      e.preventDefault();
      delete b.dataset.kbSpace;
      b.classList.remove('is-pressed');
      b.click();
    });
  }

  /* ---------------------------------------------------------------- DOM ve bildirimler */
  const headerDate = document.getElementById('header-date');
  const headerStatus = document.getElementById('header-status');
  const soundToggle = document.getElementById('sound-toggle');
  const settingsFab = document.getElementById('settings-fab');
  const dayScroll = document.getElementById('day-scroll');
  const dayCaption = document.getElementById('day-caption');
  const viewRoot = document.getElementById('view-root');
  const toastsEl = document.getElementById('toasts');
  const announcer = document.getElementById('live-announcer');
  const dialog = document.getElementById('app-dialog');
  const fileInput = document.getElementById('import-file');
  let deferredPrompt = null;

  function toast(message, type, icon) {
    if (!toastsEl) return;
    const kind = type || 'info';
    while (toastsEl.children.length >= 3) toastsEl.firstElementChild.remove();
    const el = document.createElement('div');
    el.className = 'toast' + (kind !== 'info' ? ' toast-' + kind : '');
    const ic = document.createElement('span');
    ic.className = 'toast-icon';
    ic.setAttribute('aria-hidden', 'true');
    ic.textContent = icon || (kind === 'danger' ? '!' : kind === 'rank' ? '★' : kind === 'success' ? '✓' : 'i');
    const p = document.createElement('p');
    p.textContent = message;
    el.append(ic, p);
    toastsEl.appendChild(el);
    setTimeout(() => {
      el.classList.add('is-leaving');
      setTimeout(() => el.remove(), 240);
    }, 3600);
  }

  function announce(message) {
    if (!announcer) return;
    announcer.textContent = '';
    setTimeout(() => { announcer.textContent = message; }, 40);
  }

  /* ---------------------------------------------------------------- Buton ve modal yardımcıları */
  function tb(opts) {
    const o = opts || {};
    const classes = ['tb', o.tone || 'tb-soft', o.size || 'tb-sm', o.iconOnly ? 'tb-icon' : '', o.block ? 'tb-block' : '', o.cls || ''].filter(Boolean).join(' ');
    const parts = [];
    if (o.action) parts.push(`data-action="${o.action}"`);
    if (o.attrs) parts.push(o.attrs);
    if (o.aria) parts.push(`aria-label="${esc(o.aria)}"`);
    if (o.title) parts.push(`title="${esc(o.title)}"`);
    if (o.disabled) parts.push('disabled');
    const inner = `${o.icon ? svgIcon(o.icon) : ''}${o.iconOnly ? '' : `<span>${esc(o.label || '')}</span>`}`;
    return `<button type="button" class="${classes}" ${parts.join(' ')}><span class="tb-face">${inner}</span></button>`;
  }

  function modalShell(o) {
    return `<div class="modal-card">
      <div class="modal-head">
        <div><span class="eyebrow">${o.eyebrow || ''}</span><h2 id="modal-title">${o.title || ''}</h2></div>
        <button type="button" class="modal-close" data-action="modal-close" aria-label="Kapat">×</button>
      </div>
      <form id="modal-form" novalidate>
        <div class="modal-body">${o.body || ''}</div>
        <div class="form-error" id="modal-error" role="alert" hidden></div>
        <div class="modal-actions">
          ${o.hideCancel ? '' : '<button type="button" class="tb tb-soft" data-action="modal-close"><span class="tb-face"><span>Vazgeç</span></span></button>'}
          <button type="submit" class="tb ${o.submitTone || 'tb-primary'}"><span class="tb-face"><span>${o.submitLabel || 'Kaydet'}</span></span></button>
        </div>
      </form>
    </div>`;
  }

  function openDialog() {
    if (!dialog.open) dialog.showModal();
    document.body.classList.add('modal-open');
    const first = dialog.querySelector('input:not([type="radio"]):not([type="hidden"]), select, textarea');
    if (first) setTimeout(() => { try { first.focus({ preventScroll: true }); } catch (err) { /* yok say */ } }, 30);
  }

  function closeModal() {
    if (dialog.open) dialog.close();
  }

  function showModalError(message) {
    const box = dialog.querySelector('#modal-error');
    if (!box) return;
    box.textContent = message;
    box.hidden = false;
    const bad = dialog.querySelector('[aria-invalid="true"]');
    if (bad) bad.removeAttribute('aria-invalid');
  }

  function clearModalError() {
    const box = dialog.querySelector('#modal-error');
    if (box) { box.hidden = true; box.textContent = ''; }
  }

  /* ---------------------------------------------------------------- Üst başlık ve gün seçici */
  function renderChrome(now) {
    headerDate.textContent = `${greeting(now)} · ${now.getDate()} ${MONTH_LONG[now.getMonth()]}`;
    const soundOn = !!state.settings.sound;
    soundToggle.innerHTML = `<span class="tb-face">${svgIcon(soundOn ? 'soundOn' : 'soundOff')}</span>`;
    soundToggle.setAttribute('aria-checked', soundOn ? 'true' : 'false');
    soundToggle.setAttribute('aria-label', soundOn ? 'Ses efektleri açık' : 'Ses efektleri kapalı');
    soundToggle.setAttribute('title', soundOn ? 'Ses efektleri açık' : 'Ses efektleri kapalı');

    const rank = rankOf(state.xp);
    const nextRank = nextRankOf(state.xp);
    const rpct = nextRank ? clamp(((state.xp - rank.min) / (nextRank.min - rank.min)) * 100, 0, 100) : 100;
    const wp = state.willpower;
    const wpCls = wp <= 0 ? ' empty' : wp <= 30 ? ' low' : '';
    headerStatus.innerHTML = `
      <div class="status-row">
        <div class="rank-chip" data-rank="${rank.key}">
          <span class="rank-medal" data-rank="${rank.key}">${svgIcon(rank.icon)}</span>
          <span class="rank-copy"><span class="eyebrow">Rütbe</span><strong>${rank.name} · Sv ${levelOf(state.xp)}</strong></span>
          <span class="rank-mini" aria-hidden="true" title="${nextRank ? `Sonraki rütbe: ${nextRank.name}` : 'En yüksek rütbe'}"><i style="width:${rpct.toFixed(1)}%"></i></span>
        </div>
      </div>
      <div class="status-row">
        <div class="bento res-pill${wp <= 20 ? ' is-danger' : ''}" title="İrade puanı">
          ${svgIcon('bolt')}<span class="res-label">İrade</span><strong>${wp}/100</strong><span class="wp-track${wpCls}" aria-hidden="true"><i style="width:${wp}%"></i></span>
        </div>
        <div class="bento res-pill" title="Toplam XP">${svgIcon('star')}<span class="res-label">XP</span><strong>${state.xp}</strong></div>
        <div class="bento res-pill" title="Altın">${svgIcon('coin')}<span class="res-label">Altın</span><strong>${state.coins}</strong></div>
      </div>`;

    document.querySelectorAll('.dock-item').forEach((el) => {
      const active = el.dataset.view === ui.view;
      el.classList.toggle('is-active', active);
      if (active) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current');
      if (el.dataset.view === 'today') el.classList.toggle('has-live', !!currentActive(now));
    });
    if (settingsFab) {
      const on = ui.view === 'settings';
      settingsFab.classList.toggle('is-active', on);
      if (on) settingsFab.setAttribute('aria-current', 'page'); else settingsFab.removeAttribute('aria-current');
    }
  }

  function renderDaybar(now) {
    const today = dateStr(now);
    let html = '';
    for (let i = 0; i < 7; i++) {
      const ds = addDays(ui.weekStart, i);
      const d = parseDate(ds);
      const isActive = ds === ui.selectedDate;
      const isToday = ds === today;
      const cls = ['day-pill', isToday ? 'is-today' : '', isActive ? 'is-active' : ''].filter(Boolean).join(' ');
      if (isActive) {
        html += `<button type="button" class="${cls}" data-action="select-day" data-date="${ds}" aria-pressed="true" aria-label="${fmtDateFull(ds)} (seçili)"><span class="active-dot">${d.getDate()}</span><span class="d-full">${DOW_SHORT[d.getDay()]} ${d.getDate()} ${MONTH_SHORT[d.getMonth()]}</span></button>`;
      } else {
        html += `<button type="button" class="${cls}" data-action="select-day" data-date="${ds}" aria-pressed="false" aria-label="${fmtDateFull(ds)}${isToday ? ' (bugün)' : ''}"><span class="dow">${DOW_SHORT[d.getDay()]}</span><span class="num">${d.getDate()}</span></button>`;
      }
    }
    dayScroll.innerHTML = html;
    const dayBlocks = blocksOf(ui.selectedDate);
    const daySides = sidesOf(ui.selectedDate);
    dayCaption.innerHTML = `<strong>${fmtDateFull(ui.selectedDate)}</strong>${ui.selectedDate === today ? '<span>· Bugün</span>' : ''}<span>· ${dayBlocks.length} blok · ${daySides.length} yan görev</span>${ui.selectedDate !== today ? '<button type="button" class="link-btn" data-action="go-today">Bugüne dön</button>' : ''}`;
    const act = dayScroll.querySelector('.is-active');
    if (act) dayScroll.scrollLeft = Math.max(0, act.offsetLeft - dayScroll.clientWidth / 2 + act.offsetWidth / 2);
  }

  /* ---------------------------------------------------------------- Zaman blokları */
  function blockCardHTML(t, now) {
    const today = dateStr(now);
    const isToday = t.date === today;
    const s = hmToMin(t.start), e = hmToMin(t.end);
    const m = nowMinutes(now);
    const active = t.status === 'todo' && isToday && m >= s && m < e;
    const xp = blockXp(t.durationMin);
    const halfXp = Math.max(1, Math.floor(xp / 2));
    const cls = ['task-card', t.status === 'done' ? 'is-done' : t.status === 'missed' ? 'is-missed' : t.status === 'skipped' ? 'is-skipped' : active ? 'is-active' : ''].filter(Boolean).join(' ');
    let pill;
    if (active) pill = '<span class="pill pill-red">Şimdi</span>';
    else if (t.status === 'done') pill = `<span class="pill pill-dark">${t.recovered ? 'Telafi edildi' : 'Tamam'}</span>`;
    else if (t.status === 'missed') pill = '<span class="pill pill-red">Kaçtı</span>';
    else if (t.status === 'skipped') pill = '<span class="pill">Atlandı</span>';
    else pill = '<span class="pill pill-sage">Planlı</span>';

    let rewards;
    if (t.status === 'done') {
      rewards = `<span class="reward-chip">+${t.awardedXp || 0} XP</span><span class="reward-chip coin">+${t.awardedCoins || 0} altın</span>${t.recovered ? '<span class="reward-chip half">Yarım puan</span>' : ''}${(t.awardedXp || 0) === 0 ? '<span class="reward-chip half">Kilitliydi</span>' : ''}`;
    } else if (t.status === 'missed') {
      rewards = `<span class="reward-chip">Telafi: +${halfXp} XP</span>`;
    } else if (t.status === 'skipped') {
      rewards = '<span class="reward-chip half">Puan yok</span>';
    } else {
      rewards = `<span class="reward-chip">+${xp} XP</span><span class="reward-chip coin">+${blockCoins(xp)} altın</span>`;
    }

    let actions = '';
    if (active) {
      actions = tb({ label: 'Tamamladım', action: 'complete-task', attrs: `data-id="${t.id}"`, tone: 'tb-dark', icon: 'check' })
        + tb({ label: 'Atla', action: 'skip-task', attrs: `data-id="${t.id}"`, tone: 'tb-soft', icon: 'skip' });
    } else if (t.status === 'todo') {
      actions = tb({ label: 'Düzenle', action: 'edit-task', attrs: `data-id="${t.id}"`, tone: 'tb-soft', icon: 'edit', iconOnly: true, aria: 'Bloğu düzenle' })
        + tb({ label: 'Sil', action: 'delete-task', attrs: `data-id="${t.id}"`, tone: 'tb-soft', icon: 'trash', iconOnly: true, aria: 'Bloğu sil' });
    } else if (t.status === 'missed') {
      actions = tb({ label: `Telafi et · +${halfXp} XP`, action: 'recover-task', attrs: `data-id="${t.id}"`, tone: 'tb-dark', icon: 'refresh' });
    }

    return `<article class="${cls}" aria-label="${esc(t.title)}, ${t.start}–${t.end}">
      <div class="block-top"><span class="time-pill">${t.start} <em>– ${t.end}</em></span>${pill}</div>
      <h3 class="task-title">${esc(t.title)}</h3>
      ${t.note ? `<p class="task-note">${esc(t.note)}</p>` : ''}
      <div class="block-bottom"><div class="task-rewards">${rewards}</div><div class="block-actions">${actions}</div></div>
    </article>`;
  }

  function timelineHTML(now) {
    const date = ui.selectedDate;
    const today = dateStr(now);
    const blocks = blocksOf(date);
    const done = blocks.filter((t) => t.status === 'done').length;
    const head = `<div class="panel-head"><div><span class="eyebrow">Zaman blokları</span><h2 id="timeline-title">Saatlik plan</h2></div><div class="timeline-summary"><strong>${done}/${blocks.length}</strong><span>tamam</span></div></div>`;
    if (!blocks.length) {
      const canAdd = date >= today;
      return `<section class="panel timeline-panel" id="timeline-panel" aria-labelledby="timeline-title">
        ${head}
        <div class="empty-mini"><span class="empty-icon" aria-hidden="true">🗓️</span><strong>Bu gün için zaman bloğu yok</strong><span>Başlamak için bir blok ekle ya da şablonlardan hazır bir rutin uygula.</span></div>
        ${canAdd ? `<div class="hero-actions empty-actions">${tb({ label: 'Zaman bloğu ekle', action: 'add-task', tone: 'tb-primary', icon: 'plus' })}${tb({ label: 'Şablonlara git', action: 'nav', attrs: 'data-view="templates"', tone: 'tb-soft', icon: 'list' })}</div>` : ''}
      </section>`;
    }
    const first = Math.max(0, Math.floor(hmToMin(blocks[0].start) / 60));
    const lastEnd = Math.max.apply(null, blocks.map((t) => hmToMin(t.end)));
    const lastHour = Math.min(24, Math.ceil(lastEnd / 60));
    const isToday = date === today;
    const nowHour = now.getHours();
    let rows = '';
    for (let h = first; h < lastHour; h++) {
      const inHour = blocks.filter((t) => hmToMin(t.start) >= h * 60 && hmToMin(t.start) < (h + 1) * 60);
      const isNow = isToday && h === nowHour;
      rows += `<div class="hour-row${inHour.length ? '' : ' is-empty'}${isNow ? ' is-now' : ''}">
        <div class="hour-label">${pad(h)}:00</div>
        <div class="hour-lane">
          ${isNow ? `<div class="now-line"><span data-live="now-inline">Şimdi ${fmtNow(now)}</span></div>` : ''}
          ${inHour.map((t) => blockCardHTML(t, now)).join('')}
        </div>
      </div>`;
    }
    return `<section class="panel timeline-panel" id="timeline-panel" aria-labelledby="timeline-title">
      ${head}
      <div class="timeline">${rows}</div>
    </section>`;
  }

  /* ---------------------------------------------------------------- Yan görevler / seri / market önizleme */
  function sideCardHTML(t) {
    const done = t.status === 'done';
    const rw = sideReward(t.size);
    const chips = done
      ? `<span class="reward-chip">+${t.awardedXp || 0} XP</span><span class="reward-chip coin">+${t.awardedCoins || 0} altın</span>${(t.awardedXp || 0) === 0 ? '<span class="reward-chip half">Kilitliydi</span>' : ''}`
      : `<span class="reward-chip">+${rw.xp} XP</span><span class="reward-chip coin">+${rw.coins} altın</span>`;
    const tools = done ? '' : `<div class="side-tools">${tb({ label: 'Düzenle', action: 'edit-task', attrs: `data-id="${t.id}"`, tone: 'tb-soft', icon: 'edit', iconOnly: true, aria: 'Yan görevi düzenle' })}${tb({ label: 'Sil', action: 'delete-task', attrs: `data-id="${t.id}"`, tone: 'tb-soft', icon: 'trash', iconOnly: true, aria: 'Yan görevi sil' })}</div>`;
    return `<article class="task-card side-card${done ? ' is-done' : ''}">
      <button type="button" class="tb tb-check${done ? ' is-checked' : ''}" data-action="complete-side" data-id="${t.id}" aria-pressed="${done ? 'true' : 'false'}" aria-label="${done ? 'Tamamlandı' : 'Tamamla'}: ${esc(t.title)}"${done ? ' disabled' : ''}><span class="tb-face">${svgIcon('check')}</span></button>
      <div class="task-body">
        <h3 class="task-title">${esc(t.title)}</h3>
        ${t.note ? `<p class="task-note">${esc(t.note)}</p>` : ''}
        <div class="task-rewards">${chips}</div>
      </div>
      ${tools}
    </article>`;
  }

  function sidePanelHTML(now) {
    const date = ui.selectedDate;
    const today = dateStr(now);
    const sides = sidesOf(date);
    const done = sides.filter((t) => t.status === 'done').length;
    const canAdd = date >= today;
    const sorted = sides.slice().sort((a, b) => (a.status === 'done') - (b.status === 'done') || String(a.createdAt).localeCompare(String(b.createdAt)));
    return `<section class="panel" aria-labelledby="side-title">
      <div class="panel-head"><div><span class="eyebrow">Esnek görevler</span><h2 id="side-title">Yan görevler</h2></div><span class="count-badge">${done}/${sides.length}</span></div>
      <p class="panel-desc">Süresiz küçük işler. Blokların arasındaki boşluklarda tamamla; her biri +${WP_SIDE_DONE} irade kazandırır.</p>
      <div class="side-list">${sorted.length ? sorted.map(sideCardHTML).join('') : `<div class="empty-mini"><span class="empty-icon" aria-hidden="true">✅</span><strong>Yan görev yok</strong><span>${canAdd ? 'Araya sıkıştıracağın küçük bir iş ekle.' : 'Bu gün için yan görev eklenmemiş.'}</span></div>`}</div>
      ${canAdd ? tb({ label: 'Yan görev ekle', action: 'add-side', attrs: `data-date="${date}"`, tone: 'tb-soft', block: true, icon: 'plus', cls: 'side-add' }) : ''}
    </section>`;
  }

  function streakHTML(now) {
    const today = dateStr(now);
    const armed = state.shieldArmedFor === today;
    const stock = state.streakFreezes;
    let desc, btn;
    if (armed) {
      desc = 'Bu gece serin bozulsa bile 1 kalkan harcanır ve serin korunur.';
      btn = tb({ label: 'Kalkanı kaldır', action: 'disarm-shield', tone: 'tb-ghost' });
    } else if (stock > 0 && state.streak > 0) {
      desc = `Stokta ${stock} kalkan var. Bu gece için kullanırsan, gün başarısız olsa bile seri korunur.`;
      btn = tb({ label: 'Bu gece için kullan', action: 'arm-shield', tone: 'tb-dark', icon: 'shield' });
    } else if (stock > 0) {
      desc = `Stokta ${stock} kalkan var. Kullanmak için önce bir seri oluştur.`;
      btn = tb({ label: 'Kullan', action: 'arm-shield', tone: 'tb-soft', icon: 'shield', disabled: true, title: 'Seri yokken kalkan kullanılmaz.' });
    } else {
      desc = `Kalkan yok. Marketten ${SHIELD_COST} altına alıp bu gece için kullanabilirsin.`;
      btn = tb({ label: 'Markete git', action: 'nav', attrs: 'data-view="market"', tone: 'tb-soft', icon: 'arrowRight' });
    }
    return `<section class="panel streak-panel" aria-labelledby="streak-title">
      <div class="streak-grid">
        <div class="streak-id">
          <span class="streak-flame">${svgIcon('flame')}</span>
          <div><span class="eyebrow">Seri</span><h2 id="streak-title">${state.streak} gün <small>En iyi ${state.bestStreak} gün</small></h2></div>
        </div>
        <span class="pill ${armed ? 'pill-red' : 'pill-sage'}">${armed ? 'Kalkan hazır' : `${stock} kalkan`}</span>
      </div>
      <div class="shield-box${armed ? ' is-armed' : ''}">
        <div class="shield-copy"><span class="shield-icon">${svgIcon('shield')}</span><div><strong>${armed ? 'Seri Dondurma Kalkanı hazır' : 'Seri Dondurma Kalkanı'}</strong><span>${desc}</span></div></div>
        ${btn}
      </div>
    </section>`;
  }

  function rewardRowHTML(r) {
    const today = dateStr(new Date());
    const price = rewardPrice(r, today);
    const locked = state.willpower <= 0;
    const can = state.coins >= price && !locked;
    const owned = state.redemptions.filter((x) => !x.used && x.rewardId === r.id).length;
    const tip = locked ? 'İrade 0: bugün ödül alınamaz.' : state.coins < price ? `${price - state.coins} altın daha gerekli.` : `${r.title} satın al`;
    return `<div class="reward-row${can ? '' : ' is-locked'}">
      <span class="reward-emoji" aria-hidden="true">${esc(r.emoji)}</span>
      <div class="reward-info"><strong>${esc(r.title)}</strong><span><b>${price} altın</b>${price < r.cost ? ` <s>${r.cost}</s>` : ''}${owned ? ` · ${owned} adet kullanılabilir` : ''}</span></div>
      ${tb({ label: 'Al', action: 'buy-reward', attrs: `data-id="${r.id}"`, tone: 'tb-primary', icon: 'coin', disabled: !can, title: tip })}
    </div>`;
  }

  function marketPreviewHTML() {
    const locked = state.willpower <= 0;
    const list = state.rewards.slice().sort((a, b) => a.cost - b.cost).slice(0, 4);
    return `<section class="panel" aria-labelledby="market-preview-title">
      <div class="panel-head">
        <div><span class="eyebrow">Ödül marketi</span><h2 id="market-preview-title">Kendini ödüllendir</h2></div>
        <span class="coin-balance">${svgIcon('coin')}${state.coins} altın</span>
      </div>
      <p class="panel-desc">${locked ? 'İrade 0 olduğu için bugün ödül alamazsın. Yarın yeniden açılır.' : 'Kazandığın altınla gerçek bir ödül al. Yenisini kazanmak için motive olursun.'}</p>
      <div class="reward-list">${list.length ? list.map(rewardRowHTML).join('') : `<div class="empty-mini"><span class="empty-icon" aria-hidden="true">🎁</span><strong>Henüz ödül yok</strong><span>Kendine küçük bir ödül ekle.</span></div>`}</div>
      ${tb({ label: 'Tüm ödüller ve market', action: 'nav', attrs: 'data-view="market"', tone: 'tb-soft', block: true, icon: 'arrowRight' })}
    </section>`;
  }

  /* ---------------------------------------------------------------- Bugün görünümü */
  function focusHTML(now) {
    const date = ui.selectedDate;
    const today = dateStr(now);
    const isToday = date === today;
    const all = tasksFor(date);
    const blocks = blocksOf(date);
    const sides = sidesOf(date);
    const won = blocks.filter((t) => t.status === 'done').length;
    const sidesDone = sides.filter((t) => t.status === 'done').length;
    const clockPill = isToday ? `Şu an <strong data-live="clock">${fmtNow(now)}</strong>` : `Seçili gün <strong>${fmtDateShort(date)}</strong>`;
    const card = (cls, tag, inner) => `<section class="focus-card ${cls}" aria-label="Odak kartı">
      <div class="focus-top"><span class="live-tag"><span class="live-dot"></span>${tag}</span><span class="focus-clock">${clockPill}</span></div>
      ${inner}
    </section>`;

    if (isToday && state.willpower <= 0) {
      return card('is-locked', 'İrade kilitli', `<div class="focus-main"><div class="focus-copy">
        <p class="focus-context">Şu an saat <span data-live="clock">${fmtNow(now)}</span> · İrade 0/100</p>
        <h2>Bugün kilitli.</h2>
        <p class="focus-sub">İrade tükendi. Bugün tamamladığın görevler XP ve altın vermez, ödül alamazsın. Yarın 00:00’da irade 100’e döner ve yeniden kazanırsın.</p>
      </div><div class="focus-timer"><span class="timer-label">Yeni güne</span><strong data-live="midnight">--:--:--</strong><div class="focus-progress"><i data-live="midnight-bar" style="width:0%"></i></div></div></div>`);
    }

    const m = nowMinutes(now);
    const active = isToday ? blocks.find((t) => t.status === 'todo' && m >= hmToMin(t.start) && m < hmToMin(t.end)) : null;
    if (active) {
      const s = hmToMin(active.start), e = hmToMin(active.end);
      const xp = blockXp(active.durationMin), coins = blockCoins(xp);
      return card('is-active', 'Şimdi aktif', `<div class="focus-main"><div class="focus-copy">
          <p class="focus-context">Şu an saat <span data-live="clock">${fmtNow(now)}</span> ve <strong>${active.start}–${active.end}</strong> bloğundasın.</p>
          <h2>${esc(active.title)}</h2>
          <p class="focus-sub">${active.note ? esc(active.note) : 'Telefonu bırak. Sadece bu işe odaklan.'}</p>
        </div><div class="focus-timer">
          <span class="timer-label">Kalan süre</span>
          <strong data-live="countdown" data-date="${date}" data-start="${s}" data-end="${e}">--:--</strong>
          <div class="focus-progress"><i data-live="progress" data-date="${date}" data-start="${s}" data-end="${e}" style="width:0%"></i></div>
        </div></div>
        <div class="focus-actions">
          ${tb({ label: 'Tamamladım', action: 'complete-task', attrs: `data-id="${active.id}"`, tone: 'tb-cream', size: 'tb-lg', icon: 'check' })}
          ${tb({ label: 'Atla', action: 'skip-task', attrs: `data-id="${active.id}"`, tone: 'tb-ghost', size: 'tb-lg', icon: 'skip' })}
          ${tb({ label: 'Mola ver', action: 'breath', tone: 'tb-ghost', icon: 'clock' })}
          ${tb({ label: ui.focusMode ? 'Odaktan çık' : 'Odak modu', action: 'toggle-focus', tone: 'tb-ghost', icon: 'target' })}
        </div>
        <div class="focus-rule"><span><b>+${xp} XP</b> bitirince</span><span><b>+${coins} altın</b></span><span><b>+${WP_BLOCK_DONE} irade</b></span><span><b>−${WP_MISS} irade</b> süre dolarsa</span><span><b>−${WP_SKIP} irade</b> atlarsan</span></div>`);
    }

    const next = isToday ? blocks.find((t) => t.status === 'todo' && hmToMin(t.start) > m) : null;
    if (next) {
      const s = hmToMin(next.start), e = hmToMin(next.end);
      const xp = blockXp(e - s), coins = blockCoins(xp);
      return card('is-soon', 'Sıradaki', `<div class="focus-main"><div class="focus-copy">
          <p class="focus-context">Şu an saat <span data-live="clock">${fmtNow(now)}</span> · Sıradaki blok <strong>${next.start}–${next.end}</strong>.</p>
          <h2>${esc(next.title)}</h2>
          <p class="focus-sub">${next.note ? esc(next.note) : `Saat ${next.start}’da başlıyor. Şimdiden hazırlan.`}</p>
        </div><div class="focus-timer">
          <span class="timer-label">Başlamasına</span>
          <strong data-live="countdown" data-mode="until" data-date="${date}" data-start="${s}" data-end="${e}">--:--</strong>
        </div></div>
        <div class="focus-actions">
          ${tb({ label: 'Planı gör', action: 'scroll-to', attrs: 'data-target="timeline-panel"', tone: 'tb-soft', icon: 'clock' })}
          ${tb({ label: 'Düzenle', action: 'edit-task', attrs: `data-id="${next.id}"`, tone: 'tb-soft', icon: 'edit' })}
        </div>
        <div class="focus-rule"><span><b>+${xp} XP</b> bitirince</span><span><b>+${coins} altın</b></span><span><b>−${WP_MISS} irade</b> süre dolarsa</span></div>`);
    }

    if (isToday && blocks.length) {
      const missed = blocks.filter((t) => t.status === 'missed');
      const skipped = blocks.filter((t) => t.status === 'skipped');
      const sub = missed.length
        ? `${missed.length} blok kaçtı. Kaçan blokları “Telafi et” ile yarı puanla geri alabilirsin.${skipped.length ? ` ${skipped.length} blok atlandı.` : ''}`
        : skipped.length ? `${skipped.length} blok atlandı. Kalan blokların hepsi tamamlandı.` : 'Bugünün tüm zaman bloklarını bitirdin. Harika iş.';
      return card('is-done', missed.length ? 'Bloklar bitti' : 'Gün tamam', `<div class="focus-main"><div class="focus-copy">
          <p class="focus-context">${won}/${blocks.length} blok tamamlandı.</p>
          <h2>${missed.length ? 'Çoğu tamam, kaçanlar var.' : 'Tüm bloklar tamamlandı.'}</h2>
          <p class="focus-sub">${sub}</p>
        </div><div class="focus-timer"><span class="timer-label">Seri</span><strong>${state.streak} gün</strong></div></div>
        <div class="focus-actions">
          ${missed.length ? tb({ label: `Telafi et · +${Math.max(1, Math.floor(blockXp(missed[0].durationMin) / 2))} XP`, action: 'recover-task', attrs: `data-id="${missed[0].id}"`, tone: 'tb-cream', icon: 'refresh' }) : ''}
          ${tb({ label: 'Yan görev ekle', action: 'add-side', attrs: `data-date="${date}"`, tone: missed.length ? 'tb-ghost' : 'tb-cream', icon: 'plus' })}
        </div>`);
    }

    if (isToday && sides.length) {
      if (sidesDone === sides.length) {
        return card('is-done', 'Gün tamam', `<div class="focus-main"><div class="focus-copy">
            <p class="focus-context">${sidesDone}/${sides.length} yan görev tamamlandı.</p>
            <h2>Yan görevler tamamlandı.</h2>
            <p class="focus-sub">Bugün için yapılacak bir şey kalmadı. Serini koru.</p>
          </div><div class="focus-timer"><span class="timer-label">Seri</span><strong>${state.streak} gün</strong></div></div>
          <div class="focus-actions">${tb({ label: 'Yan görev ekle', action: 'add-side', attrs: `data-date="${date}"`, tone: 'tb-cream', icon: 'plus' })}</div>`);
      }
      return card('is-soon', 'Yan görev günü', `<div class="focus-main"><div class="focus-copy">
          <p class="focus-context">Şu an saat <span data-live="clock">${fmtNow(now)}</span> · Bugün zaman bloğun yok.</p>
          <h2>${sidesDone}/${sides.length} yan görev tamamlandı.</h2>
          <p class="focus-sub">Esnek görevlerden birini seç, boşlukta bitir ve XP kazan.</p>
        </div></div>
        <div class="focus-actions">${tb({ label: 'Yan görev ekle', action: 'add-side', attrs: `data-date="${date}"`, tone: 'tb-soft', icon: 'plus' })}${tb({ label: 'Zaman bloğu ekle', action: 'add-task', tone: 'tb-soft', icon: 'clock' })}</div>`);
    }

    if (!all.length) {
      if (isToday) {
        return card('is-empty', 'Boş gün', `<div class="focus-main"><div class="focus-copy">
            <p class="focus-context">Şu an saat <span data-live="clock">${fmtNow(now)}</span> · Bugün için plan yok.</p>
            <h2>Bugünü ele geçir.</h2>
            <p class="focus-sub">Zaman bloğu ekle ya da hazır bir şablonu tek dokunuşla uygula. İlk adımı atmak en zoru.</p>
          </div></div>
          <div class="focus-actions">${tb({ label: 'Görev ekle', action: 'add-task', tone: 'tb-primary', icon: 'plus' })}${tb({ label: 'Şablon uygula', action: 'nav', attrs: 'data-view="templates"', tone: 'tb-soft', icon: 'list' })}</div>`);
      }
      const past = date < today;
      return card('is-empty', past ? 'Geçmiş gün' : 'Plan yok', `<div class="focus-main"><div class="focus-copy">
          <h2>${past ? 'Bu gün boş geçmiş.' : 'Bu gün için plan yok.'}</h2>
          <p class="focus-sub">${past ? 'Geçmiş bir güne görev eklenemez.' : 'Şimdiden planla, günü hazırla.'}</p>
        </div></div>
        ${past ? '' : `<div class="focus-actions">${tb({ label: 'Bu güne görev ekle', action: 'add-task', tone: 'tb-primary', icon: 'plus' })}</div>`}`);
    }

    const total = all.length;
    const done = all.filter((t) => t.status === 'done').length;
    const past = date < today;
    return card('is-empty', past ? 'Geçmiş gün' : 'Plan hazır', `<div class="focus-main"><div class="focus-copy">
        <p class="focus-context">${blocks.length} blok · ${sides.length} yan görev</p>
        <h2>${done}/${total} görev tamamlandı.</h2>
        <p class="focus-sub">${past ? 'Bu günün özeti.' : 'Bu günün planı hazır. Görevler geldiğinde odak kartı burada görünecek.'}</p>
      </div></div>
      ${past ? '' : `<div class="focus-actions">${tb({ label: 'Bu güne görev ekle', action: 'add-task', tone: 'tb-primary', icon: 'plus' })}</div>`}`);
  }

  function renderToday(now) {
    const exit = ui.focusMode ? `<div class="focus-exit">${tb({ label: 'Odak modundan çık', action: 'toggle-focus', tone: 'tb-dark', icon: 'x' })}</div>` : '';
    return `<div class="today-grid">
      ${exit}
      <div class="col">${focusHTML(now)}${timelineHTML(now)}${streakHTML(now)}</div>
      <div class="col">${sidePanelHTML(now)}${questsHTML(now)}${noteHTML(now)}${marketPreviewHTML()}</div>
    </div>`;
  }

  /* ---------------------------------------------------------------- Şablonlar görünümü */
  function renderTemplates(now) {
    const today = dateStr(now);
    const sel = ui.selectedDate;
    const canApply = sel >= today;
    const cards = state.templates.map((tpl) => {
      const b = tpl.items.filter((i) => i.type === 'block').length;
      const sd = tpl.items.length - b;
      const lines = tpl.items.slice(0, 4).map((it) => it.type === 'block'
        ? `<div class="template-line"><span class="t">${it.start}–${it.end}</span><span class="tt">${esc(it.title)}</span></div>`
        : `<div class="template-line is-side"><span class="t">Yan görev</span><span class="tt">${esc(it.title)}</span></div>`).join('');
      const more = tpl.items.length > 4 ? `<span class="template-more">+${tpl.items.length - 4} görev daha</span>` : '';
      const emptyNote = tpl.items.length ? '' : '<p class="hint">Bu şablonda henüz görev yok. Düzenle ve görev ekle.</p>';
      return `<article class="template-card panel" aria-label="${esc(tpl.name)} şablonu">
        <div class="template-head">
          <div><span class="eyebrow">${b} blok · ${sd} yan görev</span><h3>${esc(tpl.name)}</h3></div>
          ${tb({ label: 'Düzenle', action: 'edit-template', attrs: `data-id="${tpl.id}"`, tone: 'tb-soft', icon: 'edit', iconOnly: true, aria: 'Şablonu düzenle' })}
        </div>
        <div class="template-preview">${lines}${more}${emptyNote}</div>
        <div class="template-actions">
          ${tb({ label: `Seçili güne uygula · ${fmtDateShort(sel)}`, action: 'apply-template', attrs: `data-id="${tpl.id}"`, tone: 'tb-dark', block: true, icon: 'calendar', disabled: !canApply, title: canApply ? '' : 'Geçmiş bir güne şablon uygulanamaz.' })}
          ${tb({ label: 'Sil', action: 'delete-template', attrs: `data-id="${tpl.id}"`, tone: 'tb-soft', icon: 'trash', iconOnly: true, aria: 'Şablonu sil' })}
        </div>
      </article>`;
    }).join('');
    return `<section class="page-hero">
        <div>
          <span class="eyebrow">Gün şablonları</span>
          <h2>Rutinini tek dokunuşla kur.</h2>
          <p>Hafta içi ve hafta sonu rutinlerini kaydet. Seçili güne tek dokunuşla uygula; mevcut görevlerin korunur, saati geçmiş bloklar atlanır.</p>
        </div>
        <div class="hero-actions">
          ${tb({ label: 'Yeni şablon', action: 'add-template', tone: 'tb-primary', icon: 'plus' })}
          ${tb({ label: 'Bugüne git', action: 'go-today', tone: 'tb-soft', icon: 'calendar' })}
        </div>
      </section>
      <div class="section-title">
        <div><span class="eyebrow">Kayıtlı şablonlar</span><h2>${state.templates.length} şablon</h2></div>
        <span class="meta">Seçili gün: ${fmtDateShort(sel)}${sel < today ? ' (geçmiş)' : ''}</span>
      </div>
      ${state.templates.length ? `<div class="template-grid">${cards}</div>` : `<div class="empty-mini"><span class="empty-icon" aria-hidden="true">📋</span><strong>Henüz şablon yok</strong><span>İlk rutin şablonunu oluştur.</span></div>`}`;
  }

  /* ---------------------------------------------------------------- Market görünümü */
  function renderMarket(now) {
    const today = dateStr(now);
    const locked = state.willpower <= 0;
    const armed = state.shieldArmedFor === today;
    const stock = state.streakFreezes;
    const owned = state.redemptions.filter((r) => !r.used);
    const used = state.redemptions.filter((r) => r.used).slice(0, 8);
    let rewardPromo = '';

    const shieldBtn = armed
      ? tb({ label: 'Kalkanı kaldır', action: 'disarm-shield', tone: 'tb-cream', icon: 'shield' })
      : tb({ label: 'Bu gece için kullan', action: 'arm-shield', tone: stock > 0 && state.streak > 0 ? 'tb-cream' : 'tb-soft', icon: 'shield', disabled: !(stock > 0 && state.streak > 0), title: stock <= 0 ? 'Önce kalkan al.' : state.streak <= 0 ? 'Seri yokken kalkan kullanılmaz.' : '' });
    const buyShieldBtn = tb({ label: `Kalkan al · ${SHIELD_COST} altın`, action: 'buy-shield', tone: 'tb-primary', icon: 'plus', disabled: state.coins < SHIELD_COST || stock >= SHIELD_MAX, title: stock >= SHIELD_MAX ? 'En fazla 3 kalkan tutabilirsin.' : state.coins < SHIELD_COST ? 'Yeterli altın yok.' : '' });

    const rewardCards = state.rewards.slice().sort((a, b) => a.cost - b.cost).map((r) => {
      const price = rewardPrice(r, today);
      const can = state.coins >= price && !locked;
      const count = owned.filter((x) => x.rewardId === r.id).length;
      const meta = [];
      if (count) meta.push(`<span class="pill pill-sage">${count} adet kullanılabilir</span>`);
      if (locked) meta.push('<span class="pill pill-red">İrade 0 · kilitli</span>');
      else if (can) meta.push('<span class="pill pill-dark">Alınabilir</span>');
      else meta.push(`<span class="pill">${price - state.coins} altın daha</span>`);
      const promo = ['<span class="promo-banner">🎉 Hafta sonu indirimi: tüm ödüller %20 indirimli.</span>', isDoubleCoinDay(today) ? '<span class="promo-banner">⚡ Çifte altın günü: bugün kazanılan altınlar 2 kat.</span>' : ''].join('');
      rewardPromo = promo;
      return `<article class="reward-card panel" aria-label="${esc(r.title)} ödülü">
        <div class="reward-card-top"><span class="reward-emoji" aria-hidden="true">${esc(r.emoji)}</span><span class="pill pill-coin">${price} altın${price < r.cost ? ` · <s>${r.cost}</s>` : ''}</span></div>
        <h3>${esc(r.title)}</h3>
        <div class="reward-card-meta">${meta.join('')}</div>
        <div class="reward-card-actions">
          ${tb({ label: 'Satın al', action: 'buy-reward', attrs: `data-id="${r.id}"`, tone: 'tb-primary', icon: 'coin', disabled: !can, title: locked ? 'İrade 0: bugün ödül alınamaz.' : '' })}
          ${tb({ label: 'Düzenle', action: 'edit-reward', attrs: `data-id="${r.id}"`, tone: 'tb-soft', icon: 'edit', iconOnly: true, aria: 'Ödülü düzenle' })}
          ${tb({ label: 'Sil', action: 'delete-reward', attrs: `data-id="${r.id}"`, tone: 'tb-soft', icon: 'trash', iconOnly: true, aria: 'Ödülü sil' })}
        </div>
      </article>`;
    }).join('');

    const ownedHTML = (owned.length || used.length) ? `
      <div class="section-title"><div><span class="eyebrow">Kazandıkların</span><h2>${owned.length ? `${owned.length} ödül seni bekliyor` : 'Kullanım geçmişi'}</h2></div></div>
      <div class="owned-box">
        ${owned.map((x) => `<div class="owned-row">
          <span class="reward-emoji" aria-hidden="true">${esc(x.emoji)}</span>
          <div class="reward-info"><strong>${esc(x.title)}</strong><span>${fmtDateShort(x.date)} tarihinde alındı · ${x.cost} altın</span></div>
          ${tb({ label: 'Kullan', action: 'use-redemption', attrs: `data-id="${x.id}"`, tone: 'tb-dark', icon: 'check' })}
        </div>`).join('')}
        ${used.length ? `<span class="eyebrow">Geçmiş</span><div class="history-list">${used.map((x) => `<div class="history-item"><strong>${esc(x.emoji)} ${esc(x.title)}</strong><span>${fmtDateShort(x.date)}</span></div>`).join('')}</div>` : ''}
      </div>` : '';

    return `<section class="page-hero is-dark wallet-hero">
        <div class="wallet-amount">
          <span class="wallet-coin">${svgIcon('coin')}</span>
          <div><strong>${state.coins}</strong><span>altın bakiyen · kazandıkça harca</span></div>
        </div>
        <div class="hero-actions">
          ${tb({ label: 'Özel ödül ekle', action: 'add-reward', tone: 'tb-cream', icon: 'plus' })}
        </div>
      </section>
      ${rewardPromo}
      <section class="shield-market${armed ? ' is-armed' : ''}" aria-labelledby="shield-market-title">
        <div class="shield-market-head">
          <span class="shield-icon">${svgIcon('shield')}</span>
          <div><span class="eyebrow">Seri koruması</span><h3 id="shield-market-title">Seri Dondurma Kalkanı</h3></div>
        </div>
        <p class="panel-desc">Bir günü kaçırırsan serin sıfırlanmasın. Kalkanı o gün için kullan; gün başarısız biterse 1 kalkan harcanır ve serin korunur. En fazla ${SHIELD_MAX} kalkan tutabilirsin.</p>
        <div class="shield-market-actions">
          <span class="pill pill-sage">Stok: ${stock}/${SHIELD_MAX}</span>
          <span class="pill pill-sage">Seri: ${state.streak} gün</span>
          ${shieldBtn}
          ${buyShieldBtn}
        </div>
      </section>
      <div class="section-title">
        <div><span class="eyebrow">Ödül marketi</span><h2>Ödüller</h2></div>
        <span class="meta">${state.rewards.length} ödül</span>
      </div>
      ${state.rewards.length ? `<div class="reward-grid">${rewardCards}</div>` : `<div class="empty-mini"><span class="empty-icon" aria-hidden="true">🎁</span><strong>Henüz ödül yok</strong><span>Kendine gerçek bir ödül ekle: “1 saat oyun”, “sevdiğin bir atıştırmalık” gibi.</span></div>`}
      ${ownedHTML}
      <p class="hint">${locked ? 'İrade 0: Bugün ödül alamazsın. Yarın 00:00’da irade 100’e döner.' : 'Ödül alınca “Kazandıkların” listesine düşer. Gerçekten kullandığında “Kullan”a bas.'}</p>`;
  }

  /* ---------------------------------------------------------------- Ayarlar görünümü */
  function renderSettingsOld() {
    const rank = rankOf(state.xp);
    const next = nextRankOf(state.xp);
    const level = levelOf(state.xp);
    const ladder = RANKS.map((r) => `<div class="ladder-step${r.key === rank.key ? ' is-current' : ''}${state.xp >= r.min ? ' is-reached' : ''}"><span class="rank-medal" data-rank="${r.key}">${svgIcon(r.icon)}</span><span>${r.name}</span><span>${r.min} XP</span></div>`).join('');
    let progressHTML;
    if (next) {
      const pct = clamp(((state.xp - rank.min) / (next.min - rank.min)) * 100, 0, 100);
      progressHTML = `<div class="rank-progress"><div class="rank-progress-row"><span>Sonraki rütbe: <strong>${next.name}</strong></span><span><strong>${state.xp}</strong> / ${next.min} XP</span></div><div class="rank-bar"><i style="width:${pct.toFixed(1)}%"></i></div></div>`;
    } else {
      progressHTML = `<div class="rank-progress"><div class="rank-progress-row"><span>En yüksek rütbedesin.</span><span><strong>${state.xp}</strong> XP</span></div><div class="rank-bar"><i style="width:100%"></i></div></div>`;
    }
    const doneCount = state.tasks.filter((t) => t.status === 'done').length;
    const sw = (action, checked, label) => `<button type="button" class="tb switch" role="switch" aria-checked="${checked ? 'true' : 'false'}" aria-label="${esc(label)}" data-action="${action}"><span class="tb-face"><span class="switch-knob"></span></span></button>`;
    return `<section class="page-hero">
        <div>
          <span class="eyebrow">Ayarlar</span>
          <h2>Verin sende kalsın.</h2>
          <p>Tüm veriler yalnızca bu cihazın tarayıcısında saklanır. Yedek al, geri yükle ve tercihlerini yönet.</p>
        </div>
      </section>
      <div class="settings-grid">
        <section class="panel span-2" aria-labelledby="rank-title">
          <div class="panel-head"><div><span class="eyebrow">Rütbe ve ilerleme</span><h2 id="rank-title">${rank.name} · Seviye ${level}</h2></div><span class="count-badge">${state.xp} XP</span></div>
          <div class="rank-ladder">${ladder}</div>
          ${progressHTML}
          <div class="bento-grid">
            <div class="metric"><span>Toplam XP</span><strong>${state.xp}</strong></div>
            <div class="metric"><span>Altın</span><strong>${state.coins}</strong></div>
            <div class="metric"><span>İrade</span><strong>${state.willpower}<small>/100</small></strong></div>
            <div class="metric"><span>Seri</span><strong>${state.streak}<small>gün</small></strong></div>
            <div class="metric"><span>En iyi seri</span><strong>${state.bestStreak}<small>gün</small></strong></div>
            <div class="metric"><span>Kalkan</span><strong>${state.streakFreezes}<small>/${SHIELD_MAX}</small></strong></div>
            <div class="metric"><span>Tamamlanan</span><strong>${doneCount}<small>görev</small></strong></div>
            <div class="metric"><span>Seviye</span><strong>${level}</strong></div>
          </div>
        </section>
        <section class="panel" aria-labelledby="pref-title">
          <div class="panel-head"><div><span class="eyebrow">Tercihler</span><h2 id="pref-title">Deneyim</h2></div></div>
          <div class="setting-row">
            <div class="setting-copy"><strong>Ses efektleri</strong><span>Tıklama ve süre uyarılarında kısa sentetik ses çalar.</span></div>
            ${sw('toggle-sound', state.settings.sound, 'Ses efektleri')}
          </div>
          <div class="setting-row">
            <div class="setting-copy"><strong>Titreşim</strong><span>Destekleyen telefonlarda kısa titreşim verir.</span></div>
            ${sw('toggle-vibrate', state.settings.vibrate, 'Titreşim')}
          </div>
        </section>
        <section class="panel" aria-labelledby="backup-title">
          <div class="panel-head"><div><span class="eyebrow">Yedekleme</span><h2 id="backup-title">Yedek al ve taşı</h2></div></div>
          <p class="panel-desc">JSON dosyasına yedek al. Başka bir cihazda veya tarayıcıda geri yükle.</p>
          <div class="setting-actions">
            ${tb({ label: 'Yedeği indir', action: 'export-data', tone: 'tb-primary', icon: 'download' })}
            ${tb({ label: 'Yedeği geri yükle', action: 'import-data', tone: 'tb-soft', icon: 'upload' })}
          </div>
          <p class="hint">Geri yükleme mevcut verilerin yerine geçer. Bozuk dosya reddedilir ve verin silinmez.</p>
          <div class="setting-row">
            <div class="setting-copy"><strong>Ana ekrana ekle</strong><span>Tam ekran, uygulama gibi açılır. Destekleyen tarayıcıda yükleme penceresi açılır.</span></div>
            ${tb({ label: 'Yükle', action: 'install-app', tone: 'tb-soft', icon: 'download' })}
          </div>
        </section>
        <section class="panel danger-zone span-2" aria-labelledby="danger-title">
          <div class="panel-head"><div><span class="eyebrow">Tehlikeli alan</span><h2 id="danger-title">Tüm verileri sıfırla</h2></div></div>
          <p class="panel-desc">Görevler, şablonlar, ödüller, XP, altın ve seri dahil her şey ilk haline döner. Bu işlem geri alınamaz.</p>
          <div class="setting-actions">${tb({ label: 'Verileri sıfırla', action: 'reset-data', tone: 'tb-primary', icon: 'trash' })}</div>
        </section>
      </div>`;
  }

  function renderSettings() {
    const now = new Date();
    const today = dateStr(now);
    const rank = rankOf(state.xp);
    const next = nextRankOf(state.xp);
    const level = levelOf(state.xp);
    const ladder = RANKS.map((r) => `<div class="ladder-step${r.key === rank.key ? ' is-current' : ''}${state.xp >= r.min ? ' is-reached' : ''}"><span class="rank-medal" data-rank="${r.key}">${svgIcon(r.icon)}</span><span>${r.name}</span><span>${r.min} XP</span></div>`).join('');
    let progressHTML;
    if (next) {
      const pct = clamp(((state.xp - rank.min) / (next.min - rank.min)) * 100, 0, 100);
      progressHTML = `<div class="rank-progress"><div class="rank-progress-row"><span>Sonraki rütbe: <strong>${next.name}</strong></span><span><strong>${state.xp}</strong> / ${next.min} XP</span></div><div class="rank-bar"><i style="width:${pct.toFixed(1)}%"></i></div></div>`;
    } else {
      progressHTML = `<div class="rank-progress"><div class="rank-progress-row"><span>En yüksek rütbedesin.</span><span><strong>${state.xp}</strong> XP</span></div><div class="rank-bar"><i style="width:100%"></i></div></div>`;
    }
    const doneCount = state.tasks.filter((t) => t.status === 'done').length;
    const sw = (action, checked, label) => `<button type="button" class="tb switch" role="switch" aria-checked="${checked ? 'true' : 'false'}" aria-label="${esc(label)}" data-action="${action}"><span class="tb-face"><span class="switch-knob"></span></span></button>`;
    const st = state.settings;
    const backupDays = st.lastBackup ? Math.max(0, Math.round((parseDate(today) - parseDate(st.lastBackup)) / 86400000)) : null;
    const backupWarn = state.tasks.length > 0 && (backupDays === null || backupDays >= 7)
      ? `<p class="promo-banner">💾 ${backupDays === null ? 'Henüz yedek almadın.' : `Son yedek ${backupDays} gün önce alındı.`} Yedeğini indir, verilerin güvende olsun.</p>`
      : `<p class="hint">Son yedek: ${st.lastBackup ? fmtDateShort(st.lastBackup) : 'henüz yok'}.</p>`;
    const sel = (v, cur) => (v === cur ? 'selected' : '');
    return `<section class="page-hero">
        <div>
          <span class="eyebrow">Ayarlar</span>
          <h2>Verin sende kalsın.</h2>
          <p>Tüm veriler yalnızca bu cihazın tarayıcısında saklanır. Görünümü, sesi ve bildirimleri ayarla; yedek al.</p>
        </div>
      </section>
      <div class="settings-grid">
        <section class="panel span-2" aria-labelledby="rank-title">
          <div class="panel-head"><div><span class="eyebrow">Rütbe ve ilerleme</span><h2 id="rank-title">${rank.name} · Seviye ${level}</h2></div><span class="count-badge">${state.xp} XP</span></div>
          <div class="rank-ladder">${ladder}</div>
          ${progressHTML}
          <p class="hint">Rütbe atlayınca +${RANK_BONUS} altın bonus kazanırsın.</p>
          <div class="bento-grid">
            <div class="metric"><span>Toplam XP</span><strong>${state.xp}</strong></div>
            <div class="metric"><span>Altın</span><strong>${state.coins}</strong></div>
            <div class="metric"><span>İrade</span><strong>${state.willpower}<small>/100</small></strong></div>
            <div class="metric"><span>Seri</span><strong>${state.streak}<small>gün</small></strong></div>
            <div class="metric"><span>En iyi seri</span><strong>${state.bestStreak}<small>gün</small></strong></div>
            <div class="metric"><span>Kalkan</span><strong>${state.streakFreezes}<small>/${SHIELD_MAX}</small></strong></div>
            <div class="metric"><span>Tamamlanan</span><strong>${doneCount}<small>görev</small></strong></div>
            <div class="metric"><span>Başarım</span><strong>${state.achievements.length}<small>/${ACHIEVEMENTS.length}</small></strong></div>
          </div>
        </section>
        <section class="panel" aria-labelledby="pref-title">
          <div class="panel-head"><div><span class="eyebrow">Tercihler</span><h2 id="pref-title">Deneyim</h2></div></div>
          <div class="setting-row">
            <div class="setting-copy"><strong>Tema</strong><span>Açık, koyu ya da cihaz ayarına göre.</span></div>
            <select class="select select-sm" id="setting-theme" aria-label="Tema">
              <option value="light" ${sel('light', st.theme)}>Açık</option>
              <option value="dark" ${sel('dark', st.theme)}>Koyu</option>
              <option value="auto" ${sel('auto', st.theme)}>Otomatik</option>
            </select>
          </div>
          <div class="setting-row">
            <div class="setting-copy"><strong>Yazı boyutu</strong><span>Küçük, normal veya büyük yazı.</span></div>
            <select class="select select-sm" id="setting-textsize" aria-label="Yazı boyutu">
              <option value="small" ${sel('small', st.textSize)}>Küçük</option>
              <option value="normal" ${sel('normal', st.textSize)}>Normal</option>
              <option value="large" ${sel('large', st.textSize)}>Büyük</option>
            </select>
          </div>
          <div class="setting-row">
            <div class="setting-copy"><strong>Hareketi azalt</strong><span>Animasyonları ve geçişleri azaltır.</span></div>
            ${sw('toggle-reduce-motion', st.reduceMotion, 'Hareketi azalt')}
          </div>
          <div class="setting-row">
            <div class="setting-copy"><strong>Alarm sesi</strong><span>Blok başlarken çalan uyarı sesi.</span></div>
            <select class="select select-sm" id="setting-tone" aria-label="Alarm sesi">
              <option value="soft" ${sel('soft', st.tone)}>Yumuşak</option>
              <option value="bright" ${sel('bright', st.tone)}>Parlak</option>
              <option value="deep" ${sel('deep', st.tone)}>Derin</option>
            </select>
          </div>
          <div class="setting-row">
            <div class="setting-copy"><strong>Ses efektleri</strong><span>Tıklama ve süre uyarılarında kısa ses çalar.</span></div>
            ${sw('toggle-sound', st.sound, 'Ses efektleri')}
          </div>
          <div class="setting-row">
            <div class="setting-copy"><strong>Titreşim</strong><span>Destekleyen telefonlarda kısa titreşim verir.</span></div>
            ${sw('toggle-vibrate', st.vibrate, 'Titreşim')}
          </div>
          <div class="setting-row">
            <div class="setting-copy"><strong>Sessiz saatler</strong><span>Bu aralıkta alarm sesi çalmaz.</span></div>
            <div class="quiet-range">
              <input class="input select-sm" type="time" id="setting-quiet-start" value="${st.quietStart}" aria-label="Sessiz saat başlangıcı">
              <span>–</span>
              <input class="input select-sm" type="time" id="setting-quiet-end" value="${st.quietEnd}" aria-label="Sessiz saat bitişi">
            </div>
          </div>
          <div class="setting-row">
            <div class="setting-copy"><strong>Bildirimler</strong><span>Blok başlamadan 5 dk önce ve başlarken tarayıcı bildirimi gönderir.</span></div>
            ${sw('toggle-notify', st.notify, 'Bildirimler')}
          </div>
          <p class="hint">Klavye kısayolları (masaüstü): N yeni görev, F odak modu, Alt+1…5 görünümler.</p>
        </section>
        <section class="panel" aria-labelledby="backup-title">
          <div class="panel-head"><div><span class="eyebrow">Yedekleme</span><h2 id="backup-title">Yedek al ve taşı</h2></div></div>
          <p class="panel-desc">JSON dosyasına yedek al. Başka bir cihazda veya tarayıcıda geri yükle. Geri yüklerken birleştirebilir ya da her şeyi değiştirebilirsin.</p>
          ${backupWarn}
          <div class="setting-actions">
            ${tb({ label: 'Yedeği indir', action: 'export-data', tone: 'tb-primary', icon: 'download' })}
            ${tb({ label: 'Yedeği geri yükle', action: 'import-data', tone: 'tb-soft', icon: 'upload' })}
          </div>
          <div class="setting-row">
            <div class="setting-copy"><strong>Ana ekrana ekle</strong><span>Tam ekran, uygulama gibi açılır. Destekleyen tarayıcıda yükleme penceresi açılır.</span></div>
            ${tb({ label: 'Yükle', action: 'install-app', tone: 'tb-soft', icon: 'download' })}
          </div>
        </section>
        <section class="panel" aria-labelledby="pin-title">
          <div class="panel-head"><div><span class="eyebrow">Güvenlik</span><h2 id="pin-title">Uygulama kilidi</h2></div></div>
          <p class="panel-desc">${st.pin ? 'PIN açık. Uygulama açılırken ve “Kilitle”ye basınca PIN sorulur.' : 'İstersen 4-6 rakamlık bir PIN belirle. Açılışta PIN sorulur.'}</p>
          <div class="setting-actions">
            ${st.pin ? tb({ label: 'Kilitle', action: 'lock-app', tone: 'tb-primary', icon: 'lock' }) + tb({ label: 'PIN’i kaldır', action: 'remove-pin', tone: 'tb-soft', icon: 'trash' }) : tb({ label: 'PIN belirle', action: 'set-pin', tone: 'tb-soft', icon: 'lock' })}
          </div>
        </section>
        <section class="panel danger-zone span-2" aria-labelledby="danger-title">
          <div class="panel-head"><div><span class="eyebrow">Tehlikeli alan</span><h2 id="danger-title">Tüm verileri sıfırla</h2></div></div>
          <p class="panel-desc">Görevler, şablonlar, ödüller, XP, altın, başarımlar ve seri dahil her şey ilk haline döner. Bu işlem geri alınamaz.</p>
          <div class="setting-actions">${tb({ label: 'Verileri sıfırla', action: 'reset-data', tone: 'tb-primary', icon: 'trash' })}</div>
        </section>
      </div>`;
  }

  /* ---------------------------------------------------------------- Günlük görevler, not ve istatistik */
  function questsHTML(now) {
    const today = dateStr(now);
    if (ui.selectedDate !== today) return '';
    const q = questState(today);
    const prog = questProgress(today);
    const rows = QUESTS.map((quest) => {
      const done = q.claimed.includes(quest.id);
      const p = Math.min(prog[quest.id], quest.need);
      return `<div class="quest-row${done ? ' is-done' : ''}">
        <span class="quest-check" aria-hidden="true">${done ? svgIcon('check') : ''}</span>
        <div class="quest-info"><strong>${esc(quest.title)}</strong><span>${p}/${quest.need} · +${quest.coins} altın${done ? ' · alındı' : ''}</span></div>
      </div>`;
    }).join('');
    return `<section class="panel quests-panel" aria-labelledby="quests-title">
      <div class="panel-head"><div><span class="eyebrow">Günlük görevler</span><h2 id="quests-title">Küçük hedefler</h2></div><span class="count-badge${q.claimed.length === QUESTS.length ? ' is-red' : ''}">${q.claimed.length}/${QUESTS.length}</span></div>
      <p class="panel-desc">Her gün sıfırlanır. Tamamlayınca altın kazanırsın.</p>
      <div class="quest-list">${rows}</div>
    </section>`;
  }

  function noteHTML(now) {
    const date = ui.selectedDate;
    const text = (state.notes && state.notes[date]) || '';
    return `<section class="panel note-panel" aria-labelledby="note-title">
      <div class="panel-head"><div><span class="eyebrow">Günlük not</span><h2 id="note-title">Günün özeti</h2></div><span class="count-badge">${fmtDateShort(date)}</span></div>
      <p class="panel-desc">Günü kapatırken 2-3 satır yaz. Neyin işe yaradığını görmene yardım eder.</p>
      <textarea class="textarea" id="daily-note" data-date="${date}" maxlength="1200" placeholder="Bugün ne iyi gitti? Yarın neyi farklı yapacaksın?">${esc(text)}</textarea>
      <div class="note-actions">${tb({ label: 'Notu kaydet', action: 'save-note', tone: 'tb-soft', icon: 'note' })}</div>
    </section>`;
  }

  function renderStats(now) {
    const today = dateStr(now);
    const days = [];
    for (let i = 29; i >= 0; i--) days.push(dayStats(addDays(today, -i)));
    const week = days.slice(-7);
    const totals = days.reduce((acc, d) => {
      acc.done += d.done; acc.blocks += d.blocks; acc.blocksDone += d.blocksDone;
      acc.sidesDone += d.sidesDone; acc.xp += d.xp; acc.coins += d.coins;
      if (d.success) acc.successDays++;
      if (d.done > 0) acc.activeDays++;
      return acc;
    }, { done: 0, blocks: 0, blocksDone: 0, sidesDone: 0, xp: 0, coins: 0, successDays: 0, activeDays: 0 });
    const rate = totals.blocks ? Math.round((totals.blocksDone / totals.blocks) * 100) : 0;
    const best = days.reduce((b, d) => (d.xp > (b ? b.xp : -1) ? d : b), null);
    const maxWeekXp = Math.max(1, ...week.map((d) => d.xp));

    const bars = week.map((d) => {
      const pct = Math.round((d.xp / maxWeekXp) * 100);
      const label = DOW_SHORT[parseDate(d.date).getDay()];
      return `<div class="bar-col" title="${fmtDateShort(d.date)} · ${d.xp} XP · ${d.done}/${d.total} görev">
        <div class="bar-track"><i style="height:${Math.max(4, pct)}%"></i></div>
        <span class="bar-val">${d.xp}</span><span class="bar-label">${label}</span>
      </div>`;
    }).join('');

    const hourCounts = {};
    state.tasks.forEach((t) => {
      if (t.type === 'block' && t.status === 'done') {
        const h = Math.floor(hmToMin(t.start) / 60);
        hourCounts[h] = (hourCounts[h] || 0) + 1;
      }
    });
    const topHours = Object.keys(hourCounts).map((h) => ({ h: Number(h), c: hourCounts[h] })).sort((a, b) => b.c - a.c).slice(0, 3);
    const hoursHTML = topHours.length
      ? topHours.map((x) => `<div class="hour-stat"><strong>${pad(x.h)}:00–${pad(x.h + 1)}:00</strong><span>${x.c} tamamlanan blok</span></div>`).join('')
      : '<p class="hint">Henüz tamamlanan blok yok. İlk bloğunu bitirince en verimli saatlerin burada görünür.</p>';

    const achHTML = ACHIEVEMENTS.map((a) => {
      const has = state.achievements.includes(a.id);
      return `<div class="ach-card${has ? ' is-unlocked' : ''}"><span class="ach-emoji" aria-hidden="true">${has ? a.emoji : '🔒'}</span><div><strong>${esc(a.title)}</strong><span>${esc(a.desc)}</span></div></div>`;
    }).join('');

    const noteDates = Object.keys(state.notes || {}).filter((k) => state.notes[k] && state.notes[k].trim()).sort().reverse().slice(0, 5);
    const notesHTML = noteDates.length
      ? noteDates.map((k) => `<div class="note-item"><strong>${fmtDateShort(k)}${k === today ? ' · Bugün' : ''}</strong><p>${esc(state.notes[k])}</p></div>`).join('')
      : '<p class="hint">Henüz günlük not yok. Bugün görünümünden ilk notunu yaz.</p>';

    return `<section class="page-hero">
        <div>
          <span class="eyebrow">Analiz</span>
          <h2>İlerlemeni gör.</h2>
          <p>Son 30 günün özeti, son 7 günün XP grafiği, en verimli saatlerin, başarımların ve günlük notların.</p>
        </div>
        <div class="hero-actions">${tb({ label: 'Bugüne git', action: 'go-today', tone: 'tb-soft', icon: 'calendar' })}</div>
      </section>
      <div class="stats-grid">
        <section class="panel span-2" aria-labelledby="stats-sum-title">
          <div class="panel-head"><div><span class="eyebrow">Son 30 gün</span><h2 id="stats-sum-title">Genel özet</h2></div><span class="count-badge">${totals.activeDays} aktif gün</span></div>
          <div class="stats-metrics">
            <div class="metric"><span>Blok tamamlama</span><strong>${rate}<small>%</small></strong></div>
            <div class="metric"><span>Tamamlanan blok</span><strong>${totals.blocksDone}<small>/${totals.blocks}</small></strong></div>
            <div class="metric"><span>Yan görev</span><strong>${totals.sidesDone}</strong></div>
            <div class="metric"><span>Başarılı gün</span><strong>${totals.successDays}<small>gün</small></strong></div>
            <div class="metric"><span>Kazanılan XP</span><strong>${totals.xp}</strong></div>
            <div class="metric"><span>Kazanılan altın</span><strong>${totals.coins}</strong></div>
          </div>
        </section>
        <section class="panel span-2" aria-labelledby="stats-chart-title">
          <div class="panel-head"><div><span class="eyebrow">Son 7 gün</span><h2 id="stats-chart-title">Günlük XP</h2></div>${best && best.xp > 0 ? `<span class="pill pill-sage">En iyi gün: ${fmtDateShort(best.date)} · ${best.xp} XP</span>` : ''}</div>
          <div class="bar-chart" role="img" aria-label="Son 7 günün XP grafiği">${bars}</div>
        </section>
        <section class="panel" aria-labelledby="stats-hours-title">
          <div class="panel-head"><div><span class="eyebrow">Verimli saatler</span><h2 id="stats-hours-title">En iyi saatlerin</h2></div></div>
          <div class="hour-stats">${hoursHTML}</div>
        </section>
        <section class="panel" aria-labelledby="stats-notes-title">
          <div class="panel-head"><div><span class="eyebrow">Günlük notlar</span><h2 id="stats-notes-title">Son notların</h2></div></div>
          <div class="note-list">${notesHTML}</div>
        </section>
        <section class="panel span-2" aria-labelledby="stats-ach-title">
          <div class="panel-head"><div><span class="eyebrow">Başarımlar</span><h2 id="stats-ach-title">${state.achievements.length}/${ACHIEVEMENTS.length} kazanıldı</h2></div></div>
          <div class="ach-grid">${achHTML}</div>
        </section>
      </div>`;
  }

  /* ---------------------------------------------------------------- Ana çizim ve canlı güncelleme */
  function renderView(now) {
    if (ui.view === 'templates') return renderTemplates(now);
    if (ui.view === 'market') return renderMarket(now);
    if (ui.view === 'stats') return renderStats(now);
    if (ui.view === 'settings') return renderSettings(now);
    return renderToday(now);
  }

  function render() {
    const now = new Date();
    applyPrefs();
    document.body.classList.toggle('focus-mode', !!ui.focusMode && ui.view === 'today');
    renderChrome(now);
    renderDaybar(now);
    viewRoot.innerHTML = renderView(now);
    updateLive(now);
  }

  function updateLive(now) {
    const hm = fmtNow(now);
    document.querySelectorAll('[data-live="clock"]').forEach((el) => { el.textContent = hm; });
    document.querySelectorAll('[data-live="now-inline"]').forEach((el) => { el.textContent = 'Şimdi ' + hm; });
    document.querySelectorAll('[data-live="countdown"]').forEach((el) => {
      const date = el.dataset.date;
      const s = Number(el.dataset.start), e = Number(el.dataset.end);
      const target = el.dataset.mode === 'until' ? atMin(date, s) : atMin(date, e);
      el.textContent = fmtCountdown(target - now);
    });
    document.querySelectorAll('[data-live="progress"]').forEach((el) => {
      const date = el.dataset.date;
      const s = Number(el.dataset.start), e = Number(el.dataset.end);
      const st = atMin(date, s), en = atMin(date, e);
      const pct = clamp(((now - st) / (en - st)) * 100, 0, 100);
      el.style.width = pct.toFixed(1) + '%';
    });
    const mid = nextMidnight(now);
    const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const dayLen = mid - dayStart;
    document.querySelectorAll('[data-live="midnight"]').forEach((el) => { el.textContent = fmtCountdown(mid - now); });
    document.querySelectorAll('[data-live="midnight-bar"]').forEach((el) => { el.style.width = clamp(((now - dayStart) / dayLen) * 100, 0, 100).toFixed(1) + '%'; });
  }

  /* ---------------------------------------------------------------- Görev formu */
  function defaultStart(date, now) {
    if (date !== dateStr(now)) return '09:00';
    let m = now.getHours() * 60 + now.getMinutes();
    m = Math.ceil((m + 5) / 30) * 30;
    if (m > 1399) m = 1340;
    return fmtTime(m);
  }

  function taskModalHTML(task, type, date, start, end, size) {
    const isEdit = !!task;
    const blockHidden = type === 'side' ? ' hidden' : '';
    const sideHidden = type === 'side' ? '' : ' hidden';
    return modalShell({
      eyebrow: isEdit ? 'Görevi düzenle' : 'Yeni görev',
      title: isEdit ? 'Planı güncelle.' : 'Güne ne ekliyoruz?',
      submitLabel: isEdit ? 'Kaydet' : 'Ekle',
      submitTone: 'tb-primary',
      body: `
        <div class="field"><label for="task-title">Başlık</label><input class="input" id="task-title" name="title" maxlength="80" required placeholder="Örn. Derin çalışma" value="${esc(task ? task.title : '')}" autocomplete="off"></div>
        <div class="field"><label for="task-note">Not (isteğe bağlı)</label><textarea class="textarea" id="task-note" name="note" maxlength="240" placeholder="Kısa bir hatırlatma...">${esc(task ? task.note || '' : '')}</textarea></div>
        <div class="field"><span class="label-text">Tür</span>
          <div class="seg">
            <label><input type="radio" name="type" value="block" ${type === 'block' ? 'checked' : ''}><span class="seg-face">Zaman bloklu<small>Süreli, disiplin</small></span></label>
            <label><input type="radio" name="type" value="side" ${type === 'side' ? 'checked' : ''}><span class="seg-face">Yan görev<small>Esnek, ödüllü</small></span></label>
          </div>
        </div>
        <div class="field"><label for="task-date">Tarih</label><input class="input" id="task-date" name="date" type="date" value="${date}" required></div>
        <div class="field"><label for="task-repeat">Tekrar</label><select class="select" id="task-repeat" name="repeat">
          <option value="none" ${!task || !task.repeat || task.repeat === 'none' ? 'selected' : ''}>Tekrar yok</option>
          <option value="daily" ${task && task.repeat === 'daily' ? 'selected' : ''}>Her gün</option>
          <option value="weekdays" ${task && task.repeat === 'weekdays' ? 'selected' : ''}>Hafta içi her gün</option>
        </select></div>
        <div id="task-block-fields"${blockHidden}>
          <div class="field-row">
            <div class="field"><label for="task-start">Başlangıç</label><input class="input" id="task-start" name="start" type="time" value="${start}"${type === 'block' ? ' required' : ''}></div>
            <div class="field"><label for="task-end">Bitiş</label><input class="input" id="task-end" name="end" type="time" value="${end}"${type === 'block' ? ' required' : ''}></div>
          </div>
        </div>
        <div id="task-side-fields"${sideHidden}>
          <div class="field"><span class="label-text">Büyüklük</span>
            <div class="seg seg-3">
              ${[['small', 'Küçük', '10 XP · 3 altın'], ['medium', 'Orta', '20 XP · 6 altın'], ['large', 'Büyük', '35 XP · 11 altın']].map(([v, l, x]) => `<label><input type="radio" name="size" value="${v}" ${size === v ? 'checked' : ''}><span class="seg-face">${l}<small>${x}</small></span></label>`).join('')}
            </div>
          </div>
        </div>
        <p class="hint" id="task-hint"></p>`
    });
  }

  function toggleTaskFields(type, root) {
    const scope = root || dialog;
    const block = scope.querySelector('#task-block-fields');
    const side = scope.querySelector('#task-side-fields');
    if (!block || !side) return;
    block.hidden = type !== 'block';
    side.hidden = type !== 'side';
    const st = scope.querySelector('#task-start'), en = scope.querySelector('#task-end');
    if (st) st.required = type === 'block';
    if (en) en.required = type === 'block';
    const hint = scope.querySelector('#task-hint');
    if (hint) hint.textContent = type === 'block' ? `Blok başlayınca odak kartında geri sayım başlar. Süre dolarsa −${WP_MISS} irade.` : `Yan görevler süresizdir. Boşluklarda tamamla, +${WP_SIDE_DONE} irade kazan.`;
  }

  function openTaskModal(taskId, presetDate, presetType) {
    const now = new Date();
    const today = dateStr(now);
    let task = null;
    if (taskId) {
      task = findTask(taskId);
      if (!task) return;
      if (task.status !== 'todo') { toast('Bu görev artık düzenlenemez.', 'danger'); return; }
      if (isStarted(task, now)) { toast('Başlamış bloğu düzenleyemezsin. Sadece tamamla veya atla.', 'danger'); return; }
    }
    const type = task ? task.type : (presetType || 'block');
    let date = task ? task.date : (presetDate || ui.selectedDate || today);
    if (!task && date < today) date = today;
    const start = task ? task.start : defaultStart(date, now);
    const end = task ? task.end : fmtTime(Math.min(1439, hmToMin(start) + 40));
    const size = task ? (task.size || 'medium') : 'medium';
    dialog.innerHTML = taskModalHTML(task, type, date, start, end, size);
    toggleTaskFields(type);
    openDialog();
    const isEdit = !!task;
    ui.modalSubmit = (form) => {
      const fd = new FormData(form);
      const title = String(fd.get('title') || '').trim();
      const note = String(fd.get('note') || '').trim().slice(0, 240);
      const ttype = String(fd.get('type') || 'block') === 'side' ? 'side' : 'block';
      const repeat = ['daily', 'weekdays'].includes(String(fd.get('repeat') || '')) ? String(fd.get('repeat')) : 'none';
      const d = String(fd.get('date') || '');
      const tnow = new Date();
      const ttoday = dateStr(tnow);
      if (!title) { showModalError('Başlık boş olamaz.'); return; }
      if (!isDateStr(d)) { showModalError('Geçerli bir tarih seç.'); return; }
      if (d < ttoday && (!task || task.date !== d)) { showModalError('Geçmiş bir güne görev eklenemez veya taşınamaz.'); return; }
      if (ttype === 'block') {
        const startS = String(fd.get('start') || ''), endS = String(fd.get('end') || '');
        if (!isHM(startS) || !isHM(endS)) { showModalError('Başlangıç ve bitiş saatini gir.'); return; }
        const s = hmToMin(startS), e = hmToMin(endS);
        if (e - s < 5) { showModalError('Bitiş saati başlangıçtan en az 5 dakika sonra olmalı.'); return; }
        if (d === ttoday && atMin(d, e) <= tnow) { showModalError('Bu saat aralığı bugün için geçmişte kaldı. İleri bir saat seç.'); return; }
        if (task) {
          Object.assign(task, { type: 'block', title, note, date: d, start: fmtTime(s), end: fmtTime(e), durationMin: e - s, size: undefined, repeat });
        } else {
          state.tasks.push({ id: uid(), type: 'block', title, note, date: d, start: fmtTime(s), end: fmtTime(e), durationMin: e - s, status: 'todo', repeat, createdAt: new Date().toISOString() });
        }
      } else {
        let sz = String(fd.get('size') || 'medium');
        if (!SIDE_REWARDS[sz]) sz = 'medium';
        if (task) {
          Object.assign(task, { type: 'side', title, note, date: d, size: sz, start: undefined, end: undefined, durationMin: undefined, repeat });
        } else {
          state.tasks.push({ id: uid(), type: 'side', title, note, date: d, size: sz, status: 'todo', repeat, createdAt: new Date().toISOString() });
        }
      }
      save();
      closeModal();
      ui.selectedDate = d;
      ui.weekStart = mondayOf(d);
      if (ui.view !== 'today') ui.view = 'today';
      render();
      playClick();
      toast(isEdit ? 'Görev güncellendi.' : 'Görev eklendi.', 'success');
    };
  }

  /* ---------------------------------------------------------------- Ödül formu */
  function rewardModalHTML(reward, emoji) {
    return modalShell({
      eyebrow: reward ? 'Ödülü düzenle' : 'Yeni ödül',
      title: reward ? 'Ödülü güncelle.' : 'Kendine ne söz veriyorsun?',
      submitLabel: reward ? 'Kaydet' : 'Ekle',
      submitTone: 'tb-primary',
      body: `
        <div class="field"><label for="reward-title">Ödül adı</label><input class="input" id="reward-title" name="title" maxlength="60" placeholder="Örn. 1 saat oyun" value="${esc(reward ? reward.title : '')}" autocomplete="off"></div>
        <div class="field"><label for="reward-cost">Altın fiyatı</label><input class="input" id="reward-cost" name="cost" type="number" inputmode="numeric" min="1" max="9999" step="1" value="${reward ? reward.cost : 35}"></div>
        <div class="field"><span class="label-text">Simge</span><div class="emoji-grid">${EMOJIS.map((x) => `<label class="emoji-opt"><input type="radio" name="emoji" value="${x}" ${x === emoji ? 'checked' : ''}><span>${x}</span></label>`).join('')}</div></div>
        <p class="hint">Ödüller markette görünür. Uygun altının olunca satın alır, sonra “Kullan” ile işaretlersin.</p>`
    });
  }

  function openRewardModal(rewardId) {
    let reward = null;
    if (rewardId) {
      reward = state.rewards.find((r) => r.id === rewardId) || null;
      if (!reward) return;
    }
    const emoji = reward ? reward.emoji : (EMOJIS.find((e) => !state.rewards.some((r) => r.emoji === e)) || '🎁');
    dialog.innerHTML = rewardModalHTML(reward, emoji);
    openDialog();
    const isEdit = !!reward;
    ui.modalSubmit = (form) => {
      const fd = new FormData(form);
      const title = String(fd.get('title') || '').trim();
      const cost = toInt(fd.get('cost'), NaN);
      let em = String(fd.get('emoji') || '🎁');
      if (!EMOJIS.includes(em)) em = '🎁';
      if (!title) { showModalError('Ödüle bir ad ver.'); return; }
      if (!Number.isFinite(cost) || cost < 1 || cost > 9999) { showModalError('Altın fiyatı 1 ile 9999 arasında olmalı.'); return; }
      if (reward) { reward.title = title; reward.cost = cost; reward.emoji = em; }
      else state.rewards.push({ id: uid(), title, cost, emoji: em });
      save();
      closeModal();
      render();
      playClick();
      toast(isEdit ? 'Ödül güncellendi.' : 'Ödül eklendi.', 'success');
    };
  }

  /* ---------------------------------------------------------------- Onay penceresi */
  function openConfirm(o) {
    dialog.innerHTML = modalShell({
      eyebrow: o.eyebrow || 'Onay',
      title: o.title || 'Emin misin?',
      body: `<p class="modal-copy">${o.copy || ''}</p>`,
      submitLabel: o.confirmLabel || 'Onayla',
      submitTone: o.tone || 'tb-primary'
    });
    openDialog();
    ui.modalSubmit = () => {
      closeModal();
      if (typeof o.onConfirm === 'function') o.onConfirm();
    };
  }

  /* ---------------------------------------------------------------- Şablon formu */
  function openTemplateModal(templateId, copyDay) {
    const existing = templateId ? state.templates.find((t) => t.id === templateId) : null;
    if (templateId && !existing) return;
    const items = existing ? clone(existing.items) : [];
    if (!existing && copyDay) {
      const dayTasks = tasksFor(ui.selectedDate);
      blocksOf(ui.selectedDate).forEach((t) => items.push({ type: 'block', title: t.title, note: t.note || '', start: t.start, end: t.end }));
      dayTasks.filter((t) => t.type === 'side').forEach((t) => items.push({ type: 'side', title: t.title, note: t.note || '', size: t.size || 'medium' }));
    }
    ui.tmpl = { id: existing ? existing.id : null, name: existing ? existing.name : '', items };
    renderTemplateModal(true);
  }

  function renderTemplateModal(open) {
    const draft = ui.tmpl;
    if (!draft) return;
    const rows = draft.items.map((it, i) => `<div class="template-line ${it.type === 'side' ? 'is-side' : ''}"><span class="t">${it.type === 'block' ? `${it.start}–${it.end}` : 'Yan görev'}</span><span class="tt">${esc(it.title)}</span><button type="button" class="link-btn" data-action="tmpl-remove-item" data-idx="${i}" aria-label="${esc(it.title)} görevini şablondan çıkar">Kaldır</button></div>`).join('');
    const dayItems = tasksFor(ui.selectedDate);
    const body = `
      <div class="field"><label for="tmpl-name">Şablon adı</label><input class="input" id="tmpl-name" name="name" maxlength="50" placeholder="Örn. Hafta İçi Rutini" value="${esc(draft.name)}" autocomplete="off"></div>
      <div class="field"><span class="label-text">Görevler (${draft.items.length})</span>
        ${draft.items.length ? `<div class="template-preview">${rows}</div>` : '<p class="hint">Henüz görev yok. Aşağıdan ekle ya da seçili günden kopyala.</p>'}
      </div>
      <div class="field"><span class="label-text">Yeni görev ekle</span>
        <div class="field-row">
          <select class="select" id="tmpl-item-type" aria-label="Görev türü"><option value="block">Zaman bloğu</option><option value="side">Yan görev</option></select>
          <input class="input" id="tmpl-item-title" maxlength="80" placeholder="Görev adı" aria-label="Görev adı" autocomplete="off">
        </div>
        <div class="field-row" id="tmpl-block-row">
          <input class="input" id="tmpl-item-start" type="time" value="09:00" aria-label="Başlangıç saati">
          <input class="input" id="tmpl-item-end" type="time" value="09:40" aria-label="Bitiş saati">
        </div>
        <div class="field-row" id="tmpl-side-row" hidden>
          <select class="select" id="tmpl-item-size" aria-label="Yan görev büyüklüğü"><option value="small">Küçük · 10 XP</option><option value="medium" selected>Orta · 20 XP</option><option value="large">Büyük · 35 XP</option></select>
        </div>
        ${tb({ label: 'Listeye ekle', action: 'tmpl-add-item', tone: 'tb-soft', block: true, icon: 'plus' })}
      </div>
      ${!draft.items.length && dayItems.length ? `<button type="button" class="tb tb-soft tb-block tb-sm" data-action="tmpl-copy-day"><span class="tb-face">${svgIcon('calendar')}<span>Seçili günden kopyala (${fmtDateShort(ui.selectedDate)})</span></span></button>` : ''}`;
    dialog.innerHTML = modalShell({
      eyebrow: draft.id ? 'Şablonu düzenle' : 'Yeni şablon',
      title: draft.id ? 'Rutini güncelle.' : 'Rutin şablonu oluştur.',
      body,
      submitLabel: 'Şablonu kaydet',
      submitTone: 'tb-primary'
    });
    if (open) openDialog();
    ui.modalSubmit = () => {
      const nameInput = dialog.querySelector('#tmpl-name');
      draft.name = nameInput ? nameInput.value.trim() : '';
      if (!draft.name) { showModalError('Şablona bir ad ver. Örn. “Hafta İçi Rutini”.'); if (nameInput) nameInput.focus(); return; }
      if (!draft.items.length) { showModalError('Şablona en az bir görev ekle.'); return; }
      if (draft.id) {
        const ex = state.templates.find((t) => t.id === draft.id);
        if (ex) { ex.name = draft.name; ex.items = clone(draft.items); }
      } else {
        state.templates.push({ id: uid(), name: draft.name, items: clone(draft.items) });
      }
      ui.tmpl = null;
      save();
      closeModal();
      render();
      playClick();
      toast('Şablon kaydedildi.', 'success');
    };
  }

  /* ---------------------------------------------------------------- Eylemler: bloklar */
  function completeBlock(id) {
    const t = findTask(id);
    if (!t || t.type !== 'block' || t.status !== 'todo') return;
    const now = new Date();
    const today = dateStr(now);
    if (t.date !== today) return;
    const sDate = atMin(t.date, hmToMin(t.start));
    const eDate = atMin(t.date, hmToMin(t.end));
    if (now < sDate) { toast('Bu blok henüz başlamadı. Başlayınca odak kartında tamamlayabilirsin.', 'danger'); return; }
    if (now >= eDate) { render(); return; }
    const locked = state.willpower <= 0;
    const xp = blockXp(t.durationMin);
    const coins = blockCoins(xp) * coinMult(today);
    t.status = 'done';
    t.completedAt = now.toISOString();
    t.awardedXp = locked ? 0 : xp;
    t.awardedCoins = locked ? 0 : coins;
    let rankUp = null;
    if (locked) {
      toast('İrade 0: Bu blok XP ve altın vermedi.', 'danger');
    } else {
      state.willpower = Math.min(WP_MAX, state.willpower + WP_BLOCK_DONE);
      rankUp = grantResources(xp, coins);
      toast(`Blok tamamlandı: +${xp} XP · +${coins} altın · +${WP_BLOCK_DONE} irade.`, 'success');
      playClick();
    }
    checkQuests(today);
    save();
    ui.activeId = null;
    render();
    if (rankUp) { playAlert(); toast(`Yeni rütbe: ${rankUp.rank.name}! +${rankUp.bonus} altın bonus.`, 'rank'); announce(`Yeni rütbe kazandın: ${rankUp.rank.name}`); }
    checkAchievements(today);
  }

  function recoverBlock(id) {
    const t = findTask(id);
    if (!t || t.type !== 'block' || t.status !== 'missed') return;
    const now = new Date();
    const today = dateStr(now);
    const fullXp = blockXp(t.durationMin);
    const xp = Math.max(1, Math.floor(fullXp / 2));
    const coins = Math.max(1, Math.floor(blockCoins(fullXp) / 2)) * coinMult(t.date);
    const locked = t.date === today && state.willpower <= 0;
    t.status = 'done';
    t.recovered = true;
    t.completedAt = now.toISOString();
    t.awardedXp = locked ? 0 : xp;
    t.awardedCoins = locked ? 0 : coins;
    let rankUp = null;
    if (locked) {
      toast('İrade 0: Telafi puanı verilmedi.', 'danger');
    } else {
      if (t.date === today) state.willpower = Math.min(WP_MAX, state.willpower + WP_BLOCK_DONE);
      rankUp = grantResources(xp, coins);
      toast(`Telafi edildi: +${xp} XP · +${coins} altın.`, 'success');
      playClick();
    }
    if (t.date === today) checkQuests(today);
    save();
    render();
    if (rankUp) { playAlert(); toast(`Yeni rütbe: ${rankUp.rank.name}! +${rankUp.bonus} altın bonus.`, 'rank'); announce(`Yeni rütbe kazandın: ${rankUp.rank.name}`); }
    checkAchievements(today);
  }

  function completeSide(id) {
    const t = findTask(id);
    if (!t || t.type !== 'side' || t.status !== 'todo') return;
    const now = new Date();
    const today = dateStr(now);
    const rw = sideReward(t.size);
    const coins = rw.coins * coinMult(t.date);
    const locked = t.date === today && state.willpower <= 0;
    t.status = 'done';
    t.completedAt = now.toISOString();
    t.awardedXp = locked ? 0 : rw.xp;
    t.awardedCoins = locked ? 0 : coins;
    let rankUp = null;
    if (locked) {
      toast('İrade 0: Bu yan görev XP ve altın vermedi.', 'danger');
    } else {
      if (t.date === today) state.willpower = Math.min(WP_MAX, state.willpower + WP_SIDE_DONE);
      rankUp = grantResources(rw.xp, coins);
      toast(`Yan görev tamam: +${rw.xp} XP · +${coins} altın${t.date === today ? ` · +${WP_SIDE_DONE} irade` : ''}.`, 'success');
      playClick();
    }
    if (t.date === today) checkQuests(today);
    save();
    render();
    if (rankUp) { playAlert(); toast(`Yeni rütbe: ${rankUp.rank.name}! +${rankUp.bonus} altın bonus.`, 'rank'); announce(`Yeni rütbe kazandın: ${rankUp.rank.name}`); }
    checkAchievements(today);
  }

  function confirmSkip(id) {
    const t = findTask(id);
    if (!t || t.type !== 'block' || t.status !== 'todo') return;
    openConfirm({
      eyebrow: 'Bloğu atla',
      title: 'Bu blok atlanacak.',
      copy: `<strong>${esc(t.title)}</strong> (${t.start}–${t.end}) atlanacak ve irade <strong>${WP_SKIP} puan</strong> düşecek. Atlanan blok sonradan tamamlanamaz.`,
      confirmLabel: 'Yine de atla',
      tone: 'tb-primary',
      onConfirm: () => {
        const now = new Date();
        const today = dateStr(now);
        t.status = 'skipped';
        t.skippedAt = now.toISOString();
        let hitZero = false;
        if (t.date === today && state.willpower > 0) {
          state.willpower = Math.max(0, state.willpower - WP_SKIP);
          if (state.willpower === 0) hitZero = true;
        }
        save();
        ui.activeId = null;
        render();
        if (hitZero) { playAlert(); toast('İrade 0! Bugün XP, altın ve ödüller kilitlendi.', 'danger'); announce('İrade sıfırlandı. Bugün kilitlendi.'); }
        else { playClick(); toast(`Blok atlandı: −${WP_SKIP} irade.`, 'danger'); }
      }
    });
  }

  function confirmDeleteTask(id) {
    const t = findTask(id);
    if (!t) return;
    const now = new Date();
    if (t.status !== 'todo') { toast('Tamamlanan, kaçan veya atlanan görev silinemez.', 'danger'); return; }
    if (t.type === 'block' && isStarted(t, now)) { toast('Başlamış blok silinemez. Sadece tamamla veya atla.', 'danger'); return; }
    openConfirm({
      eyebrow: 'Görevi sil',
      title: 'Görev silinsin mi?',
      copy: `<strong>${esc(t.title)}</strong> silinecek. Bu işlem geri alınamaz.`,
      confirmLabel: 'Sil',
      tone: 'tb-primary',
      onConfirm: () => {
        state.tasks = state.tasks.filter((x) => x.id !== id);
        save();
        render();
        playClick();
        toast('Görev silindi.', 'success');
      }
    });
  }

  /* ---------------------------------------------------------------- Eylemler: ödüller ve kalkan */
  function buyReward(id) {
    const r = state.rewards.find((x) => x.id === id);
    if (!r) return;
    const today = dateStr(new Date());
    const price = rewardPrice(r, today);
    if (state.willpower <= 0) { toast('İrade 0: Bugün ödül alamazsın.', 'danger'); return; }
    if (state.coins < price) { toast(`Yeterli altın yok. ${price - state.coins} altın daha gerekli.`, 'danger'); return; }
    state.coins -= price;
    state.redemptions.unshift({ id: uid(), rewardId: r.id, title: r.title, emoji: r.emoji, cost: price, date: today, used: false, usedAt: null });
    save();
    render();
    playClick();
    toast(`Ödül alındı: ${r.emoji} ${r.title}. “Kullan” ile işaretleyebilirsin.`, 'success');
  }

  function useRedemption(id) {
    const x = state.redemptions.find((v) => v.id === id);
    if (!x || x.used) return;
    x.used = true;
    x.usedAt = new Date().toISOString();
    save();
    render();
    playClick();
    toast(`Afiyet olsun: ${x.emoji} ${x.title} kullanıldı.`, 'success');
  }

  function confirmDeleteReward(id) {
    const r = state.rewards.find((x) => x.id === id);
    if (!r) return;
    openConfirm({
      eyebrow: 'Ödülü sil',
      title: 'Ödül silinsin mi?',
      copy: `<strong>${esc(r.emoji)} ${esc(r.title)}</strong> marketten kaldırılacak.`,
      confirmLabel: 'Sil',
      tone: 'tb-primary',
      onConfirm: () => {
        state.rewards = state.rewards.filter((x) => x.id !== id);
        save();
        render();
        playClick();
        toast('Ödül silindi.', 'success');
      }
    });
  }

  function buyShield() {
    if (state.streakFreezes >= SHIELD_MAX) { toast(`En fazla ${SHIELD_MAX} kalkan tutabilirsin.`, 'info'); return; }
    if (state.coins < SHIELD_COST) { toast(`Yeterli altın yok. ${SHIELD_COST - state.coins} altın daha gerekli.`, 'danger'); return; }
    state.coins -= SHIELD_COST;
    state.streakFreezes += 1;
    save();
    render();
    playClick();
    toast(`Seri Dondurma Kalkanı alındı. Stok: ${state.streakFreezes}/${SHIELD_MAX}.`, 'success');
  }

  function armShield() {
    const today = dateStr(new Date());
    if (state.shieldArmedFor === today) return;
    if (state.streakFreezes <= 0) { toast('Önce marketten kalkan al.', 'danger'); return; }
    if (state.streak <= 0) { toast('Seri yokken kalkan kullanılmaz.', 'danger'); return; }
    state.shieldArmedFor = today;
    save();
    render();
    playClick();
    toast('Kalkan bu gece için hazır. Gün başarısız biterse 1 kalkan harcanır ve serin korunur.', 'success');
  }

  function disarmShield() {
    const today = dateStr(new Date());
    if (state.shieldArmedFor !== today) return;
    state.shieldArmedFor = null;
    save();
    render();
    playClick();
    toast('Kalkan bu gece için kaldırıldı.', 'info');
  }

  /* ---------------------------------------------------------------- Eylemler: şablonlar */
  function applyTemplate(id) {
    const tpl = state.templates.find((t) => t.id === id);
    if (!tpl) return;
    const now = new Date();
    const today = dateStr(now);
    const date = ui.selectedDate;
    if (date < today) { toast('Geçmiş bir güne şablon uygulanamaz.', 'danger'); return; }
    let added = 0, skipped = 0;
    for (const it of tpl.items) {
      if (it.type === 'block') {
        const s = hmToMin(it.start), e = hmToMin(it.end);
        if (e - s < 5) { skipped++; continue; }
        if (date === today && atMin(date, e) <= now) { skipped++; continue; }
        if (state.tasks.some((t) => t.date === date && t.type === 'block' && t.title === it.title && t.start === fmtTime(s))) { skipped++; continue; }
        state.tasks.push({ id: uid(), type: 'block', title: it.title, note: it.note || '', date, start: fmtTime(s), end: fmtTime(e), durationMin: e - s, status: 'todo', createdAt: new Date().toISOString() });
        added++;
      } else {
        if (state.tasks.some((t) => t.date === date && t.type === 'side' && t.title === it.title)) { skipped++; continue; }
        state.tasks.push({ id: uid(), type: 'side', title: it.title, note: it.note || '', date, size: SIDE_REWARDS[it.size] ? it.size : 'medium', status: 'todo', createdAt: new Date().toISOString() });
        added++;
      }
    }
    save();
    render();
    playClick();
    if (added) toast(`${tpl.name}: ${added} görev eklendi.${skipped ? ` ${skipped} görev atlandı.` : ''}`, 'success');
    else toast(skipped ? 'Eklenecek yeni görev yok. Var olan görevler korunuyor.' : 'Bu şablonda görev yok.', 'info');
  }

  function confirmDeleteTemplate(id) {
    const tpl = state.templates.find((t) => t.id === id);
    if (!tpl) return;
    openConfirm({
      eyebrow: 'Şablonu sil',
      title: 'Şablon silinsin mi?',
      copy: `<strong>${esc(tpl.name)}</strong> silinecek. Günlerdeki görevler etkilenmez.`,
      confirmLabel: 'Sil',
      tone: 'tb-primary',
      onConfirm: () => {
        state.templates = state.templates.filter((t) => t.id !== id);
        save();
        render();
        playClick();
        toast('Şablon silindi.', 'success');
      }
    });
  }

  /* ---------------------------------------------------------------- Eylemler: gün, ayarlar, yedek */
  function shiftWeek(delta) {
    ui.weekStart = addDays(ui.weekStart, delta);
    ui.selectedDate = addDays(ui.selectedDate, delta);
    playClick();
    render();
  }

  function goToday() {
    const now = new Date();
    ui.selectedDate = dateStr(now);
    ui.weekStart = mondayOf(ui.selectedDate);
    ui.view = 'today';
    const active = currentActive(now);
    ui.activeId = active ? active.id : null;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function toggleSound() {
    state.settings.sound = !state.settings.sound;
    save();
    render();
    if (state.settings.sound) playClick(); else vibrate(8);
    toast(state.settings.sound ? 'Ses efektleri açıldı.' : 'Ses efektleri kapatıldı.', 'info');
  }

  function toggleVibrate() {
    state.settings.vibrate = !state.settings.vibrate;
    save();
    render();
    vibrate(8);
    toast(state.settings.vibrate ? 'Titreşim açıldı.' : 'Titreşim kapatıldı.', 'info');
  }

  function exportData() {
    const now = new Date();
    state.settings.lastBackup = dateStr(now);
    save();
    const payload = { app: 'phoenix', version: 2, exportedAt: now.toISOString(), state };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `phoenix-yedek-${dateStr(now)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    playClick();
    toast('Yedek dosyası indirildi.', 'success');
    render();
  }

  function parseImportText(text) {
    let parsed;
    try { parsed = JSON.parse(text); } catch (err) { throw new Error('Dosya geçerli bir JSON değil.'); }
    const raw = isObj(parsed) && isObj(parsed.state) ? parsed.state : parsed;
    if (!isObj(raw) || !Array.isArray(raw.tasks) || !Array.isArray(raw.templates) || !Array.isArray(raw.rewards)) {
      throw new Error('Bu dosya bir Phoenix yedeği değil.');
    }
    return normalizeState(raw);
  }

  function openImportChoice(incoming) {
    ui.pendingImport = incoming;
    dialog.innerHTML = `<div class="modal-card">
      <div class="modal-head"><div><span class="eyebrow">Yedeği geri yükle</span><h2 id="modal-title">Nasıl yüklensin?</h2></div><button type="button" class="modal-close" data-action="modal-close" aria-label="Kapat">×</button></div>
      <p class="modal-copy"><strong>Değiştir:</strong> mevcut veriler silinir, yedektekiler gelir.<br><strong>Birleştir:</strong> yedekteki yeni görev, şablon, ödül ve notlar mevcut verilere eklenir. XP, altın ve seri yüksek olan kalır.</p>
      <div class="modal-actions">
        <button type="button" class="tb tb-soft" data-action="modal-close"><span class="tb-face"><span>Vazgeç</span></span></button>
        <button type="button" class="tb tb-dark" data-action="import-merge"><span class="tb-face"><span>Birleştir</span></span></button>
        <button type="button" class="tb tb-primary" data-action="import-replace"><span class="tb-face"><span>Değiştir</span></span></button>
      </div>
    </div>`;
    openDialog();
  }

  function applyImportData(normalized) {
    state = normalized;
    const now = new Date();
    const msgs = rollover(now);
    save();
    ui.selectedDate = dateStr(now);
    ui.weekStart = mondayOf(ui.selectedDate);
    ui.view = 'today';
    const active = currentActive(now);
    ui.activeId = active ? active.id : null;
    render();
    playClick();
    toast('Yedek geri yüklendi.', 'success');
    msgs.forEach((m) => toast(m, 'info'));
  }

  function mergeImport(incoming) {
    const cur = clone(state);
    incoming.tasks.forEach((t) => {
      const dup = cur.tasks.some((x) => x.id === t.id || (x.date === t.date && x.type === t.type && x.title === t.title && x.start === t.start));
      if (!dup) cur.tasks.push(t);
    });
    incoming.templates.forEach((tpl) => {
      if (!cur.templates.some((x) => x.name === tpl.name)) cur.templates.push(tpl);
    });
    incoming.rewards.forEach((r) => {
      if (!cur.rewards.some((x) => x.title === r.title)) cur.rewards.push(r);
    });
    incoming.redemptions.forEach((r) => {
      if (!cur.redemptions.some((x) => x.id === r.id)) cur.redemptions.push(r);
    });
    cur.xp = Math.max(cur.xp, incoming.xp);
    cur.coins = Math.max(cur.coins, incoming.coins);
    cur.willpower = Math.max(cur.willpower, incoming.willpower);
    cur.streak = Math.max(cur.streak, incoming.streak);
    cur.bestStreak = Math.max(cur.bestStreak, incoming.bestStreak, cur.streak);
    if (incoming.lastStreakDate && (!cur.lastStreakDate || incoming.lastStreakDate > cur.lastStreakDate)) cur.lastStreakDate = incoming.lastStreakDate;
    cur.streakFreezes = Math.max(cur.streakFreezes, incoming.streakFreezes);
    cur.achievements = Array.from(new Set(cur.achievements.concat(incoming.achievements)));
    cur.notes = Object.assign({}, incoming.notes, cur.notes);
    state = normalizeState(cur);
    const now = new Date();
    const msgs = rollover(now);
    save();
    ui.selectedDate = dateStr(now);
    ui.weekStart = mondayOf(ui.selectedDate);
    render();
    playClick();
    toast('Yedek birleştirildi.', 'success');
    msgs.forEach((m) => toast(m, 'info'));
    checkAchievements(dateStr(now));
  }

  function confirmReset() {
    openConfirm({
      eyebrow: 'Tehlikeli alan',
      title: 'Tüm veriler silinsin mi?',
      copy: 'Görevler, şablonlar, ödüller, XP, altın, irade ve seri ilk haline döner. Bu işlem geri alınamaz.',
      confirmLabel: 'Evet, sıfırla',
      tone: 'tb-primary',
      onConfirm: () => {
        const now = new Date();
        state = defaultState();
        ui.selectedDate = dateStr(now);
        ui.weekStart = mondayOf(ui.selectedDate);
        ui.view = 'today';
        ui.activeId = null;
        save();
        render();
        toast('Tüm veriler sıfırlandı.', 'success');
      }
    });
  }

  function installApp() {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.finally(() => { deferredPrompt = null; });
      toast('Yükleme penceresi açıldı.', 'info');
    } else {
      toast('Tarayıcı menüsünden “Ana ekrana ekle” veya “Uygulamayı yükle” seçeneğini kullan.', 'info');
    }
  }

  function onImportFile() {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;
    file.text().then((text) => {
      try {
        openImportChoice(parseImportText(text));
      } catch (err) {
        const reason = err && err.message ? err.message : 'Dosya okunamadı.';
        toast(`Yedek yüklenemedi: ${reason} Mevcut verilerin değişmedi.`, 'danger');
      }
    }).catch(() => {
      toast('Dosya okunamadı. Mevcut verilerin değişmedi.', 'danger');
    }).finally(() => { fileInput.value = ''; });
  }

  /* ---------------------------------------------------------------- Mola, odak modu, not, bildirim, PIN */
  let breathTimer = null;
  let pinOverlay = null;

  function stopBreath() {
    if (breathTimer) { clearInterval(breathTimer); breathTimer = null; }
  }

  function openBreathModal() {
    stopBreath();
    const end = Date.now() + 120000;
    dialog.innerHTML = `<div class="modal-card breath-card">
      <div class="modal-head"><div><span class="eyebrow">2 dakikalık mola</span><h2 id="modal-title">Nefes al ve geri dön.</h2></div><button type="button" class="modal-close" data-action="modal-close" aria-label="Kapat">×</button></div>
      <div class="breath-body"><div class="breath-timer" id="breath-timer">02:00</div><p class="modal-copy" id="breath-text">4 saniye al, 6 saniye ver. Bloğun devam ediyor, endişelenme.</p></div>
      <div class="modal-actions"><button type="button" class="tb tb-primary" data-action="modal-close"><span class="tb-face"><span>Devam et</span></span></button></div>
    </div>`;
    openDialog();
    ui.modalSubmit = null;
    const step = () => {
      const el = dialog.querySelector('#breath-timer');
      if (!el) { stopBreath(); return; }
      const left = end - Date.now();
      el.textContent = fmtCountdown(Math.max(0, left));
      const txt = dialog.querySelector('#breath-text');
      if (txt) {
        const el2 = Math.floor((120000 - Math.max(0, left)) / 1000) % 10;
        txt.textContent = left <= 0 ? 'Mola bitti. Şimdi kaldığın yerden devam et.' : (el2 < 4 ? 'Nefes al… 4 saniye.' : 'Ver… 6 saniye.');
      }
      if (left <= 0) { stopBreath(); playAlert(); toast('Mola bitti. Odak kartına dön.', 'info'); }
    };
    step();
    breathTimer = setInterval(step, 250);
  }

  function toggleFocus() {
    ui.focusMode = !ui.focusMode;
    playClick();
    render();
    if (ui.focusMode) window.scrollTo({ top: 0, behavior: 'smooth' });
    else toast('Odak modu kapandı.', 'info');
  }

  function saveNote() {
    const el = document.getElementById('daily-note');
    if (!el) return;
    const date = el.dataset.date || ui.selectedDate;
    const val = el.value.trim().slice(0, 1200);
    if (val) state.notes[date] = val; else delete state.notes[date];
    save();
    playClick();
    toast('Günlük not kaydedildi.', 'success');
  }

  function toggleNotify() {
    const want = !state.settings.notify;
    if (want && !('Notification' in window)) { toast('Bu tarayıcı bildirimleri desteklemiyor.', 'danger'); return; }
    if (want && Notification.permission === 'default') {
      Notification.requestPermission().then((p) => {
        if (p === 'granted') { state.settings.notify = true; save(); render(); toast('Bildirimler açıldı.', 'success'); }
        else toast('Bildirim izni verilmedi.', 'danger');
      }).catch(() => toast('Bildirim izni istenemedi.', 'danger'));
      return;
    }
    if (want && Notification.permission === 'denied') { toast('Bildirim izni tarayıcı ayarlarından engellenmiş.', 'danger'); return; }
    state.settings.notify = want;
    save();
    render();
    toast(want ? 'Bildirimler açıldı.' : 'Bildirimler kapatıldı.', 'info');
  }

  function notifyBlock(t, kind) {
    if (!state.settings.notify || !('Notification' in window) || Notification.permission !== 'granted') return;
    const key = `${dateStr(new Date())}|${t.id}|${kind}`;
    ui.notified = ui.notified || {};
    if (ui.notified[key]) return;
    ui.notified[key] = true;
    try {
      const body = kind === 'start' ? `${t.start}–${t.end} bloğu başladı. Odaklan!` : `${t.start}–${t.end} bloğu 5 dakika sonra başlıyor.`;
      new Notification(`Phoenix · ${t.title}`, { body, tag: key, icon: 'icons/icon-192.png' });
    } catch (err) { /* bildirim gösterilemedi */ }
  }

  function openPinSetup() {
    dialog.innerHTML = modalShell({
      eyebrow: 'Güvenlik',
      title: 'PIN belirle.',
      submitLabel: 'PIN’i kaydet',
      submitTone: 'tb-primary',
      body: `
        <div class="field"><label for="pin-new">Yeni PIN (4-6 rakam)</label><input class="input" id="pin-new" name="pin" type="password" inputmode="numeric" maxlength="6" autocomplete="off" required></div>
        <div class="field"><label for="pin-new2">PIN tekrar</label><input class="input" id="pin-new2" name="pin2" type="password" inputmode="numeric" maxlength="6" autocomplete="off" required></div>
        <p class="hint">PIN yalnızca bu cihazda saklanır. Unutursan verileri sıfırlaman gerekir.</p>`
    });
    openDialog();
    ui.modalSubmit = (form) => {
      const fd = new FormData(form);
      const p1 = String(fd.get('pin') || ''), p2 = String(fd.get('pin2') || '');
      if (!/^\d{4,6}$/.test(p1)) { showModalError('PIN 4 ile 6 rakam arasında olmalı.'); return; }
      if (p1 !== p2) { showModalError('PIN’ler aynı değil.'); return; }
      state.settings.pin = hashPin(p1);
      save(); closeModal(); render(); playClick();
      toast('PIN belirlendi. Uygulama açılışta kilitlenecek.', 'success');
    };
  }

  function confirmRemovePin() {
    openConfirm({
      eyebrow: 'Güvenlik',
      title: 'PIN kaldırılsın mı?',
      copy: 'Uygulama kilidi kapanacak. Bir sonraki açılışta PIN sorulmaz.',
      confirmLabel: 'PIN’i kaldır',
      tone: 'tb-primary',
      onConfirm: () => {
        state.settings.pin = null;
        save(); render(); playClick();
        toast('PIN kaldırıldı.', 'success');
      }
    });
  }

  function showPinLock() {
    if (pinOverlay || !state.settings.pin) return;
    pinOverlay = document.createElement('div');
    pinOverlay.className = 'pin-lock';
    pinOverlay.innerHTML = `<div class="pin-card"><span class="pin-logo" aria-hidden="true">🔥</span><h2>Phoenix kilitli</h2><p>Devam etmek için PIN’ini gir.</p><input class="input pin-input" id="pin-input" type="password" inputmode="numeric" maxlength="8" autocomplete="off" aria-label="PIN"><button type="button" class="tb tb-primary tb-block" id="pin-unlock"><span class="tb-face"><span>Aç</span></span></button><p class="form-error" id="pin-error" hidden>PIN yanlış.</p></div>`;
    document.body.appendChild(pinOverlay);
    const tryUnlock = () => {
      const inp = pinOverlay && pinOverlay.querySelector('#pin-input');
      if (!inp) return;
      if (hashPin(inp.value) === state.settings.pin) {
        pinOverlay.remove();
        pinOverlay = null;
        tick();
      } else {
        const err = pinOverlay.querySelector('#pin-error');
        if (err) err.hidden = false;
        inp.value = '';
        inp.focus();
      }
    };
    pinOverlay.querySelector('#pin-unlock').addEventListener('click', tryUnlock);
    pinOverlay.querySelector('#pin-input').addEventListener('keydown', (e) => { if (e.key === 'Enter') tryUnlock(); });
    setTimeout(() => { const i = pinOverlay && pinOverlay.querySelector('#pin-input'); if (i) i.focus(); }, 60);
  }

  function onViewChange(e) {
    const el = e.target; if (!el) return;
    const st = state.settings;
    if (el.id === 'setting-theme') {
      st.theme = ['light', 'dark', 'auto'].includes(el.value) ? el.value : 'light';
      save(); applyPrefs(); render(); return;
    }
    if (el.id === 'setting-textsize') {
      st.textSize = ['small', 'normal', 'large'].includes(el.value) ? el.value : 'normal';
      save(); applyPrefs(); return;
    }
    if (el.id === 'setting-tone') {
      st.tone = ['soft', 'bright', 'deep'].includes(el.value) ? el.value : 'soft';
      save(); playAlert(); return;
    }
    if (el.id === 'setting-quiet-start' || el.id === 'setting-quiet-end') {
      const val = isHM(el.value) ? el.value : '';
      if (el.id === 'setting-quiet-start') st.quietStart = val; else st.quietEnd = val;
      save();
      if (isHM(st.quietStart) && isHM(st.quietEnd)) toast(`Sessiz saatler: ${st.quietStart}–${st.quietEnd}. Bu saatlerde alarm sesi çalmaz.`, 'info');
      else if (!st.quietStart && !st.quietEnd) toast('Sessiz saatler kapalı.', 'info');
      return;
    }
    if (el.id === 'daily-note') {
      const d = el.dataset.date || ui.selectedDate;
      const v = el.value.trim().slice(0, 1200);
      if (v) state.notes[d] = v; else delete state.notes[d];
      save();
    }
  }

  function onViewInput(e) {
    const el = e.target; if (!el) return;
    if (el.id === 'daily-note') {
      const d = el.dataset.date || ui.selectedDate;
      const v = el.value.trim().slice(0, 1200);
      if (v) state.notes[d] = v; else delete state.notes[d];
    }
  }

  function onKeydown(e) {
    if (dialog.open || e.ctrlKey || e.metaKey) return;
    const t = e.target;
    const tag = t && t.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
    if (e.altKey) {
      const map = { '1': 'today', '2': 'templates', '3': 'stats', '4': 'market', '5': 'settings' };
      if (map[e.key]) { e.preventDefault(); ui.view = map[e.key]; render(); return; }
    }
    const k = String(e.key).toLowerCase();
    if (k === 'n') { e.preventDefault(); openTaskModal(null, ui.selectedDate, 'block'); }
    else if (k === 'f' && ui.view === 'today') { e.preventDefault(); toggleFocus(); }
    else if (k === 'escape' && ui.focusMode) { ui.focusMode = false; render(); }
  }

  /* ---------------------------------------------------------------- Tıklama ve form olayları */
  function onClick(e) {
    const target = e.target.closest ? e.target.closest('[data-action]') : null;
    if (!target || target.disabled) return;
    const action = target.dataset.action;
    switch (action) {
      case 'modal-close': closeModal(); return;
      case 'nav': {
        ui.view = target.dataset.view || 'today';
        playClick();
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      case 'select-day':
        ui.selectedDate = target.dataset.date;
        playClick();
        render();
        return;
      case 'week-prev': shiftWeek(-7); return;
      case 'week-next': shiftWeek(7); return;
      case 'go-today': playClick(); goToday(); return;
      case 'scroll-to': {
        const el = document.getElementById(target.dataset.target);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        playClick();
        return;
      }
      case 'add-task': playClick(); openTaskModal(null, ui.selectedDate, 'block'); return;
      case 'add-side': playClick(); openTaskModal(null, target.dataset.date || ui.selectedDate, 'side'); return;
      case 'edit-task': playClick(); openTaskModal(target.dataset.id); return;
      case 'delete-task': playClick(); confirmDeleteTask(target.dataset.id); return;
      case 'complete-task': completeBlock(target.dataset.id); return;
      case 'skip-task': playClick(); confirmSkip(target.dataset.id); return;
      case 'recover-task': recoverBlock(target.dataset.id); return;
      case 'complete-side': completeSide(target.dataset.id); return;
      case 'add-reward': playClick(); openRewardModal(null); return;
      case 'edit-reward': playClick(); openRewardModal(target.dataset.id); return;
      case 'delete-reward': playClick(); confirmDeleteReward(target.dataset.id); return;
      case 'buy-reward': buyReward(target.dataset.id); return;
      case 'use-redemption': useRedemption(target.dataset.id); return;
      case 'buy-shield': buyShield(); return;
      case 'arm-shield': armShield(); return;
      case 'disarm-shield': disarmShield(); return;
      case 'add-template': playClick(); openTemplateModal(null, false); return;
      case 'edit-template': playClick(); openTemplateModal(target.dataset.id, false); return;
      case 'delete-template': playClick(); confirmDeleteTemplate(target.dataset.id); return;
      case 'apply-template': applyTemplate(target.dataset.id); return;
      case 'tmpl-add-item': {
        if (!ui.tmpl) return;
        const nameInput = dialog.querySelector('#tmpl-name');
        if (nameInput) ui.tmpl.name = nameInput.value;
        const typeSel = dialog.querySelector('#tmpl-item-type');
        const titleInput = dialog.querySelector('#tmpl-item-title');
        const type = typeSel && typeSel.value === 'side' ? 'side' : 'block';
        const title = titleInput ? titleInput.value.trim() : '';
        if (!title) { showModalError('Eklenecek görevin adını yaz.'); if (titleInput) titleInput.focus(); return; }
        if (type === 'block') {
          const stEl = dialog.querySelector('#tmpl-item-start');
          const enEl = dialog.querySelector('#tmpl-item-end');
          const st = stEl ? stEl.value : '', en = enEl ? enEl.value : '';
          if (!isHM(st) || !isHM(en) || hmToMin(en) - hmToMin(st) < 5) { showModalError('Blok için geçerli bir başlangıç ve bitiş saati gir.'); return; }
          ui.tmpl.items.push({ type: 'block', title, note: '', start: fmtTime(hmToMin(st)), end: fmtTime(hmToMin(en)) });
        } else {
          const szEl = dialog.querySelector('#tmpl-item-size');
          const sz = szEl ? szEl.value : 'medium';
          ui.tmpl.items.push({ type: 'side', title, note: '', size: SIDE_REWARDS[sz] ? sz : 'medium' });
        }
        renderTemplateModal(false);
        playClick();
        return;
      }
      case 'tmpl-remove-item': {
        if (!ui.tmpl) return;
        const nameInput = dialog.querySelector('#tmpl-name');
        if (nameInput) ui.tmpl.name = nameInput.value;
        const idx = Number(target.dataset.idx);
        if (Number.isInteger(idx) && idx >= 0 && idx < ui.tmpl.items.length) ui.tmpl.items.splice(idx, 1);
        renderTemplateModal(false);
        playClick();
        return;
      }
      case 'tmpl-copy-day': {
        if (!ui.tmpl) return;
        const nameInput = dialog.querySelector('#tmpl-name');
        if (nameInput) ui.tmpl.name = nameInput.value;
        const items = [];
        blocksOf(ui.selectedDate).forEach((t) => items.push({ type: 'block', title: t.title, note: t.note || '', start: t.start, end: t.end }));
        sidesOf(ui.selectedDate).forEach((t) => items.push({ type: 'side', title: t.title, note: t.note || '', size: t.size || 'medium' }));
        ui.tmpl.items = items;
        if (!ui.tmpl.name.trim()) ui.tmpl.name = `${fmtDateShort(ui.selectedDate)} rutini`;
        renderTemplateModal(false);
        playClick();
        return;
      }
      case 'toggle-sound': toggleSound(); return;
      case 'toggle-vibrate': toggleVibrate(); return;
      case 'export-data': exportData(); return;
      case 'import-data': playClick(); fileInput.click(); return;
      case 'install-app': playClick(); installApp(); return;
      case 'reset-data': playClick(); confirmReset(); return;
      case 'save-note': saveNote(); return;
      case 'toggle-focus': toggleFocus(); return;
      case 'breath': playClick(); openBreathModal(); return;
      case 'toggle-notify': toggleNotify(); return;
      case 'toggle-reduce-motion': state.settings.reduceMotion = !state.settings.reduceMotion; save(); applyPrefs(); render(); toast(state.settings.reduceMotion ? 'Hareket azaltıldı.' : 'Hareket azaltma kapalı.', 'info'); return;
      case 'set-pin': playClick(); openPinSetup(); return;
      case 'remove-pin': playClick(); confirmRemovePin(); return;
      case 'lock-app': playClick(); save(); showPinLock(); return;
      case 'import-replace': {
        const inc = ui.pendingImport;
        ui.pendingImport = null;
        closeModal();
        if (inc) applyImportData(inc);
        return;
      }
      case 'import-merge': {
        const inc = ui.pendingImport;
        ui.pendingImport = null;
        closeModal();
        if (inc) mergeImport(inc);
        return;
      }
      default: return;
    }
  }

  /* ---------------------------------------------------------------- Saatlik döngü */
  function summarizeRollover(msgs) {
    msgs.forEach((m) => {
      const bad = m.startsWith('Dün başarısız') || m.startsWith('Dün başarılı değil');
      toast(m, bad ? 'danger' : 'success');
    });
  }

  function tick() {
    const now = new Date();
    const today = dateStr(now);
    if (state.lastDailyReset !== today) {
      const prevToday = state.lastDailyReset;
      const msgs = rollover(now);
      const recAdded = ensureRecurring(today);
      if (ui.selectedDate === prevToday || ui.selectedDate < today) {
        ui.selectedDate = today;
        ui.weekStart = mondayOf(today);
      }
      save();
      const active = currentActive(now);
      render();
      ui.activeId = active ? active.id : null;
      if (msgs.length) { playAlert(); summarizeRollover(msgs); announce(msgs.join(' ')); }
      if (recAdded) toast(`Tekrarlayan ${recAdded} görev bugün için eklendi.`, 'info');
      checkAchievements(today);
      return;
    }

    const msgs = processOverdue(now);
    const mNow = nowMinutes(now);
    for (const t of blocksOf(today)) {
      if (t.status !== 'todo') continue;
      const bs = hmToMin(t.start), be = hmToMin(t.end);
      if (mNow >= bs && mNow < be) notifyBlock(t, 'start');
      else if (bs - mNow > 0 && bs - mNow <= 5) notifyBlock(t, 'soon');
    }
    const active = currentActive(now);
    const activeId = active ? active.id : null;
    const activeChanged = activeId !== ui.activeId;
    if (msgs.length) {
      save();
      playAlert();
      msgs.forEach((m) => toast(m, 'danger'));
      announce(msgs.join(' '));
    }
    if (activeChanged) {
      ui.activeId = activeId;
      if (active) {
        playAlert();
        toast(`Şimdi aktif: ${active.title} (${active.start}–${active.end}).`, 'info', '⏰');
        announce(`Şu an saat ${fmtNow(now)} ve ${active.start}–${active.end} bloğundasın: ${active.title}`);
      }
      render();
      return;
    }
    if (msgs.length) { render(); return; }
    updateLive(now);
  }

  /* ---------------------------------------------------------------- Başlatma */
  function init() {
    initPushPhysics();
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKeydown);
    fileInput.addEventListener('change', onImportFile);
    viewRoot.addEventListener('change', onViewChange);
    viewRoot.addEventListener('input', onViewInput);
    if (window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const onScheme = () => { if (state.settings.theme === 'auto' && ui.view !== 'settings') applyPrefs(); };
      if (mq.addEventListener) mq.addEventListener('change', onScheme);
    }

    dialog.addEventListener('close', () => {
      document.body.classList.remove('modal-open');
      ui.modalSubmit = null;
      ui.tmpl = null;
      ui.pendingImport = null;
      stopBreath();
    });
    dialog.addEventListener('click', (e) => { if (e.target === dialog) closeModal(); });
    dialog.addEventListener('cancel', () => { document.body.classList.remove('modal-open'); });
    dialog.addEventListener('submit', (e) => {
      e.preventDefault();
      if (typeof ui.modalSubmit === 'function') ui.modalSubmit(e.target);
    });
    dialog.addEventListener('change', (e) => {
      const el = e.target;
      if (!el) return;
      if (el.name === 'type') {
        toggleTaskFields(el.value);
      } else if (el.id === 'tmpl-item-type') {
        const isSide = el.value === 'side';
        const br = dialog.querySelector('#tmpl-block-row');
        const sr = dialog.querySelector('#tmpl-side-row');
        if (br) br.hidden = isSide;
        if (sr) sr.hidden = !isSide;
      }
    });
    dialog.addEventListener('input', (e) => {
      const el = e.target;
      if (!el) return;
      if (el.id === 'tmpl-name' && ui.tmpl) ui.tmpl.name = el.value;
      const box = dialog.querySelector('#modal-error');
      if (box && !box.hidden) { box.hidden = true; box.textContent = ''; }
    });

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
    });

    const now = new Date();
    const today = dateStr(now);
    const msgs = rollover(now);
    const added = ensureRecurring(today);
    ui.selectedDate = today;
    ui.weekStart = mondayOf(ui.selectedDate);
    if (msgs.length || added) save();
    applyPrefs();
    const active = currentActive(now);
    render();
    ui.activeId = active ? active.id : null;
    if (msgs.length) msgs.forEach((m, i) => setTimeout(() => summarizeRollover([m]), 300 + i * 160));
    if (added) toast(`Tekrarlayan ${added} görev bugün için eklendi.`, 'info');
    checkAchievements(today);
    if (state.settings.pin) showPinLock();
    if (state.tasks.length && (!state.settings.lastBackup || Math.round((parseDate(today) - parseDate(state.settings.lastBackup)) / 86400000) >= 7)) {
      setTimeout(() => toast('Son yedek 7 günden eski. Ayarlar’dan yedek alabilirsin.', 'info', '💾'), 900);
    }

    setInterval(tick, 1000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });

    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }
  }

  init();
})();
