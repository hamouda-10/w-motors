const features = [
  [
    [32, 54, 'المقدّمة', 'l9', 'تحيط المصابيح بخطوط المقدّمة الحادّة. اقتصرت سلسلة لايكان على سبع سيارات فقط عالمياً.'],
    [53, 44, 'الأبواب', 'l4', 'يتحرك الباب بعكس اتجاه السير قبل أن يرتفع إلى أعلى بحركة درامية مميزة.'],
    [73, 52, 'الهيكل', 'l10', 'صيغ الهيكل يدوياً من ألياف الكربون ليحتضن محرّكاً وسطياً خلف المقصورة.']
  ],
  [
    [26, 46, 'الجناح', 'f8', 'تتوزع الأسطح الانسيابية بين الجناح الخلفي النشط والمؤخّرة الحادّة.'],
    [50, 41, 'المقصورة', 'f11', 'يحمل ظهر المقعد غلافاً مصنوعاً من ألياف الكربون مع مقصورة مصمّمة للسباقات.'],
    [69, 60, 'المكابح', 'f9', 'تُبرّد فتحات التهوية أقراص المكابح الخزفية المركّبة عند الكبح القاسي.']
  ]
];

const film = $('#ontrack');
const raceClock = $('#raceTime');
const zoom = $('#zoom');
const inquiry = $('#inquiry');
const inquiryForm = $('#inquiryForm');
const inquiryDone = $('#inquiryDone');
const splitView = $('#splitView');
const splitInput = $('.split input');

let racing = null;
let splitTween = null;
let lastModel = -1;
let galleryItems = [];
let galleryIndex = 0;

// Auto-trigger guards (re-arm when leaving each section)
let testAutoArmed = true;
let duelAutoArmed = true;
let splitPreviewDone = false;

// --- Lightbox Gallery (used by hero hotspots AND #design panels) ---
function showZoomItem(index) {
  if (!galleryItems.length) return;
  galleryIndex = (index + galleryItems.length) % galleryItems.length;
  const item = galleryItems[galleryIndex];
  const img = $('#zoom .zoom-media img');
  img.src = item.photo + '.webp';
  img.alt = item.label;
  $('#featureName').textContent = item.label;
  $('#featureDesc').textContent = item.caption;
  $('#zoomCount').textContent = `${galleryIndex + 1} / ${galleryItems.length}`;
  const showNav = galleryItems.length > 1;
  $('#zoomPrev').hidden = !showNav;
  $('#zoomNext').hidden = !showNav;
}

window.openGallery = function (items, startIndex = 0) {
  galleryItems = items;
  showZoomItem(startIndex);
  if (!zoom.open) zoom.showModal();
  if (!rm) {
    gsap.fromTo(zoom, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.36, ease: 'power3.out' });
  }
};

$('#dismiss').onclick = () => zoom.close();
$('#zoomPrev').onclick = () => showZoomItem(galleryIndex - 1);
$('#zoomNext').onclick = () => showZoomItem(galleryIndex + 1);
zoom.onclick = e => {
  if (e.target === zoom) zoom.close();
};
addEventListener('keydown', e => {
  if (!zoom.open) return;
  if (e.key === 'ArrowRight') showZoomItem(galleryIndex - 1);
  if (e.key === 'ArrowLeft') showZoomItem(galleryIndex + 1);
});

