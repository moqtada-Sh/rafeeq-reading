/* =========================================================
   الصوت: التعرّف على الكلام (الأذن) + النطق (الصوت)
   يستخدم خدمات المتصفح المدمجة (Chrome / Edge) مجاناً.
   ========================================================= */
const Speech = (() => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const supported = !!SR;
  let rec = null, finalText = '', active = false, handlers = {};

  function start({ onText, onEnd, onError }) {
    handlers = { onText, onEnd, onError };
    finalText = ''; active = true;
    if (!supported) { onError && onError('unsupported'); return; }
    spawn();
  }
  function spawn() {
    rec = new SR();
    rec.lang = Store.get().settings.speechLang || 'ar-SA';
    rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 1;
    rec.onresult = e => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalText += ' ' + t; else interim += ' ' + t;
      }
      handlers.onText && handlers.onText((finalText + ' ' + interim).trim(), false);
    };
    rec.onerror = e => {
      if (e.error === 'no-speech' || e.error === 'aborted') return;
      active = false; handlers.onError && handlers.onError(e.error);
    };
    rec.onend = () => {
      if (active) { try { spawn(); } catch {} }   // Chrome يتوقف بعد الصمت؛ نعيد التشغيل حتى يضغط الطفل «انتهيت»
      else handlers.onEnd && handlers.onEnd(finalText.trim());
    };
    try { rec.start(); } catch (e) { handlers.onError && handlers.onError(e.message); }
  }
  function stop() {
    active = false;
    if (rec) { try { rec.stop(); } catch { handlers.onEnd && handlers.onEnd(finalText.trim()); } }
    else handlers.onEnd && handlers.onEnd(finalText.trim());
  }

  /* -------- النطق -------- */
  let voice = null;
  function pickVoice() {
    const vs = speechSynthesis.getVoices();
    voice = vs.find(v => /ar[-_]SA/i.test(v.lang) && /google|natural|online/i.test(v.name))
         || vs.find(v => /^ar/i.test(v.lang) && /google|natural|online/i.test(v.name))
         || vs.find(v => /^ar/i.test(v.lang)) || null;
  }
  if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }

  function say(text, { rate, onBoundary, onEnd } = {}) {
    if (!('speechSynthesis' in window)) { onEnd && onEnd(); return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ar-SA'; if (voice) u.voice = voice;
    u.rate = rate || Store.get().settings.ttsRate || 0.8; u.pitch = 1.05;
    if (onBoundary) u.onboundary = onBoundary;
    u.onend = () => onEnd && onEnd(); u.onerror = () => onEnd && onEnd();
    speechSynthesis.speak(u);
    return u;
  }
  const hush = () => { try { speechSynthesis.cancel(); } catch {} };
  const hasArabicVoice = () => !!voice;

  return { supported, start, stop, say, hush, hasArabicVoice, get active() { return active; } };
})();
