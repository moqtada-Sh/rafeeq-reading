/* =========================================================
   رفيق القراءة — التطبيق الرئيسي (واجهات الطالب والمعلم وولي الأمر)
   ========================================================= */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const app = () => $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtNum = n => Number(n || 0).toLocaleString('ar-EG');
const DAY = 864e5;
const db = () => Store.get();
const me = () => Store.student(db().currentStudent);
const go = h => { location.hash = h; };

/* ---------------- الشخصية المرافقة «سِراج» ---------------- */
function owl(size = 120, cls = '') {
  return `<svg class="owl ${cls}" width="${size}" height="${size}" viewBox="0 0 200 210" aria-hidden="true">
  <defs>
    <linearGradient id="owlBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9467FF"/><stop offset="1" stop-color="#5B2FD6"/></linearGradient>
    <linearGradient id="owlBook" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFC83D"/><stop offset="1" stop-color="#FF8A3D"/></linearGradient>
  </defs>
  <ellipse cx="100" cy="200" rx="58" ry="8" fill="#000" opacity=".08"/>
  <path d="M52 58 L42 16 L84 42 Z" fill="#5B2FD6"/><path d="M148 58 L158 16 L116 42 Z" fill="#5B2FD6"/>
  <ellipse cx="100" cy="112" rx="72" ry="82" fill="url(#owlBody)"/>
  <ellipse cx="100" cy="134" rx="46" ry="52" fill="#F1E9FF"/>
  <path d="M80 118 q6 6 12 0 M108 118 q6 6 12 0 M90 132 q6 6 12 0 M78 146 q6 6 12 0 M110 146 q6 6 12 0" stroke="#D4C2FF" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M30 104 Q14 152 58 176 Q46 140 56 104 Z" fill="#4A22B8"/><path d="M170 104 Q186 152 142 176 Q154 140 144 104 Z" fill="#4A22B8"/>
  <circle cx="72" cy="82" r="28" fill="#fff" stroke="#4A22B8" stroke-width="5"/><circle cx="128" cy="82" r="28" fill="#fff" stroke="#4A22B8" stroke-width="5"/>
  <g class="pupils"><circle cx="76" cy="85" r="13" fill="#21174A"/><circle cx="124" cy="85" r="13" fill="#21174A"/>
  <circle cx="81" cy="79" r="4.5" fill="#fff"/><circle cx="129" cy="79" r="4.5" fill="#fff"/></g>
  <g class="lids"><ellipse cx="72" cy="82" rx="30" ry="30" fill="#7E52F2"/><ellipse cx="128" cy="82" rx="30" ry="30" fill="#7E52F2"/></g>
  <path d="M90 102 L110 102 L100 120 Z" fill="#FF8A3D" stroke="#E06A1F" stroke-width="2" stroke-linejoin="round"/>
  <circle cx="44" cy="112" r="9" fill="#FF7AA8" opacity=".45"/><circle cx="156" cy="112" r="9" fill="#FF7AA8" opacity=".45"/>
  <path d="M58 150 Q100 136 100 156 L100 186 Q80 172 58 180 Z" fill="#FFC83D" stroke="#E79A12" stroke-width="2"/>
  <path d="M142 150 Q100 136 100 156 L100 186 Q120 172 142 180 Z" fill="#FF9C4A" stroke="#E06A1F" stroke-width="2"/>
  <path d="M68 156 q14 -4 26 2 M68 164 q14 -4 26 2 M106 158 q12 -6 26 -2 M106 166 q12 -6 26 -2" stroke="#fff" stroke-width="2.5" opacity=".8" fill="none" stroke-linecap="round"/>
  <ellipse cx="82" cy="194" rx="11" ry="6" fill="#FF8A3D"/><ellipse cx="118" cy="194" rx="11" ry="6" fill="#FF8A3D"/>
</svg>`;
}