// --- Hero Hotspots & Video Sync ---
function syncHeroDetails(modelIndex) {
  if (lastModel === modelIndex) return;
  lastModel = modelIndex;

  if (film) {
    film.pause();
    film.src = cars[modelIndex].video;
    film.poster = cars[modelIndex].road + '.webp';
    film.load();
  }

  const box = $('#hotspots');
  box.replaceChildren();
  const list = features[modelIndex];
  list.forEach(([x, y, label, photo, caption], idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pin';
    b.style.left = x + '%';
    b.style.top = y + '%';
    b.setAttribute('aria-label', label);
    const span = document.createElement('span');
    span.textContent = label;
    b.append('+', span);
    b.onclick = () => {
      const items = list.map(([, , t, p, d]) => ({ photo: p, label: t, caption: d }));
      window.openGallery(items, idx);
    };
    box.append(b);
  });

  if (!rm) {
    gsap.fromTo(
      '.pin',
      { scale: 0, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(1.5)', stagger: 0.1, delay: 0.35 }
    );
  }
}

addEventListener('carchange', e => syncHeroDetails(e.detail.index));
syncHeroDetails(current);

// --- Auto-Switching Scroll Hero + Global Progress + Active Section Spy ---
const heroTrack = $('.hero-track');
const scrollBar = $('#scrollBar');
const topNav = $('#topNav');
const heroProgress = $('#heroProgress');
const navLinks = all('#topNav .nav-links a[data-section]');
const railLinks = all('#rail a[data-section]');
const sections = ['start', 'test', 'duel', 'design', 'gallery', 'vs', 'end'].map(id => document.getElementById(id)).filter(Boolean);

watchScroll(() => {
  const y = scrollY;
  const maxDoc = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  scrollBar.style.transform = `scaleX(${clamp(y / maxDoc)})`;
  topNav.classList.toggle('scrolled', y > 40);

  // Sticky hero track logic: scroll switches Lykan <-> Fenyr smoothly
  if (heroTrack) {
    const rect = heroTrack.getBoundingClientRect();
    const maxTrack = Math.max(1, heroTrack.offsetHeight - innerHeight);
    const p = clamp(-rect.top / maxTrack);

    if (heroProgress) {
      heroProgress.style.transform = `scaleX(${Math.max(0.08, p)})`;
    }

    if (!programmaticHeroScroll && rect.bottom > innerHeight * 0.25) {
      if (current === 0 && p >= 0.45) {
        choose(1, { source: 'scroll' });
      } else if (current === 1 && p <= 0.35) {
        choose(0, { source: 'scroll' });
      }
    }

    // Only animate exit zoom/fade AFTER finishing the hero track
    const exit = clamp((innerHeight - rect.bottom) / innerHeight);
    if (!rm) {
      $('.stage').style.transform = `translateY(${exit * 10}%) scale(${1 + exit * 0.14})`;
      $('.display').style.opacity = String(1 - clamp(exit * 1.85));
      $('#hotspots').style.opacity = String(1 - clamp(exit * 3));
      $('#hotspots').style.visibility = exit > 0.34 ? 'hidden' : 'visible';
    }
  }

  // Subtle parallax on marquee & gauge
  if (!rm) {
    const trackEl = $('.track');
    if (trackEl) {
      const tp = clamp(1 - trackEl.getBoundingClientRect().top / innerHeight);
      $('.track div').style.transform = `translateX(${-tp * 26}%)`;
    }
    const testTop = $('#test').getBoundingClientRect().top;
    $('.gauge').style.transform = `rotate(${-18 * clamp(testTop / innerHeight)}deg)`;
  }

  // Active nav & side rail highlight
  const probe = innerHeight * 0.42;
  let activeId = 'start';
  sections.forEach(sec => {
    const r = sec.getBoundingClientRect();
    if (r.top <= probe && r.bottom >= probe * 0.5) {
      activeId = sec.id;
    }
  });
  navLinks.forEach(a => a.classList.toggle('active', a.dataset.section === activeId));
  railLinks.forEach(a => a.classList.toggle('active', a.dataset.section === activeId));
});

// --- Duel Race Comparison (Auto-starts when scrolled into view) ---
function updateDuel(t) {
  raceClock.value = t;
  $('.transport strong').textContent = t.toFixed(2) + ' s';

  all('.lane').forEach((el, i) => {
    const c = cars[i];
    const p = clamp(t / c.t);
    const carImg = el.querySelector('img');
    const maxMove = Math.max(0, el.offsetWidth - carImg.offsetWidth - 14);
    carImg.style.transform = `translate3d(${-p * maxMove}px, 0, 0)${i ? ' scaleX(-1)' : ''}`;
    el.style.setProperty('--p', p);

    const spdEl = el.querySelector('.lane-spd');
    if (spdEl) spdEl.textContent = `${Math.round(p * 100)} كم/س`;

    const badge = el.querySelector('b');
    const done = p >= 1;
    el.classList.toggle('finished', done);
    if (done) {
      badge.textContent = i === 1 ? 'المركز الأول • 2.80 s' : '١٠٠ كم/س • 2.90 s';
    } else {
      badge.textContent = (c.t - t).toFixed(2) + ' s';
    }
  });

  const status = $('#duelStatus');
  if (status) {
    if (t >= 2.89) {
      status.textContent = 'انتهى السباق: فينير وصلت إلى 100 كم/س قبل لايكان بـ 0.10 ثانية';
    } else if (t >= 2.8) {
      status.textContent = 'فينير عبرت خط 100 كم/س أولاً! لايكان على بُعد أجزاء من الثانية';
    } else if (t > 0) {
      status.textContent = 'السباق جارٍ — راقب تقدّم الطرازين نحو 100 كم/س';
    } else {
      status.textContent = 'ينطلق تلقائياً عند الوصول إلى القسم';
    }
  }
}

function stopDuel(label = 'شغّل المقارنة') {
  racing?.kill();
  racing = null;
  $('#duelGo').textContent = label;
}

function startDuel(autoTriggered = false) {
  stopDuel('إيقاف مؤقت');
  const startVal = Number(raceClock.value) >= 2.89 ? 0 : Number(raceClock.value);
  const clock = { t: startVal };

  if (rm) {
    updateDuel(2.9);
    stopDuel('أعد السباق');
    return;
  }

  if (autoTriggered && startVal === 0) {
    $('#duelStatus').textContent = 'انطلق السباق تلقائياً — مقارنة 0 ← 100 كم/س';
  }

  racing = gsap.to(clock, {
    t: 2.9,
    duration: Math.max(0.05, 2.9 - clock.t),
    ease: 'none',
    onUpdate: () => updateDuel(clock.t),
    onComplete: () => {
      updateDuel(2.9);
      stopDuel('أعد السباق');
    }
  });
}

raceClock.oninput = () => {
  stopDuel('متابعة السباق');
  updateDuel(Number(raceClock.value));
};

$('#duelGo').onclick = () => {
  if (racing) {
    stopDuel('متابعة السباق');
    return;
  }
  startDuel(false);
};

addEventListener('resize', () => updateDuel(Number(raceClock.value)));
updateDuel(0);

// --- Split Comparison Slider + Preset Buttons ---
function setSplitPos(val) {
  const num = clamp(Number(val), 1, 99);
  splitView.style.setProperty('--pos', num + '%');
  splitInput.value = String(Math.round(num));
  all('.split-presets button').forEach(btn => {
    btn.classList.toggle('active', Math.abs(Number(btn.dataset.split) - num) < 10);
  });
}

function cancelSplitPreview() {
  if (splitTween) {
    splitTween.kill();
    splitTween = null;
  }
}

splitInput.oninput = e => {
  cancelSplitPreview();
  setSplitPos(e.target.value);
};
splitInput.addEventListener('pointerdown', cancelSplitPreview, { passive: true });

all('.split-presets button').forEach(btn => {
  btn.onclick = () => {
    cancelSplitPreview();
    const target = Number(btn.dataset.split);
    const state = { v: Number(splitInput.value) };
    if (rm) {
      setSplitPos(target);
      return;
    }
    splitTween = gsap.to(state, {
      v: target,
      duration: 0.65,
      ease: 'power2.inOut',
      onUpdate: () => setSplitPos(state.v),
      onComplete: () => { splitTween = null; }
    });
  };
});

// --- IntersectionObservers for Auto-Running Experience ---
const testIO = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting && entry.intersectionRatio >= 0.28) {
      if (testAutoArmed) {
        testAutoArmed = false;
        runAcceleration(true);
      }
    } else if (!entry.isIntersecting) {
      testAutoArmed = true;
      if (timer) resetAcceleration('يعمل تلقائياً عند الوصول');
    }
  });
}, { threshold: [0, 0.28, 0.5] });
testIO.observe($('#test'));

