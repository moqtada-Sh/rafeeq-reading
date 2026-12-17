/* =========================================================
   محرّك المقارنة العربي: تطبيع النص، المحاذاة كلمةً بكلمة،
   وتصنيف أنماط الأخطاء القرائية.
   ========================================================= */
const Arabic = (() => {
  const TASHKEEL = /[ؐ-ًؚ-ٰٟۖ-ۭـ]/g;
  const PUNCT = /[.,!?؟،؛:«»"'()\[\]\-–—…]/g;
  const SUN = 'تثدذرزسشصضطظلن';
  const SIMILAR = [['ض','ظ'],['ض','د'],['ذ','ز'],['ذ','د'],['ث','س'],['ث','ت'],['ص','س'],['ط','ت'],['ق','ك'],['ق','ء'],['ح','ه'],['ع','ء'],['ع','ا'],['ظ','ز'],['غ','خ']];

  const stripTashkeel = s => (s || '').replace(TASHKEEL, '');

  function normalize(word) {
    return stripTashkeel(word)
      .replace(PUNCT, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .trim();
  }

  /** يقسّم النص المعروض إلى كلمات مع إبقاء علامات الترقيم للعرض */
  function tokenize(text) {
    return text.split(/\s+/).filter(Boolean).map((raw, i) => ({
      i, raw, key: normalize(raw), sentenceEnd: /[.!?؟]$/.test(raw),
    })).filter(t => t.key.length);
  }

  function lev(a, b) {
    if (a === b) return 0;
    const m = a.length, n = b.length;
    if (!m) return n; if (!n) return m;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prev = cur;
    }
    return prev[n];
  }

  /** تشابه كلمتين بعد التطبيع (0..1)، مع التسامح في «ال» والواو العاطفة */
  function similarity(ref, hyp) {
    if (!ref || !hyp) return 0;
    if (ref === hyp) return 1;
    const variants = [hyp];
    if (hyp.startsWith('ال') && !ref.startsWith('ال')) variants.push(hyp.slice(2));
    if (ref.startsWith('ال') && !hyp.startsWith('ال')) variants.push('ال' + hyp);
    let best = 0;
    for (const h of variants) {
      const d = lev(ref, h);
      best = Math.max(best, 1 - d / Math.max(ref.length, h.length));
    }
    return best;
  }

  function judge(sim, len) {
    const okThreshold = len <= 3 ? 0.99 : len <= 5 ? 0.79 : 0.74;
    if (sim >= okThreshold) return 'correct';
    if (sim >= 0.5) return 'close';
    return 'wrong';
  }

  /**
   * محاذاة ما قاله الطفل (hyp) مع النص الأصلي (ref).
   * partial=true: الكلمات الأخيرة غير المقروءة لا تُحسب محذوفة (للتلوين الحيّ).
   * يعيد: { statuses[], heard[], progress }
   */
  function align(refTokens, hypText, partial = false) {
    const ref = refTokens.map(t => t.key);
    const hyp = hypText.split(/\s+/).map(normalize).filter(Boolean);
    const n = ref.length, m = hyp.length;
    const INS = 0.9, DEL = 1;
    const D = Array.from({ length: n + 1 }, () => new Float64Array(m + 1));
    const B = Array.from({ length: n + 1 }, () => new Int8Array(m + 1));
    for (let i = 1; i <= n; i++) { D[i][0] = i * DEL; B[i][0] = 1; }
    for (let j = 1; j <= m; j++) { D[0][j] = j * INS; B[0][j] = 2; }
    const simCache = {};
    const sim = (i, j) => { const k = i + ':' + j; return simCache[k] ??= similarity(ref[i], hyp[j]); };
    for (let i = 1; i <= n; i++) {
      for (let j = 1; j <= m; j++) {
        const s = sim(i - 1, j - 1);
        const verdict = judge(s, ref[i - 1].length);
        const sub = verdict === 'correct' ? 0 : verdict === 'close' ? 0.55 : 1.2;
        let best = D[i - 1][j - 1] + sub, b = 0;
        if (D[i - 1][j] + DEL < best) { best = D[i - 1][j] + DEL; b = 1; }
        if (D[i][j - 1] + INS < best) { best = D[i][j - 1] + INS; b = 2; }
        D[i][j] = best; B[i][j] = b;
      }
    }
    // في الوضع الجزئي نختار أفضل نقطة توقف داخل النص
    let endI = n;
    if (partial) {
      let bestCost = Infinity;
      for (let i = 0; i <= n; i++) {
        const c = D[i][m] - i * 0.001;
        if (c <= bestCost) { bestCost = c; endI = i; }
      }
    }
    const statuses = new Array(n).fill(partial ? 'pending' : 'skipped');
    const heard = new Array(n).fill('');
    let i = endI, j = m;
    while (i > 0 || j > 0) {
      const b = i > 0 && j > 0 ? B[i][j] : (i > 0 ? 1 : 2);
      if (b === 0) {
        statuses[i - 1] = judge(sim(i - 1, j - 1), ref[i - 1].length);
        heard[i - 1] = hyp[j - 1]; i--; j--;
      } else if (b === 1) { statuses[i - 1] = 'skipped'; i--; }
      else j--;
    }
    return { statuses, heard, progress: endI };
  }

  /** تصنيف الكلمة إلى أنماط قرائية (لتحليل الأخطاء عند المعلم) */
  function patterns(vocalized, heardKey = '') {
    const tags = new Set();
    const bare = stripTashkeel(vocalized).replace(PUNCT, '');
    const core = bare.replace(/^(و|ف|ب|ك|ل)(?=ال)/, '');
    if (core.startsWith('ال') && core.length > 2) tags.add(SUN.includes(core[2]) ? 'ال الشمسية' : 'ال القمرية');
    if (/[ً-ٍ]/.test(vocalized)) tags.add('التنوين');
    if (/ّ/.test(vocalized)) tags.add('الشدّة');
    if (/آ|َا|ُو|ِي|ًا/.test(vocalized.replace(/[.,!?؟،:]/g, ''))) tags.add('المدود');
    if (/ة$/.test(bare)) tags.add('التاء المربوطة');
    if (/[ءأإؤئ]/.test(bare)) tags.add('الهمزة');
    if (normalize(bare).length >= 7) tags.add('الكلمات الطويلة');
    if (heardKey) {
      const r = normalize(bare);
      if (r.length === heardKey.length) {
        for (let k = 0; k < r.length; k++) {
          if (r[k] !== heardKey[k] && SIMILAR.some(([a, b]) => (a === r[k] && b === heardKey[k]) || (b === r[k] && a === heardKey[k]))) {
            tags.add('الحروف المتشابهة'); break;
          }
        }
      }
    }
    return [...tags];
  }

  /** حروف الكلمة (بدون تشكيل) لعبة الترتيب */
  const letters = w => [...stripTashkeel(w).replace(PUNCT, '')];

  return { stripTashkeel, normalize, tokenize, align, similarity, patterns, letters, SUN };
})();
