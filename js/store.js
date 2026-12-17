/* =========================================================
   التخزين المحلي + بيانات تجريبية للصف + الأصوات والمؤثرات
   (لا تُحفظ أي تسجيلات صوتية — فقط النتائج النصية)
   ========================================================= */
const Store = (() => {
  const KEY = 'rafeeq.v1';
  let db = null;

  const defaults = () => ({
    students: [], customStories: [], assignments: [], className: 'الصف الثالث (أ)',
    settings: { aiProvider: 'none', apiKey: '', aiModel: '', speechLang: 'ar-SA', ttsRate: 0.8, teacherPin: '1234', demoMode: true, voiceGuide: true },
    currentStudent: null,
  });

  function load() {
    try { db = JSON.parse(localStorage.getItem(KEY)) || null; } catch { db = null; }
    if (!db) { db = defaults(); seed(); save(); }
    db.settings = { ...defaults().settings, ...db.settings };
    return db;
  }
  const get = () => db || load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { console.warn(e); } }
  const uid = () => Math.random().toString(36).slice(2, 9);

  function allStories() { return [...STORIES, ...get().customStories]; }
  function story(id) { return allStories().find(s => s.id === id); }
  function student(id) { return get().students.find(s => s.id === id); }

  function newStudent(name, avatar, level) {
    const s = { id: uid(), name, avatar, bg: AVATAR_BG[get().students.length % AVATAR_BG.length], level: +level || 1,
      stars: 0, streak: 0, lastDay: null, badges: [], wordBank: {}, sessions: [], created: Date.now() };
    get().students.push(s); save(); return s;
  }

  /* ---------- بيانات تجريبية لصفّ كامل (لعرض لوحة المعلم) ---------- */
  function seed() {
    let r = 7;
    const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
    const people = [
      ['سارة', '🦄', 2, 0.68, 0.9], ['يوسف', '🦁', 3, 0.86, 0.6], ['لين', '🐰', 3, 0.91, 0.4], ['آدم', '🐯', 2, 0.62, 1.1],
      ['جنى', '🦋', 3, 0.80, 0.7], ['كريم', '🐼', 2, 0.71, 0.5], ['تالا', '🐬', 4, 0.94, 0.3], ['محمد', '🦊', 1, 0.55, 0.8],
    ];
    const now = Date.now(), DAY = 864e5;
    people.forEach(([name, avatar, level, base, slope], idx) => {
      const s = newStudentRaw(name, avatar, level, idx);
      const pool = STORIES.filter(st => Math.abs(st.level - level) <= 1);
      const count = 7 + Math.floor(rnd() * 6);
      for (let k = 0; k < count; k++) {
        const st = pool[Math.floor(rnd() * pool.length)];
        const toks = Arabic.tokenize(st.text);
        const prog = k / count;
        const acc = Math.min(0.99, base + slope * 0.12 * prog + (rnd() - 0.5) * 0.06);
        const errors = [];
        toks.forEach(t => {
          let p = 1 - acc;
          const tags = Arabic.patterns(t.raw);
          if (idx === 0 && tags.includes('ال الشمسية')) p *= 2.4;   // سارة: ال الشمسية
          if (idx === 3 && tags.includes('التنوين')) p *= 2.2;       // آدم: التنوين
          if (idx === 7 && tags.includes('الحروف المتشابهة')) p *= 2;
          if (idx === 5 && tags.includes('الشدّة')) p *= 2.2;
          if (rnd() < p) errors.push({ word: t.raw.replace(/[.,!?؟،:]/g, ''), heard: '', tags });
        });
        const correct = toks.length - errors.length;
        const dur = toks.length / ((22 + level * 14) * (0.75 + prog * 0.35 + rnd() * 0.1) / 60);
        s.sessions.push({
          id: uid(), storyId: st.id, title: st.title, level: st.level,
          date: now - (count - k) * DAY * (1.2 + rnd() * 0.6),
          accuracy: Math.round(correct / toks.length * 100),
          wcpm: Math.round(correct / (dur / 60)),
          comp: Math.round((Math.min(3, Math.floor(rnd() * 2 + (base > 0.75 ? 2 : 1.4)))) / 3 * 100),
          durationSec: Math.round(dur), words: toks.length, errors,
        });
        errors.forEach(e => addWord(s, e.word, e.tags));
      }
      s.stars = s.sessions.length * 2 + Math.floor(rnd() * 6);
      s.streak = Math.floor(rnd() * 5) + 1;
      s.lastDay = new Date(now - DAY).toDateString();
      s.badges = ['first', s.sessions.length >= 5 ? 'five' : null, s.sessions.length >= 10 ? 'ten' : null, s.streak >= 3 ? 'streak3' : null].filter(Boolean);
    });
    db.assignments.push({ id: uid(), storyId: 's4', studentIds: [db.students[0].id, db.students[3].id, db.students[5].id], date: now, note: 'ركّزوا على ال الشمسية' });
  }
  function newStudentRaw(name, avatar, level, idx) {
    const s = { id: uid(), name, avatar, bg: AVATAR_BG[idx % AVATAR_BG.length], level, stars: 0, streak: 0, lastDay: null, badges: [], wordBank: {}, sessions: [], created: Date.now(), demo: true };
    db.students.push(s); return s;
  }

  function addWord(s, word, tags) {
    const k = word;
    const w = s.wordBank[k] || (s.wordBank[k] = { word, count: 0, mastered: 0, tags: tags || [], last: 0 });
    w.count++; w.last = Date.now(); w.mastered = Math.max(0, w.mastered - 1);
  }

  function stats(s) {
    const ss = s.sessions;
    if (!ss.length) return { n: 0, accuracy: 0, wcpm: 0, comp: 0, trend: 0, patterns: [], flag: 'new' };
    const last = ss.slice(-5);
    const avg = (arr, f) => Math.round(arr.reduce((a, x) => a + (x[f] || 0), 0) / arr.length);
    const accuracy = avg(last, 'accuracy'), wcpm = avg(last, 'wcpm');
    const compArr = last.filter(x => x.comp != null);
    const comp = compArr.length ? avg(compArr, 'comp') : 0;
    const first = ss.slice(0, 3);
    const trend = accuracy - avg(first, 'accuracy');
    // نسبة الخطأ لكل نمط = أخطاء النمط ÷ عدد كلمات هذا النمط التي قرأها الطالب
    const pc = {}, base = {};
    ss.forEach(x => {
      x.errors.forEach(e => e.tags.forEach(t => pc[t] = (pc[t] || 0) + 1));
      Object.entries(storyTags(x.storyId)).forEach(([t, c]) => base[t] = (base[t] || 0) + c);
    });
    const patterns = Object.entries(pc).filter(([t]) => (base[t] || 0) >= 4)
      .map(([name, count]) => ({ name, count, rate: Math.min(100, Math.round(count / base[name] * 100)) }))
      .sort((a, b) => b.rate - a.rate);
    const flag = accuracy < 75 || comp < 50 ? 'red' : accuracy < 87 ? 'yellow' : 'green';
    return { n: ss.length, accuracy, wcpm, comp, trend, patterns, flag };
  }

  const tagCache = {};
  function storyTags(id) {
    if (tagCache[id]) return tagCache[id];
    const st = story(id), c = {};
    if (st) Arabic.tokenize(st.text).forEach(t => Arabic.patterns(t.raw).forEach(g => c[g] = (c[g] || 0) + 1));
    return tagCache[id] = c;
  }

  function reset(withDemo) { db = defaults(); if (withDemo) seed(); save(); }

  return { load, get, save, uid, allStories, story, student, newStudent, addWord, stats, reset, storyTags };
})();