/* ---------------- رسوم بيانية SVG ---------------- */
function ring(pct, size = 120, color = '#13C2A3', label = '') {
  const r = size / 2 - 10, c = 2 * Math.PI * r, off = c * (1 - Math.max(0, Math.min(100, pct)) / 100);
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(0,0,0,.07)" stroke-width="12"/>
    <circle class="ring-val" cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="12" stroke-linecap="round"
      stroke-dasharray="${c}" stroke-dashoffset="${off}" style="--c:${c};--off:${off}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
    <text x="50%" y="${label ? '47%' : '53%'}" text-anchor="middle" dominant-baseline="middle" class="ring-txt">${fmtNum(Math.round(pct))}٪</text>
    ${label ? `<text x="50%" y="68%" text-anchor="middle" class="ring-lbl">${label}</text>` : ''}
  </svg>`;
}
function sparkline(vals, w = 90, h = 28, color = '#6C3CE1') {
  if (vals.length < 2) return '<span class="muted">—</span>';
  const mn = Math.min(...vals), mx = Math.max(...vals), sp = mx - mn || 1;
  const pts = vals.map((v, i) => [i / (vals.length - 1) * (w - 6) + 3, h - 4 - (v - mn) / sp * (h - 8)]);
  return `<svg width="${w}" height="${h}" class="spark"><polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="${pts.at(-1)[0]}" cy="${pts.at(-1)[1]}" r="3.5" fill="${color}"/></svg>`;
}
function lineChart(series, labels, { h = 220, max, min = 0, unit = '' } = {}) {
  const W = 640, H = h, P = { l: 40, r: 16, t: 16, b: 34 };
  const all = series.flatMap(s => s.values.filter(v => v != null));
  const mx = max ?? Math.ceil((Math.max(...all, 10) * 1.1) / 10) * 10;
  const x = i => W - P.r - (labels.length < 2 ? 0 : i / (labels.length - 1) * (W - P.l - P.r)); // RTL: الأحدث يساراً
  const y = v => P.t + (1 - (v - min) / (mx - min)) * (H - P.t - P.b);
  let g = '';
  for (let k = 0; k <= 4; k++) { const v = min + (mx - min) * k / 4; g += `<line x1="${P.l}" x2="${W - P.r}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${P.l - 8}" y="${y(v) + 4}" class="axis" text-anchor="end">${fmtNum(Math.round(v))}</text>`; }
  labels.forEach((l, i) => { if (labels.length <= 12 || i % Math.ceil(labels.length / 8) === 0) g += `<text x="${x(i)}" y="${H - 10}" class="axis" text-anchor="middle">${esc(l)}</text>`; });
  series.forEach(s => {
    const pts = s.values.map((v, i) => v == null ? null : [x(i), y(v)]).filter(Boolean);
    if (!pts.length) return;
    const d = pts.map((p, i) => (i ? 'L' : 'M') + p.join(' ')).join(' ');
    g += `<path d="${d} L${pts.at(-1)[0]} ${y(min)} L${pts[0][0]} ${y(min)} Z" fill="${s.color}" opacity=".08"/>
      <path d="${d}" fill="none" stroke="${s.color}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" class="draw"/>
      ${pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="4.5" fill="#fff" stroke="${s.color}" stroke-width="3"/>`).join('')}`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" preserveAspectRatio="none">${g}</svg>
  <div class="legend">${series.map(s => `<span><i style="background:${s.color}"></i>${s.name}</span>`).join('')}</div>`;
}

/* ---------------- عناصر مشتركة ---------------- */
function toast(msg, emoji = '✨') {
  const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = `<b>${emoji}</b> ${msg}`;
  document.body.appendChild(t); setTimeout(() => t.classList.add('out'), 2600); setTimeout(() => t.remove(), 3200);
}
function modal(html, cls = '') {
  closeModal();
  const m = document.createElement('div'); m.className = 'modal-bg'; m.innerHTML = `<div class="modal ${cls}">${html}</div>`;
  m.addEventListener('click', e => { if (e.target === m) closeModal(); });
  document.body.appendChild(m); requestAnimationFrame(() => m.classList.add('in'));
  return m;
}
function closeModal() { $$('.modal-bg').forEach(m => m.remove()); }
function guide(text) { if (db().settings.voiceGuide) Speech.say(text, { rate: 0.95 }); }
function avatar(s, size = 56) { return `<span class="av" style="width:${size}px;height:${size}px;font-size:${size * 0.55}px;background:${s.bg}">${s.avatar}</span>`; }
const levelChip = l => `<span class="lvl" style="--c:${LEVELS[l]?.color}">${LEVELS[l]?.name || ''}</span>`;
const topicOf = id => TOPICS.find(t => t.id === id) || TOPICS[0];
const ago = t => { const d = Math.floor((Date.now() - t) / DAY); return d <= 0 ? 'اليوم' : d === 1 ? 'أمس' : `قبل ${fmtNum(d)} أيام`; };

/* =========================================================
   1) شاشة الترحيب
   ========================================================= */
function viewWelcome() {
  document.body.className = 'kid';
  app().innerHTML = `
  <section class="welcome">
    <div class="sky">${'<i></i>'.repeat(18)}</div>
    <div class="welcome-card glass pop">
      <div class="owl-wrap float">${owl(170)}</div>
      <h1 class="brand">رفيق القراءة</h1>
      <p class="tag">مدرّبك الذكي للقراءة الجهرية — يستمع إليك، ويصحّح لك، ويكبر معك 🌟</p>
      <div class="role-grid">
        <button class="role kid-role" data-go="#/students"><span>🧒</span><b>أنا طالب</b><small>هيا نقرأ قصة!</small></button>
        <button class="role teacher-role" data-go="#/teacher"><span>👩‍🏫</span><b>أنا معلّمة</b><small>لوحة متابعة الصف</small></button>
        <button class="role parent-role" data-act="parent"><span>👨‍👩‍👧</span><b>ولي الأمر</b><small>تقرير طفلي</small></button>
      </div>
      <div class="feat-row">
        <span>🎙️ يستمع لقراءتك</span><span>🧠 ذكاء اصطناعي</span><span>🎨 يلوّن الكلمات</span><span>📈 يقيس تقدّمك</span><span>🔒 لا يحفظ صوتك</span>
      </div>
    </div>
  </section>`;
  $$('[data-go]').forEach(b => b.onclick = () => { Sfx.tap(); go(b.dataset.go); });
  $('[data-act=parent]').onclick = () => pickChild('اختر اسم طفلك لعرض تقريره', s => go('#/parent/' + s.id));
}

function pickChild(title, cb) {
  const m = modal(`<h2>${title}</h2><div class="kids-grid small">${db().students.map(s => `<button class="kid-card" data-id="${s.id}">${avatar(s, 64)}<b>${esc(s.name)}</b></button>`).join('')}</div>`);
  $$('.kid-card', m).forEach(b => b.onclick = () => { closeModal(); cb(Store.student(b.dataset.id)); });
}

/* =========================================================
   2) اختيار الطالب (دون كلمة مرور)
   ========================================================= */
function viewStudents() {
  document.body.className = 'kid';
  app().innerHTML = `
  <header class="kid-top"><button class="icon-btn" onclick="go('#/')">➜</button><h2>مَن سيقرأ اليوم؟</h2><span></span></header>
  <section class="page">
    <div class="kids-grid">
      ${db().students.map((s, i) => `<button class="kid-card pop" style="animation-delay:${i * 50}ms" data-id="${s.id}">${avatar(s, 84)}<b>${esc(s.name)}</b><small>⭐ ${fmtNum(s.stars)}</small></button>`).join('')}
      <button class="kid-card add" id="addKid"><span class="av plus">＋</span><b>طالب جديد</b></button>
    </div>
  </section>`;
  guide('مرحباً! اضغط على صورتك لتبدأ');
  $$('.kid-card[data-id]').forEach(b => b.onclick = () => { Sfx.start(); db().currentStudent = b.dataset.id; Store.save(); go('#/home'); });
  $('#addKid').onclick = addStudentModal;
}

function addStudentModal(after) {
  let chosen = AVATARS[Math.floor(Math.random() * AVATARS.length)];
  const m = modal(`<h2>طالب جديد 🎉</h2>
    <label class="fld">الاسم<input id="nm" maxlength="20" placeholder="اكتب الاسم"></label>
    <div class="fld">اختر صورتك<div class="av-pick">${AVATARS.map(a => `<button class="${a === chosen ? 'on' : ''}" data-a="${a}">${a}</button>`).join('')}</div></div>
    <label class="fld">الصف<select id="lv">${[1, 2, 3, 4].map(l => `<option value="${l}">${LEVELS[l].grade}</option>`).join('')}</select></label>
    <button class="btn primary big" id="ok">إضافة</button>`);
  $$('.av-pick button', m).forEach(b => b.onclick = () => { $$('.av-pick button', m).forEach(x => x.classList.remove('on')); b.classList.add('on'); chosen = b.dataset.a; });
  $('#ok', m).onclick = () => {
    const name = $('#nm', m).value.trim(); if (!name) return $('#nm', m).focus();
    const s = Store.newStudent(name, chosen, $('#lv', m).value); closeModal();
    if (typeof after === 'function') after(s); else { db().currentStudent = s.id; Store.save(); go('#/home'); }
  };
  setTimeout(() => $('#nm', m).focus(), 100);
}

/* =========================================================
   3) الصفحة الرئيسية للطالب
   ========================================================= */
let homeTopic = 'all';
function recommended(s) {
  const done = new Set(s.sessions.map(x => x.storyId));
  const asg = db().assignments.find(a => a.studentIds.includes(s.id) && !s.sessions.some(x => x.storyId === a.storyId && x.date >= a.date));
  if (asg) return { story: Store.story(asg.storyId), why: 'واجب من المعلّمة 📌' };
  const lvl = Store.allStories().filter(x => x.level === s.level && (!x.owner || x.owner === s.id));
  const next = lvl.find(x => !done.has(x.id)) || lvl[Math.floor(Math.random() * lvl.length)];
  return { story: next, why: done.has(next?.id) ? 'تدرّب عليها مرة أخرى 🔁' : 'قصة جديدة على قدّ مستواك ✨' };
}
function viewHome() {
  const s = me(); if (!s) return go('#/students');
  document.body.className = 'kid';
  const st = Store.stats(s), rec = recommended(s);
  const words = Object.values(s.wordBank).filter(w => w.mastered < 3);
  const myAsg = db().assignments.filter(a => a.studentIds.includes(s.id));
  const stories = Store.allStories().filter(x => (!x.owner || x.owner === s.id) && (homeTopic === 'all' || x.topic === homeTopic));
  const starsFor = id => { const b = s.sessions.filter(x => x.storyId === id).map(x => starsOf(x.accuracy)); return b.length ? Math.max(...b) : 0; };
  const last7 = s.sessions.slice(-7);
  app().innerHTML = `
  <header class="kid-top">
    <button class="me" onclick="go('#/students')">${avatar(s, 46)}<span><b>${esc(s.name)}</b>${levelChip(s.level)}</span></button>
    <div class="hud"><span class="pill star">⭐ ${fmtNum(s.stars)}</span><span class="pill fire">🔥 ${fmtNum(s.streak)}</span>
      <button class="icon-btn" title="خروج" onclick="go('#/')">⏏</button></div>
  </header>
  <section class="page home">
    <div class="hero-card">
      <div class="hero-owl float">${owl(150)}</div>
      <div class="hero-txt">
        <div class="bubble">مرحباً يا ${esc(s.name)}! ${st.n ? `قرأت ${fmtNum(st.n)} قصص حتى الآن، هيا نكمل المغامرة 🚀` : 'أنا سِراج، صديقك في القراءة. هيا نقرأ أول قصة! 📖'}</div>
        ${rec.story ? `<div class="rec"><span class="rec-why">${rec.why}</span><div class="rec-title"><span class="emo">${rec.story.emoji}</span>${rec.story.title}</div>
        <button class="btn mega" onclick="go('#/read/${rec.story.id}')">ابدأ القراءة 🎙️</button></div>` : ''}
      </div>
    </div>

    <div class="tiles">
      <button class="tile magic" onclick="go('#/magic')"><span class="t-emo">✨</span><b>قصّتي السحرية</b><small>الذكاء الاصطناعي يكتب لك قصة عمّا تحب</small></button>
      <button class="tile words" onclick="go('#/words')"><span class="t-emo">🎯</span><b>بنك كلماتي</b><small>${fmtNum(words.length)} كلمة تنتظر التدريب • ٣ ألعاب</small></button>
      <button class="tile badges" id="showBadges"><span class="t-emo">🏆</span><b>إنجازاتي</b><small>${fmtNum(s.badges.length)} من ${fmtNum(BADGES.length)} شارات</small></button>
    </div>

    ${myAsg.length ? `<h3 class="sec">📌 واجباتي من المعلّمة</h3><div class="asg-row">${myAsg.map(a => { const x = Store.story(a.storyId); const done = s.sessions.some(z => z.storyId === a.storyId && z.date >= a.date); return x ? `<button class="asg ${done ? 'done' : ''}" onclick="go('#/read/${x.id}')"><span class="emo">${x.emoji}</span><b>${x.title}</b><small>${done ? '✅ أنجزته' : esc(a.note || 'اقرأها اليوم')}</small></button>` : ''; }).join('')}</div>` : ''}

    <h3 class="sec">🗺️ مغامرة القراءة</h3>
    <div class="map">${[1, 2, 3, 4].map(l => `<div class="map-lvl ${l === s.level ? 'cur' : l < s.level ? 'past' : 'lock'}" style="--c:${LEVELS[l].color}">
        <span class="node">${l < s.level ? '✓' : l === s.level ? '★' : '🔒'}</span><b>${LEVELS[l].name}</b><small>${LEVELS[l].grade}</small></div>`).join('<span class="road"></span>')}</div>

    <h3 class="sec">📚 مكتبة القصص</h3>
    <div class="chips">${[{ id: 'all', name: 'الكل', emoji: '🌈' }, ...TOPICS].map(t => `<button class="chip ${homeTopic === t.id ? 'on' : ''}" data-t="${t.id}">${t.emoji} ${t.name}</button>`).join('')}</div>
    <div class="stories">${stories.map((x, i) => { const sf = starsFor(x.id); const t = topicOf(x.topic); return `
      <button class="story-card pop ${x.level > s.level + 1 ? 'hard' : ''}" style="--c:${t.color};animation-delay:${i * 35}ms" onclick="go('#/read/${x.id}')">
        <span class="sc-emo">${x.emoji}</span>${x.ai ? '<span class="ai-tag">✨ AI</span>' : ''}
        <b>${x.title}</b><small>${LEVELS[x.level].name} • ${t.name}</small>
        <span class="sc-stars">${[0, 1, 2].map(k => `<i class="${k < sf ? 'on' : ''}">★</i>`).join('')}</span></button>`; }).join('')}</div>

    ${last7.length > 1 ? `<h3 class="sec">📈 سرعتي في القراءة</h3><div class="card speed">
      <div class="bars">${last7.map(x => `<div class="bar-col"><span class="bar" style="--h:${Math.round(x.wcpm / Math.max(...last7.map(z => z.wcpm)) * 82)}%"><em>${fmtNum(x.wcpm)}</em></span><small>${ago(x.date)}</small></div>`).join('')}</div>
      <p class="muted center">كلمة صحيحة في الدقيقة — كلما ارتفع العمود صرت أسرع! 🚀</p></div>` : ''}
  </section>`;
  $$('.chip[data-t]').forEach(c => c.onclick = () => { homeTopic = c.dataset.t; viewHome(); });
  $('#showBadges').onclick = () => showBadges(s);
  if (!sessionStorage.greeted) { sessionStorage.greeted = 1; guide(`مرحباً ${s.name}، هيا نقرأ قصة!`); }
}

function showBadges(s) {
  modal(`<h2>🏆 إنجازاتي</h2><div class="badge-grid">${BADGES.map(b => `<div class="badge ${s.badges.includes(b.id) ? 'got' : ''}"><span>${b.emoji}</span><b>${b.name}</b><small>${b.desc}</small></div>`).join('')}</div>`, 'wide');
}

/* =========================================================
   4) شاشة القراءة الجهرية (قلب المنصة)
   ========================================================= */
const R = {};
const starsOf = acc => acc >= 95 ? 3 : acc >= 80 ? 2 : 1;

function viewRead(id) {
  const s = me(); if (!s) return go('#/students');
  const story = Store.story(id); if (!story) return go('#/home');
  document.body.className = 'kid reading';
  Object.assign(R, { story, tokens: Arabic.tokenize(story.text), state: 'idle', t0: 0, t1: 0, text: '', simTimer: null });
  const t = topicOf(story.topic);
  app().innerHTML = `
  <header class="kid-top">
    <button class="icon-btn" onclick="stopAll();go('#/home')">➜</button>
    <div class="rt"><span class="emo">${story.emoji}</span><b>${story.title}</b>${levelChip(story.level)}</div>
    <div class="hud"><button class="icon-btn" id="listen" title="اسمع القصة">🎧</button><button class="icon-btn" id="fontUp" title="تكبير الخط">A+</button></div>
  </header>
  <section class="page read-page">
    <div class="story-paper" style="--c:${t.color}">
      <div class="paper-deco">${story.emoji}</div>
      <div class="story-text" id="storyText">${R.tokens.map((w, i) => `<span class="w" data-i="${i}">${w.raw}</span>`).join(' ')}</div>
    </div>
    <div class="legend-kid"><span><i class="ok"></i>صحيحة</span><span><i class="close"></i>راجعها</span><span><i class="bad"></i>حاول مجدداً</span><span class="muted">اضغط أي كلمة لتسمعها 👆</span></div>
  </section>
  <footer class="read-dock">
    <div class="dock-side"><div class="mini-owl">${owl(70)}</div><div class="dock-msg" id="dockMsg">اضغط الميكروفون واقرأ بصوتٍ عالٍ 🎙️</div></div>
    <button class="mic" id="mic"><span class="rings"><i></i><i></i><i></i></span><span class="mic-ic">🎙️</span></button>
    <div class="dock-side end">
      <div class="wave" id="wave">${'<i></i>'.repeat(9)}</div>
      <div class="timer" id="timer">٠٠:٠٠</div>
      ${db().settings.demoMode || !Speech.supported ? `<button class="btn ghost sm" id="sim" title="محاكاة قراءة طفل للعرض التقديمي">🤖 محاكاة</button>` : ''}
    </div>
  </footer>`;
  $('#mic').onclick = toggleMic;
  $('#listen').onclick = modelRead;
  $('#fontUp').onclick = () => $('#storyText').classList.toggle('xl');
  if ($('#sim')) $('#sim').onclick = simulate;
  $('#storyText').onclick = e => { const w = e.target.closest('.w'); if (w) wordPop(w); };
  guide('اضغط على الميكروفون، ثم اقرأ القصة بصوت عالٍ');
}

function stopAll() { Speech.hush(); if (R.state === 'listening') { R.state = 'idle'; try { Speech.stop(); } catch {} } clearInterval(R.simTimer); clearInterval(R.clock); }

function setDock(msg) { const d = $('#dockMsg'); if (d) d.textContent = msg; }
function startClock() {
  clearInterval(R.clock);
  const ar = v => String(v).padStart(2, '0').replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  R.clock = setInterval(() => { const sec = Math.floor((Date.now() - R.t0) / 1000); const el = $('#timer'); if (el) el.textContent = `${ar(Math.floor(sec / 60))}:${ar(sec % 60)}`; }, 250);
}

function toggleMic() {
  if (R.state === 'listening') return finishReading();
  if (R.state === 'done') resetWords();
  Speech.hush(); Sfx.start();
  if (!Speech.supported) {
    modal(`<div class="center">${owl(110)}<h2>المتصفح لا يدعم التعرّف على الكلام</h2><p>افتحي المنصة في <b>Google Chrome</b> أو <b>Microsoft Edge</b> لتعمل خاصية الاستماع. يمكنك الآن تجربة <b>المحاكاة 🤖</b> لعرض الفكرة.</p><button class="btn primary" onclick="closeModal();simulate()">جرّب المحاكاة</button></div>`);
    return;
  }
  R.state = 'listening'; R.t0 = Date.now(); R.text = ''; R.firstAt = 0;
  document.body.classList.add('listening'); setDock('أنا أستمع إليك… اقرأ على مهل 👂'); startClock();
  Speech.start({
    onText: txt => { if (!R.firstAt) R.firstAt = Date.now(); R.text = txt; liveColor(txt); },
    onEnd: () => {},
    onError: err => {
      R.state = 'idle'; document.body.classList.remove('listening'); clearInterval(R.clock);
      const msg = err === 'not-allowed' ? 'اسمحي للمتصفح باستخدام الميكروفون (من أيقونة القفل بجانب العنوان).' : err === 'network' ? 'خدمة التعرّف على الكلام تحتاج إلى اتصال بالإنترنت.' : 'حدث خطأ في الميكروفون: ' + err;
      setDock('لم أستطع سماعك 😅'); toast(msg, '🎙️');
    },
  });
}

function liveColor(txt) {
  const { statuses, progress } = Arabic.align(R.tokens, txt, true);
  $$('#storyText .w').forEach((el, i) => {
    el.className = 'w ' + (statuses[i] === 'pending' ? '' : statuses[i] === 'correct' ? 'ok' : statuses[i] === 'close' ? 'close' : statuses[i] === 'skipped' ? 'skip-live' : 'bad');
    if (i === progress) el.classList.add('cur');
  });
  const cur = $('#storyText .w.cur'); if (cur) cur.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  const pct = Math.round(progress / R.tokens.length * 100);
  setDock(pct > 85 ? 'أوشكت على النهاية! 🏁' : pct > 45 ? 'ممتاز، تابع! 💪' : 'أنا أستمع إليك… 👂');
}

function resetWords() { $$('#storyText .w').forEach(el => el.className = 'w'); R.state = 'idle'; }

function finishReading() {
  R.state = 'done'; document.body.classList.remove('listening'); clearInterval(R.clock); clearInterval(R.simTimer);
  try { Speech.stop(); } catch {}
  setTimeout(() => evaluate(R.text), Speech.supported && !R.sim ? 500 : 0);
}

/* محاكاة قراءة طفل (للعرض عند غياب الميكروفون) */
function simulate() {
  if (R.state === 'listening') return;
  resetWords(); Speech.hush();
  const swaps = { 'ض': 'د', 'ظ': 'ز', 'ذ': 'ز', 'ث': 'س', 'ص': 'س', 'ط': 'ت', 'ق': 'ك' };
  const hyp = [];
  R.tokens.forEach(t => {
    const r = Math.random(); let w = Arabic.stripTashkeel(t.raw).replace(/[.,!?؟،:]/g, '');
    if (r < 0.04) return;                                     // كلمة محذوفة
    if (r < 0.13) { const k = [...w].findIndex(c => swaps[c]); w = k >= 0 ? w.slice(0, k) + swaps[w[k]] + w.slice(k + 1) : w.slice(0, -1); }
    else if (r < 0.17 && w.startsWith('ال')) w = w.slice(2);
    hyp.push(w);
  });
  R.state = 'listening'; R.sim = true; R.t0 = Date.now(); R.firstAt = Date.now(); R.text = '';
  document.body.classList.add('listening'); setDock('🤖 محاكاة: طفل يقرأ القصة…'); startClock();
  let k = 0;
  R.simTimer = setInterval(() => {
    k++; R.text = hyp.slice(0, k).join(' '); liveColor(R.text);
    if (k >= hyp.length) { clearInterval(R.simTimer); setTimeout(finishReading, 700); }
  }, 560);
}

/* الاستماع إلى القراءة النموذجية مع إبراز الكلمات */
function modelRead() {
  if (R.state === 'listening') return;
  Speech.hush();
  const btn = $('#listen');
  if (R.reading) { R.reading = false; btn.classList.remove('on'); $$('#storyText .w').forEach(e => e.classList.remove('karaoke')); return; }
  R.reading = true; btn.classList.add('on'); setDock('اسمع واتبع الكلمات بعينك 👀');
  const sentences = []; let cur = [];
  R.tokens.forEach((t, i) => { cur.push(i); if (t.sentenceEnd || i === R.tokens.length - 1) { sentences.push(cur); cur = []; } });
  let si = 0;
  const next = () => {
    $$('#storyText .w').forEach(e => e.classList.remove('karaoke'));
    if (!R.reading || si >= sentences.length) { R.reading = false; btn.classList.remove('on'); setDock('دورك الآن! اضغط الميكروفون 🎙️'); return; }
    const idx = sentences[si++]; const text = idx.map(i => R.tokens[i].raw).join(' ');
    const offsets = []; let pos = 0; idx.forEach(i => { offsets.push(pos); pos += R.tokens[i].raw.length + 1; });
    let gotBoundary = false, w = 0;
    const mark = n => { $$('#storyText .w').forEach(e => e.classList.remove('karaoke')); const el = $(`#storyText .w[data-i="${idx[n]}"]`); if (el) el.classList.add('karaoke'); };
    mark(0);
    const per = 60000 / (105 * (db().settings.ttsRate || 0.8));
    const timer = setInterval(() => { if (gotBoundary) return clearInterval(timer); w = Math.min(idx.length - 1, w + 1); mark(w); }, per);
    Speech.say(text, {
      onBoundary: e => { if (e.name && e.name !== 'word') return; gotBoundary = true; let n = 0; while (n + 1 < offsets.length && offsets[n + 1] <= e.charIndex) n++; mark(n); },
      onEnd: () => { clearInterval(timer); setTimeout(next, 250); },
    });
  };
  next();
}

