/* =========================================================
   طبقة الذكاء الاصطناعي: ربط بالنماذج اللغوية (Gemini / Claude / OpenAI)
   + تعليمات (Prompts) مصمّمة تربوياً + بدائل محلية عند عدم وجود مفتاح.
   ========================================================= */
const AI = (() => {
  const PROVIDERS = {
    gemini: { name: 'Google Gemini (مجاني)', model: 'gemini-2.5-flash', keyHint: 'من aistudio.google.com' },
    claude: { name: 'Anthropic Claude',      model: 'claude-haiku-5-5', keyHint: 'من console.anthropic.com' },
    openai: { name: 'OpenAI GPT',            model: 'gpt-4.1-mini',     keyHint: 'من platform.openai.com' },
  };

  const cfg = () => Store.get().settings;
  const enabled = () => { const s = cfg(); return !!(s.aiProvider && s.aiProvider !== 'none' && s.apiKey); };

  async function call(system, user, { json = true, temperature = 0.8, maxTokens = 1800 } = {}) {
    const s = cfg();
    const model = s.aiModel || PROVIDERS[s.aiProvider].model;
    let res, data, text;
    if (s.aiProvider === 'gemini') {
      res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(s.apiKey)}`, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: 'user', parts: [{ text: user }] }],
          generationConfig: { temperature, maxOutputTokens: maxTokens, ...(json ? { responseMimeType: 'application/json' } : {}) },
        }),
      });
      data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || res.statusText);
      text = data.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || '';
    } else if (s.aiProvider === 'claude') {
      res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'content-type': 'application/json', 'x-api-key': s.apiKey,
          'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({ model, max_tokens: maxTokens, temperature, system: system + (json ? '\nأعد JSON صالحاً فقط دون أي نص إضافي.' : ''), messages: [{ role: 'user', content: user }] }),
      });
      data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || res.statusText);
      text = data.content?.map(c => c.text || '').join('') || '';
    } else if (s.aiProvider === 'openai') {
      res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + s.apiKey },
        body: JSON.stringify({ model, temperature, max_tokens: maxTokens, ...(json ? { response_format: { type: 'json_object' } } : {}),
          messages: [{ role: 'system', content: system }, { role: 'user', content: user }] }),
      });
      data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || res.statusText);
      text = data.choices?.[0]?.message?.content || '';
    } else throw new Error('لم يتم اختيار مزوّد ذكاء اصطناعي');
    return json ? parseJSON(text) : text.trim();
  }

  function parseJSON(t) {
    const a = t.indexOf('{'), b = t.lastIndexOf('}');
    if (a < 0 || b < 0) throw new Error('رد غير متوقع من النموذج');
    return JSON.parse(t.slice(a, b + 1));
  }

  /* ---------------- التعليمات التربوية (Prompts) ---------------- */
  const LEVEL_RULES = {
    1: 'الصف الأول: 5 جمل، كل جملة 3-4 كلمات، مفردات حسية مألوفة جداً، تكرار مقصود للكلمات.',
    2: 'الصف الثاني: 6 جمل، كل جملة 4-6 كلمات، مفردات مألوفة مع كلمة جديدة واحدة يوضحها السياق.',
    3: 'الصف الثالث: 6-8 جمل، كل جملة 6-9 كلمات، حبكة بسيطة (بداية–مشكلة–حل)، كلمتان جديدتان يوضحهما السياق.',
    4: 'الصف الرابع: 7-8 جمل، كل جملة 8-12 كلمة، وصف وتسلسل سببي، 3 كلمات جديدة يوضحها السياق.',
  };

  const STORY_SYSTEM = `أنت كاتب قصص أطفال تربوي متخصص في تعليم القراءة باللغة العربية الفصحى للمرحلة الأساسية الدنيا في فلسطين.
مبادئك:
- لغة فصحى سليمة وبسيطة، جمل قصيرة واضحة، بلا كلمات أجنبية.
- تشكيل كامل ودقيق لكل حرف في القصة والأسئلة والخيارات (هذا شرط أساسي لأن الطفل يتعلم القراءة).
- محتوى آمن ومناسب للعمر، إيجابي، يحمل قيمة تربوية لطيفة دون وعظ مباشر، ومن بيئة الطفل العربية.
- لا عنف، لا خوف، لا أسماء علامات تجارية، لا شخصيات مشهورة.
- أسئلة الفهم ثلاثة بالترتيب: سؤال عن حدث صريح، سؤال عن معنى كلمة من القصة، سؤال استنتاجي بسيط. لكل سؤال 3 خيارات قصيرة وواحد فقط صحيح، وغيّر موضع الإجابة الصحيحة.
أعد JSON بالشكل: {"title":"عنوان مشكول","emoji":"رمز تعبيري واحد","text":"نص القصة المشكول في فقرة واحدة","questions":[{"q":"...","options":["...","...","..."],"answer":0,"type":"حدث|مفردات|استنتاج"}]}`;

  async function story({ level, topic, interest, targetWords = [], childName }) {
    const user = `اكتب قصة جديدة.
المستوى: ${LEVEL_RULES[level] || LEVEL_RULES[2]}
الموضوع: ${topic}${interest ? ' — اهتمام الطفل: ' + interest : ''}
${childName ? 'يمكن أن يكون بطل القصة طفلاً اسمه «' + childName + '».' : ''}
${targetWords.length ? 'أدخل هذه الكلمات التي يحتاج الطفل إلى التدرّب عليها بشكل طبيعي في القصة (مرة على الأقل): ' + targetWords.join('، ') : ''}`;
    const r = await call(STORY_SYSTEM, user, { temperature: 0.9 });
    if (!r.text || !Array.isArray(r.questions)) throw new Error('القصة غير مكتملة');
    return r;
  }

  async function encourage({ name, accuracy, wcpm, prevAccuracy, hardWords }) {
    if (!enabled()) return null;
    const sys = 'أنت «سِراج»، بومة لطيفة ترافق الأطفال في تعلّم القراءة. تكتب رسالة تشجيع واحدة قصيرة (جملتان كحد أقصى) بالعربية الفصحى البسيطة جداً، دافئة ومحددة، تمدح الجهد لا الذكاء (عقلية النمو)، وتذكر خطوة صغيرة تالية. أضف رمزاً تعبيرياً واحداً. لا تذكر أرقاماً كثيرة.';
    const u = `اسم الطفل: ${name}. دقة القراءة: ${accuracy}%. ${prevAccuracy != null ? 'دقته في المرة السابقة: ' + prevAccuracy + '%.' : ''} كلمات أتعبته: ${hardWords.slice(0, 3).join('، ') || 'لا شيء'}.`;
    return call(sys, u, { json: false, temperature: 1, maxTokens: 200 });
  }

  async function explainWord(word, sentence, level) {
    const sys = 'أنت «سِراج»، بومة تشرح معاني الكلمات لطفل عمره 6-10 سنوات. أعد JSON: {"meaning":"معنى بسيط جداً في جملة قصيرة مشكولة","example":"جملة مثال قصيرة مشكولة من حياة الطفل","emoji":"رمز واحد"}';
    return call(sys, `الكلمة: ${word}\nجاءت في الجملة: ${sentence}\nمستوى الطفل: الصف ${level}`, { temperature: 0.6, maxTokens: 300 });
  }

  async function teacherInsights(summary) {
    const sys = `أنت مستشار تربوي خبير في صعوبات القراءة العربية للصفوف 1-4. تحلل بيانات قراءة طالب وتكتب للمعلّمة تقريراً عملياً قصيراً.
أعد JSON: {"summary":"تشخيص في جملتين","strengths":["..."],"needs":["..."],"plan":[{"title":"نشاط علاجي","how":"كيف يُنفَّذ في 5-10 دقائق داخل الصف"}],"homeTip":"نصيحة واحدة لولي الأمر"}
اربط الأنشطة بالأنماط المتكررة (مثل ال الشمسية، التنوين، الحروف المتشابهة). كن محدداً ومهنياً ولطيفاً، وتذكّر أن البيانات مؤشرات مساعدة لا حكماً نهائياً.`;
    return call(sys, JSON.stringify(summary), { temperature: 0.5, maxTokens: 1200 });
  }

  async function differentiate(text, title) {
    const sys = `أنت معلّم لغة عربية خبير في التعليم المتمايز. تستلم نصاً من المنهاج وتعيد كتابته في ثلاثة مستويات مع الحفاظ على الفكرة والمفردات الأساسية، وبتشكيل كامل ودقيق.
- المستوى المبسّط: جمل 3-5 كلمات.
- المستوى المتوسط: قريب من الأصل مع تبسيط خفيف.
- المستوى المتقدّم: إثراء بمفردتين جديدتين.
لكل مستوى 3 أسئلة فهم (حدث، مفردات، استنتاج) بثلاثة خيارات وإجابة صحيحة واحدة.
أعد JSON: {"levels":[{"label":"مبسّط","level":1,"title":"...","text":"...","questions":[{"q":"...","options":["..","..",".."],"answer":0,"type":"حدث"}]},{"label":"متوسط","level":2,...},{"label":"متقدّم","level":3,...}]}`;
    return call(sys, `عنوان الدرس: ${title || 'درس من المنهاج'}\nالنص:\n${text}`, { temperature: 0.5, maxTokens: 3500 });
  }

  async function parentReport(summary) {
    const sys = 'أنت تكتب لولي أمر طفل تقريراً أسبوعياً عن القراءة بلغة عربية بسيطة ودافئة وخالية من المصطلحات التربوية المعقدة. أعد JSON: {"headline":"جملة رئيسية مبهجة","progress":"فقرة قصيرة عن التقدم","practice":["3 أنشطة منزلية بسيطة لا تتجاوز 10 دقائق"],"praise":"عبارة يقولها ولي الأمر لطفله"}';
    return call(sys, JSON.stringify(summary), { temperature: 0.6, maxTokens: 800 });
  }

  async function test() {
    const r = await call('أجب بكلمة واحدة.', 'قل: مرحباً', { json: false, maxTokens: 20 });
    return r;
  }

  /* ---------------- بدائل محلية دون اتصال ---------------- */
  const local = {
    encourage({ accuracy }) {
      const arr = accuracy >= 80 ? PRAISE : RETRY;
      return arr[Math.floor(Math.random() * arr.length)];
    },
    insights(summary) {
      const top = summary.patterns.slice(0, 3).map(p => p.name);
      const acts = {
        'ال الشمسية': 'لعبة «الشمس والقمر»: بطاقات كلمات تُصنّف إلى لام تُنطق ولام لا تُنطق، مع قراءة جماعية سريعة.',
        'ال القمرية': 'قراءة كلمات بـ«ال» القمرية مع التصفيق عند نطق اللام.',
        'التنوين': 'سلّم التنوين: الكلمة نفسها بالضمة ثم بتنوين الضم، والطفل يميّز الصوت الإضافي «نْ».',
        'الشدّة': 'تمثيل الشدة بحرفين ملتصقين على السبورة، ثم قراءة أزواج كلمات (دَرَسَ / دَرَّسَ).',
        'المدود': 'مدّ الحركات بحركة اليد: يد ممدودة مع الألف والواو والياء.',
        'التاء المربوطة': 'قراءة الكلمة بالوقف والوصل (مَدْرَسَهْ / مَدْرَسَةٌ).',
        'الهمزة': 'لعبة «أين تجلس الهمزة؟» على السطر أو الواو أو الياء.',
        'الحروف المتشابهة': 'أزواج صوتية متقابلة (ض/ظ، س/ص) بالاستماع ثم الإشارة إلى البطاقة الصحيحة.',
        'الكلمات الطويلة': 'تقطيع الكلمة إلى مقاطع بالتصفيق ثم دمجها.',
      };
      return {
        summary: `${summary.name} يقرأ بدقة متوسطها ${summary.avgAccuracy}% وسرعة ${summary.avgWcpm} كلمة صحيحة في الدقيقة. ${top.length ? 'تتركز الأخطاء في: ' + top.join('، ') + '.' : 'لا توجد أنماط أخطاء واضحة بعد.'}`,
        strengths: [summary.avgComp >= 70 ? 'فهم قرائي جيد للنصوص' : 'مواظبة على التدريب', summary.trend >= 0 ? 'تحسن مستمر في الدقة' : 'رغبة في المحاولة'],
        needs: top.length ? top.map(t => 'تدريب موجّه على ' + t) : ['زيادة عدد جلسات القراءة'],
        plan: (top.length ? top : ['الكلمات الطويلة']).map(t => ({ title: 'نشاط: ' + t, how: acts[t] || 'تدريب قصير يومي.' })),
        homeTip: 'خصصوا 10 دقائق يومياً يقرأ فيها الطفل قصة من المنصة بصوت عالٍ، وامدحوا جهده لا النتيجة.',
        offline: true,
      };
    },
  };

  return { PROVIDERS, enabled, call, story, encourage, explainWord, teacherInsights, differentiate, parentReport, test, local, STORY_SYSTEM, LEVEL_RULES };
})();
