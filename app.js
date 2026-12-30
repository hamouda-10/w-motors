const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const rm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (x, min = 0, max = 1) => Math.min(max, Math.max(min, x));

function watchScroll(fn) {
  let frame = 0;
  function update() {
    if (!frame) {
      frame = requestAnimationFrame(() => {
        frame = 0;
        fn();
      });
    }
  }
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
}

function swipe(el, cb) {
  let start = null;
  el.addEventListener('touchstart', e => {
    start = e.touches[0];
  }, { passive: true });
  el.addEventListener('touchend', e => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 55 && Math.abs(dx) > 1.35 * Math.abs(dy)) {
      cb(dx > 0 ? 1 : -1);
    }
    start = null;
  }, { passive: true });
}

function reveal(q) {
  if (rm) return;
  const io = new IntersectionObserver(es => {
    es.forEach(e => {
      if (e.isIntersecting) {
        gsap.from(e.target, {
          duration: 0.9,
          clipPath: 'inset(0 0 100% 0)',
          y: 26,
          ease: 'power3.out',
          clearProps: 'clipPath,transform'
        });
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  all(q).forEach(n => io.observe(n));
}

const cars = [
  {
    name: 'LYKAN',
    ar: 'لايكان هايبر سبورت',
    eyebrow: 'الإصدار الأول • 7 سيارات فقط عالمياً',
    photo: 'l14',
    road: 'l5',
    video: 'rush.mp4',
    videoRate: 0.38,
    t: 2.9,
    peakG: 0.98,
    fig: [780, 960, 395],
    story: 'سبع سيارات فقط من لايكان. يفتح الباب بعكس اتجاه السير ليرتفع فوق الهيكل المصنوع يدوياً من ألياف الكربون، بتصميم جريء صيغ في دبي.',
    highlights: [
      { value: '7 سيارات', text: 'إنتاج يدوي حصري محدود للغاية حول العالم.' },
      { value: '3.7L F6', text: 'محرّك بست أسطوانات متقابلة مع شاحنَي توربو بقوة 780 حصان.' },
      { value: 'Dihedral', text: 'أبواب خلفية المفصل ترتفع عكس اتجاه السير لإبراز المقصورة.' }
    ],
    shots: [
      ['l4', 'الأبواب العكسية', 'ترتفع الأبواب بعكس اتجاه السير بحركة درامية تكشف عن المقصورة المصنوعة يدوياً.'],
      ['l11', 'الفتح الكامل', 'مشهد جانبي يُظهر الأبواب وغطاءَي المقدّمة والمحرّك مفتوحة لاستعراض الهندسة الداخلية.'],
      ['l12', 'المصابيح الحادّة', 'توقيع ضوئي هجومي يعكس لغة التصميم الهندسية للواجهة الأمامية.'],
      ['l10', 'الهيكل الكربوني', 'ألواح مصنوعة يدوياً من ألياف الكربون الخفيفة تحتضن المحرّك الوسطي.'],
      ['l6', 'المقدّمة', 'فتحات هواء واسعة ومصدّ أمامي منحوت لتبريد المكابح وتعزيز الثبات.'],
      ['l13', 'الخط الجانبي', 'توزيع متوازن للانسيابية الهوائية من الأنف وحتى المشتّت الخلفي.']
    ]
  },
  {
    name: 'FENYR',
    ar: 'فينير سوبر سبورت',
    eyebrow: 'الجيل الثاني • سرعة قصوى 400 كم/ساعة',
    photo: 'f5',
    road: 'f16',
    video: 'desert.mp4',
    videoRate: 1.17,
    t: 2.8,
    peakG: 1.01,
    fig: [800, 980, 400],
    story: 'ينساب الهواء بين زوايا هيكل فينير المصنوع من ألياف الكربون والغرافين. خلف المقصورة محرك بست أسطوانات متقابلة وشاحنَي توربو يصل إلى 400 كم/س.',
    highlights: [
      { value: '400 كم/س', text: 'أعلى سرعة قصوى مع تسارع 0–100 كم/س في 2.8 ثانية فقط.' },
      { value: 'كربون + غرافين', text: 'هيكل مركّب فائق الخفّة والصلابة لتحسين الثبات عند السرعات العالية.' },
      { value: '800 حصان', text: 'محرّك 3.8 لتر توربو مزدوج مع عزم يبلغ 980 نيوتن متر.' }
    ],
    shots: [
      ['f7', 'حضور الاستوديو', 'زاوية أمامية منخفضة تبرز حواف الكربون الداكن والمكابح الصفراء.'],
      ['f4', 'الهيكل الانسيابي', 'قنوات هوائية عميقة توجّه الهواء حول الجوانب وتزيد من قوة الكبح الهوائي.'],
      ['f9', 'المكابح الخزفية', 'فتحات تهوية مخصّصة لتبريد أقراص المكابح الخزفية المركّبة أثناء الأداء القاسي.'],
      ['f11', 'المقصورة الرياضية', 'مقاعد حاضنة بغلاف خلفي من ألياف الكربون وتطريز هندسي دقيق.'],
      ['f12', 'شاشة الراكب', 'لوحة رقمية مدمجة في ألكانتارا زرقاء تعرض السرعة والتعشيق للراكب.'],
      ['f10', 'لوحة الرقم والتعليق', 'لوحة تعريف معدنية محفورة بجانب نظام التعليق المكشوف خلف الزجاج.'],
      ['f8', 'الجناح الخلفي', 'أسطح انسيابية حادّة مع جناح نشط يثبّت المؤخرة عند السرعات القصوى.'],
      ['f3', 'المقدّمة الهجومية', 'خطوط هندسية متقاطعة تعكس القوة والرشاقة في آنٍ واحد.']
    ]
  }
];

let current = -1;
let timer = null;
let programmaticHeroScroll = false;
let heroLockTimer = null;

function drawGauge(p) {
  const c = cars[current] || cars[0];
  const speed = Math.round(p * 100);
  $('#speed').textContent = speed;
  $('output').textContent = (p * c.t).toFixed(2) + ' s';
  $('#line').setAttribute('stroke-dashoffset', 100 - p * 100);

  const gear = p < 0.01 ? 'N' : p < 0.42 ? '1' : p < 0.78 ? '2' : '3';
  const gForce = p < 0.01 ? 0 : Math.min(c.peakG, Math.sin(clamp(p) * Math.PI * 0.85) * c.peakG * 1.06);
  const gearEl = $('#gearOut');
  const gEl = $('#gOut');
  if (gearEl) gearEl.textContent = gear;
  if (gEl) gEl.textContent = gForce.toFixed(2) + ' g';
}

function stopTrackVideo() {
  const film = $('#ontrack');
  if (film) {
    film.pause();
  }
  $('#test').classList.remove('going');
}

function resetAcceleration(statusText = 'يعمل تلقائياً عند الوصول') {
  timer?.kill();
  timer = null;
  drawGauge(0);
  stopTrackVideo();
  gsap.set('.road', { scale: 1, xPercent: 0 });
  $('#run').textContent = 'ابدأ التجربة';
  const st = $('#testStatus');
  if (st) st.textContent = statusText;
}

function runAcceleration(autoTriggered = false) {
  const c = cars[current];
  if (!c) return;
  timer?.kill();
  timer = null;
  drawGauge(0);

  const runBtn = $('#run');
  const st = $('#testStatus');
  runBtn.textContent = 'إيقاف التجربة';
  if (st) {
    st.textContent = autoTriggered ? 'يعمل الآن تلقائياً • 0 ← 100 كم/س' : 'جاري التسارع • 0 ← 100 كم/س';
  }

  const film = $('#ontrack');
  if (film && !rm) {
    film.currentTime = 0;
    film.playbackRate = c.videoRate;
    film.play().then(() => {
      if (timer) $('#test').classList.add('going');
    }).catch(() => {});
  }

  if (rm) {
    drawGauge(1);
    runBtn.textContent = 'جرّب مرّة أخرى';
    if (st) st.textContent = `مكتمل • ${c.t.toFixed(2)} ثانية`;
    return;
  }

  const state = { p: 0 };
  timer = gsap.timeline({
    onComplete: () => {
      timer = null;
      drawGauge(1);
      runBtn.textContent = 'جرّب مرّة أخرى';
      if (st) st.textContent = `اكتمل التسارع • ${c.t.toFixed(2)} ثانية`;
    }
  });
  timer.to(state, {
    p: 1,
    duration: c.t,
    ease: 'none',
    onUpdate: () => drawGauge(state.p)
  });
  timer.fromTo('.road', { scale: 1, xPercent: 0 }, {
    scale: 1.4,
    xPercent: -5,
    duration: c.t,
    ease: 'power2.in'
  }, 0);
}

function scrollToHeroCar(n) {
  const track = $('.hero-track');
  if (!track) return;
  const maxScroll = Math.max(1, track.offsetHeight - innerHeight);
  const top = track.offsetTop + maxScroll * (n === 0 ? 0.05 : 0.72);
  programmaticHeroScroll = true;
  clearTimeout(heroLockTimer);
  scrollTo({ top, behavior: rm ? 'auto' : 'smooth' });
  heroLockTimer = setTimeout(() => {
    programmaticHeroScroll = false;
  }, 750);
}

function renderHighlights(c) {
  const box = $('#highlights');
  if (!box) return;
  box.replaceChildren();
  c.highlights.forEach(({ value, text }) => {
    const card = document.createElement('div');
    card.className = 'highlight-card';
    const strong = document.createElement('strong');
    strong.textContent = value;
    const span = document.createElement('span');
    span.textContent = text;
    card.append(strong, span);
    box.append(card);
  });
}

function renderPanels(c) {
  const box = $('#panels');
  if (!box) return;
  box.replaceChildren();
  const buttons = [];

  c.shots.forEach(([imgName, title, caption], idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-pressed', String(idx === 0));

    const img = document.createElement('img');
    img.className = 'full';
    img.loading = 'lazy';
    img.src = imgName + '.webp';
    img.alt = title;

    const cap = document.createElement('div');
    cap.className = 'panel-cap';
    const label = document.createElement('b');
    label.textContent = title;
    const zoomTag = document.createElement('span');
    zoomTag.className = 'panel-zoom';
    zoomTag.textContent = 'تكبير';
    cap.append(label, zoomTag);

    btn.append(img, cap);

    const activate = () => {
      buttons.forEach(x => x.setAttribute('aria-pressed', String(x === btn)));
    };
    const openLightbox = () => {
      if (typeof window.openGallery === 'function') {
        const items = c.shots.map(([p, t, d]) => ({ photo: p, label: t, caption: d }));
        window.openGallery(items, idx);
      }
    };
    zoomTag.onclick = e => {
      e.stopPropagation();
      activate();
      openLightbox();
    };
    btn.onfocus = activate;
    btn.onpointerenter = e => {
      if (e.pointerType === 'mouse') activate();
    };
    btn.onclick = () => {
      const alreadyOpen = btn.getAttribute('aria-pressed') === 'true';
      activate();
      if (alreadyOpen) openLightbox();
    };

    buttons.push(btn);
    box.append(btn);
  });
}

function choose(n, opts = {}) {
  const next = clamp(n, 0, cars.length - 1);
  if (next === current) return;
  current = next;
  const c = cars[next];

  document.body.classList.toggle('ice', next === 1);
  all('[data-car]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.car) === next));
  });

  const cue = $('#cueLabel');
  if (cue) {
    cue.textContent = next === 0 ? 'مرّر للتبديل إلى فينير' : 'مرّر للانطلاق إلى عدّاد التسارع';
  }

  $('h1').textContent = c.name;
  $('.display p').textContent = c.ar;
  $('#heroBgLykan')?.classList.toggle('active', next === 0);
  $('#heroBgFenyr')?.classList.toggle('active', next === 1);
  $('.road').src = c.road + '.webp';
  $('#detail').textContent = c.story;
  $('#accel').textContent = `${c.ar} تصل إلى 100 كم/ساعة في ${c.t.toFixed(1)} ثانية.`;
  $('#factoryOut').textContent = c.t.toFixed(2) + ' s';

  resetAcceleration(opts.autoRunTest ? 'يعمل الآن تلقائياً' : 'يعمل تلقائياً عند الوصول');

  all('[data-fig]').forEach((b, i) => {
    b.textContent = c.fig[i];
    if (!rm) {
      gsap.from(b, {
        textContent: 0,
        snap: { textContent: 1 },
        duration: 0.9,
        overwrite: true,
        ease: 'power2.out'
      });
    }
  });

  renderHighlights(c);
  renderPanels(c);

  if (!rm) {
    gsap.fromTo(
      '.speedlines',
      { xPercent: next ? -65 : 65, opacity: 0.38 },
      { xPercent: next ? 65 : -65, opacity: 0, duration: 0.72, ease: 'power2.out', overwrite: true }
    );
    gsap.fromTo(
      '.display .title-wrap, .display .subtitle-row',
      { y: 18, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.68, stagger: 0.07, ease: 'power3.out', overwrite: true }
    );
    gsap.fromTo(
      '.title-laser',
      { scaleX: 0.25, opacity: 0.3 },
      { scaleX: 1, opacity: 1, duration: 0.65, ease: 'power2.out', overwrite: true }
    );
  }

  dispatchEvent(new CustomEvent('carchange', { detail: { index: next, source: opts.source || 'manual' } }));

  if (opts.scrollHero) {
    scrollToHeroCar(next);
  }
  if (opts.autoRunTest) {
    runAcceleration(true);
  }
}

// Wire all model switchers across hero, #test, and #design
all('.choose [data-car]').forEach(btn => {
  btn.onclick = () => {
    const idx = Number(btn.dataset.car);
    choose(idx, { source: 'hero-btn', scrollHero: true });
  };
});
all('#test [data-car]').forEach(btn => {
  btn.onclick = () => {
    const idx = Number(btn.dataset.car);
    if (idx === current) {
      runAcceleration(false);
    } else {
      choose(idx, { source: 'test-btn', autoRunTest: true });
    }
  };
});
all('#design [data-car]').forEach(btn => {
  btn.onclick = () => {
    choose(Number(btn.dataset.car), { source: 'design-btn' });
  };
});

// Swipe gesture on hero
swipe($('.hero'), () => {
  choose(1 - current, { source: 'swipe', scrollHero: true });
});

// Manual run/stop button for acceleration gauge
$('#run').onclick = () => {
  if (timer) {
    resetAcceleration('تم الإيقاف مؤقتاً');
    return;
  }
  runAcceleration(false);
};

// Initial model boot
choose(0, { source: 'init' });

// Intro animations
if (!rm) {
  reveal('.head h2, #vs h2, #end h2');
  gsap.from('#topNav .nav-links a', { y: -18, opacity: 0, duration: 0.55, stagger: 0.05, ease: 'power3.out' });
}
