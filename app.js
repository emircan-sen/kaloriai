(() => {
  const {
    CATEGORIES,
    MEAL_TYPES,
    ACTIVITY_LEVELS,
    GOAL_TYPES,
    FOODS,
    calcExercise,
    scaleResult,
    calculateGoals,
    inspectCanvasColors,
    Gemini
  } = window.KaloriData;

  const STORAGE = {
    MEALS: 'kaloriai_meals_v1',
    GOALS: 'kaloriai_goals_v1',
    WATER: 'kaloriai_water_v1',
    API_KEY: 'kaloriai_api_key_v1',
    MODEL: 'kaloriai_model_v1',
    IOS_TIP_DISMISSED: 'kaloriai_ios_tip_v1'
  };

  function todayKey(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // Storage quota fallback: strip oldest thumbnails if needed
      if (key === STORAGE.MEALS && Array.isArray(val)) {
        const trimmed = val.map((m, idx) => (idx > 12 ? { ...m, photoDataUrl: null } : m));
        try { localStorage.setItem(key, JSON.stringify(trimmed)); } catch {}
      }
    }
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmtNum(v) {
    const n = Number(v) || 0;
    return Number.isInteger(n) ? String(n) : n.toFixed(1).replace('.', ',');
  }

  function defaultMealTypeNow() {
    const h = new Date().getHours();
    if (h >= 5 && h <= 10) return 'KAHVALTI';
    if (h >= 11 && h <= 15) return 'OGLE';
    if (h >= 16 && h <= 21) return 'AKSAM';
    return 'ARA_OGUN';
  }

  const state = {
    tab: 'dashboard',
    meals: loadJson(STORAGE.MEALS, []),
    goals: loadJson(STORAGE.GOALS, {
      calories: 2100,
      protein: 135,
      carbs: 225,
      fat: 70,
      waterGlasses: 8,
      weightKg: 72,
      heightCm: 175,
      age: 24,
      isMale: true,
      activityId: 'MODERATE',
      goalId: 'MAINTAIN'
    }),
    waterMap: loadJson(STORAGE.WATER, {}),
    apiKey: localStorage.getItem(STORAGE.API_KEY) || '',
    model: localStorage.getItem(STORAGE.MODEL) || 'auto',
    iosTipDismissed: localStorage.getItem(STORAGE.IOS_TIP_DISMISSED) === '1',

    // Photo & Text Analysis state
    photoDataUrl: null,
    photoBase64: null,
    photoThumbUrl: null,
    visualInspection: null,
    userNote: '',
    dashSearchQuery: '',
    searchQuery: '',
    selectedCategory: 'Tümü',
    isAnalyzingAi: false,
    isAnalyzingText: false,
    aiError: null,
    textAiError: null,

    // Detail Sheet state
    detail: null, // { baseResult, photoUrl, isAlreadySaved, portionMult, mealTypeId }

    // Settings transient state
    showApiKey: false,
    isTestingKey: false,
    keyTestResult: null,
    goalsSavedMsg: false
  };

  const mainEl = document.getElementById('mainContent');
  const detailEl = document.getElementById('detailOverlay');
  const bottomNav = document.getElementById('bottomNav');
  const cameraInput = document.getElementById('cameraInput');
  const galleryInput = document.getElementById('galleryInput');
  const customModal = document.getElementById('customModal');
  const toastEl = document.getElementById('toast');

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2800);
  }

  function isIosSafariNotStandalone() {
    const ua = navigator.userAgent || '';
    const isIos = /iPhone|iPad|iPod/i.test(ua);
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    return isIos && !isStandalone && !state.iosTipDismissed;
  }

  function getWaterToday() {
    return state.waterMap[todayKey()] || 0;
  }

  function setWaterToday(val) {
    state.waterMap[todayKey()] = Math.max(0, Math.min(20, val));
    saveJson(STORAGE.WATER, state.waterMap);
    render();
  }

  function calculateStreak() {
    const dates = new Set(state.meals.map((m) => m.dateKey));
    if (dates.size === 0) return 0;
    const d = new Date();
    if (!dates.has(todayKey(d))) d.setDate(d.getDate() - 1);
    let streak = 0;
    while (dates.has(todayKey(d))) {
      streak++;
      d.setDate(d.getDate() - 1);
    }
    return streak;
  }

  function buildLast7Days() {
    const days = [];
    const byDate = {};
    state.meals.forEach((m) => {
      if (!byDate[m.dateKey]) byDate[m.dateKey] = [];
      byDate[m.dateKey].push(m);
    });
    const dayNames = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date();
      d.setDate(d.getDate() - offset);
      const key = todayKey(d);
      const list = byDate[key] || [];
      days.push({
        dateKey: key,
        label: offset === 0 ? 'Bugün' : dayNames[d.getDay()],
        calories: list.reduce((s, x) => s + (x.result.calories || 0), 0),
        protein: list.reduce((s, x) => s + (x.result.protein || 0), 0)
      });
    }
    return days;
  }

  // Image handling via Canvas (works seamlessly on iPhone HEIC/JPEG & Android)
  function processImageFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = async () => {
        // Fast 640px canvas for AI upload (~4x smaller & much faster over mobile data)
        const maxDim = 640;
        const scale = Math.min(maxDim / img.width, maxDim / img.height, 1);
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.72);

        // Compact 320px thumbnail for localStorage persistence
        const tScale = Math.min(320 / img.width, 320 / img.height, 1);
        const tc = document.createElement('canvas');
        tc.width = Math.max(1, Math.round(img.width * tScale));
        tc.height = Math.max(1, Math.round(img.height * tScale));
        tc.getContext('2d').drawImage(img, 0, 0, tc.width, tc.height);
        const thumbUrl = tc.toDataURL('image/jpeg', 0.72);

        state.tab = 'analyze';
        state.photoDataUrl = dataUrl;
        state.photoBase64 = dataUrl.split(',')[1];
        state.photoThumbUrl = thumbUrl;
        state.visualInspection = inspectCanvasColors(canvas);
        state.aiError = null;
        render();

        if (state.apiKey.trim()) {
          await runGeminiPhotoAnalysis();
        }
      };
      img.onerror = () => showToast('Fotoğraf okunamadı, lütfen başka bir görsel dene.');
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  async function runGeminiPhotoAnalysis() {
    if (!state.photoBase64 || !state.apiKey.trim()) return;
    state.isAnalyzingAi = true;
    state.aiError = null;
    render();

    const res = await Gemini.analyzePhoto(
      state.photoBase64,
      state.apiKey,
      state.model,
      state.userNote
    );

    state.isAnalyzingAi = false;
    if (res.ok) {
      openDetailSheet(res.result, state.photoDataUrl, false, defaultMealTypeNow());
    } else {
      state.aiError = res.error;
      render();
    }
  }

  async function runGeminiTextAnalysis(rawQuery) {
    const query = (rawQuery || '').trim();
    if (!query) return;
    if (!state.apiKey.trim()) {
      showToast('Yazarak AI analiz için Ayarlar\'dan ücretsiz Gemini anahtarı ekle.');
      switchTab('settings');
      return;
    }
    state.isAnalyzingText = true;
    state.textAiError = null;
    updateSearchResultsUI();

    const res = await Gemini.analyzeText(query, state.apiKey, state.model);
    state.isAnalyzingText = false;

    if (res.ok) {
      state.textAiError = null;
      updateSearchResultsUI();
      openDetailSheet(res.result, null, false, defaultMealTypeNow());
    } else {
      state.textAiError = res.error;
      updateSearchResultsUI();
    }
  }

  function matchLocalFoods(query, category = 'Tümü') {
    const q = (query || '').trim().toLowerCase();
    return FOODS.filter((f) => {
      const catOk = category === 'Tümü' || f.result.category === category;
      const qOk = !q ||
        f.result.dishName.toLowerCase().includes(q) ||
        f.result.category.toLowerCase().includes(q) ||
        f.keywords.some((k) => k.toLowerCase().includes(q));
      return catOk && qOk;
    });
  }

  function renderTextAiPromptCard(query) {
    const q = (query || '').trim();
    if (q.length < 2) return '';
    const hasKey = Boolean(state.apiKey.trim());
    return `
      <button class="ai-text-card" data-run-text-ai="${esc(q)}" type="button" ${state.isAnalyzingText ? 'disabled' : ''}>
        <div class="ai-text-icon">${state.isAnalyzingText ? '<span class="spinner"></span>' : '✨'}</div>
        <div class="ai-text-body">
          <strong>${state.isAnalyzingText ? `"${esc(q)}" hesaplanıyor...` : `"${esc(q)}" için Yapay Zeka ile Hesapla`}</strong>
          <small>${hasKey ? 'Kalori, protein, vitamin ve diyetisyen yorumunu ~2 saniyede çıkar' : 'Ücretsiz Gemini anahtarı ekle, yazdığın her yemeği otomatik hesaplasın'}</small>
        </div>
        <span class="ai-text-arrow">→</span>
      </button>
      ${state.textAiError ? `
        <div class="info-banner error" style="margin-top:8px">
          <span>⚠️</span>
          <div>${esc(state.textAiError)}</div>
        </div>
      ` : ''}
    `;
  }

  function renderFoodRowHtml(f) {
    const r = f.result;
    return `
      <div class="food-row" data-food-id="${esc(f.id)}">
        <div class="food-emoji">${r.emoji}</div>
        <div class="food-info">
          <strong>${esc(r.dishName)}</strong>
          <small>${esc(r.portionDescription)} · P:${Math.round(r.protein)}g K:${Math.round(r.carbs)}g Y:${Math.round(r.fat)}g</small>
        </div>
        <div class="food-kcal">
          <strong>${r.calories} kcal</strong>
          <small style="color:${r.healthScore >= 8 ? 'var(--emerald-light)' : 'var(--carbs)'}">★ ${r.healthScore.toFixed(1)}</small>
        </div>
      </div>
    `;
  }

  function bindFoodSearchResultEvents(container, useSelectedPhoto) {
    if (!container) return;
    container.querySelectorAll('[data-run-text-ai]').forEach((btn) => {
      btn.addEventListener('click', () => runGeminiTextAnalysis(btn.dataset.runTextAi));
    });
    container.querySelectorAll('[data-food-id]').forEach((row) => {
      row.addEventListener('click', () => {
        const found = FOODS.find((f) => f.id === row.dataset.foodId);
        if (!found) return;
        const result = {
          ...found.result,
          analysisSource: useSelectedPhoto && state.photoDataUrl ? 'Akıllı Görsel & Besin Analizi' : 'Besin Veritabanı'
        };
        openDetailSheet(result, useSelectedPhoto ? state.photoDataUrl : null, false, defaultMealTypeNow());
      });
    });
  }

  function updateSearchResultsUI() {
    const dashContainer = document.getElementById('dashSearchResults');
    if (dashContainer) {
      const q = state.dashSearchQuery.trim();
      if (!q) {
        dashContainer.innerHTML = '';
        dashContainer.classList.add('hidden');
      } else {
        const matches = matchLocalFoods(q).slice(0, 5);
        dashContainer.classList.remove('hidden');
        dashContainer.innerHTML = `
          ${renderTextAiPromptCard(q)}
          ${matches.map(renderFoodRowHtml).join('')}
        `;
        bindFoodSearchResultEvents(dashContainer, false);
      }
    }

    const analyzeContainer = document.getElementById('analyzeFoodList');
    if (analyzeContainer) {
      const q = state.searchQuery.trim();
      const list = (!q && state.selectedCategory === 'Tümü' && state.visualInspection)
        ? state.visualInspection.suggestions
        : matchLocalFoods(q, state.selectedCategory);
      analyzeContainer.innerHTML = `
        ${renderTextAiPromptCard(q)}
        ${list.map(renderFoodRowHtml).join('')}
        ${list.length === 0 && q.length >= 2 ? `
          <div style="text-align:center;color:var(--text-muted);font-size:12px;padding:6px 0">
            Hazır listede bulunamadı — yukarıdaki ✨ Yapay Zeka butonuna basarak anında hesaplatabilirsin!
          </div>
        ` : ''}
      `;
      bindFoodSearchResultEvents(analyzeContainer, true);
    }
  }

  function openDetailSheet(result, photoUrl, isAlreadySaved, mealTypeId) {
    state.detail = {
      baseResult: result,
      photoUrl: photoUrl || null,
      isAlreadySaved,
      portionMult: 1.0,
      mealTypeId: mealTypeId || defaultMealTypeNow()
    };
    renderDetail();
  }

  function closeDetailSheet() {
    state.detail = null;
    detailEl.classList.add('hidden');
    detailEl.innerHTML = '';
    document.body.style.overflow = '';
  }

  function saveMealFromDetail() {
    if (!state.detail) return;
    const scaled = scaleResult(state.detail.baseResult, state.detail.portionMult);
    const entry = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
      dateKey: todayKey(),
      mealTypeId: state.detail.mealTypeId,
      photoDataUrl: state.detail.photoUrl ? (state.photoThumbUrl || state.detail.photoUrl) : null,
      result: scaled
    };
    state.meals = [entry, ...state.meals];
    saveJson(STORAGE.MEALS, state.meals);

    closeDetailSheet();
    state.photoDataUrl = null;
    state.photoBase64 = null;
    state.photoThumbUrl = null;
    state.visualInspection = null;
    state.userNote = '';
    state.dashSearchQuery = '';
    state.searchQuery = '';
    state.aiError = null;
    state.textAiError = null;
    state.tab = 'dashboard';
    render();
    showToast(`${scaled.dishName} (${scaled.calories} kcal) günlüğe eklendi!`);
  }

  function deleteMeal(mealId) {
    state.meals = state.meals.filter((m) => m.id !== mealId);
    saveJson(STORAGE.MEALS, state.meals);
    render();
    showToast('Öğün silindi');
  }

  async function shareResult(result) {
    const ex = calcExercise(result.calories);
    const text = [
      `${result.emoji} ${result.dishName} (${result.portionDescription})`,
      '━━━━━━━━━━━━━━━',
      `🔥 Kalori: ${result.calories} kcal`,
      `💪 Protein: ${fmtNum(result.protein)} g`,
      `🌾 Karbonhidrat: ${fmtNum(result.carbs)} g`,
      `🥑 Yağ: ${fmtNum(result.fat)} g`,
      `🥬 Lif: ${fmtNum(result.fiber)} g | Şeker: ${fmtNum(result.sugar)} g`,
      `⭐ Sağlık Puanı: ${fmtNum(result.healthScore)} / 10`,
      `🚶 Yakmak için: ${ex.walking} dk yürüyüş veya ${ex.running} dk koşu`,
      '',
      `💡 ${result.nutritionistNote}`,
      '',
      'KaloriAI ile analiz edildi ✨'
    ].join('\n');

    if (navigator.share) {
      try {
        await navigator.share({ title: `${result.dishName} · KaloriAI`, text });
        return;
      } catch {}
    }
    try {
      await navigator.clipboard.writeText(text);
      showToast('Besin analizi panoya kopyalandı! WhatsApp\'a yapıştırabilirsin.');
    } catch {
      showToast('Paylaşım desteklenmiyor.');
    }
  }

  function renderMealCard(meal) {
    const r = meal.result;
    const mt = MEAL_TYPES.find((x) => x.id === meal.mealTypeId) || MEAL_TYPES[1];
    const time = new Date(meal.timestamp).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
    const thumbHtml = meal.photoDataUrl
      ? `<img class="meal-thumb" src="${meal.photoDataUrl}" alt="${esc(r.dishName)}" />`
      : `<div class="meal-thumb">${esc(r.emoji || '🍽️')}</div>`;

    return `
      <div class="meal-card" data-open-meal="${esc(meal.id)}">
        ${thumbHtml}
        <div class="meal-body">
          <div class="meal-meta">
            <span>${mt.emoji} ${mt.label} · ${time}</span>
            <span class="meal-score">★${Number(r.healthScore || 7).toFixed(1)}</span>
          </div>
          <div class="meal-name">${esc(r.dishName)}</div>
          <div class="mini-pills">
            <span class="mini-pill" style="background:rgba(56,189,248,0.14);color:var(--protein)">P ${Math.round(r.protein)}g</span>
            <span class="mini-pill" style="background:rgba(245,158,11,0.14);color:var(--carbs)">K ${Math.round(r.carbs)}g</span>
            <span class="mini-pill" style="background:rgba(251,113,133,0.14);color:var(--fat)">Y ${Math.round(r.fat)}g</span>
          </div>
        </div>
        <div class="meal-right">
          <div class="meal-kcal">${r.calories}</div>
          <div class="meal-kcal-u">kcal</div>
          <button class="del-btn" data-del-meal="${esc(meal.id)}" type="button" title="Sil">🗑</button>
        </div>
      </div>
    `;
  }

  function renderDashboard() {
    const tk = todayKey();
    const todayMeals = state.meals.filter((m) => m.dateKey === tk);
    const consumed = todayMeals.reduce((s, m) => s + m.result.calories, 0);
    const totalP = todayMeals.reduce((s, m) => s + m.result.protein, 0);
    const totalC = todayMeals.reduce((s, m) => s + m.result.carbs, 0);
    const totalF = todayMeals.reduce((s, m) => s + m.result.fat, 0);
    const g = state.goals;
    const isOver = consumed > g.calories;
    const remaining = g.calories - consumed;
    const streak = calculateStreak();
    const hasKey = Boolean(state.apiKey.trim());

    const dateLabel = new Date().toLocaleDateString('tr-TR', {
      day: 'numeric',
      month: 'long',
      weekday: 'long'
    });

    // Ring geometry (270 deg arc on r=78)
    const r = 78;
    const circ = 2 * Math.PI * r;
    const arcLen = circ * 0.75;
    const progress = Math.min(1, Math.max(0, consumed / Math.max(1, g.calories)));
    const dashOffset = arcLen * (1 - progress);

    const water = getWaterToday();
    const waterGoal = Math.max(1, g.waterGlasses || 8);
    const waterPct = Math.min(100, Math.round((water / waterGoal) * 100));

    const pPct = Math.min(100, Math.max(3, Math.round((totalP / Math.max(1, g.protein)) * 100)));
    const cPct = Math.min(100, Math.max(3, Math.round((totalC / Math.max(1, g.carbs)) * 100)));
    const fPct = Math.min(100, Math.max(3, Math.round((totalF / Math.max(1, g.fat)) * 100)));

    mainEl.innerHTML = `
      <header class="top-header">
        <div>
          <div class="brand-row">
            <h1 class="brand-title">Kalori<span>AI</span></h1>
            ${streak > 0 ? `<span class="streak-pill">🔥 ${streak} gün</span>` : ''}
          </div>
          <p class="date-sub">${dateLabel.charAt(0).toUpperCase() + dateLabel.slice(1)}</p>
        </div>
        <button id="aiHeaderBtn" class="ai-status-pill ${hasKey ? 'active' : ''}" type="button">
          ✨ ${hasKey ? 'AI Aktif' : 'AI Kur'}
        </button>
      </header>

      ${isIosSafariNotStandalone() ? `
        <div class="ios-banner">
          <div>📱 <strong>iPhone Uygulaması Olarak Ekle:</strong> Alttaki <strong>Paylaş (⬆)</strong> butonuna basıp <strong>"Ana Ekrana Ekle"</strong> seçersen tam ekran uygulama gibi açılır!</div>
          <button id="dismissIosTip" class="ios-banner-close" type="button">✕</button>
        </div>
      ` : ''}

      <section class="hero-card">
        <div class="ring-wrap">
          <svg class="ring-svg" viewBox="0 0 186 186">
            <defs>
              <linearGradient id="ringGradOk" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#059669" />
                <stop offset="60%" stop-color="#34D399" />
                <stop offset="100%" stop-color="#38BDF8" />
              </linearGradient>
              <linearGradient id="ringGradOver" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#F59E0B" />
                <stop offset="100%" stop-color="#EF4444" />
              </linearGradient>
            </defs>
            <circle cx="93" cy="93" r="${r}" fill="none" stroke="#202B3D" stroke-width="15"
              stroke-linecap="round" stroke-dasharray="${arcLen} ${circ}" />
            <circle cx="93" cy="93" r="${r}" fill="none"
              stroke="${isOver ? 'url(#ringGradOver)' : 'url(#ringGradOk)'}" stroke-width="15"
              stroke-linecap="round" stroke-dasharray="${arcLen} ${circ}" stroke-dashoffset="${dashOffset}"
              style="transition: stroke-dashoffset 0.7s cubic-bezier(0.22,1,0.36,1)" />
          </svg>
          <div class="ring-center">
            <span class="ring-label">${isOver ? 'Hedef Aşıldı' : 'Kalan Kalori'}</span>
            <span class="ring-val ${isOver ? 'over' : ''}">${isOver ? '+' + (consumed - g.calories) : remaining}</span>
            <span class="ring-unit">kcal</span>
            <span class="ring-sub">${consumed} / ${g.calories}</span>
          </div>
        </div>

        <div class="macro-grid">
          <div class="macro-box">
            <div class="macro-head"><span class="dot" style="background:var(--protein)"></span>Protein</div>
            <div class="macro-nums"><strong>${Math.round(totalP)}g</strong><span>/${g.protein}g</span></div>
            <div class="bar-track"><div class="bar-fill" style="width:${pPct}%;background:var(--protein)"></div></div>
          </div>
          <div class="macro-box">
            <div class="macro-head"><span class="dot" style="background:var(--carbs)"></span>Karb.</div>
            <div class="macro-nums"><strong>${Math.round(totalC)}g</strong><span>/${g.carbs}g</span></div>
            <div class="bar-track"><div class="bar-fill" style="width:${cPct}%;background:var(--carbs)"></div></div>
          </div>
          <div class="macro-box">
            <div class="macro-head"><span class="dot" style="background:var(--fat)"></span>Yağ</div>
            <div class="macro-nums"><strong>${Math.round(totalF)}g</strong><span>/${g.fat}g</span></div>
            <div class="bar-track"><div class="bar-fill" style="width:${fPct}%;background:var(--fat)"></div></div>
          </div>
        </div>
      </section>

      <section class="cta-card">
        <div class="cta-head">
          <div class="cta-icon-box">✨</div>
          <div>
            <h2>Yemeğini Fotoğrafla &amp; Analiz Et</h2>
            <p>Kalori, protein, vitamin, sağlık puanı ve egzersiz karşılığını saniyeler içinde gör.</p>
          </div>
        </div>
        <div class="btn-row">
          <button id="dashCameraBtn" class="btn btn-primary" type="button">📷 Fotoğraf Çek</button>
          <button id="dashGalleryBtn" class="btn btn-outline" type="button">🖼️ Galeriden At</button>
        </div>
        <div class="dash-search-wrap">
          <input id="dashFoodInput" class="dash-search-input" type="search" value="${esc(state.dashSearchQuery)}" placeholder="✍️ Veya yemek ismi yaz (örn. kıymalı börek, 2 yumurta...)" />
          <div id="dashSearchResults" class="dash-search-results ${state.dashSearchQuery.trim() ? '' : 'hidden'}"></div>
        </div>
      </section>

      <section class="card">
        <div class="water-top">
          <div class="water-info">
            <div class="water-badge">💧</div>
            <div>
              <h3>Su Takibi</h3>
              <p>${(water * 0.25).toFixed(2).replace('.', ',')} L / ${(waterGoal * 0.25).toFixed(2).replace('.', ',')} L (${water}/${waterGoal} bardak)</p>
            </div>
          </div>
          <div class="water-controls">
            <button id="waterMinus" class="circle-ctrl minus" type="button">−</button>
            <button id="waterPlus" class="circle-ctrl plus" type="button">+</button>
          </div>
        </div>
        <div class="bar-track" style="height:8px;margin-top:12px">
          <div class="bar-fill" style="width:${water > 0 ? Math.max(5, waterPct) : 0}%;background:linear-gradient(90deg,#0EA5E9,#22D3EE)"></div>
        </div>
      </section>

      <div class="section-head">
        <h3>Bugünün Öğünleri</h3>
        <span>${todayMeals.length} öğün</span>
      </div>

      ${todayMeals.length === 0 ? `
        <div class="card empty-state">
          <div class="big-emoji">📸🥗</div>
          <h4>Bugün henüz öğün eklemedin</h4>
          <p>Yukarıdan yemeğinin fotoğrafını çek veya galeriden at; kalori, protein ve tüm besin detaylarını hemen hesaplayalım!</p>
        </div>
      ` : todayMeals.map(renderMealCard).join('')}
    `;

    document.getElementById('aiHeaderBtn')?.addEventListener('click', () => switchTab('settings'));
    document.getElementById('dismissIosTip')?.addEventListener('click', () => {
      state.iosTipDismissed = true;
      localStorage.setItem(STORAGE.IOS_TIP_DISMISSED, '1');
      render();
    });
    document.getElementById('dashCameraBtn')?.addEventListener('click', () => cameraInput.click());
    document.getElementById('dashGalleryBtn')?.addEventListener('click', () => galleryInput.click());
    const dashInput = document.getElementById('dashFoodInput');
    dashInput?.addEventListener('input', (e) => {
      state.dashSearchQuery = e.target.value;
      state.textAiError = null;
      updateSearchResultsUI();
    });
    dashInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && state.dashSearchQuery.trim().length >= 2) {
        e.preventDefault();
        runGeminiTextAnalysis(state.dashSearchQuery);
      }
    });
    updateSearchResultsUI();
    document.getElementById('waterMinus')?.addEventListener('click', () => setWaterToday(getWaterToday() - 1));
    document.getElementById('waterPlus')?.addEventListener('click', () => setWaterToday(getWaterToday() + 1));
    bindMealCardEvents();
  }

  function renderAnalyze() {
    const hasKey = Boolean(state.apiKey.trim());
    const q = state.searchQuery.trim().toLowerCase();
    const list = (!q && state.selectedCategory === 'Tümü' && state.visualInspection)
      ? state.visualInspection.suggestions
      : FOODS.filter((f) => {
          const catOk = state.selectedCategory === 'Tümü' || f.result.category === state.selectedCategory;
          const qOk = !q || f.result.dishName.toLowerCase().includes(q) || f.keywords.some((k) => k.includes(q));
          return catOk && qOk;
        });

    mainEl.innerHTML = `
      <div>
        <h1 class="page-title">Yemek &amp; Fotoğraf Analizi</h1>
        <p class="page-sub">Fotoğraf yükle, yapay zeka veya akıllı veritabanıyla tüm besin değerlerini öğren.</p>
      </div>

      ${state.photoDataUrl ? `
        <section class="card form-stack" style="border-color:rgba(16,185,129,0.45)">
          <div class="photo-preview-box">
            <img src="${state.photoDataUrl}" alt="Seçilen yemek" />
            ${state.isAnalyzingAi ? `
              <div class="scan-overlay">
                <div class="scan-beam"></div>
                <div class="scan-pill"><span class="spinner"></span>Yapay zeka tabağı analiz ediyor...</div>
              </div>
            ` : `
              <button id="clearPhotoBtn" class="photo-close-btn" type="button" aria-label="Kaldır">✕</button>
            `}
          </div>

          <input id="noteInput" class="text-input" type="text" value="${esc(state.userNote)}" placeholder="İsteğe bağlı not: örn. '1.5 porsiyon, sossuz, ızgara'" />

          ${hasKey ? `
            <button id="runAiBtn" class="btn btn-primary btn-full" type="button" ${state.isAnalyzingAi ? 'disabled' : ''}>
              ✨ ${state.isAnalyzingAi ? 'Analiz Ediliyor...' : 'Yapay Zeka ile Fotoğrafı Analiz Et'}
            </button>
          ` : `
            <div id="setupAiHint" class="info-banner blue">
              <span style="font-size:18px">✨</span>
              <div>
                <strong>Otomatik AI Fotoğraf Tanıma (Ücretsiz)</strong><br/>
                Ayarlardan ücretsiz Gemini API anahtarı eklersen her yemeği ve paketli ürünü otomatik tanır. Şimdi aşağıdan hızlıca seçebilirsin!
              </div>
            </div>
          `}

          ${state.aiError ? `
            <div class="info-banner error">
              <span>⚠️</span>
              <div>${esc(state.aiError)}</div>
            </div>
          ` : ''}

          ${state.visualInspection ? `
            <div class="info-banner emerald">
              <span>ℹ️</span>
              <div>${esc(state.visualInspection.summary)}</div>
            </div>
          ` : ''}
        </section>
      ` : `
        <section class="card empty-state">
          <div style="width:62px;height:62px;border-radius:50%;background:var(--emerald-glow);margin:0 auto 12px;display:flex;align-items:center;justify-content:center;font-size:28px">📷</div>
          <h4 style="font-size:17px">Yemeğinin Fotoğrafını Yükle</h4>
          <p style="margin-bottom:16px">Tabağı veya paketli ürünü net gösteren bir fotoğraf çek veya galeriden seç</p>
          <div class="btn-row">
            <button id="anCameraBtn" class="btn btn-primary" type="button">📷 Kamera</button>
            <button id="anGalleryBtn" class="btn btn-outline" type="button">🖼️ Galeri</button>
          </div>
        </section>
      `}

      <div class="section-head">
        <h3>${state.photoDataUrl ? 'Görsele Göre Akıllı Öneriler' : 'Hızlı Besin Veritabanı'}</h3>
        <button id="openCustomBtn" class="link-btn" type="button">＋ Özel Ekle</button>
      </div>

      <input id="foodSearchInput" class="text-input" type="search" value="${esc(state.searchQuery)}" placeholder="✍️ Yemek ismi yaz veya ara (örn. 2 dilim börek, çiğ köfte...)" />

      <div class="chips-row">
        ${CATEGORIES.map((c) => `
          <button class="chip ${state.selectedCategory === c ? 'active' : ''}" data-cat="${esc(c)}" type="button">${esc(c)}</button>
        `).join('')}
      </div>

      <div id="analyzeFoodList" class="form-stack" style="gap:10px"></div>
    `;

    document.getElementById('anCameraBtn')?.addEventListener('click', () => cameraInput.click());
    document.getElementById('anGalleryBtn')?.addEventListener('click', () => galleryInput.click());
    document.getElementById('clearPhotoBtn')?.addEventListener('click', () => {
      state.photoDataUrl = null;
      state.photoBase64 = null;
      state.photoThumbUrl = null;
      state.visualInspection = null;
      state.aiError = null;
      render();
    });
    document.getElementById('noteInput')?.addEventListener('input', (e) => { state.userNote = e.target.value; });
    document.getElementById('runAiBtn')?.addEventListener('click', () => runGeminiPhotoAnalysis());
    document.getElementById('setupAiHint')?.addEventListener('click', () => switchTab('settings'));
    document.getElementById('openCustomBtn')?.addEventListener('click', () => customModal.classList.remove('hidden'));

    const searchInput = document.getElementById('foodSearchInput');
    searchInput?.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      state.textAiError = null;
      updateSearchResultsUI();
    });
    searchInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && state.searchQuery.trim().length >= 2) {
        e.preventDefault();
        runGeminiTextAnalysis(state.searchQuery);
      }
    });

    mainEl.querySelectorAll('[data-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedCategory = btn.dataset.cat;
        mainEl.querySelectorAll('[data-cat]').forEach((x) => x.classList.toggle('active', x.dataset.cat === state.selectedCategory));
        updateSearchResultsUI();
      });
    });

    updateSearchResultsUI();
  }

  function renderHistory() {
    const last7 = buildLast7Days();
    const activeDays = last7.filter((d) => d.calories > 0);
    const avgCal = activeDays.length ? Math.round(activeDays.reduce((s, d) => s + d.calories, 0) / activeDays.length) : 0;
    const avgPro = activeDays.length ? Math.round(activeDays.reduce((s, d) => s + d.protein, 0) / activeDays.length) : 0;
    const streak = calculateStreak();
    const goal = state.goals.calories;
    const maxVal = Math.max(goal * 1.15, ...last7.map((d) => d.calories * 1.15), 500);
    const goalBottomPct = Math.min(95, Math.max(5, Math.round((goal / maxVal) * 100)));

    const grouped = {};
    state.meals.forEach((m) => {
      if (!grouped[m.dateKey]) grouped[m.dateKey] = [];
      grouped[m.dateKey].push(m);
    });
    const sortedDates = Object.keys(grouped).sort().reverse();

    mainEl.innerHTML = `
      <div>
        <h1 class="page-title">İstatistik &amp; Geçmiş</h1>
        <p class="page-sub">Son 7 günlük kalori dengen ve kayıtlı tüm öğünlerin.</p>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card"><small>Günlük Ort.</small><strong style="color:var(--emerald-light)">${avgCal} kcal</strong></div>
        <div class="kpi-card"><small>Ort. Protein</small><strong style="color:var(--protein)">${avgPro}g</strong></div>
        <div class="kpi-card"><small>Aktif Seri</small><strong style="color:var(--carbs)">${streak} gün</strong></div>
      </div>

      <section class="card">
        <div class="section-head">
          <h3 style="font-size:15px">Son 7 Gün Kalori Grafiği</h3>
          <span style="color:var(--emerald-light)">Hedef: ${goal} kcal</span>
        </div>
        <div class="chart-bars-wrap">
          <div class="goal-dashed-line" style="bottom:${goalBottomPct}%"></div>
          ${last7.map((d, idx) => {
            const hPct = d.calories > 0 ? Math.max(6, Math.round((d.calories / maxVal) * 100)) : 3;
            const color = d.calories === 0
              ? '#202B3D'
              : d.calories > goal * 1.08
                ? 'var(--fat)'
                : idx === 6 ? 'var(--emerald-light)' : 'var(--emerald)';
            return `<div class="chart-col"><div class="chart-bar" style="height:${hPct}%;background:${color}"></div></div>`;
          }).join('')}
        </div>
        <div class="chart-labels">
          ${last7.map((d, idx) => `
            <div>
              <small class="${idx === 6 ? 'today-lbl' : ''}">${d.calories > 0 ? d.calories : '-'}</small>
              <span class="${idx === 6 ? 'today-lbl' : ''}">${d.label}</span>
            </div>
          `).join('')}
        </div>
      </section>

      ${sortedDates.length === 0 ? `
        <div class="card empty-state">
          <div class="big-emoji">📊</div>
          <h4>Henüz geçmiş kaydı yok</h4>
          <p>Öğün ekledikçe 7 günlük trendin ve ortalamaların burada otomatik oluşacak.</p>
        </div>
      ` : sortedDates.map((dk) => {
        const list = grouped[dk];
        const dayCal = list.reduce((s, m) => s + m.result.calories, 0);
        const dayPro = Math.round(list.reduce((s, m) => s + m.result.protein, 0));
        const [yy, mm, dd] = dk.split('-').map(Number);
        const pretty = new Date(yy, mm - 1, dd).toLocaleDateString('tr-TR', {
          day: 'numeric', month: 'long', year: 'numeric', weekday: 'long'
        });
        return `
          <div class="section-head" style="margin-top:4px">
            <h3 style="font-size:14px">${pretty}</h3>
            <span style="color:var(--emerald-light)">${dayCal} kcal · ${dayPro}g P</span>
          </div>
          ${list.map(renderMealCard).join('')}
        `;
      }).join('')}
    `;
    bindMealCardEvents();
  }

  function renderSettings() {
    const g = state.goals;
    mainEl.innerHTML = `
      <div>
        <h1 class="page-title">Hedefler &amp; Yapay Zeka</h1>
        <p class="page-sub">Gemini yapay zeka fotoğraf analizini aktifleştir ve kişisel hedeflerini hesapla.</p>
      </div>

      <section class="card form-stack" style="border-color:rgba(16,185,129,0.4)">
        <h3 style="margin:0;font-size:16px">✨ Gemini Yapay Zeka Fotoğraf Analizi</h3>
        <p style="margin:0;font-size:12px;color:var(--text-secondary);line-height:1.48">
          Ücretsiz Google Gemini API anahtarını girerek herhangi bir yemek veya paketli ürün fotoğrafından otomatik kalori, protein, karbonhidrat, yağ ve vitamin analizi yaptırabilirsin.
        </p>

        <a class="btn btn-outline-blue btn-full" href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" style="text-decoration:none">
          🔑 Ücretsiz API Anahtarı Al (aistudio.google.com) ↗
        </a>

        <div class="field-group">
          <span>Gemini API Anahtarı</span>
          <div style="display:flex;gap:8px">
            <input id="apiKeyInput" type="${state.showApiKey ? 'text' : 'password'}" value="${esc(state.apiKey)}" placeholder="AIzaSy..." />
            <button id="toggleKeyVis" class="btn btn-ghost" type="button" style="height:auto;padding:0 12px">${state.showApiKey ? '🙈' : '👁️'}</button>
          </div>
        </div>

        <div class="seg-row seg-2">
          <button class="seg-btn ${state.model === 'auto' ? 'active-soft' : ''}" data-model="auto" type="button">⚡ Ultra Hızlı (Önerilen)</button>
          <button class="seg-btn ${state.model === 'gemini-2.5-flash' ? 'active-soft' : ''}" data-model="gemini-2.5-flash" type="button">🎯 Gemini 2.5 Flash</button>
        </div>

        <button id="saveTestKeyBtn" class="btn btn-primary btn-full" type="button" ${state.isTestingKey ? 'disabled' : ''}>
          ${state.isTestingKey ? '⏳ Bağlantı Test Ediliyor...' : '✓ Kaydet ve Bağlantıyı Test Et'}
        </button>

        ${state.keyTestResult ? `
          <div class="info-banner ${state.keyTestResult.ok ? 'emerald' : 'error'}">
            <span>${state.keyTestResult.ok ? '✓' : '⚠️'}</span>
            <div>${esc(state.keyTestResult.message)}</div>
          </div>
        ` : ''}
      </section>

      <section class="card form-stack">
        <h3 style="margin:0;font-size:16px">🧮 Kişisel Kalori &amp; Makro Hesaplayıcı</h3>

        <div class="seg-row seg-2">
          <button class="seg-btn ${g.isMale ? 'active-blue' : ''}" data-gender="male" type="button">Erkek</button>
          <button class="seg-btn ${!g.isMale ? 'active-blue' : ''}" data-gender="female" type="button">Kadın</button>
        </div>

        <div class="grid-3">
          <label class="field-group"><span>Kilo (kg)</span><input id="inWeight" type="number" inputmode="numeric" value="${g.weightKg}" /></label>
          <label class="field-group"><span>Boy (cm)</span><input id="inHeight" type="number" inputmode="numeric" value="${g.heightCm}" /></label>
          <label class="field-group"><span>Yaş</span><input id="inAge" type="number" inputmode="numeric" value="${g.age}" /></label>
        </div>

        <span style="font-size:12px;color:var(--text-secondary);font-weight:700">Hedefin</span>
        <div class="seg-row seg-3">
          ${GOAL_TYPES.map((gt) => `
            <button class="seg-btn ${g.goalId === gt.id ? 'active-soft' : ''}" data-goal="${gt.id}" type="button">${gt.label}</button>
          `).join('')}
        </div>

        <span style="font-size:12px;color:var(--text-secondary);font-weight:700">Hareket Düzeyin</span>
        <div class="form-stack" style="gap:6px">
          ${ACTIVITY_LEVELS.map((act) => `
            <button class="activity-btn ${g.activityId === act.id ? 'active' : ''}" data-act="${act.id}" type="button">${act.label}</button>
          `).join('')}
        </div>

        <button id="calcGoalsBtn" class="btn btn-blue btn-full" type="button">Hedeflerimi Hesapla &amp; Güncelle</button>

        <div class="goal-summary-bar">
          <div><small>Kalori</small><strong style="color:var(--emerald-light)">${g.calories}</strong></div>
          <div><small>Protein</small><strong style="color:var(--protein)">${g.protein}g</strong></div>
          <div><small>Karb</small><strong style="color:var(--carbs)">${g.carbs}g</strong></div>
          <div><small>Yağ</small><strong style="color:var(--fat)">${g.fat}g</strong></div>
        </div>

        ${state.goalsSavedMsg ? `<div style="color:var(--emerald-light);font-size:12px;font-weight:700">✓ Günlük kalori, makro ve su hedeflerin güncellendi!</div>` : ''}
      </section>
    `;

    document.getElementById('toggleKeyVis')?.addEventListener('click', () => {
      state.apiKey = document.getElementById('apiKeyInput')?.value || '';
      state.showApiKey = !state.showApiKey;
      renderSettings();
    });

    mainEl.querySelectorAll('[data-model]').forEach((b) => {
      b.addEventListener('click', () => {
        state.apiKey = document.getElementById('apiKeyInput')?.value || '';
        state.model = b.dataset.model;
        localStorage.setItem(STORAGE.MODEL, state.model);
        renderSettings();
      });
    });

    document.getElementById('saveTestKeyBtn')?.addEventListener('click', async () => {
      state.apiKey = (document.getElementById('apiKeyInput')?.value || '').trim();
      localStorage.setItem(STORAGE.API_KEY, state.apiKey);
      localStorage.setItem(STORAGE.MODEL, state.model);
      if (!state.apiKey) {
        state.keyTestResult = { ok: true, message: 'API anahtarı temizlendi. Akıllı Hızlı Mod kullanıma hazır.' };
        renderSettings();
        return;
      }
      state.isTestingKey = true;
      state.keyTestResult = null;
      renderSettings();
      state.keyTestResult = await Gemini.testApiKey(state.apiKey);
      state.isTestingKey = false;
      renderSettings();
    });

    mainEl.querySelectorAll('[data-gender]').forEach((b) => {
      b.addEventListener('click', () => {
        state.goals.isMale = b.dataset.gender === 'male';
        renderSettings();
      });
    });
    mainEl.querySelectorAll('[data-goal]').forEach((b) => {
      b.addEventListener('click', () => {
        state.goals.goalId = b.dataset.goal;
        renderSettings();
      });
    });
    mainEl.querySelectorAll('[data-act]').forEach((b) => {
      b.addEventListener('click', () => {
        state.goals.activityId = b.dataset.act;
        renderSettings();
      });
    });

    document.getElementById('calcGoalsBtn')?.addEventListener('click', () => {
      const weightKg = Math.max(35, Math.min(220, Number(document.getElementById('inWeight')?.value) || 72));
      const heightCm = Math.max(130, Math.min(230, Number(document.getElementById('inHeight')?.value) || 175));
      const age = Math.max(14, Math.min(95, Number(document.getElementById('inAge')?.value) || 24));
      state.goals = calculateGoals({
        weightKg, heightCm, age,
        isMale: state.goals.isMale,
        activityId: state.goals.activityId,
        goalId: state.goals.goalId
      });
      saveJson(STORAGE.GOALS, state.goals);
      state.goalsSavedMsg = true;
      renderSettings();
      showToast('Günlük hedeflerin güncellendi!');
    });
  }

  function renderDetail() {
    if (!state.detail) return;
    const d = state.detail;
    const r = d.isAlreadySaved ? d.baseResult : scaleResult(d.baseResult, d.portionMult);
    const ex = calcExercise(r.calories);

    const pCal = Math.max(0, r.protein * 4);
    const cCal = Math.max(0, r.carbs * 4);
    const fCal = Math.max(0, r.fat * 9);
    const tot = Math.max(1, pCal + cCal + fCal);
    const pPct = Math.round((pCal / tot) * 100);
    const cPct = Math.round((cCal / tot) * 100);
    const fPct = Math.max(0, 100 - pPct - cPct);

    // SVG Donut (r=52, circ=326.7)
    const rad = 52;
    const circ = 2 * Math.PI * rad;
    const pLen = (pCal / tot) * circ;
    const cLen = (cCal / tot) * circ;
    const fLen = (fCal / tot) * circ;

    const score = Number(r.healthScore) || 7;
    const scoreBg = score >= 8 ? '#0A3B2C' : score >= 6 ? '#3B2E0A' : '#3E141C';
    const scoreFg = score >= 8 ? '#34D399' : score >= 6 ? '#FBBF24' : '#FB7185';
    const scoreLbl = score >= 8.5 ? 'Çok Sağlıklı' : score >= 7 ? 'Dengeli' : score >= 5.5 ? 'Orta' : 'Ödül Öğünü';
    const giColor = r.glycemicIndex === 'Düşük' ? 'var(--emerald-light)' : r.glycemicIndex === 'Orta' ? 'var(--carbs)' : 'var(--fat)';

    detailEl.innerHTML = `
      <div class="detail-inner">
        <div class="detail-hero">
          ${d.photoUrl
            ? `<img src="${d.photoUrl}" alt="${esc(r.dishName)}" />`
            : `<div class="detail-hero-fallback">${esc(r.emoji || '🍽️')}</div>`}
          <div class="detail-hero-fade"></div>
          <div class="detail-top-actions">
            <button id="detailBackBtn" class="circle-glass-btn" type="button" aria-label="Geri">←</button>
            <button id="detailShareBtn" class="circle-glass-btn" type="button" aria-label="Paylaş" style="color:var(--emerald-light)">↗</button>
          </div>
          <div class="detail-hero-title">
            <div class="badge-row">
              <span class="health-badge" style="background:${scoreBg};color:${scoreFg};border:1px solid ${scoreFg}66">★ ${score.toFixed(1)}/10 · ${scoreLbl}</span>
              <span class="source-badge">${esc(r.analysisSource || 'Akıllı Analiz')}</span>
            </div>
            <h2>${esc(r.emoji || '🍽️')} ${esc(r.dishName)}</h2>
            <p>${esc(r.portionDescription)} · ${esc(r.category)}</p>
          </div>
        </div>

        <div class="detail-sections">
          ${!d.isAlreadySaved ? `
            <section class="card form-stack">
              <strong style="font-size:13px">Porsiyon Büyüklüğünü Ayarla</strong>
              <div class="seg-row seg-5">
                ${[[0.5,'Yarım'],[0.75,'0.75x'],[1,'1 Pors.'],[1.5,'1.5x'],[2,'2x']].map(([m, l]) => `
                  <button class="seg-btn ${Math.abs(d.portionMult - m) < 0.01 ? 'active' : ''}" data-mult="${m}" type="button">${l}</button>
                `).join('')}
              </div>
              <strong style="font-size:13px;margin-top:4px">Öğün Zamanı</strong>
              <div class="seg-row seg-4">
                ${MEAL_TYPES.map((mt) => `
                  <button class="seg-btn ${d.mealTypeId === mt.id ? 'active-soft' : ''}" data-mtype="${mt.id}" type="button">
                    <div style="font-size:14px">${mt.emoji}</div>
                    <div style="font-size:10px">${mt.short}</div>
                  </button>
                `).join('')}
              </div>
            </section>
          ` : ''}

          <section class="card donut-card">
            <div class="donut-wrap">
              <svg width="128" height="128" viewBox="0 0 128 128" style="transform:rotate(-90deg)">
                <circle cx="64" cy="64" r="${rad}" fill="none" stroke="#1E293B" stroke-width="13" />
                <circle cx="64" cy="64" r="${rad}" fill="none" stroke="#38BDF8" stroke-width="13" stroke-linecap="round"
                  stroke-dasharray="${Math.max(2, pLen - 4)} ${circ}" stroke-dashoffset="0" />
                <circle cx="64" cy="64" r="${rad}" fill="none" stroke="#F59E0B" stroke-width="13" stroke-linecap="round"
                  stroke-dasharray="${Math.max(2, cLen - 4)} ${circ}" stroke-dashoffset="${-pLen}" />
                <circle cx="64" cy="64" r="${rad}" fill="none" stroke="#FB7185" stroke-width="13" stroke-linecap="round"
                  stroke-dasharray="${Math.max(2, fLen - 4)} ${circ}" stroke-dashoffset="${-(pLen + cLen)}" />
              </svg>
              <div class="donut-center">
                <strong>${r.calories}</strong>
                <span>kcal</span>
              </div>
            </div>
            <div class="legend-col">
              <div class="legend-row">
                <div class="legend-left"><span class="dot" style="background:var(--protein)"></span><div><small>Protein</small><strong>${fmtNum(r.protein)} g</strong></div></div>
                <span class="pct-pill" style="background:rgba(56,189,248,0.14);color:var(--protein)">%${pPct}</span>
              </div>
              <div class="legend-row">
                <div class="legend-left"><span class="dot" style="background:var(--carbs)"></span><div><small>Karbonhidrat</small><strong>${fmtNum(r.carbs)} g</strong></div></div>
                <span class="pct-pill" style="background:rgba(245,158,11,0.14);color:var(--carbs)">%${cPct}</span>
              </div>
              <div class="legend-row">
                <div class="legend-left"><span class="dot" style="background:var(--fat)"></span><div><small>Yağ</small><strong>${fmtNum(r.fat)} g</strong></div></div>
                <span class="pct-pill" style="background:rgba(251,113,133,0.14);color:var(--fat)">%${fPct}</span>
              </div>
            </div>
          </section>

          <div class="tile-4">
            <div class="metric-tile"><small>Lif</small><strong style="color:var(--emerald-light)">${fmtNum(r.fiber)} g</strong></div>
            <div class="metric-tile"><small>Şeker</small><strong style="color:var(--fat)">${fmtNum(r.sugar)} g</strong></div>
            <div class="metric-tile"><small>Sodyum</small><strong style="color:var(--protein)">${r.sodiumMg} mg</strong></div>
            <div class="metric-tile"><small>Glisemik</small><strong style="color:${giColor}">${esc(r.glycemicIndex)}</strong></div>
          </div>

          <section class="dietitian-card">
            <h4>💡 Diyetisyen Değerlendirmesi</h4>
            <p>${esc(r.nutritionistNote)}</p>
            ${(r.tips || []).length ? `
              <ul class="tip-list">
                ${r.tips.map((t) => `<li><span>✓</span><div>${esc(t)}</div></li>`).join('')}
              </ul>
            ` : ''}
          </section>

          ${(r.ingredients || []).length ? `
            <section class="card">
              <strong style="font-size:15px">Tabaktaki Malzeme Dağılımı</strong>
              <div style="margin-top:8px">
                ${r.ingredients.map((i) => `
                  <div class="ing-row">
                    <div>
                      <strong style="font-size:13px">${esc(i.name)}</strong>
                      <small>${esc(i.portion)} · ${fmtNum(i.protein)}g protein</small>
                    </div>
                    <strong style="color:var(--emerald-light);font-size:13px">${i.calories} kcal</strong>
                  </div>
                `).join('')}
              </div>
            </section>
          ` : ''}

          ${(r.vitaminsAndMinerals || []).length ? `
            <section class="card">
              <strong style="font-size:15px">Öne Çıkan Vitamin &amp; Mineraller</strong>
              ${r.vitaminsAndMinerals.map((v) => `
                <div class="vit-item">
                  <div class="vit-em">${esc(v.emoji || '✨')}</div>
                  <div class="vit-body">
                    <div class="vit-head"><strong>${esc(v.name)}</strong><span>${esc(v.amount)}</span></div>
                    <small>${esc(v.benefit)}</small>
                  </div>
                </div>
              `).join('')}
            </section>
          ` : ''}

          <section class="card">
            <strong style="font-size:15px">Bu Öğünü Yakmak İçin Egzersiz Karşılığı</strong>
            <div style="font-size:11px;color:var(--text-muted);margin:3px 0 12px">Ortalama 70 kg yetişkin baz alınarak hesaplanmıştır</div>
            <div class="tile-4">
              <div class="ex-tile"><div class="em">🚶</div><strong>${ex.walking} dk</strong><small>Yürüyüş</small></div>
              <div class="ex-tile"><div class="em">🏃</div><strong>${ex.running} dk</strong><small>Koşu</small></div>
              <div class="ex-tile"><div class="em">🚴</div><strong>${ex.cycling} dk</strong><small>Bisiklet</small></div>
              <div class="ex-tile"><div class="em">🏊</div><strong>${ex.swimming} dk</strong><small>Yüzme</small></div>
            </div>
          </section>

          ${(r.allergens || []).length ? `
            <section class="card">
              <div style="font-size:12px;color:var(--text-secondary);font-weight:700">Alerjen &amp; İçerik Bilgisi</div>
              <div>${r.allergens.map((a) => `<span class="allergen-pill">${esc(a)}</span>`).join('')}</div>
            </section>
          ` : ''}
        </div>
      </div>

      ${!d.isAlreadySaved ? `
        <div class="save-floating-bar">
          <button id="saveMealBtn" class="btn btn-primary btn-full" style="height:54px;font-size:15px" type="button">
            ✓ Günlüğe Kaydet (${r.calories} kcal)
          </button>
        </div>
      ` : ''}
    `;

    detailEl.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    document.getElementById('detailBackBtn')?.addEventListener('click', closeDetailSheet);
    document.getElementById('detailShareBtn')?.addEventListener('click', () => shareResult(r));
    document.getElementById('saveMealBtn')?.addEventListener('click', saveMealFromDetail);

    detailEl.querySelectorAll('[data-mult]').forEach((b) => {
      b.addEventListener('click', () => {
        state.detail.portionMult = Number(b.dataset.mult);
        renderDetail();
      });
    });
    detailEl.querySelectorAll('[data-mtype]').forEach((b) => {
      b.addEventListener('click', () => {
        state.detail.mealTypeId = b.dataset.mtype;
        renderDetail();
      });
    });
  }

  function bindMealCardEvents() {
    mainEl.querySelectorAll('[data-open-meal]').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-del-meal]')) return;
        const m = state.meals.find((x) => x.id === card.dataset.openMeal);
        if (m) openDetailSheet(m.result, m.photoDataUrl, true, m.mealTypeId);
      });
    });
    mainEl.querySelectorAll('[data-del-meal]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteMeal(btn.dataset.delMeal);
      });
    });
  }

  function switchTab(tab) {
    state.tab = tab;
    state.goalsSavedMsg = false;
    window.scrollTo({ top: 0, behavior: 'instant' });
    render();
  }

  function render() {
    bottomNav.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === state.tab);
    });
    if (state.tab === 'dashboard') renderDashboard();
    else if (state.tab === 'analyze') renderAnalyze();
    else if (state.tab === 'history') renderHistory();
    else renderSettings();
  }

  // Global Listeners
  bottomNav.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  cameraInput.addEventListener('change', (e) => {
    processImageFile(e.target.files?.[0]);
    e.target.value = '';
  });

  galleryInput.addEventListener('change', (e) => {
    processImageFile(e.target.files?.[0]);
    e.target.value = '';
  });

  document.getElementById('closeCustomModal')?.addEventListener('click', () => customModal.classList.add('hidden'));
  document.getElementById('cancelCustomBtn')?.addEventListener('click', () => customModal.classList.add('hidden'));
  document.getElementById('confirmCustomBtn')?.addEventListener('click', () => {
    const dish = (document.getElementById('cfName').value || '').trim() || 'Özel Öğün';
    const cal = Math.max(0, Number(document.getElementById('cfCal').value) || 300);
    const pro = Math.max(0, Number(document.getElementById('cfPro').value) || 15);
    const carb = Math.max(0, Number(document.getElementById('cfCarb').value) || 30);
    const fat = Math.max(0, Number(document.getElementById('cfFat').value) || 10);
    customModal.classList.add('hidden');
    openDetailSheet({
      dishName: dish,
      category: 'Özel Öğün',
      emoji: '🍽️',
      portionDescription: '1 Porsiyon',
      portionGrams: 250,
      calories: cal,
      protein: pro,
      carbs: carb,
      fat: fat,
      fiber: 3.5,
      sugar: 4,
      sodiumMg: 450,
      healthScore: 7.5,
      glycemicIndex: 'Orta',
      ingredients: [{ name: dish, portion: '1 porsiyon', calories: cal, protein: pro }],
      vitaminsAndMinerals: [{ name: 'Makro Dengesi', amount: 'Özel Kayıt', benefit: 'Kendi belirlediğin besin değerleri kaydedildi', emoji: '✨' }],
      nutritionistNote: 'Kendi girdiğin besin değerleriyle oluşturuldu. Günlük kalori ve makro hedefine otomatik yansıtılır.',
      tips: ['Öğünlerinin yanında bol su ve mevsim yeşillikleri tüketmeyi unutma.'],
      allergens: ['Kullanıcı girişi'],
      analysisSource: 'Özel Giriş'
    }, state.photoDataUrl, false, defaultMealTypeNow());
  });

  // Register Service Worker for offline PWA support
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  render();
})();