/* نافذة الكلمة: الاستماع + المعنى بالذكاء الاصطناعي */
function wordPop(el) {
  const i = +el.dataset.i, tok = R.tokens[i], clean = tok.raw.replace(/[.,!?؟،:«»]/g, '');
  Speech.say(clean, { rate: 0.7 });
  $$('.wpop').forEach(p => p.remove());
  const pop = document.createElement('div'); pop.className = 'wpop';
  pop.innerHTML = `<b class="wp-word">${clean}</b><div class="wp-row"><button data-a="say">🔊 استمع</button><button data-a="slow">🐢 ببطء</button><button data-a="mean">🦉 ما معناها؟</button></div><div class="wp-out"></div>`;
  document.body.appendChild(pop);
  const r = el.getBoundingClientRect();
  pop.style.top = (r.bottom + scrollY + 10) + 'px';
  pop.style.left = Math.max(10, Math.min(innerWidth - 300, r.left + r.width / 2 - 145)) + 'px';
  pop.onclick = async e => {
    const a = e.target.dataset.a; if (!a) return;
    if (a === 'say') Speech.say(clean, { rate: 0.8 });
    if (a === 'slow') Speech.say(Arabic.letters(clean).join(' ') + '، ' + clean, { rate: 0.6 });
    if (a === 'mean') {
      const out = $('.wp-out', pop);
      if (!AI.enabled()) { out.innerHTML = '<small>فعّلي الذكاء الاصطناعي من إعدادات المعلّمة ليشرح سِراج المعاني ✨</small>'; return; }
      out.innerHTML = '<span class="dots"><i></i><i></i><i></i></span>';
      const sentence = R.tokens.slice(Math.max(0, i - 5), i + 5).map(t => t.raw).join(' ');
      try { const m = await AI.explainWord(clean, sentence, R.story.level); out.innerHTML = `<p>${m.emoji || '💡'} ${esc(m.meaning)}</p><p class="ex">مثال: ${esc(m.example)}</p>`; Speech.say(m.meaning); }
      catch (err) { out.innerHTML = `<small>تعذّر الاتصال: ${esc(err.message)}</small>`; }
    }
  };
  setTimeout(() => document.addEventListener('click', function off(ev) { if (!pop.contains(ev.target) && ev.target !== el) { pop.remove(); document.removeEventListener('click', off); } }), 0);
}

/* التقييم بعد انتهاء القراءة */
async function evaluate(text) {
  const s = me(); R.sim = false;
  if (!text || text.trim().split(/\s+/).length < 2) { setDock('لم أسمع شيئاً بعد، جرّب مرة أخرى 🎙️'); resetWords(); return; }
  const { statuses, heard } = Arabic.align(R.tokens, text, false);
  let correct = 0, close = 0;
  const errors = [];
  $$('#storyText .w').forEach((el, i) => {
    const st = statuses[i];
    el.className = 'w ' + (st === 'correct' ? 'ok' : st === 'close' ? 'close' : 'bad');
    if (st === 'correct') correct++; else if (st === 'close') close++;
    if (st !== 'correct') {
      const w = R.tokens[i].raw.replace(/[.,!?؟،:«»]/g, '');
      errors.push({ word: w, heard: heard[i] || '', status: st, tags: Arabic.patterns(R.tokens[i].raw, heard[i]) });
    }
  });
  const n = R.tokens.length;
  const accuracy = Math.round((correct + close * 0.5) / n * 100);
  const durationSec = Math.max(3, Math.round(((Date.now()) - (R.firstAt || R.t0)) / 1000));
  const wcpm = Math.round((correct + close) / (durationSec / 60));
  const prev = s.sessions.at(-1);
  const sess = { id: Store.uid(), storyId: R.story.id, title: R.story.title, level: R.story.level, date: Date.now(), accuracy, wcpm, comp: null, durationSec, words: n, errors };
  s.sessions.push(sess);
  errors.forEach(e => Store.addWord(s, e.word, e.tags));
  const stars = starsOf(accuracy); s.stars += stars;
  const today = new Date().toDateString();
  if (s.lastDay !== today) { s.streak = s.lastDay === new Date(Date.now() - DAY).toDateString() ? s.streak + 1 : 1; s.lastDay = today; }
  Store.save();
  const newBadges = checkBadges(s, { accuracy });
  showResults(sess, stars, prev, newBadges);
}

function checkBadges(s, ctx = {}) {
  const add = id => { if (!s.badges.includes(id)) { s.badges.push(id); return BADGES.find(b => b.id === id); } };
  const got = [];
  const n = s.sessions.length;
  [n >= 1 && 'first', n >= 5 && 'five', n >= 10 && 'ten', ctx.accuracy === 100 && 'perfect', s.streak >= 3 && 'streak3', ctx.quizPerfect && 'quiz', ctx.magic && 'magic', ctx.levelUp && 'levelup',
    Object.values(s.wordBank).filter(w => w.mastered >= 3).length >= 5 && 'words'].filter(Boolean).forEach(id => { const b = add(id); if (b) got.push(b); });
  Store.save(); return got;
}