const duelIO = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting && entry.intersectionRatio >= 0.28) {
      if (duelAutoArmed) {
        duelAutoArmed = false;
        raceClock.value = '0';
        updateDuel(0);
        startDuel(true);
      }
    } else if (!entry.isIntersecting) {
      duelAutoArmed = true;
      stopDuel('شغّل المقارنة');
    }
  });
}, { threshold: [0, 0.28, 0.5] });
duelIO.observe($('#duel'));

if (!rm) {
  const splitIO = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !splitPreviewDone) {
        splitPreviewDone = true;
        const state = { v: 50 };
        splitTween = gsap.timeline({ onComplete: () => { splitTween = null; } });
        splitTween
          .to(state, { v: 78, duration: 0.75, ease: 'power2.inOut', onUpdate: () => setSplitPos(state.v) })
          .to(state, { v: 22, duration: 1.0, ease: 'power2.inOut', onUpdate: () => setSplitPos(state.v) })
          .to(state, { v: 50, duration: 0.75, ease: 'power2.inOut', onUpdate: () => setSplitPos(state.v) });
        splitIO.disconnect();
      }
    });
  }, { threshold: 0.45 });
  splitIO.observe(splitView);

  reveal('#duel .compareHead, #duel .race, .highlights');
}

// --- Factory Inquiry Modal ---
function setInquiryModel(label) {
  $('#inquiryModel').value = label;
  all('.model-pick button').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.pick === label));
  });
}

all('[data-open-inquiry]').forEach(btn => {
  btn.onclick = () => {
    const defaultPick = current === 1 ? 'Fenyr SuperSport' : 'Lykan HyperSport';
    setInquiryModel(defaultPick);
    inquiryForm.hidden = false;
    inquiryDone.hidden = true;
    inquiry.showModal();
    if (!rm) {
      gsap.fromTo(inquiry, { opacity: 0, y: 20, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: 'power3.out' });
    }
  };
});

all('.model-pick button').forEach(btn => {
  btn.onclick = () => setInquiryModel(btn.dataset.pick);
});

$('#inquiryClose').onclick = () => inquiry.close();
inquiry.onclick = e => {
  if (e.target === inquiry) inquiry.close();
};

inquiryForm.onsubmit = e => {
  e.preventDefault();
  const data = new FormData(inquiryForm);
  const name = String(data.get('name') || '').trim();
  const model = String(data.get('model') || 'Lykan HyperSport');
  $('#inquirySummary').textContent = `شكراً لك يا ${name}. تم تسجيل استفسارك التجريبي عن طراز ${model} بنجاح.`;
  inquiryForm.hidden = true;
  inquiryDone.hidden = false;
};

$('#inquiryReset').onclick = () => {
  inquiryForm.reset();
  setInquiryModel(current === 1 ? 'Fenyr SuperSport' : 'Lykan HyperSport');
  inquiryForm.hidden = false;
  inquiryDone.hidden = true;
};