/* ---------------- المؤثرات الصوتية (تُولَّد برمجياً) ---------------- */
const Sfx = (() => {
  let ctx;
  const ac = () => ctx || (ctx = new (window.AudioContext || window.webkitAudioContext)());
  function tone(freq, dur = 0.12, type = 'sine', vol = 0.18, delay = 0) {
    try {
      const c = ac(), o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(0, c.currentTime + delay);
      g.gain.linearRampToValueAtTime(vol, c.currentTime + delay + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + delay + dur);
      o.connect(g).connect(c.destination); o.start(c.currentTime + delay); o.stop(c.currentTime + delay + dur + 0.05);
    } catch {}
  }
  return {
    tap: () => tone(660, 0.06, 'triangle', 0.1),
    correct: () => { tone(784, 0.12); tone(1047, 0.18, 'sine', 0.18, 0.1); },
    wrong: () => { tone(300, 0.15, 'triangle', 0.15); tone(220, 0.2, 'triangle', 0.12, 0.12); },
    star: (i = 0) => tone(880 + i * 220, 0.18, 'sine', 0.16),
    win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.22, 'sine', 0.16, i * 0.09)),
    start: () => { tone(520, 0.08); tone(780, 0.1, 'sine', 0.15, 0.08); },
  };
})();

/* ---------------- قصاصات الاحتفال ---------------- */
const Confetti = (() => {
  let cv, cx, parts = [], raf;
  function burst(n = 140) {
    if (!cv) { cv = document.createElement('canvas'); cv.className = 'confetti'; document.body.appendChild(cv); cx = cv.getContext('2d'); }
    cv.width = innerWidth; cv.height = innerHeight;
    const cols = ['#FF8A3D', '#6C3CE1', '#13C2A3', '#FFC83D', '#FF4D8D', '#1E9BFF'];
    for (let i = 0; i < n; i++) parts.push({ x: innerWidth / 2 + (Math.random() - 0.5) * 200, y: innerHeight * 0.35, vx: (Math.random() - 0.5) * 16, vy: -Math.random() * 16 - 4, s: 6 + Math.random() * 8, c: cols[i % cols.length], r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, life: 0 });
    cancelAnimationFrame(raf); loop();
  }
  function loop() {
    cx.clearRect(0, 0, cv.width, cv.height);
    parts.forEach(p => { p.vy += 0.42; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life++;
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c; cx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); cx.restore(); });
    parts = parts.filter(p => p.y < cv.height + 40 && p.life < 400);
    if (parts.length) raf = requestAnimationFrame(loop); else cx.clearRect(0, 0, cv.width, cv.height);
  }
  function clear() { parts = []; cancelAnimationFrame(raf); if (cx) cx.clearRect(0, 0, cv.width, cv.height); }
  return { burst, clear };
})();