function showResults(sess, stars, prev, newBadges) {
  const s = me();
  const hard = sess.errors.slice(0, 8);
  const good = sess.accuracy >= 80;
  const m = modal(`
    <div class="result ${good ? 'good' : ''}">
      <div class="res-stars">${[0, 1, 2].map(k => `<span class="big-star ${k < stars ? 'on' : ''}" style="animation-delay:${0.3 + k * 0.35}s">★</span>`).join('')}</div>
      <h2>${good ? 'أحسنت يا ' + esc(s.name) + '! 🎉' : 'محاولة رائعة يا ' + esc(s.name) + '! 💛'}</h2>
      <div class="res-metrics">
        <div>${ring(sess.accuracy, 120, sess.accuracy >= 90 ? '#13C2A3' : sess.accuracy >= 70 ? '#FFB020' : '#FF5C5C', 'الدقة')}</div>
        <div class="metric"><b>${fmtNum(sess.wcpm)}</b><span>كلمة صحيحة<br>في الدقيقة</span>${prev ? `<em class="${sess.wcpm >= prev.wcpm ? 'up' : 'down'}">${sess.wcpm >= prev.wcpm ? '▲' : '▼'} ${fmtNum(Math.abs(sess.wcpm - prev.wcpm))}</em>` : ''}</div>
        <div class="metric"><b>${fmtNum(sess.durationSec)}</b><span>ثانية<br>زمن القراءة</span></div>
      </div>
      <div class="owl-say">${owl(64)}<p id="aiPraise"><span class="dots"><i></i><i></i><i></i></span></p></div>
      ${hard.length ? `<div class="hard"><small>كلمات تحتاج تدريباً (اضغطها لتسمعها):</small><div>${hard.map(e => `<button class="hw ${e.status}" data-w="${esc(e.word)}">${e.word}</button>`).join('')}</div></div>` : '<p class="perfect">💎 قراءة بلا أخطاء! مذهل!</p>'}
      ${newBadges.length ? `<div class="new-badges">${newBadges.map(b => `<span class="nb">${b.emoji} شارة جديدة: ${b.name}</span>`).join('')}</div>` : ''}
      <div class="res-actions">
        <button class="btn ghost" id="again">🔁 أعد القراءة</button>
        <button class="btn primary big" id="toQuiz">أسئلة الفهم 🧠</button>
      </div>
    </div>`, 'result-modal');
  [0, 1, 2].forEach(k => k < stars && setTimeout(() => Sfx.star(k), 300 + k * 350));
  if (good) setTimeout(() => { Confetti.burst(); Sfx.win(); }, 900);
  $$('.hw', m).forEach(b => b.onclick = () => Speech.say(b.dataset.w, { rate: 0.7 }));
  $('#again', m).onclick = () => { closeModal(); resetWords(); setDock('هيا مرة أخرى! 🎙️'); };
  $('#toQuiz', m).onclick = () => { closeModal(); go('#/quiz/' + sess.id); };
  const local = AI.local.encourage({ accuracy: sess.accuracy });
  const p = $('#aiPraise', m);
  const show = t => { if (p) { p.textContent = t; guide(t); } };
  AI.encourage({ name: s.name, accuracy: sess.accuracy, wcpm: sess.wcpm, prevAccuracy: prev?.accuracy, hardWords: hard.map(e => e.word) })
    .then(t => show(t || local)).catch(() => show(local));
}

/* =========================================================
   5) أسئلة الفهم القرائي
   ========================================================= */
function viewQuiz(sid) {
  const s = me(); const sess = s?.sessions.find(x => x.id === sid); if (!sess) return go('#/home');
  const story = Store.story(sess.storyId);
  document.body.className = 'kid';
  let qi = 0, score = 0;
  const qs = story.questions || [];
  const draw = () => {
    if (qi >= qs.length) return finish();
    const q = qs[qi];
    app().innerHTML = `
    <header class="kid-top"><button class="icon-btn" onclick="go('#/home')">➜</button>
      <div class="q-progress">${qs.map((_, k) => `<i class="${k < qi ? 'done' : k === qi ? 'cur' : ''}"></i>`).join('')}</div><span class="pill">🧠 ${fmtNum(qi + 1)}/${fmtNum(qs.length)}</span></header>
    <section class="page quiz">
      <div class="q-card pop"><span class="q-type">${q.type || 'سؤال'}</span><h2>${q.q}</h2><button class="icon-btn" id="sayQ">🔊</button></div>
      <div class="opts">${q.options.map((o, k) => `<button class="opt pop" style="animation-delay:${k * 80}ms" data-k="${k}"><span class="opt-l">${['أ', 'ب', 'ج', 'د'][k]}</span>${o}</button>`).join('')}</div>
      <div class="quiz-owl">${owl(90)}</div>
    </section>`;
    const sayQ = () => Speech.say(q.q + '، ' + q.options.map((o, k) => ['أ', 'ب', 'ج'][k] + ': ' + o).join('، '));
    $('#sayQ').onclick = sayQ; if (db().settings.voiceGuide) sayQ();
    $$('.opt').forEach(b => b.onclick = () => {
      Speech.hush(); const k = +b.dataset.k; $$('.opt').forEach(x => x.disabled = true);
      if (k === q.answer) { b.classList.add('right'); score++; Sfx.correct(); Confetti.burst(40); }
      else { b.classList.add('wrong'); $$('.opt')[q.answer].classList.add('right'); Sfx.wrong(); }
      setTimeout(() => { qi++; draw(); }, 1300);
    });
  };
  const finish = () => {
    const comp = qs.length ? Math.round(score / qs.length * 100) : 100;
    sess.comp = comp; s.stars += score;
    // التكيّف التلقائي للمستوى (منطقة النمو القريبة)
    let change = 0;
    if (sess.level >= s.level && sess.accuracy >= 90 && comp >= 67 && s.level < 4) { s.level++; change = 1; }
    else if (sess.level <= s.level && sess.accuracy < 65 && s.level > 1) { s.level--; change = -1; }
    Store.save();
    const nb = checkBadges(s, { quizPerfect: score === qs.length, levelUp: change > 0 });
    document.body.className = 'kid';
    app().innerHTML = `<section class="page center-page"><div class="finish glass pop">
      <div class="float">${owl(140)}</div>
      <h1>${score === qs.length ? 'فهمٌ ممتاز! 🧠✨' : score ? 'عمل جيد! 👏' : 'نتعلّم معاً 🌱'}</h1>
      <p class="big-score">${fmtNum(score)} / ${fmtNum(qs.length)}</p>
      <div class="sum-row"><span>🎯 الدقة ${fmtNum(sess.accuracy)}٪</span><span>⚡ ${fmtNum(sess.wcpm)} ك/د</span><span>⭐ +${fmtNum(starsOf(sess.accuracy) + score)}</span></div>
      ${change > 0 ? `<div class="lvl-up">🚀 مبروك! ارتقيت إلى ${LEVELS[s.level].name}</div>` : change < 0 ? `<div class="lvl-down">🌱 سنتدرّب على قصص أسهل قليلاً لتصبح أقوى</div>` : ''}
      ${nb.map(b => `<div class="nb">${b.emoji} شارة جديدة: ${b.name}</div>`).join('')}
      <div class="res-actions"><button class="btn ghost" onclick="go('#/words')">🎯 درّب كلماتي</button><button class="btn primary big" onclick="go('#/home')">قصة أخرى 📚</button></div>
    </div></section>`;
    if (score === qs.length || change > 0) { Confetti.burst(); Sfx.win(); }
    guide(change > 0 ? 'مبروك! ارتقيت إلى مستوى جديد' : 'أحسنت! انتهيت من الأسئلة');
  };
  draw();
}

/* =========================================================
   6) قصّتي السحرية — توليد بالذكاء الاصطناعي
   ========================================================= */
function viewMagic() {
  const s = me(); if (!s) return go('#/students');
  document.body.className = 'kid magic-bg';
  let topic = TOPICS[0].id;
  const hardWords = Object.values(s.wordBank).filter(w => w.mastered < 3).sort((a, b) => b.count - a.count).slice(0, 4).map(w => w.word);
  app().innerHTML = `
  <header class="kid-top"><button class="icon-btn" onclick="go('#/home')">➜</button><h2>✨ قصّتي السحرية</h2><span></span></header>
  <section class="page magic">
    <div class="magic-head"><div class="float">${owl(120)}</div><div class="bubble">اختر موضوعاً تحبه، وسأكتب لك قصة جديدة على قدّ مستواك! 🪄</div></div>
    <div class="topic-grid">${TOPICS.map(t => `<button class="topic ${t.id === topic ? 'on' : ''}" data-t="${t.id}" style="--c:${t.color}"><span>${t.emoji}</span><b>${t.name}</b></button>`).join('')}</div>
    <label class="fld light">شيء تحبه بالتحديد؟ (اختياري)<input id="interest" placeholder="مثلاً: قطتي ميمي، الديناصورات، برشلونة…"></label>
    ${hardWords.length ? `<label class="toggle"><input type="checkbox" id="useWords" checked><span></span>ضع في القصة كلماتي الصعبة: <b>${hardWords.join('، ')}</b></label>` : ''}
    <label class="toggle"><input type="checkbox" id="hero" checked><span></span>اجعلني بطل القصة 🦸</label>
    <button class="btn mega" id="make">اصنع قصتي 🪄</button>
    ${!AI.enabled() ? '<p class="note">⚠️ لم يُفعَّل الذكاء الاصطناعي بعد — اطلبي من المعلّمة إضافة المفتاح من الإعدادات. (سنختار لك قصة جاهزة مؤقتاً)</p>' : ''}
  </section>`;
  $$('.topic').forEach(b => b.onclick = () => { $$('.topic').forEach(x => x.classList.remove('on')); b.classList.add('on'); topic = b.dataset.t; Sfx.tap(); });
  $('#make').onclick = async () => {
    const t = topicOf(topic);
    if (!AI.enabled()) {
      const pool = Store.allStories().filter(x => x.topic === topic) ; const pick = pool.find(x => x.level === s.level) || pool[0] || STORIES[0];
      toast('اخترت لك قصة جاهزة عن ' + t.name, '📚'); return go('#/read/' + pick.id);
    }
    const loader = modal(`<div class="center magic-load">${owl(130, 'writing')}<h2 id="lm">سِراج يكتب قصتك…</h2><div class="quill-line"><i></i></div><p class="muted">يختار الكلمات المناسبة لمستواك ويضبط التشكيل ✍️</p></div>`);
    const msgs = ['يبحث عن فكرة مدهشة 💡', 'يختار كلمات على قدّ مستواك 📏', 'يضع التشكيل على كل حرف ✍️', 'يجهّز أسئلة الفهم 🧠'];
    let k = 0; const iv = setInterval(() => { const el = $('#lm', loader); if (el) el.textContent = msgs[k++ % msgs.length]; }, 1600);
    try {
      const r = await AI.story({ level: s.level, topic: t.name, interest: $('#interest').value.trim(), targetWords: $('#useWords')?.checked ? hardWords : [], childName: $('#hero').checked ? s.name : '' });
      const st = { id: 'ai_' + Store.uid(), level: s.level, topic, emoji: r.emoji || t.emoji, title: r.title, text: r.text, questions: r.questions.slice(0, 3).map(q => ({ ...q, answer: +q.answer || 0 })), ai: true, owner: s.id, created: Date.now() };
      db().customStories.push(st); Store.save(); checkBadges(s, { magic: true });
      clearInterval(iv); closeModal(); Confetti.burst(60); go('#/read/' + st.id);
    } catch (e) { clearInterval(iv); closeModal(); toast('تعذّر توليد القصة: ' + e.message, '⚠️'); }
  };
}

/* =========================================================
   7) بنك كلماتي + ثلاث ألعاب
   ========================================================= */
function viewWords() {
  const s = me(); if (!s) return go('#/students');
  document.body.className = 'kid';
  const list = Object.values(s.wordBank).sort((a, b) => (a.mastered >= 3) - (b.mastered >= 3) || b.count - a.count);
  const active = list.filter(w => w.mastered < 3);
  app().innerHTML = `
  <header class="kid-top"><button class="icon-btn" onclick="go('#/home')">➜</button><h2>🎯 بنك كلماتي</h2><span class="pill">${fmtNum(active.length)} كلمة</span></header>
  <section class="page">
    <div class="games">
      <button class="game g1" data-g="listen"><span>👂</span><b>اسمع واختر</b><small>اسمع الكلمة واختر الصحيحة</small></button>
      <button class="game g2" data-g="order"><span>🧩</span><b>رتّب الحروف</b><small>كوّن الكلمة من حروفها</small></button>
      <button class="game g3" data-g="say"><span>🎙️</span><b>تحدّي النطق</b><small>اقرأ الكلمة بصوتك</small></button>
    </div>
    <h3 class="sec">كلماتي</h3>
    ${list.length ? `<div class="wb">${list.map(w => `<button class="wb-item ${w.mastered >= 3 ? 'mastered' : ''}" data-w="${esc(w.word)}">
      <b>${esc(w.word)}</b><span class="mastery">${[0, 1, 2].map(k => `<i class="${k < w.mastered ? 'on' : ''}"></i>`).join('')}</span>
      <small>${w.mastered >= 3 ? '✅ أتقنتها' : (w.tags[0] || '')}</small></button>`).join('')}</div>`
      : `<div class="empty">${owl(100)}<p>بنكك فارغ! كل كلمة تتعثّر فيها أثناء القراءة ستظهر هنا لتتدرّب عليها.</p></div>`}
  </section>`;
  $$('.wb-item').forEach(b => b.onclick = () => Speech.say(b.dataset.w, { rate: 0.7 }));
  $$('.game').forEach(b => b.onclick = () => {
    if (active.length < 2 && b.dataset.g !== 'say') return toast('اقرأ قصصاً أكثر ليمتلئ بنكك بالكلمات 📚', '🎯');
    go('#/game/' + b.dataset.g);
  });
}

function viewGame(type) {
  const s = me(); if (!s) return go('#/students');
  document.body.className = 'kid';
  let pool = Object.values(s.wordBank).filter(w => w.mastered < 3).sort((a, b) => b.count - a.count).map(w => w.word);
  const fill = Store.allStories().filter(x => x.level === s.level).flatMap(x => Arabic.tokenize(x.text).map(t => t.raw.replace(/[.,!?؟،:«»]/g, ''))).filter(w => Arabic.normalize(w).length >= 3);
  if (pool.length < 5) pool = [...new Set([...pool, ...fill.sort(() => Math.random() - 0.5)])];
  pool = pool.slice(0, 12).sort(() => Math.random() - 0.5).slice(0, 5);
  let round = 0, score = 0;
  const titles = { listen: '👂 اسمع واختر', order: '🧩 رتّب الحروف', say: '🎙️ تحدّي النطق' };
  const award = word => { const w = s.wordBank[word]; if (w) { w.mastered = Math.min(3, w.mastered + 1); } score++; s.stars += 1; Store.save(); };
  const shell = inner => {
    app().innerHTML = `<header class="kid-top"><button class="icon-btn" onclick="Speech.hush();go('#/words')">➜</button><h2>${titles[type]}</h2>
      <div class="q-progress">${pool.map((_, k) => `<i class="${k < round ? 'done' : k === round ? 'cur' : ''}"></i>`).join('')}</div></header>
      <section class="page game-page">${inner}</section>`;
  };
  const next = () => { round++; round >= pool.length ? end() : draw(); };
  const end = () => {
    checkBadges(s);
    shell(`<div class="finish glass pop">${owl(120)}<h1>انتهت اللعبة! 🎉</h1><p class="big-score">${fmtNum(score)} / ${fmtNum(pool.length)}</p>
      <div class="res-actions"><button class="btn ghost" onclick="go('#/words')">بنك كلماتي</button><button class="btn primary big" onclick="viewGame('${type}')">العب مجدداً 🔁</button></div></div>`);
    if (score >= pool.length - 1) { Confetti.burst(); Sfx.win(); }
  };
  const draw = () => {
    const word = pool[round];
    if (type === 'listen') {
      const opts = [word, ...fill.filter(w => Arabic.normalize(w) !== Arabic.normalize(word)).sort(() => Math.random() - 0.5).slice(0, 3)].sort(() => Math.random() - 0.5);
      shell(`<button class="speaker pop" id="play">🔊<small>اضغط لتسمع</small></button><div class="opts grid2">${opts.map(o => `<button class="opt word-opt" data-w="${esc(o)}">${o}</button>`).join('')}</div>`);
      const play = () => Speech.say(word, { rate: 0.75 }); $('#play').onclick = play; setTimeout(play, 300);
      $$('.word-opt').forEach(b => b.onclick = () => {
        $$('.word-opt').forEach(x => x.disabled = true);
        if (b.dataset.w === word) { b.classList.add('right'); Sfx.correct(); award(word); } else { b.classList.add('wrong'); $$('.word-opt').find(x => x.dataset.w === word).classList.add('right'); Sfx.wrong(); }
        setTimeout(next, 1200);
      });
    }
    if (type === 'order') {
      const letters = Arabic.letters(word);
      let shuffled = letters.map((l, i) => ({ l, i })).sort(() => Math.random() - 0.5);
      if (shuffled.every((x, k) => x.i === k) && letters.length > 1) shuffled.reverse();
      const built = [];
      shell(`<button class="speaker sm pop" id="play">🔊</button><div class="slots" id="slots">${letters.map(() => '<span class="slot"></span>').join('')}</div>
        <div class="tiles-l" id="tl">${shuffled.map((x, k) => `<button class="ltile pop" style="animation-delay:${k * 60}ms" data-k="${k}">${x.l}</button>`).join('')}</div>
        <button class="btn ghost" id="undo">↩ تراجع</button>`);
      $('#play').onclick = () => Speech.say(word, { rate: 0.75 }); setTimeout(() => Speech.say(word, { rate: 0.75 }), 300);
      const paint = () => $$('#slots .slot').forEach((sl, k) => { sl.textContent = built[k] ? built[k].l : ''; sl.classList.toggle('filled', !!built[k]); });
      $$('.ltile').forEach(b => b.onclick = () => {
        const x = shuffled[+b.dataset.k]; built.push({ ...x, k: +b.dataset.k }); b.classList.add('used'); b.disabled = true; Sfx.tap(); paint();
        if (built.length === letters.length) {
          const ok = built.map(z => z.l).join('') === letters.join('');
          $('#slots').classList.add(ok ? 'right' : 'wrong');
          if (ok) { Sfx.correct(); award(word); Speech.say(word); setTimeout(next, 1300); }
          else { Sfx.wrong(); setTimeout(() => { built.length = 0; paint(); $('#slots').classList.remove('wrong'); $$('.ltile').forEach(t => { t.disabled = false; t.classList.remove('used'); }); }, 900); }
        }
      });
      $('#undo').onclick = () => { const x = built.pop(); if (x) { const t = $(`.ltile[data-k="${x.k}"]`); t.disabled = false; t.classList.remove('used'); paint(); } };
    }
    if (type === 'say') {
      shell(`<div class="say-word pop">${word}</div><button class="speaker sm" id="play">🔊 اسمعها أولاً</button>
        <button class="mic" id="wmic"><span class="rings"><i></i><i></i><i></i></span><span class="mic-ic">🎙️</span></button><p class="muted center" id="hint">اضغط الميكروفون واقرأ الكلمة</p>
        ${db().settings.demoMode || !Speech.supported ? '<button class="btn ghost sm" id="wsim">🤖 محاكاة</button>' : ''}`);
      $('#play').onclick = () => Speech.say(word, { rate: 0.75 });
      const check = heardTxt => {
        document.body.classList.remove('listening');
        const sim = Math.max(0, ...heardTxt.split(/\s+/).map(h => Arabic.similarity(Arabic.normalize(word), Arabic.normalize(h))));
        if (sim >= 0.75) { $('.say-word').classList.add('right'); $('#hint').textContent = 'ممتاز! ✅'; Sfx.correct(); award(word); setTimeout(next, 1200); }
        else { $('.say-word').classList.add('wrong'); $('#hint').textContent = heardTxt ? `سمعتُ: «${heardTxt}» — اسمعها وجرّب مجدداً` : 'لم أسمعك، جرّب مرة أخرى'; Sfx.wrong(); setTimeout(() => $('.say-word')?.classList.remove('wrong'), 800); Speech.say(word, { rate: 0.7 }); }
      };
      let listening = false, got = '';
      $('#wmic').onclick = () => {
        if (listening) { listening = false; Speech.stop(); return; }
        if (!Speech.supported) return toast('استخدمي Chrome أو جرّبي المحاكاة', '🎙️');
        listening = true; got = ''; document.body.classList.add('listening'); $('#hint').textContent = 'أنا أستمع… 👂';
        Speech.start({ onText: t => { got = t; if (Arabic.similarity(Arabic.normalize(word), Arabic.normalize(t.split(/\s+/).at(-1))) >= 0.75) { listening = false; Speech.stop(); } }, onEnd: () => check(got), onError: e => { listening = false; document.body.classList.remove('listening'); toast('خطأ في الميكروفون: ' + e, '🎙️'); } });
        setTimeout(() => { if (listening) { listening = false; Speech.stop(); } }, 5000);
      };
      if ($('#wsim')) $('#wsim').onclick = () => { document.body.classList.add('listening'); setTimeout(() => check(Math.random() < 0.8 ? Arabic.stripTashkeel(word) : 'كلمة'), 900); };
    }
  };
  draw();
}

/* =========================================================
   8) واجهات المعلّمة
   ========================================================= */
function teacherAuthed() { return sessionStorage.teacher === '1'; }
function teacherGate(next) {
  document.body.className = 'teacher';
  app().innerHTML = `<section class="gate"><div class="gate-card pop">${owl(110)}<h2>دخول المعلّمة</h2><p class="muted">أدخلي الرمز السري (الافتراضي: ١٢٣٤)</p>
    <div class="pin">${[0, 1, 2, 3].map(() => '<input maxlength="1" inputmode="numeric">').join('')}</div><button class="btn primary" id="enter">دخول</button>
    <button class="btn link" onclick="go('#/')">رجوع</button></div></section>`;
  const ins = $$('.pin input'); ins[0].focus();
  ins.forEach((inp, k) => { inp.oninput = () => { inp.value = inp.value.replace(/[^\d٠-٩]/g, '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)); if (inp.value && ins[k + 1]) ins[k + 1].focus(); if (k === 3) try_(); }; });
  const try_ = () => { if (ins.map(i => i.value).join('') === db().settings.teacherPin) { sessionStorage.teacher = '1'; next(); } else { $('.pin').classList.add('shake'); setTimeout(() => { $('.pin').classList.remove('shake'); ins.forEach(i => i.value = ''); ins[0].focus(); }, 500); } };
  $('#enter').onclick = try_;
}

function tShell(active, title, body, actions = '') {
  document.body.className = 'teacher';
  const nav = [['dash', '📊', 'لوحة الصف', '#/teacher'], ['students', '👧', 'الطلاب', '#/teacher/students'], ['assign', '📌', 'الواجبات', '#/teacher/assign'], ['library', '📚', 'مكتبة القصص', '#/teacher/library'], ['curr', '🪄', 'مولّد المنهاج', '#/teacher/curriculum'], ['settings', '⚙️', 'الإعدادات والذكاء', '#/teacher/settings']];
  app().innerHTML = `<div class="t-layout">
    <aside class="t-side"><div class="t-brand">${owl(44)}<span>رفيق القراءة<small>لوحة المعلّمة</small></span></div>
      <nav>${nav.map(([k, e, n, h]) => `<a href="${h}" class="${k === active ? 'on' : ''}"><span>${e}</span>${n}</a>`).join('')}</nav>
      <div class="ai-status ${AI.enabled() ? 'on' : ''}">${AI.enabled() ? '🧠 الذكاء الاصطناعي مفعّل' : '💤 الذكاء الاصطناعي غير مفعّل'}<small>${AI.enabled() ? AI.PROVIDERS[db().settings.aiProvider].name : 'فعّليه من الإعدادات'}</small></div>
      <a class="t-exit" href="#/" onclick="sessionStorage.teacher=''">⏏ خروج</a></aside>
    <main class="t-main"><header class="t-head"><div><h1>${title}</h1><p class="muted">${esc(db().className)} • ${new Date().toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' })}</p></div><div class="t-actions">${actions}</div></header>${body}</main></div>`;
}

function viewTeacher() {
  const studs = db().students, sts = studs.map(s => ({ s, st: Store.stats(s) }));
  const active = sts.filter(x => x.st.n);
  const avg = f => active.length ? Math.round(active.reduce((a, x) => a + x.st[f], 0) / active.length) : 0;
  const red = sts.filter(x => x.st.flag === 'red'), yellow = sts.filter(x => x.st.flag === 'yellow'), green = sts.filter(x => x.st.flag === 'green');
  const weekAgo = Date.now() - 7 * DAY;
  const weekSessions = studs.reduce((a, s) => a + s.sessions.filter(x => x.date >= weekAgo).length, 0);
  // تطور أسبوعي للصف
  const all = studs.flatMap(s => s.sessions);
  const minD = Math.min(...all.map(x => x.date), Date.now());
  const weeks = Math.max(1, Math.ceil((Date.now() - minD) / (7 * DAY)));
  const buckets = Array.from({ length: weeks }, () => []);
  all.forEach(x => buckets[Math.min(weeks - 1, Math.floor((x.date - minD) / (7 * DAY)))].push(x));
  const wAcc = buckets.map(b => b.length ? Math.round(b.reduce((a, x) => a + x.accuracy, 0) / b.length) : null);
  const wW = buckets.map(b => b.length ? Math.round(b.reduce((a, x) => a + x.wcpm, 0) / b.length) : null);
  // خريطة الأنماط
  const pTotals = {};
  sts.forEach(x => x.st.patterns.forEach(p => pTotals[p.name] = (pTotals[p.name] || 0) + p.rate));
  const topP = Object.entries(pTotals).sort((a, b) => b[1] - a[1]).slice(0, 7).map(x => x[0]);
  const maxCell = Math.max(1, ...sts.flatMap(x => x.st.patterns.filter(p => topP.includes(p.name)).map(p => p.rate)));

  tShell('dash', 'لوحة متابعة الصف 📊', `
    <div class="kpis">
      <div class="kpi k1"><span>🎯</span><b>${fmtNum(avg('accuracy'))}٪</b><small>متوسط دقة القراءة</small></div>
      <div class="kpi k2"><span>⚡</span><b>${fmtNum(avg('wcpm'))}</b><small>كلمة صحيحة/دقيقة</small></div>
      <div class="kpi k3"><span>🧠</span><b>${fmtNum(avg('comp'))}٪</b><small>متوسط الفهم القرائي</small></div>
      <div class="kpi k4"><span>📖</span><b>${fmtNum(weekSessions)}</b><small>جلسة قراءة هذا الأسبوع</small></div>
      <div class="kpi k5"><span>🚩</span><b>${fmtNum(red.length)}</b><small>طلاب يحتاجون تدخلاً</small></div>
    </div>
    <div class="grid-2">
      <div class="card"><h3>📈 تطوّر الصف أسبوعياً</h3>${lineChart([{ name: 'الدقة ٪', color: '#13C2A3', values: wAcc }, { name: 'الطلاقة (ك/د)', color: '#6C3CE1', values: wW }], buckets.map((_, i) => 'أسبوع ' + fmtNum(i + 1)), { h: 230 })}</div>
      <div class="card"><h3>🚦 توزيع مستويات الطلاب</h3>
        <div class="donut-wrap">${donut([{ v: green.length, c: '#13C2A3' }, { v: yellow.length, c: '#FFB020' }, { v: red.length, c: '#FF5C5C' }])}
        <ul class="d-legend"><li><i style="background:#13C2A3"></i>متمكّن <b>${fmtNum(green.length)}</b></li><li><i style="background:#FFB020"></i>في تقدّم <b>${fmtNum(yellow.length)}</b></li><li><i style="background:#FF5C5C"></i>يحتاج متابعة <b>${fmtNum(red.length)}</b></li></ul></div>
        <div class="alerts">${red.concat(yellow).slice(0, 4).map(({ s, st }) => `<a class="alert ${st.flag}" href="#/teacher/student/${s.id}">${avatar(s, 32)}<span><b>${esc(s.name)}</b><small>دقة ${fmtNum(st.accuracy)}٪ • ${st.patterns[0] ? 'صعوبة في ' + st.patterns[0].name : 'فهم ' + fmtNum(st.comp) + '٪'}</small></span><em>←</em></a>`).join('') || '<p class="muted">لا تنبيهات 🎉</p>'}</div>
      </div>
    </div>
    <div class="card"><h3>🔥 خريطة صعوبات الصف <small class="muted">(نسبة الخطأ في كلمات كل نمط قرائي — كلما اشتدّ اللون زادت الصعوبة)</small></h3>
      <div class="heat" style="--cols:${topP.length}"><span></span>${topP.map(p => `<b class="hh">${p}</b>`).join('')}
      ${sts.map(({ s, st }) => `<a class="hn" href="#/teacher/student/${s.id}">${s.avatar} ${esc(s.name)}</a>${topP.map(p => { const c = st.patterns.find(x => x.name === p); const a = c ? c.rate / maxCell : 0; return `<span class="hc ${a > .5 ? 'hot' : ''}" style="--a:${a.toFixed(2)}" title="${esc(s.name)} — ${p}: يخطئ في ${c ? c.rate : 0}٪ من كلمات هذا النمط">${c ? fmtNum(c.rate) + '٪' : ''}</span>`; }).join('')}`).join('')}</div>
      ${topP[0] ? `<p class="insight">💡 النمط الأكثر انتشاراً في الصف: <b>${topP[0]}</b> — يُنصح بنشاط جماعي قصير حوله هذا الأسبوع.</p>` : ''}
    </div>
    <div class="card"><h3>👧 الطلاب</h3>${studentTable(sts)}</div>`,
    `<button class="btn ghost" onclick="addStudentModal(()=>viewTeacher())">＋ طالب</button><button class="btn primary" onclick="window.print()">🖨️ تقرير الصف</button>`);
}

function donut(parts, size = 170) {
  const tot = parts.reduce((a, p) => a + p.v, 0) || 1, r = size / 2 - 16, c = 2 * Math.PI * r; let acc = 0;
  return `<svg width="${size}" height="${size}" class="donut">${parts.map(p => { const len = p.v / tot * c; const el = `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${p.c}" stroke-width="26" stroke-dasharray="${len} ${c - len}" stroke-dashoffset="${-acc}" transform="rotate(-90 ${size / 2} ${size / 2})"/>`; acc += len; return el; }).join('')}
    <text x="50%" y="48%" text-anchor="middle" class="d-num">${fmtNum(tot)}</text><text x="50%" y="62%" text-anchor="middle" class="d-lbl">طالب</text></svg>`;
}

function studentTable(sts) {
  const flagTxt = { red: 'يحتاج متابعة', yellow: 'في تقدّم', green: 'متمكّن', new: 'جديد' };
  return `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>الطالب</th><th>المستوى</th><th>الدقة</th><th>الطلاقة</th><th>الفهم</th><th>التطوّر</th><th>أبرز صعوبة</th><th>الحالة</th><th></th></tr></thead><tbody>
  ${sts.map(({ s, st }) => `<tr onclick="go('#/teacher/student/${s.id}')">
    <td><span class="who">${avatar(s, 36)}<b>${esc(s.name)}</b></span></td><td>${levelChip(s.level)}</td>
    <td><span class="bar-in"><i style="width:${st.accuracy}%;background:${st.accuracy >= 87 ? '#13C2A3' : st.accuracy >= 75 ? '#FFB020' : '#FF5C5C'}"></i></span>${fmtNum(st.accuracy)}٪</td>
    <td><b>${fmtNum(st.wcpm)}</b> <small class="muted">ك/د</small></td><td>${fmtNum(st.comp)}٪</td>
    <td>${sparkline(s.sessions.slice(-8).map(x => x.accuracy))}</td><td>${st.patterns[0] ? `<span class="tag">${st.patterns[0].name}</span>` : '—'}</td>
    <td><span class="flag ${st.flag}">${flagTxt[st.flag]}</span></td><td class="go">←</td></tr>`).join('')}
  </tbody></table></div>`;
}

function viewTStudents() {
  const sts = db().students.map(s => ({ s, st: Store.stats(s) }));
  tShell('students', 'الطلاب 👧', `<div class="card">${studentTable(sts)}</div>`, `<button class="btn primary" onclick="addStudentModal(()=>viewTStudents())">＋ إضافة طالب</button>`);
}

function viewTStudent(id) {
  const s = Store.student(id); if (!s) return go('#/teacher');
  const st = Store.stats(s);
  const ss = s.sessions.slice(-12);
  const words = Object.values(s.wordBank).sort((a, b) => b.count - a.count).slice(0, 18);
  const maxP = Math.max(1, ...st.patterns.map(p => p.rate));
  tShell('students', `${s.avatar} ${esc(s.name)}`, `
    <div class="s-hero card">
      ${avatar(s, 84)}
      <div class="s-info"><h2>${esc(s.name)}</h2><p class="muted">${fmtNum(st.n)} جلسة قراءة • ⭐ ${fmtNum(s.stars)} • 🔥 ${fmtNum(s.streak)} أيام • ${fmtNum(s.badges.length)} شارات</p>
        <label class="inline">المستوى الحالي: <select id="lvSel">${[1, 2, 3, 4].map(l => `<option value="${l}" ${l === s.level ? 'selected' : ''}>${LEVELS[l].name}</option>`).join('')}</select> <small class="muted">(يتكيّف تلقائياً، ويمكنك تعديله)</small></label></div>
      <div class="s-rings">${ring(st.accuracy, 104, '#13C2A3', 'الدقة')}${ring(st.comp, 104, '#6C3CE1', 'الفهم')}<div class="metric dark"><b>${fmtNum(st.wcpm)}</b><span>ك/د</span><em class="${st.trend >= 0 ? 'up' : 'down'}">${st.trend >= 0 ? '▲' : '▼'} ${fmtNum(Math.abs(st.trend))}٪</em></div></div>
    </div>
    <div class="grid-2">
      <div class="card"><h3>📈 تطوّر القراءة عبر الجلسات</h3>${ss.length ? lineChart([{ name: 'الدقة ٪', color: '#13C2A3', values: ss.map(x => x.accuracy) }, { name: 'ك/د', color: '#6C3CE1', values: ss.map(x => x.wcpm) }, { name: 'الفهم ٪', color: '#FF8A3D', values: ss.map(x => x.comp) }], ss.map(x => new Date(x.date).toLocaleDateString('ar-EG', { day: 'numeric', month: 'numeric' })), { h: 230 }) : '<p class="muted">لا توجد جلسات بعد</p>'}</div>
      <div class="card"><h3>🔍 تحليل أنماط الأخطاء</h3><p class="muted small" style="margin:-8px 0 12px">نسبة الكلمات التي تعثّر فيها من كل نمط</p><div class="pbars">${st.patterns.slice(0, 7).map(p => `<div class="pbar"><span>${p.name}</span><i style="--w:${p.rate / maxP * 100}%"></i><b>${fmtNum(p.rate)}٪</b></div>`).join('') || '<p class="muted">لا أخطاء مسجلة</p>'}</div></div>
    </div>
    <div class="grid-2">
      <div class="card ai-card"><h3>🧠 التحليل الذكي وخطة التدخّل</h3><div id="insight"><p class="muted">يحلّل الذكاء الاصطناعي بيانات الطالب ويقترح خطة علاجية موجّهة لأنماط أخطائه.</p><button class="btn primary" id="runAI">✨ حلّل الآن</button></div></div>
      <div class="card"><h3>☁️ الكلمات التي يتعثّر فيها</h3><div class="cloud">${words.map(w => `<span style="--s:${0.85 + Math.min(1.2, w.count / 4)}" class="${w.mastered >= 3 ? 'm' : ''}" onclick="Speech.say('${esc(w.word)}')">${esc(w.word)}</span>`).join('') || '<p class="muted">—</p>'}</div></div>
    </div>
    <div class="card"><h3>🗂️ سجلّ الجلسات</h3><div class="tbl-wrap"><table class="tbl"><thead><tr><th>التاريخ</th><th>القصة</th><th>الدقة</th><th>ك/د</th><th>الفهم</th><th>الأخطاء</th></tr></thead><tbody>
      ${s.sessions.slice().reverse().slice(0, 15).map(x => `<tr><td>${ago(x.date)}</td><td>${x.title}</td><td>${fmtNum(x.accuracy)}٪</td><td>${fmtNum(x.wcpm)}</td><td>${x.comp == null ? '—' : fmtNum(x.comp) + '٪'}</td><td class="errs">${x.errors.slice(0, 5).map(e => `<span>${esc(e.word)}</span>`).join('')}</td></tr>`).join('')}
    </tbody></table></div></div>`,
    `<button class="btn ghost" onclick="assignModal(null,['${s.id}'])">📌 تعيين قصة</button><button class="btn primary" onclick="go('#/parent/${s.id}')">👨‍👩‍👧 تقرير ولي الأمر</button>`);
  $('#lvSel').onchange = e => { s.level = +e.target.value; Store.save(); toast('تم تعديل المستوى', '✅'); };
  $('#runAI').onclick = async () => {
    const box = $('#insight'); box.innerHTML = '<div class="thinking"><span class="dots"><i></i><i></i><i></i></span> يحلّل البيانات…</div>';
    const summary = { name: s.name, grade: s.level, sessions: st.n, avgAccuracy: st.accuracy, avgWcpm: st.wcpm, avgComp: st.comp, trend: st.trend, patterns: st.patterns.slice(0, 6), hardWords: words.slice(0, 12).map(w => w.word) };
    let r;
    try { r = AI.enabled() ? await AI.teacherInsights(summary) : AI.local.insights(summary); }
    catch (e) { toast('تعذّر الاتصال بالذكاء الاصطناعي — عرض تحليل محلي', '⚠️'); r = AI.local.insights(summary); }
    box.innerHTML = `${r.offline ? '<span class="tag">تحليل محلي — فعّلي الذكاء الاصطناعي لتحليل أعمق</span>' : '<span class="tag ai">✨ مولّد بالذكاء الاصطناعي</span>'}
      <p class="diag">${esc(r.summary)}</p>
      <div class="sn"><div><h4>💪 نقاط القوة</h4><ul>${(r.strengths || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div><div><h4>🎯 الاحتياجات</h4><ul>${(r.needs || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>
      <h4>🧩 خطة التدخّل المقترحة</h4><div class="plan">${(r.plan || []).map((p, i) => `<div class="plan-i"><span>${fmtNum(i + 1)}</span><div><b>${esc(p.title)}</b><p>${esc(p.how)}</p></div></div>`).join('')}</div>
      <p class="home-tip">🏠 ${esc(r.homeTip || '')}</p><p class="disclaim">* النتائج مؤشرات مساعدة لا تغني عن حكم المعلّمة المهني.</p>`;
  };
}

/* ---- الواجبات ---- */
function assignModal(storyId, preselect = []) {
  const studs = db().students;
  const m = modal(`<h2>📌 تعيين واجب قراءة</h2>
    <label class="fld">القصة<select id="as">${Store.allStories().filter(x => !x.owner).map(x => `<option value="${x.id}" ${x.id === storyId ? 'selected' : ''}>${x.emoji} ${x.title} — ${LEVELS[x.level].name}</option>`).join('')}</select></label>
    <div class="fld">الطلاب <span class="quick"><button data-q="all">الكل</button><button data-q="red">من يحتاج متابعة</button><button data-q="none">إلغاء</button></span>
      <div class="pick-st">${studs.map(s => `<label><input type="checkbox" value="${s.id}" ${preselect.includes(s.id) ? 'checked' : ''}><span>${s.avatar} ${esc(s.name)}</span></label>`).join('')}</div></div>
    <label class="fld">ملاحظة للطلاب<input id="an" placeholder="مثلاً: انتبهوا إلى التنوين"></label>
    <button class="btn primary big" id="ok">تعيين الواجب</button>`, 'wide');
  $$('.quick button', m).forEach(b => b.onclick = () => $$('.pick-st input', m).forEach(c => { const st = Store.stats(Store.student(c.value)); c.checked = b.dataset.q === 'all' || (b.dataset.q === 'red' && st.flag === 'red'); }));
  $('#ok', m).onclick = () => {
    const ids = $$('.pick-st input:checked', m).map(c => c.value); if (!ids.length) return toast('اختاري طالباً واحداً على الأقل', '⚠️');
    db().assignments.unshift({ id: Store.uid(), storyId: $('#as', m).value, studentIds: ids, date: Date.now(), note: $('#an', m).value.trim() });
    Store.save(); closeModal(); toast('تم تعيين الواجب لـ ' + fmtNum(ids.length) + ' طلاب', '📌'); if (location.hash.includes('assign')) viewAssign();
  };
}
function viewAssign() {
  tShell('assign', 'واجبات القراءة 📌', `<div class="asg-list">${db().assignments.map(a => {
    const x = Store.story(a.storyId); if (!x) return '';
    const rows = a.studentIds.map(id => Store.student(id)).filter(Boolean).map(s => { const done = s.sessions.find(z => z.storyId === a.storyId && z.date >= a.date); return { s, done }; });
    const pct = Math.round(rows.filter(r => r.done).length / Math.max(1, rows.length) * 100);
    return `<div class="card asg-card"><div class="asg-h"><span class="emo big">${x.emoji}</span><div><h3>${x.title}</h3><p class="muted">${ago(a.date)} • ${esc(a.note || '')}</p></div>${ring(pct, 80, '#6C3CE1')}</div>
      <div class="asg-st">${rows.map(r => `<span class="${r.done ? 'done' : ''}">${r.s.avatar} ${esc(r.s.name)} ${r.done ? '✅ ' + fmtNum(r.done.accuracy) + '٪' : '⏳'}</span>`).join('')}</div></div>`;
  }).join('') || '<div class="card empty">لا توجد واجبات بعد</div>'}</div>`, `<button class="btn primary" onclick="assignModal()">＋ واجب جديد</button>`);
}

/* ---- المكتبة ---- */
function viewLibrary() {
  const list = Store.allStories();
  tShell('library', 'مكتبة القصص 📚', `<div class="lib">${list.map(x => { const t = topicOf(x.topic); return `
    <div class="lib-card" style="--c:${t.color}"><span class="emo big">${x.emoji}</span>${x.ai ? '<span class="ai-tag">✨ AI</span>' : ''}${x.curriculum ? '<span class="ai-tag cur">🪄 منهاج</span>' : ''}
      <h3>${x.title}</h3><p class="muted">${LEVELS[x.level].name} • ${t.name} • ${fmtNum(Arabic.tokenize(x.text).length)} كلمة</p>
      <p class="preview">${x.text.slice(0, 110)}…</p>
      <div class="lib-a"><button class="btn ghost sm" data-v="${x.id}">👁️ معاينة</button><button class="btn primary sm" data-a="${x.id}">📌 تعيين</button>${x.ai || x.curriculum ? `<button class="btn danger sm" data-d="${x.id}">🗑</button>` : ''}</div></div>`; }).join('')}</div>`,
    `<button class="btn primary" onclick="go('#/teacher/curriculum')">🪄 أضيفي نصاً من المنهاج</button>`);
  $$('[data-v]').forEach(b => b.onclick = () => { const x = Store.story(b.dataset.v); modal(`<h2>${x.emoji} ${x.title}</h2><p class="story-text preview-txt">${x.text}</p><h4>أسئلة الفهم</h4><ol class="qs">${x.questions.map(q => `<li>${q.q}<div>${q.options.map((o, k) => `<span class="${k === q.answer ? 'ans' : ''}">${o}</span>`).join('')}</div></li>`).join('')}</ol>`, 'wide'); });
  $$('[data-a]').forEach(b => b.onclick = () => assignModal(b.dataset.a));
  $$('[data-d]').forEach(b => b.onclick = () => { if (confirm('حذف هذه القصة؟')) { db().customStories = db().customStories.filter(x => x.id !== b.dataset.d); Store.save(); viewLibrary(); } });
}

/* ---- مولّد المنهاج (تعليم متمايز) ---- */
function viewCurriculum() {
  tShell('curr', 'مولّد المنهاج — التعليم المتمايز 🪄', `
    <div class="card curr">
      <p class="muted">ألصقي نص الدرس من الكتاب المدرسي، فيولّد الذكاء الاصطناعي ثلاث نسخ مشكولة بثلاثة مستويات صعوبة مع أسئلة فهم لكل نسخة — جاهزة للتعيين فوراً.</p>
      <label class="fld">عنوان الدرس<input id="ct" placeholder="مثال: الأرض الطيبة"></label>
      <label class="fld">نص الدرس<textarea id="cx" rows="7" placeholder="ألصقي النص هنا…">بِلادي فِلَسطينُ جَميلَةٌ. فيها جِبالٌ عالِيَةٌ وَسُهولٌ خَضْراءُ. يَزْرَعُ الفَلّاحونَ الزَّيْتونَ وَالبُرْتُقالَ وَالعِنَبَ. وَفي الرَّبيعِ تَمْتَلِئُ الحُقولُ بِالأَزْهارِ المُلَوَّنَةِ. نُحِبُّ أَرْضَنا وَنُحافِظُ عَلَيْها.</textarea></label>
      <button class="btn primary big" id="gen">✨ ولّدي ثلاثة مستويات</button>
    </div><div id="cOut"></div>`);
  $('#gen').onclick = async () => {
    const text = $('#cx').value.trim(), title = $('#ct').value.trim() || 'درس من المنهاج';
    if (!text) return;
    if (!AI.enabled()) return modal(`<div class="center">${owl(100)}<h2>هذه الميزة تحتاج الذكاء الاصطناعي</h2><p>أضيفي مفتاح Gemini المجاني من صفحة الإعدادات (يستغرق دقيقة واحدة).</p><button class="btn primary" onclick="closeModal();go('#/teacher/settings')">إلى الإعدادات</button></div>`);
    const out = $('#cOut'); out.innerHTML = `<div class="card center thinking-big">${owl(90, 'writing')}<p>يكتب ثلاث نسخ متمايزة ويضبط التشكيل…</p><div class="quill-line"><i></i></div></div>`;
    try {
      const r = await AI.differentiate(text, title);
      const lv = r.levels || [];
      out.innerHTML = `<div class="tri">${lv.map((l, i) => `<div class="card tri-c" style="--c:${['#13C2A3', '#1E9BFF', '#FF4D8D'][i]}"><span class="lvl-badge">${esc(l.label)}</span><h3>${esc(l.title || title)}</h3><p class="story-text preview-txt">${esc(l.text)}</p><ol class="qs">${(l.questions || []).map(q => `<li>${esc(q.q)}</li>`).join('')}</ol></div>`).join('')}</div>
        <button class="btn primary big" id="saveAll">💾 حفظ الثلاثة في المكتبة</button>`;
      $('#saveAll').onclick = () => {
        lv.forEach((l, i) => db().customStories.push({ id: 'cur_' + Store.uid(), level: Math.min(4, Math.max(1, +l.level || i + 1)), topic: 'school', emoji: ['🌱', '🌿', '🌳'][i], title: (l.title || title), text: l.text, questions: (l.questions || []).slice(0, 3).map(q => ({ ...q, answer: +q.answer || 0 })), curriculum: true }));
        Store.save(); toast('تمت إضافة ثلاث قصص إلى المكتبة', '📚'); go('#/teacher/library');
      };
    } catch (e) { out.innerHTML = `<div class="card">⚠️ تعذّر التوليد: ${esc(e.message)}</div>`; }
  };
}

/* ---- الإعدادات ---- */
function viewSettings() {
  const st = db().settings;
  tShell('settings', 'الإعدادات والذكاء الاصطناعي ⚙️', `
    <div class="grid-2">
      <div class="card"><h3>🧠 ربط الذكاء الاصطناعي</h3>
        <p class="muted">يُستخدم في: توليد القصص، شرح معاني الكلمات، رسائل التشجيع، التحليل الذكي للمعلّمة، تقارير أولياء الأمور، ومولّد المنهاج.</p>
        <label class="fld">المزوّد<select id="prov"><option value="none">— بدون (وضع محلي) —</option>${Object.entries(AI.PROVIDERS).map(([k, p]) => `<option value="${k}" ${st.aiProvider === k ? 'selected' : ''}>${p.name}</option>`).join('')}</select></label>
        <label class="fld">مفتاح API <small id="khint" class="muted"></small><input id="key" type="password" value="${esc(st.apiKey)}" placeholder="الصقي المفتاح هنا" dir="ltr"></label>
        <label class="fld">النموذج (اختياري)<input id="model" value="${esc(st.aiModel)}" dir="ltr" placeholder=""></label>
        <div class="row"><button class="btn primary" id="saveAI">💾 حفظ</button><button class="btn ghost" id="testAI">🔌 اختبار الاتصال</button></div>
        <div class="howto">💡 <b>للحصول على مفتاح مجاني:</b> ادخلي <span dir="ltr">aistudio.google.com</span> ← Get API key ← Create API key، ثم الصقيه هنا واختاري Google Gemini.</div>
      </div>
      <div class="card"><h3>🎙️ الصوت والعرض</h3>
        <label class="fld">لهجة التعرّف على الكلام<select id="lang">${[['ar-SA', 'العربية الفصحى (السعودية)'], ['ar-PS', 'فلسطين'], ['ar-JO', 'الأردن'], ['ar-EG', 'مصر'], ['ar-AE', 'الإمارات']].map(([v, n]) => `<option value="${v}" ${st.speechLang === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        <label class="fld">سرعة النطق: <b id="rv">${st.ttsRate}</b><input type="range" id="rate" min="0.5" max="1.2" step="0.05" value="${st.ttsRate}"></label>
        <label class="toggle dark"><input type="checkbox" id="vg" ${st.voiceGuide ? 'checked' : ''}><span></span>تعليمات صوتية للطفل</label>
        <label class="toggle dark"><input type="checkbox" id="demo" ${st.demoMode ? 'checked' : ''}><span></span>إظهار زر «المحاكاة 🤖» (مفيد للعرض التقديمي)</label>
        <label class="fld">اسم الصف<input id="cls" value="${esc(db().className)}"></label>
        <label class="fld">رمز دخول المعلّمة<input id="pin" maxlength="4" value="${esc(st.teacherPin)}" dir="ltr"></label>
        <button class="btn primary" id="saveGen">💾 حفظ</button>
        <p class="muted small">حالة المتصفح: ${Speech.supported ? '✅ يدعم التعرّف على الكلام' : '❌ لا يدعم التعرّف على الكلام — استخدمي Chrome'} • ${Speech.hasArabicVoice() ? '✅ صوت عربي متوفر' : '⚠️ لا يوجد صوت عربي مثبّت'}</p>
      </div>
    </div>
    <div class="card"><h3>🔒 الخصوصية والبيانات</h3>
      <ul class="privacy"><li>✅ التسجيلات الصوتية لا تُحفظ إطلاقاً — يُحوَّل الصوت إلى نص فوراً ثم يُهمَل.</li><li>✅ لا تُطلب أي بيانات شخصية: اسم أول وصورة رمزية فقط.</li><li>✅ كل البيانات محفوظة على هذا الجهاز فقط.</li><li>✅ لا يُرسل للذكاء الاصطناعي أي اسم كامل أو صوت — فقط نصوص وإحصاءات.</li></ul>
      <div class="row"><button class="btn ghost" id="exp">⬇️ تصدير البيانات</button><button class="btn ghost" id="demoData">🎲 إعادة البيانات التجريبية</button><button class="btn danger" id="wipe">🗑 مسح كل البيانات</button></div>
    </div>`);
  const hint = () => { const p = AI.PROVIDERS[$('#prov').value]; $('#khint').textContent = p ? '(' + p.keyHint + ')' : ''; $('#model').placeholder = p ? p.model : ''; };
  $('#prov').onchange = hint; hint();
  const saveAI = () => { Object.assign(st, { aiProvider: $('#prov').value, apiKey: $('#key').value.trim(), aiModel: $('#model').value.trim() }); Store.save(); };
  $('#saveAI').onclick = () => { saveAI(); toast('تم الحفظ', '✅'); viewSettings(); };
  $('#testAI').onclick = async () => { saveAI(); if (!AI.enabled()) return toast('اختاري مزوّداً وأدخلي المفتاح', '⚠️'); const b = $('#testAI'); b.textContent = '⏳ جارٍ الاختبار…'; try { const r = await AI.test(); toast('الاتصال يعمل! رد النموذج: ' + r, '🎉'); } catch (e) { toast('فشل الاتصال: ' + e.message, '❌'); } b.textContent = '🔌 اختبار الاتصال'; };
  $('#rate').oninput = e => { $('#rv').textContent = e.target.value; };
  $('#saveGen').onclick = () => { Object.assign(st, { speechLang: $('#lang').value, ttsRate: +$('#rate').value, voiceGuide: $('#vg').checked, demoMode: $('#demo').checked, teacherPin: $('#pin').value.trim() || '1234' }); db().className = $('#cls').value.trim() || db().className; Store.save(); toast('تم الحفظ', '✅'); Speech.say('مرحباً، هذا صوت رفيق القراءة'); };
  $('#exp').onclick = () => { const a = document.createElement('a'); const data = JSON.parse(JSON.stringify(db())); data.settings.apiKey = ''; a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })); a.download = 'rafeeq-data.json'; a.click(); };
  $('#demoData').onclick = () => { if (confirm('سيتم استبدال البيانات الحالية ببيانات تجريبية. متابعة؟')) { const keep = { ...st }; Store.reset(true); Object.assign(db().settings, keep); Store.save(); toast('تمت إعادة البيانات التجريبية', '🎲'); } };
  $('#wipe').onclick = () => { if (confirm('مسح كل الطلاب والنتائج نهائياً؟')) { const keep = { ...st }; Store.reset(false); Object.assign(db().settings, keep); Store.save(); toast('تم المسح', '🗑'); } };
}

/* =========================================================
   9) تقرير ولي الأمر الأسبوعي
   ========================================================= */
function viewParent(id) {
  const s = Store.student(id); if (!s) return go('#/');
  document.body.className = 'parent';
  const wk = s.sessions.filter(x => x.date >= Date.now() - 7 * DAY), prevWk = s.sessions.filter(x => x.date < Date.now() - 7 * DAY && x.date >= Date.now() - 14 * DAY);
  const avg = (a, f) => a.length ? Math.round(a.reduce((t, x) => t + (x[f] || 0), 0) / a.length) : 0;
  const mins = Math.round(wk.reduce((t, x) => t + x.durationSec, 0) / 60);
  const st = Store.stats(s);
  const mastered = Object.values(s.wordBank).filter(w => w.mastered >= 3).length;
  const last = s.sessions.slice(-8);
  app().innerHTML = `<section class="report">
    <div class="r-head"><div class="r-brand">${owl(60)}<div><h1>رفيق القراءة</h1><p>التقرير الأسبوعي لولي الأمر</p></div></div><div class="r-actions no-print"><button class="btn ghost" onclick="history.back()">رجوع</button><button class="btn primary" onclick="window.print()">🖨️ طباعة / PDF</button></div></div>
    <div class="r-child">${avatar(s, 90)}<div><h2>${esc(s.name)}</h2><p>${LEVELS[s.level].name} • ${LEVELS[s.level].grade} • ${new Date().toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' })}</p></div><div class="r-badges">${s.badges.map(b => BADGES.find(x => x.id === b)?.emoji).join(' ')}</div></div>
    <div class="r-kpis">
      <div><b>${fmtNum(wk.length)}</b><span>قصص هذا الأسبوع</span></div>
      <div><b>${fmtNum(mins)}</b><span>دقيقة قراءة</span></div>
      <div><b>${fmtNum(avg(wk.length ? wk : s.sessions.slice(-3), 'accuracy'))}٪</b><span>دقة القراءة ${prevWk.length && wk.length ? `<em class="${avg(wk, 'accuracy') >= avg(prevWk, 'accuracy') ? 'up' : 'down'}">${avg(wk, 'accuracy') >= avg(prevWk, 'accuracy') ? '▲' : '▼'}${fmtNum(Math.abs(avg(wk, 'accuracy') - avg(prevWk, 'accuracy')))}</em>` : ''}</span></div>
      <div><b>${fmtNum(st.wcpm)}</b><span>كلمة صحيحة في الدقيقة</span></div>
      <div><b>${fmtNum(mastered)}</b><span>كلمة أتقنها</span></div>
    </div>
    <div class="r-grid">
      <div class="r-card"><h3>📈 تطوّر طفلك</h3>${last.length > 1 ? lineChart([{ name: 'الدقة ٪', color: '#13C2A3', values: last.map(x => x.accuracy) }, { name: 'ك/د', color: '#6C3CE1', values: last.map(x => x.wcpm) }], last.map(x => ago(x.date)), { h: 200 }) : '<p class="muted">لا توجد بيانات كافية بعد</p>'}</div>
      <div class="r-card" id="pAI"><h3>💌 رسالة لكم</h3><div class="thinking"><span class="dots"><i></i><i></i><i></i></span></div></div>
    </div>
    <div class="r-card"><h3>🎯 كلمات يحتاج للتدرّب عليها في البيت</h3><div class="cloud">${Object.values(s.wordBank).filter(w => w.mastered < 3).sort((a, b) => b.count - a.count).slice(0, 14).map(w => `<span style="--s:1">${esc(w.word)}</span>`).join('')}</div></div>
    <p class="r-foot">🔒 لا يحفظ رفيق القراءة أي تسجيل صوتي لطفلك. النتائج مؤشرات تدريبية مساعدة وليست تقييماً رسمياً.</p>
  </section>`;
  const summary = { name: s.name, grade: s.level, storiesThisWeek: wk.length, minutes: mins, accuracy: st.accuracy, wcpm: st.wcpm, comprehension: st.comp, trend: st.trend, difficulties: st.patterns.slice(0, 3).map(p => p.name), masteredWords: mastered };
  const fill = r => { $('#pAI').innerHTML = `<h3>💌 رسالة لكم</h3><p class="headline">${esc(r.headline)}</p><p>${esc(r.progress)}</p><h4>🏠 أنشطة بسيطة في البيت (١٠ دقائق)</h4><ul>${r.practice.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class="praise">💬 قولوا له: «${esc(r.praise)}»</p>`; };
  const local = { headline: `${s.name} يواصل رحلته في القراءة بثبات 🌟`, progress: `قرأ ${s.name} ${wk.length} قصص هذا الأسبوع بدقة ${st.accuracy}٪، وسرعته ${st.wcpm} كلمة صحيحة في الدقيقة. ${st.patterns[0] ? 'يحتاج إلى تدريب إضافي على ' + st.patterns[0].name + '.' : ''}`, practice: ['اقرؤوا معه قصة قصيرة بصوت عالٍ بالتناوب: جملة لكم وجملة له.', 'اختاروا 3 كلمات من القائمة أدناه واكتبوها على بطاقات يقرؤها يومياً.', 'اسألوه بعد القراءة: ماذا حدث؟ ومن أعجبك في القصة؟'], praise: 'أنا فخور بجهدك، كل يوم تقرأ أفضل من الأمس!' };
  if (AI.enabled()) AI.parentReport(summary).then(fill).catch(() => fill(local)); else fill(local);
}

/* =========================================================
   الموجّه (Router)
   ========================================================= */
function route() {
  stopAll(); Confetti.clear(); closeModal(); $$('.wpop').forEach(p => p.remove()); window.scrollTo(0, 0);
  const [, a, b, c] = (location.hash || '#/').split('/');
  if (a === 'teacher' && !teacherAuthed()) return teacherGate(route);
  const map = {
    '': viewWelcome, students: viewStudents, home: viewHome, read: () => viewRead(b), quiz: () => viewQuiz(b), magic: viewMagic, words: viewWords, game: () => viewGame(b), parent: () => viewParent(b),
    teacher: () => ({ undefined: viewTeacher, '': viewTeacher, students: viewTStudents, student: () => viewTStudent(c), assign: viewAssign, library: viewLibrary, curriculum: viewCurriculum, settings: viewSettings }[b] || viewTeacher)(),
  };
  (map[a ?? ''] || viewWelcome)();
}
window.addEventListener('hashchange', route);
window.addEventListener('DOMContentLoaded', () => { Store.load(); route(); setTimeout(() => $('#splash')?.classList.add('gone'), 900); });
