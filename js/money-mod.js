(function () {
  if (window.MoneyMod) return;

  var IS_TOUCH =
    "ontouchstart" in window ||
    (navigator.maxTouchPoints && navigator.maxTouchPoints > 0) ||
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "");

  // Оптимизация WebGL для смартфонов с 2x–3x Retina-экранами (до загрузки boot.js / main.js)
  if (IS_TOUCH && !window.DEVICE_SCALE) {
    window.DEVICE_SCALE = Math.min(window.devicePixelRatio || 1, 1.5);
  }

  var STORAGE_KEY = "mm_subway_settings_v15";
  var NUM_FONT = "'Lilita One', 'Rubik', sans-serif";
  var CYR_FONT = "'Rubik', system-ui, -apple-system, sans-serif";
  var GLOW_STEPS = IS_TOUCH ? 12 : 20;
  var PORTAL_TEX_SIZE = IS_TOUCH ? 384 : 512;
  var PORTAL_GLOW_TEX_SIZE = IS_TOUCH ? 160 : 256;
  var PORTAL_PAD_SCALE = 0.82;
  var PORTAL_ARCH_SIZE = 33.5;
  var PORTAL_GLOW_SIZE = 44.0;
  var PORTAL_CIRCLE_OFFSET_Y = 2.61;
  var PORTAL_IMG_CANDIDATES = [
    "portal_exit.png",
    "assets/portal_exit.png",
    "Gemini_Generated_Image_d4dp5pd4dp5pd4dp.png",
    "assets/Gemini_Generated_Image_d4dp5pd4dp5pd4dp.png"
  ];
  var defaults = {
    lang: "ru",
    currency: "₽",
    startBalance: 300,
    hoverboardCost: 100
  };

  var I18N = {
    ru: {
      settingsTitle: "Настройки",
      settingsSub: "НАСТРОЙКИ И ПРАВИЛА",
      langSection: "Язык / Language",
      balanceSection: "Баланс и валюта",
      currencyLabel: "Валюта, 0–6 символов (можно оставить пустой)",
      currencyPlaceholder: "Например: ₽ или USD",
      startBalanceLabel: "Стартовый баланс",
      boardCostLabel: "Стоимость ховерборда при двойном тапе (0 = бесплатно)",
      saveBtn: "Сохранить",
      savedMsg: "Сохранено. Новый баланс применится к следующему забегу.",
      nomPreview: "На рельсах (10% / 25% / 50% / 100%): ",
      howToEnd: "Как закончить раунд",
      ruleBlueTitle: "Синяя иконка — нажимайте",
      ruleBlueText: "Нажмите на иконку выхода сверху. Впереди на чистой полосе или на крыше поезда появится портал ВЫХОД — вбегите прямо в него.",
      ruleGrayTitle: "Серая иконка — подождите",
      ruleGrayText: "Пока она серая, новый выход не появится. Если вы пробежали выход, дождитесь, когда иконка снова станет синей, и нажмите ещё раз.",
      ruleFootPC: "На компьютере выход также можно вызвать клавишей C, когда иконка синяя.",
      ruleFootMobile: "На смартфоне управляйте свайпами (влево, вправо, вверх, вниз) и двойным тапом для ховерборда.",
      newRunBtn: "Новый забег",
      freeLabel: "Бесплатно",
      portalSign: "ВЫХОД",
      startPromptSinglePC: "Нажмите пробел, чтобы играть",
      startPromptMultiPC: "Нажмите пробел,\nчтобы играть",
      startPromptSingleMob: "Нажмите на экран, чтобы играть",
      startPromptMultiMob: "Нажмите на экран,\nчтобы играть",
      backTitle: "В меню",
      gearTitle: "Настройки",
      exitTitle: "Вызвать портал выхода (C)",
      boardTitle: "Стоимость ховерборда (двойной тап / Пробел)"
    },
    en: {
      settingsTitle: "Settings",
      settingsSub: "SETTINGS & RULES",
      langSection: "Language / Язык",
      balanceSection: "Balance & Currency",
      currencyLabel: "Currency, 0–6 chars (can be left empty)",
      currencyPlaceholder: "e.g. $ or USD",
      startBalanceLabel: "Starting balance",
      boardCostLabel: "Hoverboard cost on double-tap (0 = free)",
      saveBtn: "Save",
      savedMsg: "Saved. New balance will apply on the next run.",
      nomPreview: "On tracks (10% / 25% / 50% / 100%): ",
      howToEnd: "How to finish a run",
      ruleBlueTitle: "Blue icon — tap it",
      ruleBlueText: "Tap the exit icon at the top. Ahead on a clear track or train roof an EXIT portal will await — run straight into it.",
      ruleGrayTitle: "Gray icon — wait",
      ruleGrayText: "While it is gray, a new exit cannot spawn. If you missed the exit, wait until the icon turns blue again and tap it.",
      ruleFootPC: "On PC you can also summon the exit with the C key when the icon is blue.",
      ruleFootMobile: "On mobile swipe left/right/up/down to move and double-tap the track for hoverboard.",
      newRunBtn: "New race",
      freeLabel: "Free",
      portalSign: "EXIT",
      startPromptSinglePC: "Press the space bar to play",
      startPromptMultiPC: "Press the space bar\nto play",
      startPromptSingleMob: "Tap screen to play",
      startPromptMultiMob: "Tap screen\nto play",
      backTitle: "Back to menu",
      gearTitle: "Settings",
      exitTitle: "Summon exit portal (C)",
      boardTitle: "Hoverboard cost (double-tap / Space)"
    }
  };

  function tr(key) {
    var lang = state.settings.lang === "en" ? "en" : "ru";
    return I18N[lang][key] || I18N.ru[key] || "";
  }

  function isAsciiText(str) {
    return /^[\x20-\x7E]*$/.test(str || "");
  }

  function makeNumFont(sizePx) {
    return "400 " + Math.round(sizePx) + "px " + NUM_FONT;
  }

  function makeCurrencyFont(sizePx, curText) {
    if (isAsciiText(curText)) {
      return "400 " + Math.round(sizePx) + "px " + NUM_FONT;
    }
    return "800 " + Math.round(sizePx) + "px " + CYR_FONT;
  }

  function measureSpacedText(c, text, spacing) {
    if (!text) return 0;
    var total = 0;
    for (var i = 0; i < text.length; i++) {
      total += c.measureText(text[i]).width;
      if (i < text.length - 1) total += spacing;
    }
    return total;
  }

  function drawSpacedText(c, text, x, y, spacing, isStroke) {
    if (!text) return;
    var cx = x;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (isStroke) c.strokeText(ch, cx, y);
      else c.fillText(ch, cx, y);
      cx += c.measureText(ch).width + spacing;
    }
  }

  (function loadFontsAndMeta() {
    if (!document.getElementById("mm-lilita-font")) {
      var l1 = document.createElement("link");
      l1.id = "mm-lilita-font";
      l1.rel = "stylesheet";
      l1.href = "assets/font/lilita-one.css";
      document.head.appendChild(l1);
    }
    if (!document.getElementById("mm-rubik-font")) {
      var l2 = document.createElement("link");
      l2.id = "mm-rubik-font";
      l2.rel = "stylesheet";
      l2.href = "https://fonts.googleapis.com/css2?family=Rubik:wght@700;800&display=swap";
      document.head.appendChild(l2);
    }
    // Страховка мобильного viewport даже без повторного патча index.html
    var vp = document.querySelector('meta[name="viewport"]');
    if (!vp) {
      vp = document.createElement("meta");
      vp.name = "viewport";
      document.head.appendChild(vp);
    }
    vp.content = "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover";
  })();

  function loadSettings() {
    try {
      var raw =
        localStorage.getItem(STORAGE_KEY) ||
        localStorage.getItem("mm_subway_settings_v14") ||
        localStorage.getItem("mm_subway_settings_v13") ||
        localStorage.getItem("mm_subway_settings_v12") ||
        localStorage.getItem("mm_subway_settings_v11") ||
        localStorage.getItem("mm_subway_settings_v10");
      if (!raw) return Object.assign({}, defaults);
      var p = JSON.parse(raw);
      return {
        lang: p.lang === "en" ? "en" : "ru",
        currency: typeof p.currency === "string" ? (p.currency === "\u0432\u201a\u0405" ? "\u20bd" : p.currency.slice(0, 6)) : defaults.currency,
        startBalance: Math.max(1, Math.round(Number(p.startBalance) || defaults.startBalance)),
        hoverboardCost: Math.max(0, Math.round(Number(p.hoverboardCost) >= 0 ? Number(p.hoverboardCost) : defaults.hoverboardCost))
      };
    } catch (e) {
      return Object.assign({}, defaults);
    }
  }

  function saveSettings(s) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch (e) {}
  }

  function formatInt(n) {
    if (!isFinite(n)) return "0";
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function formatMoney(n, cur) {
    var txt = formatInt(n);
    return cur ? txt + " " + cur : txt;
  }

  function formatTimer(sec) {
    var total = Math.max(0, Math.floor(sec));
    var m = Math.floor(total / 60);
    var s = total % 60;
    return (m > 0 ? m : "") + ":" + (s < 10 ? "0" + s : s);
  }

  function calcPercentAmount(base, pct) {
    return Math.max(1, Math.round(base * pct));
  }

  function lerpRgb(a, b, t) {
    t = Math.max(0, Math.min(1, t));
    var r = Math.round(a[0] + (b[0] - a[0]) * t);
    var g = Math.round(a[1] + (b[1] - a[1]) * t);
    var bl = Math.round(a[2] + (b[2] - a[2]) * t);
    return "rgb(" + r + "," + g + "," + bl + ")";
  }

  function roundRectPath(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  var COL_NUM_BASE = [255, 255, 255];
  var COL_STROKE_BASE = [30, 36, 56];
  var COL_NUM_GREEN = [92, 255, 118];
  var COL_STROKE_GREEN = [18, 92, 38];
  var COL_NUM_GOLD = [255, 224, 62];
  var COL_STROKE_GOLD = [92, 48, 8];
  var COL_NUM_RED = [255, 76, 76];
  var COL_STROKE_RED = [102, 18, 24];
  var COL_NUM_BLUE = [105, 210, 255];
  var COL_STROKE_BLUE = [16, 62, 108];

  var state = {
    settings: loadSettings(),
    game: null,
    engine: null,
    runBaseBalance: 300,
    balance: 300,
    isRunning: false,
    isPaused: false,
    runInitialized: false,
    elapsed: 0,
    lastFrameTs: 0,
    exitCooldown: 0,
    exitDelayLeft: 0,
    portal: null,
    portalCustomCanvas: null,
    portalMasterGlowCanvas: null,
    portalGlowSteps: null,
    pendingCoins: [],
    activePickups: [],
    spawnedStars: [],
    trains: [],
    ramps: [],
    blockers: [],
    deck: [],
    lastDeckKind: null,
    runPickupCounter: 0,
    barrierGraceUntil: 0,
    barrierJumpLockoutUntil: 0,
    barrierSupportTop: 0,
    jumpBufferUntil: 0,
    fx: [],
    heroFlashFill: null,
    heroFlashStroke: null,
    heroFlashTag: "base",
    heroFlashStart: 0,
    heroFlashDur: 0,
    heroPopStart: 0,
    heroPopPower: 0.14,
    heroShakeUntil: 0,
    hoverboardErrorUntil: 0,
    settingsOpen: false,
    pausedByModal: false,
    cashoutOpen: false,
    texCache: {},
    fxCache: {},
    use3DSprites: true,
    lastHeroProj: null,
    lastHeroTopY: 0,
    lastBaseSize: 40,
    overlayRect: { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight },
    boundsDirty: true,
    lastBoundsCheckTs: 0,
    lastNativeSyncTs: 0,
    lastUiActive: null,
    lastUiErr: null,
    lastTimerStr: "",
    canvasHasContent: false,
    balCacheKey: "",
    balCanvas: document.createElement("canvas"),
    balLogicalW: 1,
    balLogicalH: 1,
    balBaselineY: 1,
    prewarmedBase: -1,
    prewarmedLang: "",
    origStringsBackup: null,
    touchBound: false
  };
  state.balance = state.settings.startBalance;
  state.runBaseBalance = state.settings.startBalance;

  var balCtx = state.balCanvas.getContext("2d");

  // --- Вырезка белого фона у картинки портала ---
  function processPortalImage(img) {
    var size = PORTAL_TEX_SIZE;
    var cnv = document.createElement("canvas");
    cnv.width = size;
    cnv.height = size;
    var c = cnv.getContext("2d");
    c.drawImage(img, 0, 0, size, size);

    try {
      var imgData = c.getImageData(0, 0, size, size);
      var d = imgData.data;

      var c0 = d[3], c1 = d[((size - 1) * 4) + 3], c2 = d[((size - 1) * size * 4) + 3], c3 = d[(size * size - 1) * 4 + 3];
      if (c0 < 220 || c1 < 220 || c2 < 220 || c3 < 220) {
        return cnv;
      }

      var total = size * size;
      var visited = new Uint8Array(total);
      var pixMin = new Uint8Array(total);
      var queue = new Int32Array(total);
      var head = 0, tail = 0;

      function tryPush(idx, prevMin) {
        if (visited[idx]) return;
        var p = idx * 4;
        var r = d[p], g = d[p + 1], b = d[p + 2];
        var minC = r < g ? (r < b ? r : b) : (g < b ? g : b);

        if (r > 130 && (r - b) > 34) return;
        if (g > 135 && (g - r) > 38 && (g - b) > 45) return;
        if (r + g + b < 112) return;
        if (prevMin < 175 && minC > 202) return;

        visited[idx] = 1;
        pixMin[idx] = minC;
        queue[tail++] = idx;
      }

      for (var x = 0; x < size; x++) {
        tryPush(x, 255);
        tryPush((size - 1) * size + x, 255);
      }
      for (var y = 1; y < size - 1; y++) {
        tryPush(y * size, 255);
        tryPush(y * size + (size - 1), 255);
      }

      while (head < tail) {
        var cur = queue[head++];
        var cm = pixMin[cur];
        var cx = cur % size;
        var cy = (cur - cx) / size;
        if (cx > 0) tryPush(cur - 1, cm);
        if (cx < size - 1) tryPush(cur + 1, cm);
        if (cy > 0) tryPush(cur - size, cm);
        if (cy < size - 1) tryPush(cur + size, cm);
      }

      for (var i = 0; i < total; i++) {
        if (!visited[i]) continue;
        var p4 = i * 4;
        var m = pixMin[i];
        if (m >= 165) {
          d[p4 + 3] = 0;
        } else {
          var t = (165 - m) / 165;
          d[p4] = 14;
          d[p4 + 1] = 52;
          d[p4 + 2] = 24;
          d[p4 + 3] = Math.round(t * t * 115);
        }
      }

      c.putImageData(imgData, 0, 0);
    } catch (e) {}

    return cnv;
  }

  // --- Широкое мягкое рассеянное тёмно-зелёное свечение по кругу портала ---
  function rebuildMasterGlowCanvas() {
    var W = PORTAL_GLOW_TEX_SIZE;
    var H = PORTAL_GLOW_TEX_SIZE;
    if (!state.portalMasterGlowCanvas) {
      state.portalMasterGlowCanvas = document.createElement("canvas");
      state.portalMasterGlowCanvas.width = W;
      state.portalMasterGlowCanvas.height = H;
    }
    var c = state.portalMasterGlowCanvas.getContext("2d");
    c.clearRect(0, 0, W, H);

    var cx = W * 0.5;
    var cy = H * 0.5;
    var maxR = cx - 2;

    var aura = c.createRadialGradient(cx, cy, maxR * 0.24, cx, cy, maxR);
    aura.addColorStop(0.00, "rgba(12, 54, 24, 0.44)");
    aura.addColorStop(0.30, "rgba(15, 66, 29, 0.54)");
    aura.addColorStop(0.52, "rgba(12, 54, 24, 0.30)");
    aura.addColorStop(0.74, "rgba(9, 42, 18, 0.12)");
    aura.addColorStop(0.90, "rgba(7, 32, 14, 0.03)");
    aura.addColorStop(1.00, "rgba(6, 28, 12, 0.00)");
    c.fillStyle = aura;
    c.beginPath();
    c.arc(cx, cy, maxR, 0, Math.PI * 2);
    c.fill();
  }

  function renderGlowStepCanvas(cnv, stepIdx) {
    var c = cnv.getContext("2d");
    var W = cnv.width;
    var H = cnv.height;
    c.clearRect(0, 0, W, H);
    if (stepIdx <= 0 || !state.portalMasterGlowCanvas) return;

    var alpha = 0.04 + ((stepIdx - 1) / (GLOW_STEPS - 2)) * 0.96;
    c.save();
    c.globalAlpha = alpha;
    c.drawImage(state.portalMasterGlowCanvas, 0, 0, W, H);
    c.restore();
  }

  function ensurePortalGlowSteps() {
    if (!state.engine || !state.engine.PIXI) return null;
    if (state.portalGlowSteps) return state.portalGlowSteps;
    if (!state.portalMasterGlowCanvas) rebuildMasterGlowCanvas();

    var PIXI = state.engine.PIXI;
    var steps = [];
    for (var i = 0; i < GLOW_STEPS; i++) {
      var cnv = document.createElement("canvas");
      cnv.width = PORTAL_GLOW_TEX_SIZE;
      cnv.height = PORTAL_GLOW_TEX_SIZE;
      renderGlowStepCanvas(cnv, i);
      var key = "mm_v15_portal_glow_" + i;
      var tex = PIXI.Texture.from(cnv);
      PIXI.utils.TextureCache[key] = tex;
      steps.push({ key: key, canvas: cnv, tex: tex });
    }
    state.portalGlowSteps = steps;
    return steps;
  }

  function refreshPortalTextures() {
    rebuildMasterGlowCanvas();
    if (state.portalGlowSteps) {
      for (var i = 0; i < state.portalGlowSteps.length; i++) {
        var st = state.portalGlowSteps[i];
        renderGlowStepCanvas(st.canvas, i);
        if (st.tex && st.tex.baseTexture && st.tex.baseTexture.update) {
          try { st.tex.baseTexture.update(); } catch (e) {}
        }
      }
    }
    var archInfo = state.texCache["mm_v15_portal_arch"];
    if (archInfo && archInfo.canvas) {
      drawPortalMainToCanvas(archInfo.canvas, archInfo.flipY);
      if (archInfo.tex && archInfo.tex.baseTexture && archInfo.tex.baseTexture.update) {
        try { archInfo.tex.baseTexture.update(); } catch (e) {}
      }
    }
    var fbArch = state.texCache["mm_fb15_portal_arch"];
    if (fbArch && fbArch.canvas) {
      drawPortalMainToCanvas(fbArch.canvas, false);
    }
  }

  function loadCustomPortalImage(idx) {
    if (idx >= PORTAL_IMG_CANDIDATES.length) return;
    var img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = function () {
      if (img.naturalWidth > 16 && img.naturalHeight > 16) {
        state.portalCustomCanvas = processPortalImage(img);
        refreshPortalTextures(); updatePauseLang(); onSettingsApplied();
      } else {
        loadCustomPortalImage(idx + 1);
      }
    };
    img.onerror = function () {
      loadCustomPortalImage(idx + 1);
    };
    img.src = PORTAL_IMG_CANDIDATES[idx] + "?v=15";
  }
  loadCustomPortalImage(0);

  // --- Сбалансированная колода спавна ---
  function refillDeck() {
    var items = [
      { kind: "add", pct: 0.10 },
      { kind: "add", pct: 0.10 },
      { kind: "add", pct: 0.10 },
      { kind: "add", pct: 0.10 },
      { kind: "add", pct: 0.25 },
      { kind: "add", pct: 0.25 },
      { kind: "add", pct: 0.25 },
      { kind: "add", pct: 0.25 },
      { kind: "add", pct: 0.50 },
      { kind: "add", pct: 0.50 },
      { kind: "add", pct: 1.00 },
      { kind: "div2" },
      { kind: "div2" },
      { kind: "mul2" },
      { kind: "mul2" }
    ];
    for (var i = items.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = items[i];
      items[i] = items[j];
      items[j] = tmp;
    }
    state.deck = items;
  }

  function nextBalancedPick(allowSpecial) {
    if (!state.deck.length) refillDeck();

    var mustBeAdd = !allowSpecial || state.runPickupCounter === 0;
    var pickIdx = -1;

    for (var i = 0; i < state.deck.length; i++) {
      var cand = state.deck[i];
      if (mustBeAdd && cand.kind !== "add") continue;
      if (cand.kind === "div2" && state.lastDeckKind === "div2") continue;
      if (cand.kind === "mul2" && state.lastDeckKind === "mul2") continue;
      pickIdx = i;
      break;
    }
    if (pickIdx < 0) pickIdx = 0;

    var chosen = state.deck.splice(pickIdx, 1)[0];
    state.lastDeckKind = chosen.kind;
    state.runPickupCounter++;

    if (chosen.kind === "add") {
      return {
        kind: "add",
        pct: chosen.pct,
        amount: calcPercentAmount(state.runBaseBalance, chosen.pct)
      };
    }
    return { kind: chosen.kind };
  }

  // --- SVG иконки ---
  var SVG_BACK = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>';
  var SVG_GEAR = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l-.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09c-.66 0-1.25.4-1.51 1z"/></svg>';
  var SVG_EXIT = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="14 17 19 12 14 7"/><line x1="19" y1="12" x2="9" y2="12"/></svg>';
  var SVG_BOARD = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="9" width="20" height="6" rx="3"/><circle cx="7" cy="18" r="1.5"/><circle cx="17" cy="18" r="1.5"/></svg>';

  // --- Стили UI (9:16 + safe-area + блокировка скролла/зума на смартфонах) ---
  var style = document.createElement("style");
  style.id = "mm-styles-v15";
  style.textContent =
    "html,body{margin:0!important;padding:0!important;width:100%!important;height:100%!important;height:100dvh!important;overflow:hidden!important;overscroll-behavior:none!important;background:#000!important;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;}" +
    "#og-game-holder,#og-game-holder canvas{touch-action:none!important;-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important;}" +
    "#mm-canvas{position:fixed;pointer-events:none;z-index:20;}" +
    "#mm-top-bar{position:fixed;display:flex;flex-direction:column;align-items:flex-start;gap:6px;z-index:45;padding-top:env(safe-area-inset-top,0px);padding-left:env(safe-area-inset-left,0px);user-select:none;-webkit-user-select:none;touch-action:manipulation;font-family:" + CYR_FONT + ";}" +
    ".mm-row{display:flex;align-items:center;gap:6px;}" +
    ".mm-sq-btn{width:38px;height:38px;border-radius:10px;border:1.5px solid rgba(255,255,255,.22);background:rgba(15,20,34,.84);color:#fff;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0;box-shadow:0 2px 8px rgba(0,0,0,.35);transition:transform .08s,background .15s;}" +
    ".mm-sq-btn:active{transform:scale(.93);}" +
    ".mm-gear-pill{height:38px;border-radius:10px;border:1.5px solid rgba(255,255,255,.22);background:rgba(15,20,34,.84);color:#fff;display:inline-flex;align-items:center;gap:6px;padding:0 10px;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.35);font-size:15px;font-weight:800;letter-spacing:.2px;}" +
    ".mm-gear-pill.mm-compact{width:38px;padding:0;justify-content:center;}" +
    ".mm-exit-btn{width:40px;height:38px;border-radius:10px;border:2px solid #93c5fd;background:linear-gradient(180deg,#3b82f6,#1d4ed8);color:#fff;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0;box-shadow:0 3px 10px rgba(37,99,235,.55);transition:transform .08s,background .15s,opacity .15s;}" +
    ".mm-exit-btn:active{transform:scale(.93);}" +
    ".mm-exit-btn.mm-gray{background:rgba(100,116,139,.56);border-color:rgba(255,255,255,.32);box-shadow:none;opacity:.82;cursor:default;}" +
    ".mm-board-badge{height:27px;border-radius:8px;border:1.5px solid rgba(255,255,255,.2);background:rgba(15,20,34,.84);color:#e2e8f0;display:inline-flex;align-items:center;gap:5px;padding:0 9px;font-size:13px;font-weight:700;box-shadow:0 2px 6px rgba(0,0,0,.35);transition:background .12s,border-color .12s,color .12s;}" +
    ".mm-board-badge.mm-err{background:rgba(220,38,38,.96)!important;border-color:#fecaca!important;color:#fff!important;animation:mmShake .32s ease;}" +
    "@keyframes mmShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-5px)}50%{transform:translateX(5px)}75%{transform:translateX(-3px)}}" +
    /* Удобные цели для пальцев на смартфонах 9:16 */
    "@media (max-width:540px) and (orientation:portrait){.mm-sq-btn,.mm-gear-pill.mm-compact{width:42px;height:42px;border-radius:11px;}.mm-gear-pill{height:42px;font-size:15px;}.mm-exit-btn{width:44px;height:42px;border-radius:11px;}.mm-board-badge{height:28px;font-size:13px;}}" +

    "#mm-settings-modal{position:fixed;inset:0;background:#090c14;z-index:60;display:none;flex-direction:column;color:#f1f5f9;font-family:" + CYR_FONT + ";overflow-y:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y;overscroll-behavior:contain;}" +
    "#mm-settings-modal.mm-open{display:flex;}" +
    ".mm-set-inner{width:100%;max-width:440px;margin:0 auto;padding:calc(18px + env(safe-area-inset-top,0px)) 18px calc(32px + env(safe-area-inset-bottom,0px));box-sizing:border-box;}" +
    ".mm-set-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;}" +
    ".mm-set-title-wrap{display:flex;align-items:center;gap:12px;}" +
    ".mm-set-title{font-size:20px;font-weight:800;color:#fff;margin:0;}" +
    ".mm-set-sub{font-size:11px;font-weight:700;letter-spacing:1.1px;color:#64748b;text-transform:uppercase;margin-top:2px;}" +
    ".mm-icon-circle{width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.06);color:#e2e8f0;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;font-size:18px;}" +
    ".mm-sec-title{font-size:17px;font-weight:800;color:#fff;margin:0 0 12px;}" +
    ".mm-lang-switch{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:18px;}" +
    ".mm-lang-btn{padding:12px;border-radius:12px;border:1.5px solid #262e42;background:#111624;color:#94a3b8;font-family:inherit;font-size:15px;font-weight:800;cursor:pointer;transition:border-color .15s,background .15s,color .15s;}" +
    ".mm-lang-btn.mm-active{border-color:#6366f1;background:rgba(99,102,241,.22);color:#fff;box-shadow:0 0 0 1px rgba(99,102,241,.35);}" +
    ".mm-fld{margin-bottom:14px;}" +
    ".mm-fld label{display:block;font-size:13px;font-weight:700;color:#94a3b8;margin-bottom:6px;}" +
    ".mm-fld input{width:100%;box-sizing:border-box;padding:13px 14px;border-radius:12px;border:1.5px solid #262e42;background:#111624;color:#fff;font-size:16px;font-weight:700;font-family:inherit;outline:none;transition:border-color .15s;-webkit-user-select:text;user-select:text;}" +
    ".mm-fld input:focus{border-color:#6366f1;}" +
    ".mm-nom-preview{font-size:12px;font-weight:700;color:#94a3b8;margin-top:6px;line-height:1.35;}" +
    ".mm-save-wide{width:100%;padding:14px;border-radius:13px;border:none;background:linear-gradient(90deg,#6d6af8,#5451e8);color:#fff;font-size:16px;font-weight:800;font-family:inherit;cursor:pointer;margin-top:4px;box-shadow:0 6px 20px rgba(99,102,241,.35);}" +
    ".mm-save-wide:active{opacity:.9;transform:scale(.99);}" +
    ".mm-saved-msg{font-size:13px;font-weight:700;color:#4ade80;margin-top:10px;min-height:18px;}" +
    ".mm-divider{height:1px;background:rgba(255,255,255,.08);margin:20px 0;}" +
    ".mm-rule-item{display:flex;align-items:flex-start;gap:12px;margin-bottom:16px;}" +
    ".mm-rule-icon{width:38px;height:38px;min-width:38px;border-radius:10px;display:flex;align-items:center;justify-content:center;color:#fff;}" +
    ".mm-rule-icon.blue{background:linear-gradient(180deg,#3b82f6,#1d4ed8);border:1.5px solid #93c5fd;}" +
    ".mm-rule-icon.gray{background:rgba(100,116,139,.45);border:1.5px solid rgba(255,255,255,.25);color:rgba(255,255,255,.8);}" +
    ".mm-rule-h{font-size:14px;font-weight:800;color:#fff;margin-bottom:4px;}" +
    ".mm-rule-p{font-size:13px;font-weight:700;color:#94a3b8;line-height:1.42;}" +
    ".mm-rule-foot{font-size:12px;font-weight:700;color:#64748b;margin-top:8px;line-height:1.4;}" +

    /* Финальная табличка выхода */
    "#mm-cashout-modal{position:fixed;background:rgba(42,16,48,.72);z-index:40;display:none;align-items:center;justify-content:center;box-sizing:border-box;touch-action:manipulation;}" +
    "#mm-cashout-modal.mm-open{display:flex;animation:mmVeilIn .2s ease-out forwards;}" +
    "@keyframes mmVeilIn{0%{opacity:0}100%{opacity:1}}" +
    ".mm-win-card{box-sizing:border-box;background:linear-gradient(180deg,#172844 0%,#122038 100%);border:1.5px solid rgba(92,130,184,.42);border-radius:16px;text-align:center;box-shadow:0 16px 42px rgba(4,8,20,.65);display:flex;flex-direction:column;align-items:center;justify-content:center;}" +
    "#mm-cashout-modal.mm-open .mm-win-card{animation:mmCardIn .24s cubic-bezier(.22,1.16,.36,1) forwards;}" +
    "@keyframes mmCardIn{0%{opacity:0;transform:scale(.88) translateY(8px)}100%{opacity:1;transform:scale(1) translateY(0)}}" +
    ".mm-win-val{font-family:" + NUM_FONT + ";font-weight:400;color:#ffd52e;text-shadow:0 2.5px 0 rgba(8,14,28,.68);line-height:1.1;white-space:nowrap;letter-spacing:.4px;}" +
    ".mm-win-cur-cyr{font-family:" + CYR_FONT + ";font-weight:800;font-size:.88em;}" +
    ".mm-win-btn{display:inline-flex;align-items:center;justify-content:center;width:66%;border-radius:10px;border:1.5px solid #ffeb80;background:linear-gradient(180deg,#ffe03d 0%,#f5c00e 100%);color:#0d1526;font-family:" + CYR_FONT + ";font-weight:800;cursor:pointer;box-shadow:0 0 0 2.5px #14233d,0 0 0 4.5px #54a2ff,0 6px 18px rgba(45,125,255,.28);transition:transform .08s,filter .12s;white-space:nowrap;}" +
    ".mm-win-btn:active{transform:scale(.96);filter:brightness(.95);}";
  document.head.appendChild(style);

  // --- DOM элементы ---
  var canvas = document.createElement("canvas");
  canvas.id = "mm-canvas";
  var ctx = canvas.getContext("2d");

  var topBar = document.createElement("div");
  topBar.id = "mm-top-bar";
  topBar.innerHTML =
    '<div class="mm-row">' +
      '<button class="mm-sq-btn" id="mm-back-btn">' + SVG_BACK + '</button>' +
      '<button class="mm-gear-pill mm-compact" id="mm-gear-btn">' + SVG_GEAR + '<span id="mm-timer-txt" style="display:none;">:00</span></button>' +
      '<button class="mm-exit-btn" id="mm-exit-btn" style="display:none;">' + SVG_EXIT + '</button>' +
    '</div>' +
    '<div class="mm-board-badge" id="mm-board-badge" style="display:none;">' +
      SVG_BOARD + '<span id="mm-board-val"></span>' +
    '</div>';

  var settingsModal = document.createElement("div");
  settingsModal.id = "mm-settings-modal";
  settingsModal.innerHTML =
    '<div class="mm-set-inner">' +
      '<div class="mm-set-head">' +
        '<div class="mm-set-title-wrap">' +
          '<button class="mm-icon-circle" id="mm-set-back">' + SVG_BACK + '</button>' +
          '<div><div class="mm-set-title" id="mm-t-title"></div><div class="mm-set-sub" id="mm-t-sub"></div></div>' +
        '</div>' +
        '<button class="mm-icon-circle" id="mm-set-close">✕</button>' +
      '</div>' +
      '<div class="mm-sec-title" id="mm-t-lang-sec"></div>' +
      '<div class="mm-lang-switch">' +
        '<button type="button" class="mm-lang-btn" id="mm-lang-ru">Русский</button>' +
        '<button type="button" class="mm-lang-btn" id="mm-lang-en">English</button>' +
      '</div>' +
      '<div class="mm-sec-title" id="mm-t-bal-sec"></div>' +
      '<div class="mm-fld">' +
        '<label for="mm-in-cur" id="mm-t-cur-lbl"></label>' +
        '<input id="mm-in-cur" type="text" maxlength="6" />' +
      '</div>' +
      '<div class="mm-fld">' +
        '<label for="mm-in-bal" id="mm-t-bal-lbl"></label>' +
        '<input id="mm-in-bal" type="number" min="1" step="1" />' +
        '<div class="mm-nom-preview" id="mm-nom-preview"></div>' +
      '</div>' +
      '<div class="mm-fld">' +
        '<label for="mm-in-brd" id="mm-t-brd-lbl"></label>' +
        '<input id="mm-in-brd" type="number" min="0" step="1" />' +
      '</div>' +
      '<button class="mm-save-wide" id="mm-save-btn"></button>' +
      '<div class="mm-saved-msg" id="mm-saved-msg"></div>' +
      '<div class="mm-divider"></div>' +
      '<div class="mm-sec-title" id="mm-t-how"></div>' +
      '<div class="mm-rule-item">' +
        '<div class="mm-rule-icon blue">' + SVG_EXIT + '</div>' +
        '<div><div class="mm-rule-h" id="mm-t-rblue-h"></div>' +
        '<div class="mm-rule-p" id="mm-t-rblue-p"></div></div>' +
      '</div>' +
      '<div class="mm-rule-item">' +
        '<div class="mm-rule-icon gray">' + SVG_EXIT + '</div>' +
        '<div><div class="mm-rule-h" id="mm-t-rgray-h"></div>' +
        '<div class="mm-rule-p" id="mm-t-rgray-p"></div></div>' +
      '</div>' +
      '<div class="mm-rule-foot" id="mm-t-rfoot"></div>' +
    '</div>';

  var cashoutModal = document.createElement("div");
  cashoutModal.id = "mm-cashout-modal";
  cashoutModal.innerHTML =
    '<div class="mm-win-card" id="mm-win-card">' +
      '<div class="mm-win-val" id="mm-win-val">0</div>' +
      '<button class="mm-win-btn" id="mm-win-again"></button>' +
    '</div>';

  var dom = {};

  // =========================================================================
  // СКРЫТИЕ КНОПОК MENU / RESUME ВО ВРЕМЯ ИГРЫ + НИЖНЕЙ ПАНЕЛИ + ЛОКАЛИЗАЦИЯ
  // =========================================================================

  function isStartPromptText(txt) {
    if (!txt || typeof txt !== "string") return false;
    var s = txt.trim();
    if (!s || s.length > 72) return false;
    return /press\s+(the\s+)?space(\s+bar)?\s+to\s+(play|run|start)|tap\s+(screen\s+)?to\s+(play|run|start)|click\s+to\s+(play|run|start)|\u043d\u0430\u0436\u043c\u0438\u0442\u0435\s+\u043f\u0440\u043e\u0431\u0435\u043b|\u043d\u0430\u0436\u043c\u0438\u0442\u0435\s+\u043d\u0430\s+\u044d\u043a\u0440\u0430\u043d/i.test(s);}

  function isMenuOrResumeText(txt) {
    if (!txt || typeof txt !== "string") return false;
    var s = txt.trim();
    if (!s || s.length > 24) return false;
    return /^(menu|resume|меню|продолжить)$/i.test(s);
  }

  function translatePromptString(orig) {
    var multiline = orig.indexOf("\n") !== -1;
    if (IS_TOUCH) {
      return multiline ? tr("startPromptMultiMob") : tr("startPromptSingleMob");
    }
    return multiline ? tr("startPromptMultiPC") : tr("startPromptSinglePC");
  }

  function containerHasPromptText(obj, depth) {
    if (!obj || depth > 5) return false;
    if (typeof obj.text === "string" && (obj._mmOrigText || isStartPromptText(obj.text))) return true;
    var ch = obj.children;
    if (ch && ch.length) {
      for (var i = 0; i < ch.length; i++) {
        if (containerHasPromptText(ch[i], depth + 1)) return true;
      }
    }
    return false;
  }

  function hidePixiNode(node) {
    if (!node) return;
    node.visible = false;
    if ("renderable" in node) node.renderable = false;
    node.interactive = false;
    node.interactiveChildren = false;
  }

  function hideButtonForLabel(textNode, stageW, stageH) {
    var target = textNode;
    var cur = textNode.parent;
    for (var step = 0; step < 4 && cur; step++) {
      if (cur === state.game || cur.view3d) break;
      var fitsButton = false;
      if (typeof cur.getBounds === "function") {
        try {
          var b = cur.getBounds();
          fitsButton = b.width > 12 && b.height > 12 && b.width < stageW * 0.58 && b.height < stageH * 0.28;
        } catch (e) {}
      }
      var isInteractiveBtn = !!(cur.buttonMode || cur.interactive || typeof cur.onTap === "function" || cur.cursor === "pointer");
      if (fitsButton) {
        target = cur;
        if (isInteractiveBtn) break;
      } else if (isInteractiveBtn) {
        break;
      }
      cur = cur.parent;
    }
    hidePixiNode(target);
    hidePixiNode(textNode);
  }

  function patchAppStringsDict() {
    var app = window.__MM_APP;
    if (!app || !app.strings) return;
    var candidates = [app.strings.data, app.strings.strings, app.strings.dict, app.strings._data, app.strings.map, app.strings];
    for (var i = 0; i < candidates.length; i++) {
      var dict = candidates[i];
      if (!dict || typeof dict !== "object") continue;
      if (!state.origStringsBackup) state.origStringsBackup = {};
      for (var k in dict) {
        if (typeof dict[k] !== "string") continue;
        var val = dict[k];
        if (!state.origStringsBackup[k] && /space|tap\s+to\s+(play|run|start)|click\s+to\s+(play|run|start)/i.test(val)) {
          state.origStringsBackup[k] = val;
        }
        if (state.origStringsBackup[k]) {
          dict[k] = translatePromptString(state.origStringsBackup[k]);
        }
      }
    }
  }

  function getPixiRoots() {
    var roots = [];
    var app = window.__MM_APP;
    if (app) {
      if (app.stage) roots.push(app.stage);
      if (app.sections && app.sections.view && roots.indexOf(app.sections.view) === -1) roots.push(app.sections.view);
      if (app.screenManager && app.screenManager.view && roots.indexOf(app.screenManager.view) === -1) roots.push(app.screenManager.view);
    }
    if (state.game && state.game.stage && roots.indexOf(state.game.stage) === -1) {
      roots.push(state.game.stage);
    }
    return roots;
  }

  function hideDomMenuResumeButtons() {
    var nodes = document.querySelectorAll("button, a, [role='button']");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el || (el.closest && el.closest("#mm-top-bar,#mm-settings-modal,#mm-cashout-modal,#mm-pause-modal"))) continue;
      var txt = (el.textContent || "").trim();
      if (isMenuOrResumeText(txt)) {
        el.style.display = "none";
        el.style.pointerEvents = "none";
      }
    }
  }

  function syncNativeUI() {
    patchAppStringsDict(); setTimeout(alignTitleStartPrompt, 0);

    var app = window.__MM_APP;
    var pn = state.engine && state.engine.pn;
    var isGameOver = !!(state.game && pn && state.game.state === pn.GAMEOVER) || !!(app && app.sections && app.sections.current && app.sections.current.name === "gameover");
    if (isGameOver) { state.isRunning = false; state.isPaused = false; restoreGameoverMenuUI(); }
    var isTitleState = !isGameOver && !state.isRunning && !state.cashoutOpen && (!state.game || !pn || state.game.state === pn.IDLE);
    var isGameOrPause = !isGameOver && (state.isRunning || state.isPaused || (state.game && pn && (state.game.state === pn.RUNNING || state.game.state === pn.PAUSED)));

    // 1. Прямая очистка секций и HUD (меню на старте + кнопки menu/resume во время игры и паузы)
    var menuResumeKeys = [
      "btnMenu", "btnResume", "menuBtn", "resumeBtn",
      "buttonMenu", "buttonResume", "menuButton", "resumeButton",
      "btnHome", "homeBtn", "btnContinue", "continueBtn", "pauseMenu", "bottomMenu", "bottomBar"
    ];
    var titleHideKeys = [
      "bottomMenu", "bottomBar", "footer", "btnBoosts", "btnShop",
      "btnMe", "btnSettings", "btnSound", "btnAudio", "btnRanking", "btnLeaderboards"
    ];

    var containersToCheck = [];
    if (app && app.sections) {
      if (app.sections.current) containersToCheck.push(app.sections.current);
      if (app.sections.active) containersToCheck.push(app.sections.active);
      if (app.sections.sections && typeof app.sections.sections === "object") {
        for (var sk in app.sections.sections) {
          if (app.sections.sections[sk]) containersToCheck.push(app.sections.sections[sk]);
        }
      }
      if (app.sections.map && typeof app.sections.map === "object") {
        for (var mk in app.sections.map) {
          if (app.sections.map[mk]) containersToCheck.push(app.sections.map[mk]);
        }
      }
    }
    if (app && app.gameScreen) containersToCheck.push(app.gameScreen);
    if (state.game && state.game.hud) containersToCheck.push(state.game.hud);

    for (var ci = 0; ci < containersToCheck.length; ci++) {
      var sec = containersToCheck[ci];
      if (!sec || typeof sec !== "object") continue;
      if (sec.name === "gameover" || sec.name === "saveme" || sec.name === "toprun") {
        if (sec.name === "gameover") restorePixiSubtree(sec.menu);
        continue;
      }

      if (isTitleState && sec.menu) hidePixiNode(sec.menu);
      if (isTitleState) {
        for (var tk = 0; tk < titleHideKeys.length; tk++) {
          var tb = sec[titleHideKeys[tk]];
          if (tb && typeof tb === "object" && "visible" in tb) hidePixiNode(tb);
        }
      }
      if (isGameOrPause) {
        if (sec.menu && typeof sec.menu === "object" && "visible" in sec.menu) hidePixiNode(sec.menu);
        if (sec.resume && typeof sec.resume === "object" && "visible" in sec.resume) hidePixiNode(sec.resume);
        for (var mr = 0; mr < menuResumeKeys.length; mr++) {
          var mb = sec[menuResumeKeys[mr]];
          if (mb && typeof mb === "object" && "visible" in mb) hidePixiNode(mb);
        }
      }
    }

    if (isGameOrPause) hideDomMenuResumeButtons();

    // 2. Быстрый обход только 2D UI-слоя PIXI (3D мир пропускаем полностью -> 0 фризов!)
    var roots = getPixiRoots();
    if (!roots.length) return;

    var stageW = state.overlayRect.width || window.innerWidth;
    var stageH = state.overlayRect.height || window.innerHeight;
    if (app && app.renderer && app.renderer.width && app.renderer.height) {
      var res = app.renderer.resolution || 1;
      stageW = app.renderer.width / res;
      stageH = app.renderer.height / res;
    }

    var isRu = state.settings.lang === "ru";

    function walk2D(node, depth) {
      if (!node || depth > 10) return;
      // Критично для FPS: никогда не заходим в 3D-сцену игры!
      if (node === state.game || node.view3d || (state.game && node === state.game.view3d)) return;

      if (typeof node.text === "string") {
        // Убираем кнопки Menu и Resume с нижней панели во время игры / паузы
        if (isGameOrPause && /^\s*(pause|paused|\u043f\u0430\u0443\u0437\u0430)\s*$/i.test(node.text)) { hidePixiNode(node); return; } if (isGameOrPause && isMenuOrResumeText(node.text)) {
          hideButtonForLabel(node, stageW, stageH);
          return;
        }

        // Локализация надписи старта
        if (!node._mmOrigText && isStartPromptText(node.text)) {
          node._mmOrigText = node.text;
          if (node.style) {
            node._mmOrigFont = node.style.fontFamily;
            node._mmOrigWeight = node.style.fontWeight;
            node._mmOrigSize = node.style.fontSize;
          }
        }
        if (node._mmOrigText) {
          var targetTxt = translatePromptString(node._mmOrigText);
          if (node.style) {
            var lenScale = targetTxt.length > 24 ? 0.72 : (targetTxt.length > 18 ? 0.80 : 0.88);
            if (isRu) {
              if (node.style.fontFamily !== CYR_FONT) node.style.fontFamily = CYR_FONT;
              if (node.style.fontWeight !== "800") node.style.fontWeight = "800";
              if (typeof node._mmOrigSize === "number") {
                var ruSize = Math.round(node._mmOrigSize * lenScale);
                if (node.style.fontSize !== ruSize) node.style.fontSize = ruSize;
              }
            } else {
              if (node._mmOrigFont && node.style.fontFamily !== node._mmOrigFont) node.style.fontFamily = node._mmOrigFont;
              if (node._mmOrigWeight !== undefined && node.style.fontWeight !== node._mmOrigWeight) node.style.fontWeight = node._mmOrigWeight;
              if (typeof node._mmOrigSize === "number") {
                var enSize = Math.round(node._mmOrigSize * lenScale);
                if (node.style.fontSize !== enSize) node.style.fontSize = enSize;
              }
            }
          }
          if (node.text !== targetTxt) {
            node.text = targetTxt;
          }
        }
      }

      // Скрытие нижних кнопок на стартовом экране
      if (isTitleState && node.visible && depth >= 1) {
        var isButton = !!(node.buttonMode || typeof node.onTap === "function" || node.cursor === "pointer");
        if (isButton && typeof node.getBounds === "function" && !containerHasPromptText(node, 0)) {
          try {
            var b = node.getBounds();
            var cy = b.y + b.height * 0.5;
            var isFullScreenHit = b.width >= stageW * 0.75 || b.height >= stageH * 0.35;
            if (!isFullScreenHit && b.width > 12 && b.height > 12 && cy > stageH * 0.68) {
              hidePixiNode(node);
              return;
            }
          } catch (e) {}
        }
      }

      var ch = node.children;
      if (ch && ch.length) {
        for (var i = 0; i < ch.length; i++) {
          walk2D(ch[i], depth + 1);
        }
      }
    }

    for (var r = 0; r < roots.length; r++) {
      walk2D(roots[r], 0);
    }
  }

  // =========================================================================
  // СЕНСОРНОЕ УПРАВЛЕНИЕ ДЛЯ СМАРТФОНОВ 9:16 (СВАЙПЫ, ТАПЫ, ДВОЙНОЙ ТАП)
  // =========================================================================

  function dispatchGameKey(code, keyCode) {
    try {
      var keyStr = code === "Space" ? " " : code;
      var ev = new KeyboardEvent("keydown", {
        key: keyStr,
        code: code,
        keyCode: keyCode,
        which: keyCode,
        bubbles: true,
        cancelable: true
      });
      try { Object.defineProperty(ev, "keyCode", { get: function () { return keyCode; } }); } catch (e) {}
      try { Object.defineProperty(ev, "which", { get: function () { return keyCode; } }); } catch (e) {}
      document.dispatchEvent(ev);

      setTimeout(function () {
        try {
          var up = new KeyboardEvent("keyup", {
            key: keyStr,
            code: code,
            keyCode: keyCode,
            which: keyCode,
            bubbles: true,
            cancelable: true
          });
          try { Object.defineProperty(up, "keyCode", { get: function () { return keyCode; } }); } catch (e) {}
          try { Object.defineProperty(up, "which", { get: function () { return keyCode; } }); } catch (e) {}
          document.dispatchEvent(up);
        } catch (e2) {}
      }, 24);
    } catch (e) {}
  }

  function triggerMobileHoverboard() {
    if (state.game && state.game.hero && state.game.hero.hoverboard && typeof state.game.hero.hoverboard.start === "function") {
      try {
        state.game.hero.hoverboard.start();
        return;
      } catch (e) {}
    }
    dispatchGameKey("Space", 32);
  }

  function unlockMobileAudio() {
    try {
      if (state.game && state.game.sfx && state.game.sfx.context && state.game.sfx.context.state === "suspended") {
        state.game.sfx.context.resume();
      }
      if (window.Howler && window.Howler.ctx && window.Howler.ctx.state === "suspended") {
        window.Howler.ctx.resume();
      }
    } catch (e) {}
  }

  function isInsideModUI(target) {
    if (!target || !target.closest) return false;
    return !!target.closest("#mm-top-bar,#mm-settings-modal,#mm-cashout-modal,#mm-pause-modal");
  }

  function bindTouchControls() {
    if (state.touchBound) return;
    state.touchBound = true;

    var activeId = null;
    var startX = 0, startY = 0;
    var anchorX = 0, anchorY = 0;
    var startTs = 0;
    var movedMax = 0;
    var swiped = false;
    var lastSwipeDir = null;
    var lastSwipeTs = 0;
    var lastTapTs = 0;
    var lastTapX = 0, lastTapY = 0;

    function fireDirection(dir) {
      if (dir === "left") dispatchGameKey("ArrowLeft", 37);
      else if (dir === "right") dispatchGameKey("ArrowRight", 39);
      else if (dir === "up") dispatchGameKey("ArrowUp", 38);
      else if (dir === "down") dispatchGameKey("ArrowDown", 40);
    }

    function findTouch(list, id) {
      for (var i = 0; i < list.length; i++) {
        if (list[i].identifier === id) return list[i];
      }
      return null;
    }

    window.addEventListener("touchstart", function (e) {
      unlockMobileAudio();
      if (isInsideModUI(e.target)) return;
      if (state.settingsOpen || state.cashoutOpen) return;

      var t = e.changedTouches && e.changedTouches[0];
      if (!t) return;

      // На стартовом экране (Title) даём тапу запустить игру, со страховкой через Space
      var pn = state.engine && state.engine.pn;
      var isTitle = !state.isRunning && (!state.game || !pn || state.game.state === pn.IDLE);
      if (isTitle) {
        setTimeout(function () {
          if (!state.isRunning && !state.settingsOpen && !state.cashoutOpen) {
            dispatchGameKey("Space", 32);
          }
        }, 110);
        return;
      }

      if (!state.isRunning || state.isPaused) return;

      // Во время активного бега перехватываем тач полностью -> мгновенные свайпы без дублирования!
      e.preventDefault();
      e.stopImmediatePropagation();

      activeId = t.identifier;
      startX = anchorX = t.clientX;
      startY = anchorY = t.clientY;
      startTs = performance.now();
      movedMax = 0;
      swiped = false;
      lastSwipeDir = null;
    }, { capture: true, passive: false });

    window.addEventListener("touchmove", function (e) {
      if (isInsideModUI(e.target)) return;
      if (state.settingsOpen) return;

      // Блокируем системный скролл / pull-to-refresh на игровой области
      if (e.cancelable) e.preventDefault();

      if (activeId === null || !state.isRunning || state.isPaused || state.cashoutOpen) return;
      var t = findTouch(e.changedTouches, activeId) || findTouch(e.touches, activeId);
      if (!t) return;

      e.stopImmediatePropagation();

      var cx = t.clientX;
      var cy = t.clientY;
      var distFromStart = Math.hypot(cx - startX, cy - startY);
      if (distFromStart > movedMax) movedMax = distFromStart;

      var dx = cx - anchorX;
      var dy = cy - anchorY;
      var adx = Math.abs(dx);
      var ady = Math.abs(dy);
      var threshold = swiped ? 36 : 22;

      if (adx < threshold && ady < threshold) return;

      var dir = adx >= ady ? (dx < 0 ? "left" : "right") : (dy < 0 ? "up" : "down");
      var now = performance.now();

      // Повтор того же направления одним пальцем ограничиваем 220мс, смену направления (вверх->вниз и т.д.) — сразу!
      var minGap = dir === lastSwipeDir ? 220 : 35;
      if (swiped && now - lastSwipeTs < minGap) return;

      fireDirection(dir);
      swiped = true;
      lastSwipeDir = dir;
      lastSwipeTs = now;
      anchorX = cx;
      anchorY = cy;
    }, { capture: true, passive: false });

    function onTouchFinish(e) {
      if (activeId === null) return;
      var t = findTouch(e.changedTouches, activeId);
      if (!t) return;

      activeId = null;
      if (isInsideModUI(e.target) || !state.isRunning || state.isPaused || state.settingsOpen || state.cashoutOpen) return;

      e.preventDefault();
      e.stopImmediatePropagation();

      var now = performance.now();
      var dur = now - startTs;
      // Чистый короткий тап -> проверяем двойной тап для ховерборда
      if (!swiped && movedMax < 16 && dur < 280) {
        var tapDist = Math.hypot(t.clientX - lastTapX, t.clientY - lastTapY);
        if (now - lastTapTs < 330 && tapDist < 80) {
          lastTapTs = 0;
          triggerMobileHoverboard();
        } else {
          lastTapTs = now;
          lastTapX = t.clientX;
          lastTapY = t.clientY;
        }
      }
    }

    window.addEventListener("touchend", onTouchFinish, { capture: true, passive: false });
    window.addEventListener("touchcancel", onTouchFinish, { capture: true, passive: false });
  }

  function applyLanguage() {
    if (!dom.titleEl) return;
    dom.titleEl.textContent = tr("settingsTitle");
    dom.subEl.textContent = tr("settingsSub");
    dom.langSecEl.textContent = tr("langSection");
    dom.balSecEl.textContent = tr("balanceSection");
    dom.curLblEl.textContent = tr("currencyLabel");
    dom.inCur.placeholder = tr("currencyPlaceholder");
    dom.balLblEl.textContent = tr("startBalanceLabel");
    dom.brdLblEl.textContent = tr("boardCostLabel");
    dom.saveBtn.textContent = tr("saveBtn");
    dom.howEl.textContent = tr("howToEnd");
    dom.rBlueH.textContent = tr("ruleBlueTitle");
    dom.rBlueP.textContent = tr("ruleBlueText");
    dom.rGrayH.textContent = tr("ruleGrayTitle");
    dom.rGrayP.textContent = tr("ruleGrayText");
    dom.rFoot.textContent = IS_TOUCH ? tr("ruleFootMobile") : tr("ruleFootPC");
    dom.winAgainBtn.textContent = tr("newRunBtn");

    dom.backBtn.title = tr("backTitle");
    dom.gearBtn.title = tr("gearTitle");
    dom.exitBtn.title = tr("exitTitle");
    dom.boardBadge.title = tr("boardTitle");

    dom.langRuBtn.classList.toggle("mm-active", state.settings.lang !== "en");
    dom.langEnBtn.classList.toggle("mm-active", state.settings.lang === "en");

    refreshBoardBadge();
    updateNomPreview();
    refreshPortalTextures(); updatePauseLang(); onSettingsApplied();
    syncNativeUI();
  }

  function getGameCanvasRect() {
    var gc = document.querySelector("#og-game-holder canvas");
    if (gc) {
      var r = gc.getBoundingClientRect();
      if (r.width > 50 && r.height > 50) {
        return { left: r.left, top: r.top, width: r.width, height: r.height };
      }
    }
    var vv = window.visualViewport;
    if (vv) {
      return { left: vv.offsetLeft, top: vv.offsetTop, width: vv.width, height: vv.height };
    }
    return { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
  }

  function layoutCashoutCard(r) {
    if (!dom.winCard || !dom.winVal || !dom.winAgainBtn) return;

    cashoutModal.style.left = r.left + "px";
    cashoutModal.style.top = r.top + "px";
    cashoutModal.style.width = r.width + "px";
    cashoutModal.style.height = r.height + "px";

    var isLandscape = r.width >= r.height;
    var cardW = isLandscape
      ? Math.round(Math.max(245, Math.min(390, r.width * 0.255)))
      : Math.round(Math.max(220, Math.min(330, r.width * 0.72)));

    dom.winCard.style.width = cardW + "px";
    dom.winCard.style.padding =
      Math.round(cardW * 0.105) + "px " +
      Math.round(cardW * 0.065) + "px " +
      Math.round(cardW * 0.095) + "px";

    var curLen = (state.settings.currency || "").length;
    var sampleLen = formatInt(state.balance).length + (curLen ? curLen + 1 : 0);
    var scaleFactor = sampleLen > 12 ? 0.095 : (sampleLen > 10 ? 0.106 : 0.118);
    dom.winVal.style.fontSize = Math.round(Math.max(22, cardW * scaleFactor)) + "px";
    dom.winVal.style.marginBottom = Math.round(cardW * 0.068) + "px";

    dom.winAgainBtn.style.fontSize = Math.round(Math.max(14, Math.min(18, cardW * 0.056))) + "px";
    dom.winAgainBtn.style.padding = Math.round(cardW * 0.04) + "px " + Math.round(cardW * 0.05) + "px";
  }

  function syncOverlayBounds(force) {
    var r = getGameCanvasRect();
    var prev = state.overlayRect;
    var changed =
      force ||
      Math.abs(r.left - prev.left) > 0.5 ||
      Math.abs(r.top - prev.top) > 0.5 ||
      Math.abs(r.width - prev.width) > 0.5 ||
      Math.abs(r.height - prev.height) > 0.5;

    state.boundsDirty = false;
    if (!changed) return prev;

    state.overlayRect = r;
    var maxDpr = IS_TOUCH ? 1.25 : 1.5;
    var dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    canvas.style.left = r.left + "px";
    canvas.style.top = r.top + "px";
    canvas.style.width = r.width + "px";
    canvas.style.height = r.height + "px";

    var tw = Math.max(1, Math.floor(r.width * dpr));
    var th = Math.max(1, Math.floor(r.height * dpr));
    if (canvas.width !== tw || canvas.height !== th) {
      canvas.width = tw;
      canvas.height = th;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    topBar.style.left = (r.left + 10) + "px";
    topBar.style.top = (r.top + 10) + "px";

    state.balCacheKey = "";
    if (state.cashoutOpen) layoutCashoutCard(r); layoutPauseModal(r);
    return r;
  }

  window.addEventListener("resize", function () { state.boundsDirty = true; });
  window.addEventListener("orientationchange", function () { state.boundsDirty = true; });
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", function () { state.boundsDirty = true; });
  }

  function mountUI() {
    if (document.getElementById("mm-canvas")) return;
    document.body.appendChild(canvas);
    document.body.appendChild(topBar);
    document.body.appendChild(settingsModal);
    document.body.appendChild(cashoutModal);

    dom = {
      backBtn: document.getElementById("mm-back-btn"),
      gearBtn: document.getElementById("mm-gear-btn"),
      timerTxt: document.getElementById("mm-timer-txt"),
      exitBtn: document.getElementById("mm-exit-btn"),
      boardBadge: document.getElementById("mm-board-badge"),
      boardVal: document.getElementById("mm-board-val"),
      titleEl: document.getElementById("mm-t-title"),
      subEl: document.getElementById("mm-t-sub"),
      langSecEl: document.getElementById("mm-t-lang-sec"),
      langRuBtn: document.getElementById("mm-lang-ru"),
      langEnBtn: document.getElementById("mm-lang-en"),
      balSecEl: document.getElementById("mm-t-bal-sec"),
      curLblEl: document.getElementById("mm-t-cur-lbl"),
      balLblEl: document.getElementById("mm-t-bal-lbl"),
      brdLblEl: document.getElementById("mm-t-brd-lbl"),
      inCur: document.getElementById("mm-in-cur"),
      inBal: document.getElementById("mm-in-bal"),
      inBrd: document.getElementById("mm-in-brd"),
      nomPreview: document.getElementById("mm-nom-preview"),
      saveBtn: document.getElementById("mm-save-btn"),
      savedMsg: document.getElementById("mm-saved-msg"),
      howEl: document.getElementById("mm-t-how"),
      rBlueH: document.getElementById("mm-t-rblue-h"),
      rBlueP: document.getElementById("mm-t-rblue-p"),
      rGrayH: document.getElementById("mm-t-rgray-h"),
      rGrayP: document.getElementById("mm-t-rgray-p"),
      rFoot: document.getElementById("mm-t-rfoot"),
      winCard: document.getElementById("mm-win-card"),
      winVal: document.getElementById("mm-win-val"),
      winAgainBtn: document.getElementById("mm-win-again")
    };

    ensurePauseUI(); bindUIEvents();
    bindTouchControls();
    applyLanguage();
    syncOverlayBounds(true);
  }

  function stopProp(e) { e.stopPropagation(); }

  function refreshBoardBadge() {
    if (!dom.boardVal) return;
    var cost = state.settings.hoverboardCost;
    dom.boardVal.textContent = cost <= 0 ? tr("freeLabel") : formatMoney(cost, state.settings.currency);
  }

  function updateNomPreview() {
    if (!dom.nomPreview || !dom.inBal || !dom.inCur) return;
    var bal = Math.max(1, Math.round(Number(dom.inBal.value) || state.settings.startBalance));
    var cur = dom.inCur.value.trim().slice(0, 6);
    var list = [0.1, 0.25, 0.5, 1].map(function (p) {
      return "+" + formatMoney(calcPercentAmount(bal, p), cur);
    });
    dom.nomPreview.textContent = tr("nomPreview") + list.join("  •  ");
  }

  function openSettings() {
    state.settingsOpen = true;
    dom.inCur.value = state.settings.currency;
    dom.inBal.value = state.settings.startBalance;
    dom.inBrd.value = state.settings.hoverboardCost;
    dom.savedMsg.textContent = "";
    applyLanguage();
    settingsModal.classList.add("mm-open");

    if (state.game && state.isRunning && !state.isPaused && !state.cashoutOpen) {
      state.pausedByModal = true;
      try {
        if (typeof state.game.pause === "function") state.game.pause();
        else state.game.timeScale = 0;
      } catch (e) {}
      setTimeout(syncNativeUI, 40);
    }
  }

  function closeSettings() {
    state.settingsOpen = false;
    settingsModal.classList.remove("mm-open");
    if (state.pausedByModal && state.game && !state.cashoutOpen) {
      state.pausedByModal = false;
      try {
        if (typeof state.game.resume === "function") state.game.resume();
        else state.game.timeScale = 1;
      } catch (e) {}
    }
    syncNativeUI();
  }

  function removePortal3D() {
    if (state.portal) {
      if (state.portal.glow && state.portal.glow.parent) {
        try { state.portal.glow.parent.removeChild(state.portal.glow); } catch (e) {}
      }
      if (state.portal.arch && state.portal.arch.parent) {
        try { state.portal.arch.parent.removeChild(state.portal.arch); } catch (e) {}
      }
    }
    state.portal = null;
  }

  var MM_RANK_NAME_MAP = {
    yutani: "shadow_k9", spike: "MaxVeloce", fresh: "alex.run", tricky: "KIRA_77",
    lucy: "nora_x", ninja: "GhostByte", brody: "dan_04", tagbot: "Vexor",
    tasha: "mila.sky", king: "leo_pro", jake: "Tyler99", frizzy: "zoe_dash",
    frank: "drift_m", zoe: "sky_runner"
  };

  window.__MM_MAP_RANK_NAME = function (name) {
    return (name && typeof name === "string") ? (MM_RANK_NAME_MAP[name.trim().toLowerCase()] || name) : "";
  };

  window.__MM_FORMAT_GO = function (val) {
    var cur = (state.settings && typeof state.settings.currency === "string") ? state.settings.currency.trim() : "";
    var num = formatInt(val);
    return cur ? (num + " " + cur) : num;
  };

  function restorePixiSubtree(node) {
    if (!node || typeof node !== "object") return;
    try {
      if ("visible" in node) node.visible = true;
      if ("renderable" in node) node.renderable = true;
      if (typeof node.alpha === "number" && node.alpha === 0) node.alpha = 1;
      if ("interactiveChildren" in node) node.interactiveChildren = true;
      if ((node.onTap || node.name === "back" || node.name === "play") && "interactive" in node) node.interactive = true;
      if (Array.isArray(node.children)) {
        for (var i = 0; i < node.children.length; i++) restorePixiSubtree(node.children[i]);
      }
    } catch (e) {}
  }

  function restoreGameoverMenuUI(sec) {
    var list = [];
    if (sec) list.push(sec);
    if (window.__MM_GAMEOVER_SEC && list.indexOf(window.__MM_GAMEOVER_SEC) === -1) list.push(window.__MM_GAMEOVER_SEC);
    var app = window.__MM_APP;
    if (app && app.sections) {
      if (app.sections.current && app.sections.current.name === "gameover") list.push(app.sections.current);
      if (app.sections.sections && app.sections.sections.gameover) list.push(app.sections.sections.gameover);
      if (app.sections.map && app.sections.map.gameover) list.push(app.sections.map.gameover);
    }
    for (var i = 0; i < list.length; i++) {
      var s = list[i];
      if (!s) continue;
      if (s.menu) restorePixiSubtree(s.menu);
      if (s.menu && s.menu.btn) {
        if (s.menu.btn.back) restorePixiSubtree(s.menu.btn.back);
        if (s.menu.btn.play) restorePixiSubtree(s.menu.btn.play);
      }
    }
  }
  window.__MM_RESTORE_GAMEOVER = restoreGameoverMenuUI;

  function spliceItem(arr, item) {
    if (!arr) return;
    var idx = arr.indexOf(item);
    if (idx !== -1) arr.splice(idx, 1);
  }

  function discardSkippedCoin(coin) {
    if (!coin) return;
    clearCoinVisual(coin);
    coin._mmData = null;
    coin.active = false;
    coin.visible = false;
    if (coin.view3d) coin.view3d.visible = false;
    spliceItem(state.activePickups, coin);
    var g = state.game;
    if (g && g.level && Array.isArray(g.level.entities) && typeof g.level._removeEntity === "function") {
      var idx = g.level.entities.indexOf(coin);
      if (idx !== -1) { try { g.level._removeEntity(coin, idx); return; } catch (e) {} }
    }
    try { coin.z = 99999; if (coin.body) coin.body.z = 99999; } catch (e) {}
  }

  window.__MM_ON_ENTITY_REMOVE = function (ent) {
    if (!ent) return;
    if (ent._mmPlane || ent._mmData) clearCoinVisual(ent);
    ent._mmData = null;
    ent._mmTrain = null;
    spliceItem(state.activePickups, ent);
    spliceItem(state.pendingCoins, ent);
    spliceItem(state.spawnedStars, ent);
    spliceItem(state.trains, ent);
    spliceItem(state.ramps, ent);
    spliceItem(state.blockers, ent);
  };

  function reskinPickupForCurrentBase(c) {
    if (!c || !c.active || !c._mmData) return;
    var d = c._mmData;
    if (d.kind === "add" && typeof d.pct === "number" && d.pct > 0) {
      var expected = calcPercentAmount(state.runBaseBalance, d.pct);
      if (d.amount !== expected) {
        d.amount = expected;
        try { attachPickupPlane(c, d); } catch (e) {}
      }
    }
  }

  function cleanupWorldBeforeReset(game) {
    var g = game || state.game;
    state._mmResetPreCleaned = true;
    state.runBaseBalance = Math.round(state.settings.startBalance);
    state.balance = state.runBaseBalance;
    state.balCacheKey = "";
    state.deck.length = 0;
    state.lastDeckKind = null;
    state.runPickupCounter = 0;

    for (var i = 0; i < state.pendingCoins.length; i++) {
      if (state.pendingCoins[i]) { clearCoinVisual(state.pendingCoins[i]); state.pendingCoins[i]._mmData = null; }
    }
    for (var j = 0; j < state.activePickups.length; j++) {
      if (state.activePickups[j]) { clearCoinVisual(state.activePickups[j]); state.activePickups[j]._mmData = null; }
    }
    for (var k = 0; k < state.spawnedStars.length; k++) {
      if (state.spawnedStars[k]) state.spawnedStars[k]._mmTrain = null;
    }
    state.pendingCoins.length = 0;
    state.activePickups.length = 0;
    state.spawnedStars.length = 0;
    state.trains.length = 0;
    state.ramps.length = 0;
    state.blockers.length = 0;

    if (g && Array.isArray(g.children)) {
      for (var ci = g.children.length - 1; ci >= 0; ci--) {
        var ch = g.children[ci];
        if (ch && (ch._mmPlane || ch._mmData)) {
          clearCoinVisual(ch);
          ch._mmData = null;
          ch._mmTrain = null;
        }
      }
    }
    try { if (typeof prewarmTextures === "function") prewarmTextures(); } catch (e) {}
  }
  window.__MM_CLEANUP_WORLD = cleanupWorldBeforeReset;

  function sweepGhostsAndSyncPickups(forceScan) {
    var g = state.game;
    if (!g) return;
    if (state.isRunning && g.stats && (!g.stats.hoverboards || g.stats.hoverboards < 50)) {
      g.stats.hoverboards = 99;
    }
    for (var i = state.activePickups.length - 1; i >= 0; i--) {
      var c = state.activePickups[i];
      if (!c || !c.active || !c.parent || !c._mmData) {
        if (c) { clearCoinVisual(c); c.visible = false; if (c.view3d) c.view3d.visible = false; }
        state.activePickups.splice(i, 1);
      } else {
        reskinPickupForCurrentBase(c);
      }
    }
    var now = performance.now();
    if (!forceScan && state._mmLastGhostScan && (now - state._mmLastGhostScan) < 200) return;
    state._mmLastGhostScan = now;
    if (Array.isArray(g.children)) {
      for (var j = g.children.length - 1; j >= 0; j--) {
        var ch = g.children[j];
        if (ch && ch._mmPlane && (!ch.active || !ch._mmData)) {
          clearCoinVisual(ch); ch.visible = false; if (ch.view3d) ch.view3d.visible = false;
        }
      }
    }
  }

  function refreshGameoverCurrencyUI() {
    try {
      if (window.__MM_COINS_TAG && window.__MM_COINS_TAG.coins && window.__MM_COINS_TAG._mmLastVal !== undefined) {
        window.__MM_COINS_TAG.coins.text = window.__MM_FORMAT_GO(window.__MM_COINS_TAG._mmLastVal);
      }
      if (window.__MM_SCOREBOARD && window.__MM_SCOREBOARD.coins && window.__MM_SCOREBOARD._mmLastCoins !== undefined) {
        window.__MM_SCOREBOARD.coins.text = window.__MM_FORMAT_GO(window.__MM_SCOREBOARD._mmLastCoins);
      }
    } catch (e) {}
  }

  function alignTitleStartPrompt() {
    var lm = window.__MM_TITLE_LABEL, sec = window.__MM_TITLE_SEC;
    if (!lm || lm._destroyed || !lm.parent || !lm.visible || lm.worldVisible === false) return;
    try {
      var txtNode = lm._text || lm;
      var txt = (typeof txtNode.text === "string" ? txtNode.text : (typeof lm.text === "string" ? lm.text : "")).trim();
      if (!txt) return;
      lm.rotation = 0.15;
      if (txtNode && typeof txtNode.updateText === "function") txtNode.updateText(true);
      var b0 = lm.getBounds();
      if (!b0 || b0.width < 5) return;

      var wt = lm.parent.worldTransform;
      var wsx = wt ? Math.hypot(wt.a, wt.b) : 1, wsy = wt ? Math.hypot(wt.c, wt.d) : wsx;
      if (!wsx || !isFinite(wsx)) wsx = 1;
      if (!wsy || !isFinite(wsy)) wsy = wsx;

      var app = window.__MM_APP;
      var r = (app && (app.renderer || (app.pixi && app.pixi.renderer) || (app.stage && app.stage.renderer))) || null;
      var viewLeft = 0, viewWidth = 0, viewHeight = 0;
      if (r) {
        viewWidth = (r.screen && r.screen.width) ? r.screen.width : (r.width / (r.resolution || 1));
        viewHeight = (r.screen && r.screen.height) ? r.screen.height : (r.height / (r.resolution || 1));
      }
      if ((!viewWidth || !isFinite(viewWidth) || !viewHeight || !isFinite(viewHeight)) && sec && sec.tapToPlayArea && typeof sec.tapToPlayArea.getBounds === "function") {
        var tb = sec.tapToPlayArea.getBounds();
        if (tb && tb.width > 50) {
          if (!viewWidth || !isFinite(viewWidth)) { viewLeft = tb.x; viewWidth = tb.width; }
          if (!viewHeight || !isFinite(viewHeight)) viewHeight = tb.height;
        }
      }
      if ((!viewWidth || !isFinite(viewWidth)) && sec && sec.w) { viewLeft = wt ? wt.tx : 0; viewWidth = sec.w * wsx; }
      if ((!viewHeight || !isFinite(viewHeight)) && sec && sec.h) viewHeight = sec.h * wsy;
      if (!viewWidth || !isFinite(viewWidth)) return;

      var sig = txt + "|" + Math.round(viewWidth);
      if (lm._mmLastSig !== sig) {
        lm._mmLastSig = sig;
        if (lm._mmOrigScale === undefined) lm._mmOrigScale = (lm.scale && lm.scale.x && isFinite(lm.scale.x)) ? Math.abs(lm.scale.x) : 1;
        if (lm.scale) lm.scale.set(lm._mmOrigScale);
        b0 = lm.getBounds();
      }
      var curSc = (lm.scale && lm.scale.x && isFinite(lm.scale.x)) ? Math.abs(lm.scale.x) : 1;
      var maxW = viewWidth * 0.88;
      if (b0.width > maxW && lm.scale) lm.scale.set(Math.max(0.25, curSc * (maxW / b0.width)));

      if (viewHeight && isFinite(viewHeight)) {
        var dyLocal = (viewHeight * 0.045) / wsy;
        if (lm._mmShiftedY === undefined || Math.abs(lm.y - lm._mmShiftedY) > 0.5) lm._mmBaseY = lm.y;
        var targetY = lm._mmBaseY + dyLocal;
        if (Math.abs(lm.y - targetY) > 0.5) lm.y = targetY;
        lm._mmShiftedY = lm.y;
      }

      var b = lm.getBounds();
      if (!b || b.width < 5) return;
      var dxGlobal = (viewLeft + viewWidth * 0.5) - (b.x + b.width * 0.5);
      if (Math.abs(dxGlobal) > 0.75) lm.x += dxGlobal / wsx;
    } catch (e) {}
  }
  window.__MM_ALIGN_TITLE = alignTitleStartPrompt;

  function getHoverboardComp() {
    var hero = state.game && state.game.hero;
    if (!hero) return null;
    if (hero.hoverboard && typeof hero.hoverboard.start === "function") return hero.hoverboard;
    if (hero.board && typeof hero.board.start === "function") return hero.board;
    for (var k in hero) {
      try {
        var v = hero[k];
        if (v && typeof v === "object" && typeof v.start === "function" && typeof v.isOn === "function" && typeof v.explode === "function") {
          return v;
        }
      } catch (e) {}
    }
    if (Array.isArray(hero.components)) {
      for (var i = 0; i < hero.components.length; i++) {
        var c = hero.components[i];
        if (c && typeof c.start === "function" && typeof c.isOn === "function" && typeof c.explode === "function") {
          return c;
        }
      }
    }
    return null;
  }

  function triggerHoverboardNow() {
    var g = state.game, pn = state.engine && state.engine.pn;
    if (!g || !state.isRunning || state.isPaused || state.settingsOpen || state.cashoutOpen || isNativeCountdownActive()) return;
    if (pn && g.state !== pn.RUNNING) return;
    var now = performance.now();
    if (state._mmLastHbTapTs && (now - state._mmLastHbTapTs) < 280) return;
    state._mmLastHbTapTs = now;
    if (g.stats) g.stats.hoverboards = 99;
    var hb = getHoverboardComp();
    if (hb && typeof hb.start === "function") {
      try { hb.start(); } catch (e) {}
    }
  }
  window.__MM_TRIGGER_HB = triggerHoverboardNow;

  function bindUniversalDoubleTapHoverboard() {
    if (state._mmDoubleTapBound) return;
    state._mmDoubleTapBound = true;

    var lastTap = null;
    var downInfo = null;

    function isUiTarget(target) {
      var el = target && target.nodeType === 3 ? target.parentElement : target;
      return !!(el && typeof el.closest === "function" && el.closest("#mm-top-bar,#mm-settings-modal,#mm-cashout-modal,#mm-pause-modal,button,input,select,textarea,a"));
    }

    function canDetect() {
      var g = state.game, pn = state.engine && state.engine.pn;
      return !!(g && state.isRunning && !state.isPaused && !state.settingsOpen && !state.cashoutOpen && !isNativeCountdownActive() && (!pn || g.state === pn.RUNNING) && state.elapsed >= 0.25);
    }

    // 1. Р•РґРёРЅС‹Р№ РґРІРѕР№РЅРѕР№ С‚Р°Рї / РґРІРѕР№РЅРѕР№ РєР»РёРє РїРѕ СЌРєСЂР°РЅСѓ (Pointer Events + fallback РЅР° Touch/Mouse)
    if (window.PointerEvent) {
      window.addEventListener("pointerdown", function (e) {
        if (e.button !== undefined && e.button !== 0) return;
        if (!canDetect() || isUiTarget(e.target)) { downInfo = null; lastTap = null; return; }
        downInfo = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), moved: false };
      }, true);

      window.addEventListener("pointermove", function (e) {
        if (!downInfo || e.pointerId !== downInfo.id) return;
        if (Math.hypot(e.clientX - downInfo.x, e.clientY - downInfo.y) > 26) {
          downInfo.moved = true;
          lastTap = null;
        }
      }, true);

      window.addEventListener("pointerup", function (e) {
        if (!downInfo || e.pointerId !== downInfo.id) return;
        var d = downInfo;
        downInfo = null;
        if (!canDetect() || d.moved) { lastTap = null; return; }
        var now = performance.now();
        if ((now - d.t) > 320 || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 26) { lastTap = null; return; }
        if (lastTap) {
          var dt = now - lastTap.t;
          var dist = Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y);
          if (dt >= 25 && dt <= 420 && dist <= 110) {
            lastTap = null;
            triggerHoverboardNow();
            return;
          }
        }
        lastTap = { x: e.clientX, y: e.clientY, t: now };
      }, true);

      window.addEventListener("pointercancel", function () { downInfo = null; lastTap = null; }, true);
    } else {
      window.addEventListener("touchstart", function (e) {
        if (!canDetect() || isUiTarget(e.target) || !e.touches || e.touches.length !== 1) { downInfo = null; lastTap = null; return; }
        var t = e.touches[0];
        downInfo = { id: t.identifier, x: t.clientX, y: t.clientY, t: performance.now(), moved: false };
      }, { capture: true, passive: true });
      window.addEventListener("touchmove", function (e) {
        if (!downInfo) return;
        for (var i = 0; i < e.changedTouches.length; i++) {
          var t = e.changedTouches[i];
          if (t.identifier === downInfo.id && Math.hypot(t.clientX - downInfo.x, t.clientY - downInfo.y) > 26) {
            downInfo.moved = true; lastTap = null;
          }
        }
      }, { capture: true, passive: true });
      window.addEventListener("touchend", function (e) {
        if (!downInfo) return;
        var ended = null;
        for (var i = 0; i < e.changedTouches.length; i++) {
          if (e.changedTouches[i].identifier === downInfo.id) { ended = e.changedTouches[i]; break; }
        }
        if (!ended) return;
        var d = downInfo; downInfo = null;
        if (!canDetect() || d.moved) { lastTap = null; return; }
        var now = performance.now();
        if ((now - d.t) > 320 || Math.hypot(ended.clientX - d.x, ended.clientY - d.y) > 26) { lastTap = null; return; }
        if (lastTap && (now - lastTap.t) >= 25 && (now - lastTap.t) <= 420 && Math.hypot(ended.clientX - lastTap.x, ended.clientY - lastTap.y) <= 110) {
          lastTap = null; triggerHoverboardNow(); return;
        }
        lastTap = { x: ended.clientX, y: ended.clientY, t: now };
      }, { capture: true, passive: true });
    }

    // 2. РџСЂСЏРјР°СЏ Р°РєС‚РёРІР°С†РёСЏ РЅР° РџРљ РїРѕ Space (РџСЂРѕР±РµР») РёР»Рё РґРІРѕР№РЅРѕРјСѓ РєР»РёРєСѓ РјС‹С€СЊСЋ
    window.addEventListener("dblclick", function (e) {
      if (!canDetect() || isUiTarget(e.target)) return;
      triggerHoverboardNow();
    }, true);

    window.addEventListener("keydown", function (e) {
      if (e.code === "Space" && !e.repeat && canDetect()) {
        e.preventDefault();
        triggerHoverboardNow();
      }
    }, true);
  }

  function isNativeCountdownActive() {
    return !!(state.game && state.game.hud && state.game.hud.countdown && state.game.hud.countdown.visible);
  }
  function clearNativeCountdown() {
    if (state.game && state.game.hud && typeof state.game.hud.clearCountdown === "function") {
      try { state.game.hud.clearCountdown(); } catch (e) {}
    }
  }

  function ensurePauseUI() {
    bindUniversalDoubleTapHoverboard();
    if (!state._mmFontsHooked && document.fonts && document.fonts.ready) {
      state._mmFontsHooked = true;
      document.fonts.ready.then(function () { state.balCacheKey = ""; });
    }
    if (!state._mmTitleLoopStarted) {
      state._mmTitleLoopStarted = true;
      (function mmTitleLoop() { if (!state.isRunning) alignTitleStartPrompt(); requestAnimationFrame(mmTitleLoop); })();
    }
    if (document.getElementById("mm-pause-modal")) return;

    var st = document.createElement("style");
    st.id = "mm-pause-style";
    st.textContent =
      "canvas{touch-action:none;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;}" +
      "#mm-pause-modal{position:fixed;display:none;flex-direction:column;justify-content:flex-end;align-items:center;background:rgba(10,14,24,0.44);box-sizing:border-box;pointer-events:auto;user-select:none;-webkit-user-select:none;}" +
      "#mm-pause-modal.mm-open{display:flex;}" +
      "#mm-pause-title{position:absolute;left:50%;top:49%;transform:translate(-50%,-50%);font-family:'Rubik','Lilita One',system-ui,sans-serif;font-weight:900;font-size:clamp(34px,5.2vw,48px);color:#ffffff;letter-spacing:1.2px;text-transform:uppercase;text-shadow:0 4px 0 rgba(0,0,0,0.68),0 6px 18px rgba(0,0,0,0.5);pointer-events:none;white-space:nowrap;}" +
      "#mm-pause-modal.mm-pause-mobile #mm-pause-title{font-size:clamp(34px,10.5vw,46px);}" +
      "#mm-pause-actions{width:100%;display:flex;justify-content:center;align-items:flex-start;gap:clamp(54px,9%,118px);padding:0 18px 18px;box-sizing:border-box;}" +
      "#mm-pause-modal.mm-pause-mobile #mm-pause-actions{justify-content:space-between;gap:14px;padding:0 16px max(18px,env(safe-area-inset-bottom,18px));}" +
      ".mm-pause-menu-wrap{display:flex;flex-direction:column;align-items:center;gap:5px;}" +
      ".mm-pause-menu-btn{width:76px;height:52px;border-radius:10px;border:2.5px solid #ffffff;background:linear-gradient(180deg,#44474d 0%,#292b2f 100%);box-shadow:0 4px 12px rgba(0,0,0,0.58),inset 0 1px 0 rgba(255,255,255,0.2);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0;outline:none;-webkit-tap-highlight-color:transparent;transition:transform .08s,filter .12s;}" +
      ".mm-pause-menu-btn svg{width:30px;height:30px;fill:#ffffff;display:block;filter:drop-shadow(0 1px 2px rgba(0,0,0,0.45));}" +
      ".mm-pause-menu-lbl{font-family:'Rubik',system-ui,sans-serif;font-weight:800;font-size:14px;color:#ffffff;text-shadow:0 2px 4px rgba(0,0,0,0.9);line-height:1.1;pointer-events:none;}" +
      ".mm-pause-resume-btn{height:52px;min-width:176px;padding:0 18px;border-radius:10px;border:2.5px solid #ffffff;background:linear-gradient(180deg,#4fd42d 0%,#30aa16 58%,#238d0e 100%);box-shadow:0 4px 12px rgba(0,0,0,0.58),inset 0 2px 0 rgba(255,255,255,0.34);color:#ffffff;font-family:'Rubik','Lilita One',system-ui,sans-serif;font-weight:900;font-size:19px;letter-spacing:0.3px;text-transform:uppercase;text-shadow:0 2px 3px rgba(0,0,0,0.52);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;outline:none;white-space:nowrap;-webkit-tap-highlight-color:transparent;transition:transform .08s,filter .12s;}" +
      "#mm-pause-modal.mm-pause-mobile .mm-pause-menu-btn{width:clamp(80px,24vw,100px);height:clamp(52px,14.5vw,62px);}" +
      "#mm-pause-modal.mm-pause-mobile .mm-pause-menu-btn svg{width:clamp(28px,8vw,34px);height:clamp(28px,8vw,34px);}" +
      "#mm-pause-modal.mm-pause-mobile .mm-pause-menu-lbl{font-size:clamp(14px,4.2vw,17px);}" +
      "#mm-pause-modal.mm-pause-mobile .mm-pause-resume-btn{height:clamp(52px,14.5vw,62px);min-width:clamp(166px,50vw,215px);padding:0 14px;font-size:clamp(18px,5.2vw,23px);}" +
      ".mm-pause-menu-btn:hover,.mm-pause-resume-btn:hover{filter:brightness(1.08);}" +
      ".mm-pause-menu-btn:active,.mm-pause-resume-btn:active{transform:scale(0.96);}";
    document.head.appendChild(st);

    var pm = document.createElement("div");
    pm.id = "mm-pause-modal";
    pm.innerHTML =
      '<div id="mm-pause-title"></div>' +
      '<div id="mm-pause-actions">' +
        '<div class="mm-pause-menu-wrap">' +
          '<button type="button" class="mm-pause-menu-btn" id="mm-pause-menu-btn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3L2.5 10.8h2.6V20h5v-5.5h3.8V20h5v-9.2h2.6L18 7.9V4.5h-2.4v1.4L12 3z"/></svg></button>' +
          '<div class="mm-pause-menu-lbl" id="mm-pause-menu-lbl"></div>' +
        '</div>' +
        '<button type="button" class="mm-pause-resume-btn" id="mm-pause-resume-btn"></button>' +
      '</div>';
    document.body.appendChild(pm);

    try {
      var cnvZ = parseInt(getComputedStyle(canvas).zIndex, 10) || 10;
      var topZ = parseInt(getComputedStyle(topBar).zIndex, 10) || (cnvZ + 10);
      var setZ = parseInt(getComputedStyle(settingsModal).zIndex, 10) || (topZ + 10);
      pm.style.zIndex = String(Math.max(cnvZ, Math.min(topZ - 1, setZ - 1)));
    } catch (e) { pm.style.zIndex = "9990"; }

    dom.pauseModal = pm;
    dom.pauseTitle = document.getElementById("mm-pause-title");
    dom.pauseMenuBtn = document.getElementById("mm-pause-menu-btn");
    dom.pauseMenuLbl = document.getElementById("mm-pause-menu-lbl");
    dom.pauseResumeBtn = document.getElementById("mm-pause-resume-btn");

    pm.addEventListener("pointerdown", stopProp);
    pm.addEventListener("touchstart", stopProp, { passive: true });
    pm.addEventListener("mousedown", stopProp);
    dom.pauseMenuBtn.addEventListener("click", goToMenu);
    dom.pauseResumeBtn.addEventListener("click", resumeFromPause);

    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) return;
      if (isNativeCountdownActive()) { clearNativeCountdown(); state.isPaused = true; syncPauseOverlay(); return; }
      if (state.game && state.isRunning && !state.isPaused && !state.settingsOpen && !state.cashoutOpen) {
        var pn = state.engine && state.engine.pn;
        if (pn && state.game.state !== pn.RUNNING) return;
        try { if (typeof state.game.pause === "function") state.game.pause(); state.isPaused = true; } catch (e) {}
        syncPauseOverlay();
      }
    });

    updatePauseLang();
    layoutPauseModal(state.overlayRect);
  }

  function onSettingsApplied() {
    refreshGameoverCurrencyUI();
    alignTitleStartPrompt();
    if (!state.isRunning) {
      state.runBaseBalance = Math.round(state.settings.startBalance);
      state.balance = state.runBaseBalance;
      state.deck.length = 0;
      state.balCacheKey = "";
      try { if (typeof prewarmTextures === "function") prewarmTextures(); } catch (e) {}
      sweepGhostsAndSyncPickups(true);
    }
  }

  function updatePauseLang() {
    refreshGameoverCurrencyUI();
    alignTitleStartPrompt();
    if (!dom.pauseTitle) return;
    var isEn = state.settings.lang === "en";
    dom.pauseTitle.textContent = isEn ? "PAUSE" : "\u041f\u0410\u0423\u0417\u0410";
    dom.pauseMenuLbl.textContent = isEn ? "Menu" : "\u041c\u0435\u043d\u044e";
    dom.pauseMenuBtn.title = dom.pauseMenuLbl.textContent;
    dom.pauseResumeBtn.textContent = isEn ? "RESUME" : "\u041f\u0420\u041e\u0414\u041e\u041b\u0416\u0418\u0422\u042c";
  }

  function layoutPauseModal(r) {
    alignTitleStartPrompt();
    if (!dom.pauseModal || !r) return;
    dom.pauseModal.style.left = r.left + "px";
    dom.pauseModal.style.top = r.top + "px";
    dom.pauseModal.style.width = r.width + "px";
    dom.pauseModal.style.height = r.height + "px";
    dom.pauseModal.classList.toggle("mm-pause-mobile", r.height > r.width);
  }

  function syncPauseOverlay() {
    sweepGhostsAndSyncPickups(false);
    var pn = state.engine && state.engine.pn;
    if (state.game && pn && state.game.state === pn.GAMEOVER) restoreGameoverMenuUI();
    if (!dom.pauseModal) return;
    var counting = isNativeCountdownActive();
    if (counting && (!state.isRunning || state.settingsOpen || state.cashoutOpen)) { clearNativeCountdown(); counting = false; }
    var engPaused = !!(state.game && pn && state.game.state === pn.PAUSED);
    var show = !!(state.isRunning && (state.isPaused || engPaused) && !counting && !state.settingsOpen && !state.cashoutOpen);
    if (show !== state._mmPauseVis) {
      state._mmPauseVis = show;
      if (show) { updatePauseLang(); layoutPauseModal(state.overlayRect); dom.pauseModal.classList.add("mm-open"); syncNativeUI(); }
      else { dom.pauseModal.classList.remove("mm-open"); }
    }
  }

  function resumeFromPause() {
    if (!state.game || isNativeCountdownActive()) return;
    try { if (dom.pauseResumeBtn) dom.pauseResumeBtn.blur(); } catch (e) {}
    var app = window.__MM_APP;
    try { if (app && app.sections && typeof app.sections.close === "function") app.sections.close(); } catch (e) {}
    try { if (app && typeof app.resume === "function") app.resume(); } catch (e) {}
    state.isPaused = false; state._mmPauseVis = false;
    if (dom.pauseModal) dom.pauseModal.classList.remove("mm-open");
    try {
      if (state.game.hud && state.game.hud.countdown) state.game.hud.countdown.alpha = 1;
      state.game.timeScale = 1;
      if (typeof state.game.resume === "function") state.game.resume(3);
    } catch (e) {}
    syncPauseOverlay();
  }

  function togglePauseManual() {
    if (!state.game || !state.isRunning || state.settingsOpen || state.cashoutOpen) return;
    if (isNativeCountdownActive()) { clearNativeCountdown(); state.isPaused = true; syncPauseOverlay(); return; }
    var pn = state.engine && state.engine.pn;
    if (state.isPaused || !!(pn && state.game.state === pn.PAUSED)) { resumeFromPause(); }
    else {
      try { if (typeof state.game.pause === "function") state.game.pause(); else state.game.timeScale = 0; state.isPaused = true; } catch (e) {}
      syncPauseOverlay(); setTimeout(syncNativeUI, 30);
    }
  }

  function goToMenu() {
    clearNativeCountdown(); closeSettings();
    cashoutModal.classList.remove("mm-open");
    if (dom.pauseModal) dom.pauseModal.classList.remove("mm-open");
    state.cashoutOpen = false; state.exitDelayLeft = 0; removePortal3D();
    try { sessionStorage.removeItem("mm_autorun"); } catch (e) {}
    location.reload();
  }

  function startNewRun() {
    clearNativeCountdown();
    cashoutModal.classList.remove("mm-open");
    if (dom.pauseModal) dom.pauseModal.classList.remove("mm-open");
    state.cashoutOpen = false; state.exitDelayLeft = 0; removePortal3D(); state.runInitialized = false;
    try { sessionStorage.removeItem("mm_autorun"); } catch (e) {}
    location.reload();
  }

  function updateExitBtnUI() {
    if (!dom.exitBtn) return;
    var ready = !state.portal && state.exitDelayLeft <= 0 && state.exitCooldown <= 0;
    dom.exitBtn.classList.toggle("mm-gray", !ready);
  }

  // =========================================================================
  // ГРАФИКА v15: рассеянное свечение позади номиналов, ÷2, 2x и портала
  // =========================================================================

  function drawDiv2Shape(c, cx, cy, scale) {
    c.save();
    c.translate(cx, cy);
    c.scale(scale, scale);

    var barX = -76, barY = -9, barW = 62, barH = 22, barR = 8;
    var dotX = -58, dotW = 25, dotH = 23, dotR = 8;
    var topDotY = -46;
    var botDotY = 26;
    var twoX = 35, twoY = 5;

    c.font = makeNumFont(164);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.lineJoin = "round";
    c.miterLimit = 2;

    c.save();
    c.shadowColor = "rgba(0, 0, 0, 0.42)";
    c.shadowBlur = 6;
    c.shadowOffsetY = 4;
    c.lineWidth = 23;
    c.strokeStyle = "#ffffff";
    roundRectPath(c, barX, barY, barW, barH, barR); c.stroke();
    roundRectPath(c, dotX, topDotY, dotW, dotH, dotR); c.stroke();
    roundRectPath(c, dotX, botDotY, dotW, dotH, dotR); c.stroke();
    c.strokeText("2", twoX, twoY);
    c.restore();

    c.lineWidth = 23;
    c.strokeStyle = "#ffffff";
    roundRectPath(c, barX, barY, barW, barH, barR); c.stroke();
    roundRectPath(c, dotX, topDotY, dotW, dotH, dotR); c.stroke();
    roundRectPath(c, dotX, botDotY, dotW, dotH, dotR); c.stroke();
    c.strokeText("2", twoX, twoY);

    var dg = c.createLinearGradient(0, -66, 0, 66);
    dg.addColorStop(0, "#ff483e");
    dg.addColorStop(0.55, "#fc342b");
    dg.addColorStop(1, "#e8221b");
    c.fillStyle = dg;
    roundRectPath(c, barX, barY, barW, barH, barR); c.fill();
    roundRectPath(c, dotX, topDotY, dotW, dotH, dotR); c.fill();
    roundRectPath(c, dotX, botDotY, dotW, dotH, dotR); c.fill();
    c.fillText("2", twoX, twoY);

    c.restore();
  }

  function drawPickupToCanvas(cnv, data, flipY) {
    var c = cnv.getContext("2d");
    c.clearRect(0, 0, cnv.width, cnv.height);
    c.save();
    if (flipY) {
      c.translate(0, cnv.height);
      c.scale(1, -1);
    }

    var cx = cnv.width / 2;
    var cy = cnv.height / 2;

    if (data.kind === "div2") {
      c.save();
      var redGlow = c.createRadialGradient(cx, cy, 10, cx, cy, Math.min(cx, cy) - 4);
      redGlow.addColorStop(0.00, "rgba(255, 58, 48, 0.48)");
      redGlow.addColorStop(0.40, "rgba(235, 34, 28, 0.28)");
      redGlow.addColorStop(0.72, "rgba(195, 22, 20, 0.10)");
      redGlow.addColorStop(1.00, "rgba(165, 16, 16, 0.00)");
      c.fillStyle = redGlow;
      c.beginPath();
      c.arc(cx, cy, Math.min(cx, cy) - 4, 0, Math.PI * 2);
      c.fill();
      c.restore();

      drawDiv2Shape(c, cx, cy, 1);
      c.restore();
      return;
    }

    c.save();
    c.translate(cx, cy);
    c.scale(1.42, 0.88);
    var greenGlow = c.createRadialGradient(0, 0, 12, 0, 0, 128);
    greenGlow.addColorStop(0.00, "rgba(38, 204, 98, 0.46)");
    greenGlow.addColorStop(0.40, "rgba(24, 168, 76, 0.28)");
    greenGlow.addColorStop(0.72, "rgba(18, 128, 56, 0.10)");
    greenGlow.addColorStop(1.00, "rgba(14, 98, 44, 0.00)");
    c.fillStyle = greenGlow;
    c.beginPath();
    c.arc(0, 0, 128, 0, Math.PI * 2);
    c.fill();
    c.restore();

    var label = "+" + formatInt(data.amount);
    c.translate(cx, cy);
    var fs = label.length <= 4 ? 114 : (label.length <= 6 ? 100 : (label.length <= 8 ? 88 : 74));
    c.font = makeNumFont(fs);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.lineJoin = "round";
    c.miterLimit = 2;

    c.save();
    c.shadowColor = "rgba(8, 36, 18, 0.46)";
    c.shadowBlur = 7;
    c.shadowOffsetY = 4;
    c.lineWidth = 22;
    c.strokeStyle = "#10632b";
    c.strokeText(label, 0, 3);
    c.restore();

    c.lineWidth = 21;
    c.strokeStyle = "#1a8a3d";
    c.strokeText(label, 0, 0);

    c.fillStyle = "#ffffff";
    c.fillText(label, 0, 0);
    c.restore();
  }

  function buildPickupInfo(data, flipY) {
    var cnv = document.createElement("canvas");
    if (data.kind === "div2") {
      cnv.width = 320;
      cnv.height = 268;
      drawPickupToCanvas(cnv, data, flipY);
      return { canvas: cnv, w: 17.55, h: 14.7, data: data, flipY: flipY, kind: "pickup" };
    }
    cnv.width = 448;
    cnv.height = 240;
    drawPickupToCanvas(cnv, data, flipY);
    var boost = data.pct >= 1 ? 1.12 : (data.pct >= 0.5 ? 1.06 : 1.0);
    return { canvas: cnv, w: 25.5 * boost, h: 13.7 * boost, data: data, flipY: flipY, kind: "pickup" };
  }

  function drawStarGlowToCanvas(cnv) {
    var c = cnv.getContext("2d");
    var w = cnv.width;
    var h = cnv.height;
    var cx = w * 0.5;
    var cy = h * 0.5;
    var r = cx - 2;
    c.clearRect(0, 0, w, h);

    var g = c.createRadialGradient(cx, cy, r * 0.1, cx, cy, r);
    g.addColorStop(0.00, "rgba(255, 214, 46, 0.50)");
    g.addColorStop(0.38, "rgba(245, 178, 22, 0.30)");
    g.addColorStop(0.70, "rgba(218, 136, 12, 0.10)");
    g.addColorStop(1.00, "rgba(188, 108, 8, 0.00)");
    c.fillStyle = g;
    c.beginPath();
    c.arc(cx, cy, r, 0, Math.PI * 2);
    c.fill();
  }

  function buildStarGlowInfo() {
    var cnv = document.createElement("canvas");
    cnv.width = 128;
    cnv.height = 128;
    drawStarGlowToCanvas(cnv);
    return { canvas: cnv, w: 17.5, h: 17.5, flipY: false, kind: "starGlow" };
  }

  function drawPortalMainToCanvas(cnv, flipY) {
    var c = cnv.getContext("2d");
    var W = cnv.width;
    var H = cnv.height;
    c.clearRect(0, 0, W, H);
    c.save();
    if (flipY) {
      c.translate(0, H);
      c.scale(1, -1);
    }

    var drawSize = W * PORTAL_PAD_SCALE;
    var off = (W - drawSize) * 0.5;

    if (state.portalCustomCanvas) {
      c.drawImage(state.portalCustomCanvas, off, off, drawSize, drawSize);
      c.restore();
      return;
    }

    var sc = drawSize / 512;
    c.translate(off, off);
    c.scale(sc, sc);

    c.save();
    c.translate(256, 88);
    c.beginPath();
    c.moveTo(-24, -56); c.lineTo(24, -56); c.lineTo(24, -4); c.lineTo(58, -4);
    c.lineTo(0, 58); c.lineTo(-58, -4); c.lineTo(-24, -4); c.closePath();
    c.lineJoin = "round"; c.lineWidth = 10; c.strokeStyle = "#0b3d18"; c.stroke();
    c.fillStyle = "#3fe04d"; c.fill();
    c.restore();

    var g = c.createRadialGradient(256, 305, 20, 256, 305, 190);
    g.addColorStop(0, "#fef9c3");
    g.addColorStop(0.55, "#4ade80");
    g.addColorStop(1, "#15803d");
    c.fillStyle = g;
    c.beginPath(); c.arc(256, 305, 190, 0, Math.PI * 2); c.fill();
    c.lineWidth = 14; c.strokeStyle = "#fde047"; c.stroke();

    var signText = tr("portalSign");
    c.font = isAsciiText(signText) ? makeNumFont(88) : "800 78px " + CYR_FONT;
    c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
    c.lineWidth = 16; c.strokeStyle = "#052e16"; c.strokeText(signText, 256, 305);
    c.fillStyle = "#d9f99d"; c.fillText(signText, 256, 305);
    c.restore();
  }

  function buildPortalMainInfo(flipY) {
    var cnv = document.createElement("canvas");
    cnv.width = PORTAL_TEX_SIZE;
    cnv.height = PORTAL_TEX_SIZE;
    drawPortalMainToCanvas(cnv, flipY);
    return { canvas: cnv, w: PORTAL_ARCH_SIZE, h: PORTAL_ARCH_SIZE, flipY: flipY, kind: "portalArch" };
  }

  function redrawAllCachedTextures() {
    state.balCacheKey = "";
    state.fxCache = {};
    for (var k in state.texCache) {
      var info = state.texCache[k];
      if (!info || !info.canvas) continue;
      if (info.kind === "portalArch") drawPortalMainToCanvas(info.canvas, info.flipY);
      else if (info.kind === "starGlow") drawStarGlowToCanvas(info.canvas);
      else if (info.kind === "pickup") drawPickupToCanvas(info.canvas, info.data, info.flipY);
      if (info.tex && info.tex.baseTexture && typeof info.tex.baseTexture.update === "function") {
        try { info.tex.baseTexture.update(); } catch (e) {}
      }
    }
  }

  if (document.fonts) {
    try {
      document.fonts.load("400 48px 'Lilita One'").then(redrawAllCachedTextures);
      document.fonts.load("800 48px 'Rubik'").then(function () {
        redrawAllCachedTextures();
        syncNativeUI();
      });
      if (document.fonts.ready) {
        document.fonts.ready.then(function () {
          redrawAllCachedTextures();
          syncNativeUI();
        });
      }
      if (document.fonts.addEventListener) {
        document.fonts.addEventListener("loadingdone", redrawAllCachedTextures);
      }
    } catch (e) {}
  }

  function getCachedTextureInfo(cacheKey, builderFn) {
    if (!state.engine || !state.engine.PIXI) return null;
    var PIXI = state.engine.PIXI;
    if (!state.texCache[cacheKey]) {
      var info = builderFn();
      var tex = PIXI.Texture.from(info.canvas);
      PIXI.utils.TextureCache[cacheKey] = tex;
      info.key = cacheKey;
      info.tex = tex;
      state.texCache[cacheKey] = info;
    }
    return state.texCache[cacheKey];
  }

  function create3DPlane(cacheKey, builderFn, blendMode) {
    if (!state.use3DSprites || !state.engine || !state.engine.H || !state.engine.H.plane) return null;
    var bm = blendMode || 0;
    try {
      var info = getCachedTextureInfo(cacheKey, builderFn);
      if (!info) return null;
      var p = state.engine.H.plane(info.w, info.h, 0.99, info.key, bm);
      if (p && p.view3d) {
        if (p.view3d.state) {
          p.view3d.state.blend = true;
          p.view3d.state.blendMode = bm;
          p.view3d.state.depthTest = true;
          p.view3d.state.culling = false;
          if ("depthMask" in p.view3d.state) p.view3d.state.depthMask = false;
        }
        if (p.view3d.material) p.view3d.material.opacity = 1;
      }
      return p;
    } catch (e) {
      state.use3DSprites = false;
      return null;
    }
  }

  function createPortalGlowPlane() {
    if (!state.use3DSprites || !state.engine || !state.engine.H || !state.engine.H.plane) return null;
    try {
      var steps = ensurePortalGlowSteps();
      if (!steps || !steps.length) return null;
      var p = state.engine.H.plane(PORTAL_GLOW_SIZE, PORTAL_GLOW_SIZE, 0.99, steps[0].key, 0);
      if (p && p.view3d) {
        if (p.view3d.state) {
          p.view3d.state.blend = true;
          p.view3d.state.blendMode = 0;
          p.view3d.state.depthTest = true;
          p.view3d.state.culling = false;
          if ("depthMask" in p.view3d.state) p.view3d.state.depthMask = false;
        }
        if (p.view3d.material) p.view3d.material.opacity = 1;
      }
      return p;
    } catch (e) {
      return null;
    }
  }

  function attachStarGlow(star) {
    if (!star || star._mmStarGlow || !state.use3DSprites) return;
    var g = create3DPlane("mm_v15_star_glow", buildStarGlowInfo, 0);
    if (!g) return;
    g.x = 0;
    g.y = 0;
    g.z = -1.8;
    try {
      star.addChild(g);
      star._mmStarGlow = g;
    } catch (e) {}
  }

  function prewarmTextures() {
    if (!state.engine || !state.engine.PIXI) return;
    var base = state.runBaseBalance;
    if (state.prewarmedBase === base && state.prewarmedLang === state.settings.lang) return;
    state.prewarmedBase = base;
    state.prewarmedLang = state.settings.lang;

    var pcts = [0.10, 0.25, 0.50, 1.00];
    for (var i = 0; i < pcts.length; i++) {
      var pct = pcts[i];
      var amt = calcPercentAmount(base, pct);
      var d = { kind: "add", pct: pct, amount: amt };
      var key = "mm_v15_add_" + pct + "_" + amt;
      getCachedTextureInfo(key, (function (item) {
        return function () { return buildPickupInfo(item, true); };
      })(d));
      getFxSprite("add", "+" + formatInt(amt), 38);
    }
    getCachedTextureInfo("mm_v15_div2", function () { return buildPickupInfo({ kind: "div2" }, true); });
    getCachedTextureInfo("mm_v15_star_glow", buildStarGlowInfo);
    getCachedTextureInfo("mm_v15_portal_arch", function () { return buildPortalMainInfo(true); });
    ensurePortalGlowSteps();
    getFxSprite("div2", "÷2", 46);
    getFxSprite("mul2", "×2", 46);
  }

  function clearCoinVisual(coin) {
    if (!coin) return;
    if (coin.model) {
      try { coin.removeChild(coin.model); } catch (e) {}
      coin.model = null;
    }
    if (coin.shine) {
      try {
        if (coin.shine.view) coin.removeChild(coin.shine.view);
        coin.shine.update = function () {};
      } catch (e) {}
    }
    if (coin._mmPlane) {
      var mmP = coin._mmPlane;
      try {
        mmP.visible = false; mmP.renderable = false; mmP.y = -99999;
        if (mmP.view3d) {
          mmP.view3d.visible = false; mmP.view3d.renderable = false;
          if (mmP.view3d.scale && mmP.view3d.scale.set) mmP.view3d.scale.set(0, 0, 0);
          if (mmP.view3d.parent && mmP.view3d.parent.removeChild) mmP.view3d.parent.removeChild(mmP.view3d);
        }
        coin.removeChild(mmP);
        if (mmP.parent && mmP.parent.removeChild) mmP.parent.removeChild(mmP);
      } catch (e) {}
      coin._mmPlane = null;
    }
    var mmLists = [coin.children, coin.view3d && coin.view3d.children];
    for (var mmLi = 0; mmLi < mmLists.length; mmLi++) {
      var mmArr = mmLists[mmLi];
      if (!mmArr || !mmArr.length) continue;
      for (var mmCi = mmArr.length - 1; mmCi >= 0; mmCi--) {
        var mmCh = mmArr[mmCi];
        if (mmCh && mmCh._mmVisual) {
          try {
            mmCh.visible = false; mmCh.renderable = false;
            if (mmCh.scale && mmCh.scale.set) mmCh.scale.set(0, 0, 0);
            if (mmCh.view3d) {
              mmCh.view3d.visible = false; mmCh.view3d.renderable = false;
              if (mmCh.view3d.parent && mmCh.view3d.parent.removeChild) mmCh.view3d.parent.removeChild(mmCh.view3d);
            }
            if (mmCh.parent && mmCh.parent.removeChild) mmCh.parent.removeChild(mmCh);
          } catch (e) {}
        }
      }
    }
  }

  // --- Поезда ---
  function getTrainBounds(tr) {
    if (!tr || !tr.body) return null;
    var b = tr.body;
    var front = typeof b.front === "number" ? b.front : b.z - (b.depth || 60) * 0.5;
    var back = typeof b.back === "number" ? b.back : b.z + (b.depth || 60) * 0.5;
    if (front > back) { var t = front; front = back; back = t; }
    var top = typeof b.top === "number" ? b.top : (b.bottom || 0) + (b.height || 29);
    return { x: b.x, z: b.z, front: front, back: back, bottom: b.bottom || 0, top: top };
  }

  function findTrainUnder(x, y, z) {
    if (y < 18) return null;
    var best = null;
    var bestDist = 1e9;
    for (var i = 0; i < state.trains.length; i++) {
      var tr = state.trains[i];
      if (!tr || !tr.body || !tr.parent) continue;
      if (Math.abs(tr.body.x - x) > 10) continue;
      var tb = getTrainBounds(tr);
      if (z >= tb.front - 20 && z <= tb.back + 20) {
        var d = Math.abs(z - tb.z);
        if (d < bestDist) { bestDist = d; best = tr; }
      }
    }
    return best;
  }

  function attachStarToTrainIfNeeded(star) {
    if (!star || !star.body) return;
    var yVal = typeof star.body.bottom === "number" ? star.body.bottom : star.body.y;
    var tr = findTrainUnder(star.body.x, Math.max(yVal, star.body.y), star.body.z);
    if (tr && tr.body) {
      var tb = getTrainBounds(tr);
      star._mmTrain = tr;
      star._mmTrainDz = star.body.z - tr.body.z;
      star._mmTrainTop = Math.max(29, tb.top);
      star.body.x = tr.body.x;
      star.body.bottom = star._mmTrainTop - 1.5;
    } else {
      star._mmTrain = null;
    }
  }

  function spawnOriginal2xStar(x, bottomY, yCenter, z) {
    if (!state.game || !state.engine || !state.engine.PickupMultiplier) return false;
    try {
      var star = state.game.pool.get(state.engine.PickupMultiplier);
      if (!star || !star.body) return false;
      star._mmTrain = null;
      star.body.x = x;
      if (typeof bottomY === "number" && bottomY >= 20) {
        star.body.bottom = bottomY - 1.5;
      } else {
        star.body.bottom = Math.max(0, (typeof bottomY === "number" ? bottomY : 0) - 0.5);
      }
      star.body.z = z;
      star.active = true;
      star.init();
      attachStarGlow(star);
      if (star.halo && typeof star.halo.reset === "function") star.halo.reset();
      attachStarToTrainIfNeeded(star);
      star.visible = true; if (star.view3d) star.view3d.visible = true; state.game.addChild(star); if (state.spawnedStars.indexOf(star) === -1) state.spawnedStars.push(star);
      return true;
    } catch (e) {
      return false;
    }
  }

  function attachPickupPlane(coin, data) {
    clearCoinVisual(coin);
    coin._mmData = data;
    coin._mmOrigX = coin.body.x;
    coin._mmPhase = Math.random() * Math.PI * 2;
    coin.body.width = 13;
    coin.body.height = 10;
    coin.body.depth = 13;

    var tKey = data.kind === "add"
      ? "mm_v15_add_" + data.pct + "_" + data.amount
      : "mm_v15_div2";
    var plane = create3DPlane(tKey, function () { return buildPickupInfo(data, true); }, 0);
    if (plane) {
      coin._mmBaseY = data.kind === "div2" ? 1.5 : 0.6;
      plane.y = coin._mmBaseY;
      plane.z = 0;
      coin.visible = true; if (coin.view3d) coin.view3d.visible = true; plane._mmVisual = true; plane.visible = true; if (plane.view3d) { plane.view3d._mmVisual = true; plane.view3d.visible = true; } coin.addChild(plane); coin._mmPlane = plane;
    }
  }

  function refreshActivePickupAmounts() {
    for (var i = 0; i < state.activePickups.length; i++) {
      var coin = state.activePickups[i];
      if (!coin || !coin._mmData || !coin.active) continue;
      if (coin._mmData.kind === "add") {
        var newAmt = calcPercentAmount(state.runBaseBalance, coin._mmData.pct);
        if (newAmt !== coin._mmData.amount) {
          coin._mmData.amount = newAmt;
          attachPickupPlane(coin, coin._mmData);
        }
      }
    }
  }

  function isSpotNearExisting(x, z, minSameLane, minAnyLane) {
    for (var j = 0; j < state.activePickups.length; j++) {
      var o = state.activePickups[j];
      if (!o || !o.body || !o.active || !o._mmData) continue;
      var dz = Math.abs(o.body.z - z);
      var dx = Math.abs(o.body.x - x);
      if (dz < minSameLane && dx < 12) return true;
      if (dz < minAnyLane) return true;
    }
    for (var s = 0; s < state.spawnedStars.length; s++) {
      var st = state.spawnedStars[s];
      if (!st || !st.body || !st.active) continue;
      if (Math.abs(st.body.z - z) < minSameLane && Math.abs(st.body.x - x) < 14) return true;
    }
    return false;
  }

  function processPendingCoins() { if (!state.pendingCoins.length) return; if (!state.isRunning) { state.runBaseBalance = Math.round(state.settings.startBalance); state.balance = state.runBaseBalance; }
    var queue = state.pendingCoins.splice(0, state.pendingCoins.length);
    for (var i = 0; i < queue.length; i++) {
      var coin = queue[i];
      if (!coin || !coin.body || !coin.active) continue;
      clearCoinVisual(coin);

      if (coin.body.z > -90) {
        discardSkippedCoin(coin);
        continue;
      }

      if (isSpotNearExisting(coin.body.x, coin.body.z, 92, 34)) {
        discardSkippedCoin(coin);
        continue;
      }

      var allowSpecial = coin.body.z <= -210;
      var data = nextBalancedPick(allowSpecial);

      if (data.kind === "mul2") {
        var bottomY = typeof coin.body.bottom === "number" ? coin.body.bottom : coin.body.y - 5;
        if (spawnOriginal2xStar(coin.body.x, bottomY, coin.body.y, coin.body.z)) {
          discardSkippedCoin(coin);
          continue;
        }
        data = { kind: "add", pct: 0.50, amount: calcPercentAmount(state.runBaseBalance, 0.50) };
      }

      attachPickupPlane(coin, data); if (state.activePickups.indexOf(coin) === -1) state.activePickups.push(coin);
    }
  }

  function isPointClearForGroundPickup(x, z) {
    for (var i = 0; i < state.trains.length; i++) {
      var tb = getTrainBounds(state.trains[i]);
      if (!tb) continue;
      if (Math.abs(tb.x - x) < 12 && z >= tb.front - 18 && z <= tb.back + 18) return false;
    }
    for (var j = 0; j < state.blockers.length; j++) {
      var blk = state.blockers[j];
      if (!blk || !blk.body) continue;
      if (Math.abs(blk.body.x - x) < 12 && Math.abs(blk.body.z - z) < 22) return false;
    }
    for (var r = 0; r < state.ramps.length; r++) {
      var rmp = state.ramps[r];
      if (!rmp || !rmp.body) continue;
      if (Math.abs(rmp.body.x - x) < 12 && Math.abs(rmp.body.z - z) < 42) return false;
    }
    return true;
  }

  function seedOpeningCorridor() {
    if (!state.game || !state.engine || !state.engine.Coin) return;
    var hero = state.game.hero;
    var hz = hero && hero.body ? hero.body.z : 0;

    var nearCount = 0;
    for (var i = 0; i < state.activePickups.length; i++) {
      var c = state.activePickups[i];
      if (c && c.active && c.body && c.body.z <= hz - 150 && c.body.z >= hz - 640) nearCount++;
    }
    if (nearCount >= 3) return;

    var slots = [hz - 230, hz - 385, hz - 540];
    for (var k = 0; k < slots.length; k++) {
      var sz = slots[k];
      var sx = 0;
      if (isSpotNearExisting(sx, sz, 95, 45)) continue;
      if (!isPointClearForGroundPickup(sx, sz)) continue;

      try {
        var coin = state.game.pool.get(state.engine.Coin);
        if (!coin || !coin.body) continue;
        coin.body.x = sx;
        coin.body.bottom = 0;
        coin.body.z = sz;
        coin.arc = false;
        coin.movable && coin.movable.reset && coin.movable.reset();
        coin.attractable && coin.attractable.reset && coin.attractable.reset();
        coin.body.velocity && coin.body.velocity.reset && coin.body.velocity.reset();
        coin.body.movable = false;
        coin.active = true;
        clearCoinVisual(coin); coin._mmData = null; coin.visible = true; if (coin.view3d) coin.view3d.visible = true; state.game.addChild(coin);

        var data = nextBalancedPick(k >= 1);
        if (data.kind === "mul2") {
          data = { kind: "add", pct: 0.25, amount: calcPercentAmount(state.runBaseBalance, 0.25) };
        }
        attachPickupPlane(coin, data); if (state.activePickups.indexOf(coin) === -1) state.activePickups.push(coin);
      } catch (e) {}
    }
  }

  // --- Скрытый спавн портала за горизонтом ---
  function evaluatePortalSpot(laneX, pz, heroZ, heroSpeed) {
    for (var b = 0; b < state.blockers.length; b++) {
      var blk = state.blockers[b];
      if (!blk || !blk.body) continue;
      if (Math.abs(blk.body.x - laneX) < 12 && Math.abs(blk.body.z - pz) < 38) return null;
    }
    for (var r = 0; r < state.ramps.length; r++) {
      var rmp = state.ramps[r];
      if (!rmp || !rmp.body) continue;
      if (Math.abs(rmp.body.x - laneX) < 12 && Math.abs(rmp.body.z - pz) < 55) return null;
    }

    var distToPortal = Math.max(0, heroZ - pz);
    var framesToReach = distToPortal / Math.max(1.5, heroSpeed || 2.2);
    var roofY = null;

    for (var i = 0; i < state.trains.length; i++) {
      var tr = state.trains[i];
      var tb = getTrainBounds(tr);
      if (!tb) continue;
      if (Math.abs(tb.x - laneX) > 12) continue;

      var isMoving = !!(tr._mmSpeed && Math.abs(tr._mmSpeed) > 0.01) || (tr.body.velocity && Math.abs(tr.body.velocity.z) > 0.01);
      if (isMoving) {
        var spd = Math.abs(tr._mmSpeed || (tr.body.velocity ? tr.body.velocity.z : 0) || 2);
        var projBack = tb.back + spd * framesToReach;
        if (pz >= tb.front - 35 && pz <= projBack + 35) return null;
        continue;
      }

      var insideTrain = pz >= tb.front - 24 && pz <= tb.back + 24;
      if (insideTrain) {
        var safelyOnRoof = pz >= tb.front + 14 && pz <= tb.back - 14;
        if (!safelyOnRoof) return null;
        roofY = Math.max(29, tb.top);
      }
    }

    if (roofY !== null) return { x: laneX, y: roofY, z: pz, onTrain: true };
    return { x: laneX, y: 0, z: pz, onTrain: false };
  }

  function findBestPortalSpot(heroZ, heroSpeed, offsets) {
    var lw = (state.engine && state.engine.B && state.engine.B.laneWidth) || 20;
    var lanes = [-1, 0, 1];
    for (var s = lanes.length - 1; s > 0; s--) {
      var r = Math.floor(Math.random() * (s + 1));
      var tmp = lanes[s]; lanes[s] = lanes[r]; lanes[r] = tmp;
    }

    var railCand = null;
    var roofCand = null;
    for (var oi = 0; oi < offsets.length && !railCand; oi++) {
      var pz = heroZ - offsets[oi];
      for (var li = 0; li < lanes.length; li++) {
        var spot = evaluatePortalSpot(lanes[li] * lw, pz, heroZ, heroSpeed);
        if (!spot) continue;
        if (!spot.onTrain) { railCand = spot; break; }
        else if (!roofCand) roofCand = spot;
      }
    }
    return railCand && roofCand ? (Math.random() < 0.72 ? railCand : roofCand) : (railCand || roofCand);
  }

  function requestExitPortal() {
    if (!state.game || !state.isRunning || state.isPaused || state.settingsOpen || state.cashoutOpen) return;
    if (state.exitCooldown > 0 || state.exitDelayLeft > 0 || state.portal) return;

    state.exitDelayLeft = 1.2 + Math.random() * 2.5;
    updateExitBtnUI();
  }

  function spawnExitPortalNow() {
    if (!state.game || !state.isRunning || state.portal) return;
    var hero = state.game.hero;
    if (!hero || !hero.body) return;

    var heroSpeed = (state.game.stats && state.game.stats.speed) || 2.4;
    var chosen = findBestPortalSpot(hero.body.z, heroSpeed, [860, 910, 960, 820, 1020]);
    if (!chosen) {
      state.exitDelayLeft = 0.25;
      return;
    }

    var centerY = chosen.y + 13.4;
    var glow = createPortalGlowPlane();
    var arch = create3DPlane("mm_v15_portal_arch", function () { return buildPortalMainInfo(true); }, 0);

    if (glow) {
      glow.x = chosen.x;
      glow.y = centerY - PORTAL_CIRCLE_OFFSET_Y;
      glow.z = chosen.z - 1.0;
      if (glow.scale) glow.scale.set(0.0001);
      try { state.game.addChild(glow); } catch (e) {}
    }
    if (arch) {
      arch.x = chosen.x;
      arch.y = centerY;
      arch.z = chosen.z;
      if (arch.scale) arch.scale.set(0.0001);
      if (arch.view3d && arch.view3d.material) arch.view3d.material.opacity = 0;
      try { state.game.addChild(arch); } catch (e) {}
    }

    state.portal = {
      x: chosen.x,
      y: chosen.y,
      centerY: centerY,
      z: chosen.z,
      onTrain: chosen.onTrain,
      glow: glow,
      arch: arch,
      lastGlowStep: 0,
      born: performance.now(),
      lastSafeCheckTs: performance.now(),
      visAlpha: 0,
      glowAlpha: 0
    };
    updateExitBtnUI();
  }

  function renderCashoutValue(el, amountInt) {
    var cur = state.settings.currency;
    var numStr = formatInt(amountInt);
    if (!cur) {
      el.textContent = numStr;
      return;
    }
    if (isAsciiText(cur)) {
      el.textContent = numStr + " " + cur;
    } else {
      el.innerHTML = numStr + ' <span class="mm-win-cur-cyr">' + cur.replace(/</g, "&lt;") + "</span>";
    }
  }

  function triggerCashout() {
    if (state.cashoutOpen) return;
    state.cashoutOpen = true;
    state.isRunning = false;
    state.exitDelayLeft = 0;
    removePortal3D();

    if (state.game) { try { state.game.sfx && state.game.sfx.play("pickup_powerup", { volume: 0.85 }); } catch (e) {} }
    var app = window.__MM_APP;
    if (app && typeof app.suspend === "function") { try { app.suspend(); } catch (e) {} }
    else if (state.game) { try { if (typeof state.game.pause === "function") state.game.pause(); state.game.timeScale = 0; } catch (e) {} }

    var target = Math.round(state.balance);
    var dur = 950;
    var t0 = performance.now();

    dom.winAgainBtn.textContent = tr("newRunBtn");
    layoutCashoutCard(syncOverlayBounds(true));
    renderCashoutValue(dom.winVal, 0);
    cashoutModal.classList.add("mm-open");
    setTimeout(syncNativeUI, 50);

    function stepCount(now) {
      if (!state.cashoutOpen) return;
      var p = Math.min(1, (now - t0) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      var curInt = p >= 1 ? target : Math.round(target * eased);
      renderCashoutValue(dom.winVal, curInt);
      if (p < 1) requestAnimationFrame(stepCount);
    }
    requestAnimationFrame(stepCount);
  }

  // --- Кэшированные спрайты для вылетающих FX ---
  function getFxSprite(kind, text, size) {
    var key = kind + "|" + text + "|" + size;
    if (state.fxCache[key]) return state.fxCache[key];

    var cnv = document.createElement("canvas");
    var c = cnv.getContext("2d");
    var scale = IS_TOUCH ? 1.25 : 1.5;
    var pad = 20;
    var lw, lh;

    if (kind === "div2") {
      lw = Math.ceil(size * 2.15 + pad * 2);
      lh = Math.ceil(size * 1.55 + pad * 2);
      cnv.width = Math.ceil(lw * scale);
      cnv.height = Math.ceil(lh * scale);
      c.scale(scale, scale);
      drawDiv2Shape(c, lw / 2, lh / 2, size / 164);
    } else {
      c.font = makeNumFont(size);
      var tw = c.measureText(text).width;
      lw = Math.ceil(tw + pad * 2.4);
      lh = Math.ceil(size * 1.5 + pad * 2);
      cnv.width = Math.ceil(lw * scale);
      cnv.height = Math.ceil(lh * scale);
      c.scale(scale, scale);
      c.font = makeNumFont(size);
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.lineJoin = "round";
      c.miterLimit = 2;

      var cx = lw / 2;
      var cy = lh / 2;

      if (kind === "mul2") {
        c.lineWidth = Math.max(5, size * 0.17);
        c.strokeStyle = "rgba(42, 20, 4, 0.55)";
        c.strokeText(text, cx, cy + 3);
        c.strokeStyle = "#5c3008";
        c.strokeText(text, cx, cy);
        var mg = c.createLinearGradient(0, cy - size * 0.5, 0, cy + size * 0.5);
        mg.addColorStop(0, "#fff066");
        mg.addColorStop(0.55, "#ffd026");
        mg.addColorStop(1, "#f59e0b");
        c.fillStyle = mg;
        c.fillText(text, cx, cy);
      } else {
        c.lineWidth = Math.max(4.5, size * 0.17);
        c.strokeStyle = "#10632b";
        c.strokeText(text, cx, cy + 3);
        c.strokeStyle = "#1a8a3d";
        c.strokeText(text, cx, cy);
        c.fillStyle = "#ffffff";
        c.fillText(text, cx, cy);
      }
    }

    var sp = { canvas: cnv, w: lw, h: lh };
    state.fxCache[key] = sp;
    return sp;
  }

  function addScreenFX(opts) {
    var sp = getFxSprite(opts.kind, opts.text, opts.size || 38);
    state.fx.push({
      sprite: sp,
      rise: opts.rise || 125,
      born: performance.now(),
      life: opts.life || 500
    });
  }

  function flashHero(tag, fillRgb, strokeRgb, ms, popPower, shake) {
    var now = performance.now();
    state.heroFlashTag = tag;
    state.heroFlashFill = fillRgb;
    state.heroFlashStroke = strokeRgb;
    state.heroFlashStart = now;
    state.heroFlashDur = ms || 520;
    if (popPower) {
      state.heroPopStart = now;
      state.heroPopPower = popPower;
    }
    if (shake) state.heroShakeUntil = now + 260;
  }

  // --- Точная 3D -> 2D проекция через CameraRig ---
  function getCameraPose() {
    var g = state.game;
    var sx = g && g.stats ? g.stats.x : 0;
    var sz = g && g.stats ? g.stats.z : 0;
    var hy = g && g.hero && g.hero.player && typeof g.hero.player.cameraY === "number" ? g.hero.player.cameraY : 0;

    var pose = { x: sx * 0.75, y: hy + 33.8, z: sz + 33, rx: -0.375, ry: 0, fov: 68 };
    var rig = g && g.camera && g.camera.rig;
    if (rig) {
      var tunY = rig._tunnel ? rig._tunnel.y : 0;
      var tunRx = rig._tunnel ? rig._tunnel.rx : 0;
      pose.x = (rig.mainX || 0) + (rig.idleX || 0) + (rig.x || 0);
      pose.y = (rig.mainY || 0) + (rig.idleY || 0) + tunY + (rig.y || 0);
      pose.z = (rig.mainZ || 0) + (rig.idleZ || 0);
      pose.rx = (rig.mainRotX || 0) + (rig.idleRotX || 0) + tunRx;
      pose.ry = (rig.mainRotY || 0) + (rig.idleRotY || 0);
      if (typeof rig.fov === "number" && rig.fov > 10 && rig.fov < 160) pose.fov = rig.fov;
    }
    return pose;
  }

  function project3D(wx, wy, wz, cam, w, h) {
    var dx = wx - cam.x;
    var dy = wy - cam.y;
    var dz = wz - cam.z;
    if (cam.ry) {
      var cy = Math.cos(-cam.ry), sy = Math.sin(-cam.ry);
      var nx = dx * cy + dz * sy;
      var nz = -dx * sy + dz * cy;
      dx = nx; dz = nz;
    }
    var cx = Math.cos(-cam.rx), sx = Math.sin(-cam.rx);
    var yCam = dy * cx - dz * sx;
    var zCam = dy * sx + dz * cx;
    var depth = -zCam;
    if (depth <= 2) return null;

    var f = 1 / Math.tan((cam.fov * Math.PI) / 360);
    var aspect = w / Math.max(1, h);
    var ndcX = (dx / depth) * (f / aspect);
    var ndcY = (yCam / depth) * f;
    return {
      x: (ndcX * 0.5 + 0.5) * w,
      y: (0.5 - ndcY * 0.5) * h,
      depth: depth,
      scale: (h * f) / (depth * 14)
    };
  }

  function ensureBalanceSprite(numText, curText, rawBaseSize, maxW, flashStep, isRedFlash, numFill, numStroke) {
    var key =
      numText + "|" + curText + "|" + Math.round(rawBaseSize) + "|" + Math.round(maxW) + "|" +
      state.heroFlashTag + "|" + flashStep;
    if (state.balCacheKey === key) return;
    state.balCacheKey = key;

    var baseSize = rawBaseSize;
    var curSize = baseSize * 0.58;
    var numSpacing = Math.max(1.2, baseSize * 0.042);
    var curSpacing = Math.max(1.0, curSize * 0.042);

    balCtx.font = makeNumFont(baseSize);
    var numW = measureSpacedText(balCtx, numText, numSpacing);
    var gap = curText ? Math.round(baseSize * 0.17) : 0;
    balCtx.font = makeCurrencyFont(curSize, curText);
    var curW = curText ? measureSpacedText(balCtx, curText, curSpacing) : 0;
    var totalW = numW + gap + curW;

    if (totalW > maxW && totalW > 0) {
      var fit = maxW / totalW;
      baseSize *= fit;
      curSize *= fit;
      numSpacing *= fit;
      curSpacing *= fit;
      balCtx.font = makeNumFont(baseSize);
      numW = measureSpacedText(balCtx, numText, numSpacing);
      gap = curText ? Math.round(baseSize * 0.17) : 0;
      balCtx.font = makeCurrencyFont(curSize, curText);
      curW = curText ? measureSpacedText(balCtx, curText, curSpacing) : 0;
      totalW = numW + gap + curW;
    }

    state.lastBaseSize = baseSize;
    var padX = Math.ceil(baseSize * 0.35);
    var padTop = Math.ceil(baseSize * 0.32);
    var padBot = Math.ceil(baseSize * 0.38);
    var lw = Math.ceil(totalW + padX * 2);
    var lh = Math.ceil(baseSize * 1.05 + padTop + padBot);
    var dpr = Math.min(window.devicePixelRatio || 1, IS_TOUCH ? 1.25 : 1.5);

    var pw = Math.max(2, Math.ceil(lw * dpr));
    var ph = Math.max(2, Math.ceil(lh * dpr));
    if (state.balCanvas.width !== pw || state.balCanvas.height !== ph) {
      state.balCanvas.width = pw;
      state.balCanvas.height = ph;
    }

    balCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    balCtx.clearRect(0, 0, lw, lh);
    balCtx.textBaseline = "alphabetic";
    balCtx.textAlign = "left";
    balCtx.lineJoin = "round";
    balCtx.miterLimit = 2;

    var startX = padX;
    var baseY = padTop + baseSize * 0.92;
    var shadowDy = Math.max(2, Math.round(baseSize * 0.075));
    var strokeW = Math.max(4.0, baseSize * 0.13);

    balCtx.font = makeNumFont(baseSize);
    balCtx.lineWidth = strokeW;
    balCtx.strokeStyle = "rgba(12, 16, 30, 0.52)";
    drawSpacedText(balCtx, numText, startX, baseY + shadowDy, numSpacing, true);
    balCtx.strokeStyle = numStroke;
    drawSpacedText(balCtx, numText, startX, baseY, numSpacing, true);
    balCtx.fillStyle = numFill;
    drawSpacedText(balCtx, numText, startX, baseY, numSpacing, false);

    if (curText) {
      var curX = startX + numW + gap;
      var curY = baseY - baseSize * 0.04;
      var curStrokeW = Math.max(3.0, curSize * 0.16);
      var curStrokeCol = isRedFlash ? "rgb(102,18,24)" : "#4a2708";

      balCtx.font = makeCurrencyFont(curSize, curText);
      balCtx.lineWidth = curStrokeW;
      balCtx.strokeStyle = "rgba(30, 14, 4, 0.45)";
      drawSpacedText(balCtx, curText, curX, curY + shadowDy, curSpacing, true);
      balCtx.strokeStyle = curStrokeCol;
      drawSpacedText(balCtx, curText, curX, curY, curSpacing, true);

      if (isRedFlash) {
        balCtx.fillStyle = "#ff4c4c";
      } else {
        var cg = balCtx.createLinearGradient(0, curY - curSize, 0, curY);
        cg.addColorStop(0, "#ffe854");
        cg.addColorStop(0.55, "#ffc824");
        cg.addColorStop(1, "#f5a012");
        balCtx.fillStyle = cg;
      }
      drawSpacedText(balCtx, curText, curX, curY, curSpacing, false);
    }

    state.balLogicalW = lw; state.balLogicalH = lh; state.balBaselineY = baseY;
    var mmCx = 0.5;
    try {
      var mmImg = balCtx.getImageData(0, 0, pw, ph).data, mmMinX = pw, mmMaxX = -1;
      for (var mmY = 0; mmY < ph; mmY++) {
        var mmRow = mmY * pw * 4;
        for (var mmX = 0; mmX < pw; mmX++) {
          if (mmImg[mmRow + mmX * 4 + 3] >= 24) { if (mmX < mmMinX) mmMinX = mmX; if (mmX > mmMaxX) mmMaxX = mmX; }
        }
      }
      if (mmMaxX >= mmMinX) mmCx = ((mmMinX + mmMaxX + 1) * 0.5) / pw;
    } catch (e) {}
    state.balCenterNormX = mmCx;
  }

  function drawHeroBalance(cam, w, h, now) {
    var hero = state.game && state.game.hero;
    if (!hero || !hero.body) return;

    var bottomY = typeof hero.body.bottom === "number" ? hero.body.bottom : hero.body.y;
    var heroH = typeof hero.body.height === "number" && hero.body.height > 0 ? hero.body.height : 11;
    var headY = bottomY + Math.max(5.4, heroH - 0.55);
    var proj = project3D(hero.body.x, headY, hero.body.z, cam, w, h);
    if (!proj) return;

    var numText = formatInt(state.balance);
    var curText = state.settings.currency;
    var isPortrait = h > w;
    var rawBaseSize = isPortrait
      ? Math.max(30, Math.min(44, w * 0.095))
      : Math.max(32, Math.min(48, Math.min(w, h) * 0.086));

    var numFill = "rgb(255,255,255)";
    var numStroke = "rgb(30,36,56)";
    var isRedFlash = false;
    var flashStep = 0;

    if (state.heroFlashFill && state.heroFlashStroke && state.heroFlashDur > 0) {
      var fAge = now - state.heroFlashStart;
      if (fAge < state.heroFlashDur) {
        var hold = state.heroFlashDur * 0.45;
        var blend = fAge <= hold ? 0 : (fAge - hold) / (state.heroFlashDur - hold);
        flashStep = 1 + Math.round(blend * 8);
        var qBlend = (flashStep - 1) / 8;
        numFill = lerpRgb(state.heroFlashFill, COL_NUM_BASE, qBlend);
        numStroke = lerpRgb(state.heroFlashStroke, COL_STROKE_BASE, qBlend);
        if (state.heroFlashFill[0] > 200 && state.heroFlashFill[1] < 120) isRedFlash = true;
      } else {
        state.heroFlashFill = null;
        state.heroFlashStroke = null;
        state.heroFlashTag = "base";
      }
    }

    ensureBalanceSprite(numText, curText, rawBaseSize, w * 0.84, flashStep, isRedFlash, numFill, numStroke);

    var scaleBoost = 1;
    var popAge = now - state.heroPopStart;
    if (popAge >= 0 && popAge < 240) {
      scaleBoost = 1 + state.heroPopPower * Math.sin((popAge / 240) * Math.PI);
    }
    var shakeX = now < state.heroShakeUntil ? Math.sin(now * 0.068) * 5 : 0;

    var drawW = state.balLogicalW * scaleBoost;
    var drawH = state.balLogicalH * scaleBoost;
    var baseY = Math.max(state.lastBaseSize + 12, Math.min(h - 10, proj.y));
    var dx = proj.x - drawW * (typeof state.balCenterNormX === "number" ? state.balCenterNormX : 0.5) + shakeX;
    var dy = baseY - state.balBaselineY * scaleBoost;

    ctx.drawImage(state.balCanvas, dx, dy, drawW, drawH);

    state.lastHeroProj = { x: proj.x, y: baseY - state.lastBaseSize * 0.5 };
    state.lastHeroTopY = baseY - state.lastBaseSize * 0.92;
  }

  function drawScreenFX(now) {
    if (!state.lastHeroProj || !state.fx.length) return;
    ctx.save();
    for (var i = state.fx.length - 1; i >= 0; i--) {
      var fx = state.fx[i];
      var age = now - fx.born;
      if (age >= fx.life) { state.fx.splice(i, 1); continue; }
      var t = age / fx.life;
      var easeOut = 1 - Math.pow(1 - t, 2.2);
      var alpha = Math.max(0, 1 - Math.pow(t, 1.35));
      var popScale = t < 0.2 ? 0.88 + (t / 0.2) * 0.18 : 1.06 - ((t - 0.2) / 0.8) * 0.04;

      var x = state.lastHeroProj.x;
      var y = state.lastHeroTopY - easeOut * fx.rise;
      var dw = fx.sprite.w * popScale;
      var dh = fx.sprite.h * popScale;

      ctx.globalAlpha = alpha;
      ctx.drawImage(fx.sprite.canvas, x - dw * 0.5, y - dh * 0.5, dw, dh);
    }
    ctx.restore();
  }

  function drawFallbackSprites(cam, w, h, now) {
    if (state.use3DSprites) return;
    var items = [];
    for (var i = 0; i < state.activePickups.length; i++) {
      var c = state.activePickups[i];
      if (!c || !c._mmData || !c.active || !c.body) continue;
      var p = project3D(c.body.x, c.body.y + (c._mmBaseY || 0.6), c.body.z, cam, w, h);
      if (p && p.depth < 620) items.push({ p: p, data: c._mmData, ph: c._mmPhase || 0 });
    }
    items.sort(function (a, b) { return b.p.depth - a.p.depth; });
    for (var k = 0; k < items.length; k++) {
      var it = items[k];
      var tKey = it.data.kind === "add" ? "mm_fb15_" + it.data.pct + "_" + it.data.amount : "mm_fb15_div2";
      if (!state.texCache[tKey]) state.texCache[tKey] = buildPickupInfo(it.data, false);
      var info = state.texCache[tKey];
      var sc = Math.max(0.25, Math.min(2.2, it.p.scale * 0.18));
      var dw = info.w * 7 * sc, dh = info.h * 7 * sc;
      ctx.drawImage(info.canvas, it.p.x - dw / 2, it.p.y - dh / 2 + Math.sin(now * 0.005 + it.ph) * 2.5 * sc, dw, dh);
    }
    if (state.portal && state.portal.visAlpha > 0.01) {
      var pp = project3D(state.portal.x, state.portal.centerY, state.portal.z, cam, w, h);
      if (pp && pp.depth < 680) {
        if (!state.portalMasterGlowCanvas) rebuildMasterGlowCanvas();
        if (!state.texCache.mm_fb15_portal_arch) state.texCache.mm_fb15_portal_arch = buildPortalMainInfo(false);
        var ph = (now - state.portal.born) * 0.001;
        var wave = Math.sin(ph * 5.6);
        var pulseNorm = wave * 0.5 + 0.5;
        var pi = state.texCache.mm_fb15_portal_arch;
        var psc = Math.max(0.25, Math.min(2.4, pp.scale * 0.22));
        var syncScale = psc * (1.0 + wave * 0.13);
        var gScale = syncScale * (0.95 + pulseNorm * 0.10);
        var gw = PORTAL_GLOW_SIZE * 7 * gScale;
        ctx.save();
        ctx.globalAlpha = state.portal.glowAlpha;
        ctx.drawImage(state.portalMasterGlowCanvas, pp.x - gw / 2, pp.y + (PORTAL_CIRCLE_OFFSET_Y * 7 * syncScale) - gw / 2, gw, gw);
        ctx.globalAlpha = state.portal.visAlpha;
        ctx.drawImage(pi.canvas, pp.x - (pi.w * 7 * syncScale) / 2, pp.y - (pi.h * 7 * syncScale) / 2, pi.w * 7 * syncScale, pi.h * 7 * syncScale);
        ctx.restore();
      }
    }
  }

  function setLanguage(lang) {
    state.settings.lang = lang === "en" ? "en" : "ru";
    saveSettings(state.settings);
    applyLanguage();
  }

  function bindUIEvents() {
    [topBar, settingsModal, cashoutModal].forEach(function (el) {
      el.addEventListener("pointerdown", stopProp);
      el.addEventListener("touchstart", stopProp, { passive: true });
      el.addEventListener("mousedown", stopProp);
    });

    dom.backBtn.addEventListener("click", goToMenu);
    dom.gearBtn.addEventListener("click", openSettings);
    document.getElementById("mm-set-back").addEventListener("click", closeSettings);
    document.getElementById("mm-set-close").addEventListener("click", closeSettings);
    dom.exitBtn.addEventListener("click", requestExitPortal);
    dom.winAgainBtn.addEventListener("click", startNewRun);

    dom.langRuBtn.addEventListener("click", function () { setLanguage("ru"); });
    dom.langEnBtn.addEventListener("click", function () { setLanguage("en"); });

    dom.inBal.addEventListener("input", updateNomPreview);
    dom.inCur.addEventListener("input", updateNomPreview);

    dom.saveBtn.addEventListener("click", function () {
      var cur = dom.inCur.value.trim().slice(0, 6);
      var bal = Math.round(Number(dom.inBal.value));
      var brd = Math.round(Number(dom.inBrd.value));
      if (!isFinite(bal) || bal <= 0) bal = defaults.startBalance;
      if (!isFinite(brd) || brd < 0) brd = 0;

      state.settings = {
        lang: state.settings.lang,
        currency: cur,
        startBalance: bal,
        hoverboardCost: brd
      };
      saveSettings(state.settings);
      state.balCacheKey = "";
      if (!state.isRunning) {
        state.runBaseBalance = bal;
        state.balance = bal;
        refreshActivePickupAmounts();
        prewarmTextures();
      }
      refreshBoardBadge();
      onSettingsApplied(); dom.savedMsg.textContent = tr("savedMsg");
    });

    window.addEventListener("keydown", function (e) {
      if (state.settingsOpen) {
        if (e.code === "Escape") closeSettings();
        e.stopPropagation();
        return;
      }
      if (e.code === "KeyC" && state.isRunning && !state.isPaused && !state.cashoutOpen) {
        requestExitPortal();
      } if ((e.code === "Escape" || e.code === "KeyP") && state.isRunning && !state.cashoutOpen) { e.preventDefault(); e.stopImmediatePropagation(); togglePauseManual(); }
    }, true);
  }

  // --- Главный цикл ---
  function tick(now) {
    requestAnimationFrame(tick);
    if (!state.lastFrameTs) state.lastFrameTs = now;
    var dt = Math.min(0.1, (now - state.lastFrameTs) / 1000);
    state.lastFrameTs = now;

    if (state.boundsDirty || now - state.lastBoundsCheckTs > 1500) {
      state.lastBoundsCheckTs = now;
      syncOverlayBounds(false);
    }
    var w = state.overlayRect.width;
    var h = state.overlayRect.height;

    if (state.game && state.game.hud && state.game.hud.coins && state.game.hud.coins.visible) {
      state.game.hud.coins.visible = false;
    }

    if (state.game && state.pendingCoins.length) processPendingCoins();

    // Подчищаем 2D UI (убираем menu/resume во время игры и держим перевод старта) раз в 250мс без обхода 3D-мира
    if (now - state.lastNativeSyncTs > 250) {
      state.lastNativeSyncTs = now;
      syncNativeUI();
    }

    var inActiveRun = state.isRunning && !state.cashoutOpen;
    if (inActiveRun !== state.lastUiActive && dom.timerTxt) {
      state.lastUiActive = inActiveRun;
      dom.timerTxt.style.display = inActiveRun ? "inline" : "none";
      dom.gearBtn.classList.toggle("mm-compact", !inActiveRun);
      dom.exitBtn.style.display = inActiveRun ? "inline-flex" : "none";
      dom.boardBadge.style.display = inActiveRun ? "inline-flex" : "none";
    }
    syncPauseOverlay(); var isErr = now < state.hoverboardErrorUntil;
    if (isErr !== state.lastUiErr && dom.boardBadge) {
      state.lastUiErr = isErr;
      dom.boardBadge.classList.toggle("mm-err", isErr);
    }

    if (state.cashoutOpen && state.game && state.game.hero && state.game.hero.body) {
      ctx.clearRect(0, 0, w, h);
      drawHeroBalance(getCameraPose(), w, h, now);
      state.canvasHasContent = true;
      return;
    }

    if (!state.game || !state.isRunning) {
      if (state.canvasHasContent) {
        ctx.clearRect(0, 0, w, h);
        state.canvasHasContent = false;
      }
      return;
    }

    if (!state.isPaused && !state.settingsOpen) {
      state.elapsed += dt;
      var tStr = formatTimer(state.elapsed);
      if (tStr !== state.lastTimerStr && dom.timerTxt) {
        state.lastTimerStr = tStr;
        dom.timerTxt.textContent = tStr;
      }

      if (state.exitCooldown > 0) {
        state.exitCooldown = Math.max(0, state.exitCooldown - dt);
        if (state.exitCooldown === 0) updateExitBtnUI();
      }
      if (state.exitDelayLeft > 0) {
        state.exitDelayLeft -= dt;
        if (state.exitDelayLeft <= 0) {
          state.exitDelayLeft = 0;
          spawnExitPortalNow();
        }
      }
    }

    var hero = state.game.hero;
    if (!hero || !hero.body) return;
    var cam = getCameraPose();

    if (state.portal) {
      var dzAhead = hero.body.z - state.portal.z;

      if (dzAhead > 640 && now - state.portal.lastSafeCheckTs > 120) {
        state.portal.lastSafeCheckTs = now;
        var heroSpeed = (state.game.stats && state.game.stats.speed) || 2.4;
        var curSpot = evaluatePortalSpot(state.portal.x, state.portal.z, hero.body.z, heroSpeed);
        var needMove = !curSpot || Math.abs(curSpot.y - state.portal.y) > 1;
        if (needMove) {
          var nextSpot = curSpot || findBestPortalSpot(hero.body.z, heroSpeed, [dzAhead, dzAhead + 60, dzAhead + 120]);
          if (nextSpot) {
            state.portal.x = nextSpot.x;
            state.portal.y = nextSpot.y;
            state.portal.centerY = nextSpot.y + 13.4;
            state.portal.z = nextSpot.z;
            state.portal.onTrain = nextSpot.onTrain;
            if (state.portal.arch) {
              state.portal.arch.x = nextSpot.x;
              state.portal.arch.y = state.portal.centerY;
              state.portal.arch.z = nextSpot.z;
            }
            if (state.portal.glow) {
              state.portal.glow.x = nextSpot.x;
              state.portal.glow.y = state.portal.centerY - PORTAL_CIRCLE_OFFSET_Y;
              state.portal.glow.z = nextSpot.z - 1.0;
            }
          }
        }
      }

      var fadeRaw = Math.max(0, Math.min(1, (640 - dzAhead) / 140));
      var visAlpha = fadeRaw * fadeRaw * (3 - 2 * fadeRaw);
      state.portal.visAlpha = visAlpha;

      var ph = (now - state.portal.born) * 0.001;
      var wave = Math.sin(ph * 5.6);
      var pulseNorm = wave * 0.5 + 0.5;
      var pulseScale = 1.0 + wave * 0.13;

      var glowCurve = 0.05 + Math.pow(pulseNorm, 1.45) * 0.95;
      var glowAlpha = visAlpha * glowCurve;
      state.portal.glowAlpha = glowAlpha;

      if (visAlpha <= 0.005) {
        if (state.portal.arch) {
          if (state.portal.arch.scale) state.portal.arch.scale.set(0.0001);
          if (state.portal.arch.view3d && state.portal.arch.view3d.material) {
            state.portal.arch.view3d.material.opacity = 0;
          }
        }
        if (state.portal.glow && state.portal.glow.scale) {
          state.portal.glow.scale.set(0.0001);
        }
      } else {
        var finalScale = pulseScale * (0.15 + 0.85 * visAlpha);
        var curY = state.portal.centerY + wave * 0.55;

        if (state.portal.arch) {
          if (state.portal.arch.scale) state.portal.arch.scale.set(finalScale);
          state.portal.arch.y = curY;
          if (state.portal.arch.view3d && state.portal.arch.view3d.material) {
            state.portal.arch.view3d.material.opacity = visAlpha;
          }
        }

        if (state.portal.glow) {
          var glowScale = finalScale * (0.95 + pulseNorm * 0.10);
          if (state.portal.glow.scale) state.portal.glow.scale.set(glowScale);
          state.portal.glow.y = curY - PORTAL_CIRCLE_OFFSET_Y * finalScale;
          state.portal.glow.z = state.portal.z - 1.0;

          var steps = state.portalGlowSteps;
          if (steps && state.portal.glow.view3d && state.portal.glow.view3d.material) {
            var stepIdx = Math.max(1, Math.min(GLOW_STEPS - 1, 1 + Math.round(glowAlpha * (GLOW_STEPS - 2))));
            if (stepIdx !== state.portal.lastGlowStep) {
              state.portal.lastGlowStep = stepIdx;
              state.portal.glow.view3d.material.map = steps[stepIdx].tex;
            }
          }
        }
      }

      if (!state.isPaused && !state.settingsOpen) {
        var dxP = Math.abs(hero.body.x - state.portal.x);
        var hyP = typeof hero.body.bottom === "number" ? hero.body.bottom : hero.body.y;
        var yMatch = state.portal.onTrain
          ? (hyP >= state.portal.y - 6 && hyP <= state.portal.y + 26)
          : (hyP < 26);

        if (dzAhead <= 4 && dzAhead >= -16 && dxP < 11 && yMatch) {
          triggerCashout();
          return;
        }
        if (dzAhead < -36) {
          removePortal3D();
          state.exitCooldown = 5;
          updateExitBtnUI();
        }
      }
    }

    var hz = hero.body.z;
    for (var i = state.activePickups.length - 1; i >= 0; i--) {
      var coin = state.activePickups[i];
      if (!coin || !coin._mmData || !coin.active || !coin.body || coin.body.z > hz + 70) {
        state.activePickups.splice(i, 1);
        continue;
      }
      if (coin._mmData.kind === "div2") {
        if (coin.attractable) coin.attractable.attracted = false;
        if (typeof coin._mmOrigX === "number") coin.body.x = coin._mmOrigX;
      }
      if (coin._mmPlane) {
        coin._mmPlane.y = (coin._mmBaseY || 0.6) + Math.sin(now * 0.0055 + (coin._mmPhase || 0)) * 0.45;
      }
    }

    for (var s = state.spawnedStars.length - 1; s >= 0; s--) {
      var st = state.spawnedStars[s];
      if (!st || !st.active || !st.body || st.body.z > hz + 70) {
        if (st) st._mmTrain = null;
        state.spawnedStars.splice(s, 1);
      }
    }

    for (var t = state.trains.length - 1; t >= 0; t--) {
      var tr = state.trains[t];
      if (!tr || !tr.body || tr.body.z > hz + 200) state.trains.splice(t, 1);
    }
    for (var r = state.ramps.length - 1; r >= 0; r--) {
      var rmp = state.ramps[r];
      if (!rmp || !rmp.body || rmp.body.z > hz + 120) state.ramps.splice(r, 1);
    }
    for (var b = state.blockers.length - 1; b >= 0; b--) {
      var blk = state.blockers[b];
      if (!blk || !blk.body || blk.body.z > hz + 80) state.blockers.splice(b, 1);
    }

    ctx.clearRect(0, 0, w, h);
    drawFallbackSprites(cam, w, h, now);
    drawHeroBalance(cam, w, h, now);
    drawScreenFX(now);
    state.canvasHasContent = true;
  }

  // --- События игры ---
  var listener = {
    reset: function () {
      state.runInitialized = false;
      state.isRunning = false;
      state.isPaused = false;
      state.exitDelayLeft = 0;
      state.runPickupCounter = 0;
      state.lastDeckKind = null;
      state.barrierGraceUntil = 0;
      state.barrierJumpLockoutUntil = 0;
      state.jumpBufferUntil = 0;
      refillDeck();
      removePortal3D();
      if (!state._mmResetPreCleaned) { state.activePickups.length = 0; state.spawnedStars.length = 0; state.pendingCoins.length = 0; state.trains.length = 0; state.ramps.length = 0; state.blockers.length = 0; } state._mmResetPreCleaned = false; state.fx.length = 0;
      setTimeout(syncNativeUI, 60);
    },
    idle: function () {
      state.runInitialized = false;
      state.isRunning = false;
      state.exitDelayLeft = 0;
      state.runBaseBalance = Math.round(state.settings.startBalance);
      state.balance = state.runBaseBalance;
      state.balCacheKey = "";
      removePortal3D();
      prewarmTextures();
      setTimeout(syncNativeUI, 60);
    },
    run: function () {
      if (!state.runInitialized) {
        state.runBaseBalance = Math.round(state.settings.startBalance);
        state.balance = state.runBaseBalance;
        state.balCacheKey = "";
        state.elapsed = 0;
        state.lastTimerStr = "";
        state.exitCooldown = 3;
        state.exitDelayLeft = 0;
        state.barrierGraceUntil = 0;
        state.barrierJumpLockoutUntil = 0;
        state.jumpBufferUntil = 0;
        state.fx.length = 0;
        removePortal3D();
        prewarmTextures();
        processPendingCoins();
        refreshActivePickupAmounts();
        seedOpeningCorridor();
        state.runInitialized = true;
      }
      state.isRunning = true;
      state.isPaused = false;
      state.cashoutOpen = false;
      cashoutModal.classList.remove("mm-open");
      state.boundsDirty = true;
      refreshBoardBadge();
      updateExitBtnUI();
      setTimeout(syncNativeUI, 50);
    },
    pause: function () {
      state.isPaused = true;
      setTimeout(syncNativeUI, 30);
    },
    resume: function () {
      state.isPaused = false;
      setTimeout(syncNativeUI, 30);
    },
    gameover: function () {
      state.isRunning = false;
      state.exitDelayLeft = 0;
      removePortal3D();
    },
    revive: function () {
      state.isRunning = true;
      state.isPaused = false;
      setTimeout(syncNativeUI, 50);
    }
  };

  // --- Отпрыгивание от верха всех препятствий кроме поездов ---
  function getBlockerTop(body) {
    if (!body) return 14;
    if (typeof body.top === "number" && isFinite(body.top)) return body.top;
    if (typeof body.y === "number" && typeof body.height === "number") return body.y + body.height * 0.5;
    return 14;
  }

  function isJumpableNonTrainObstacle(body) {
    if (!body || !body.entity) return false;
    var ent = body.entity;
    if (ent._mmIsBlocker) return true;
    if (ent._mmData || ent.type || ent.attractable || ent.ramp) return false;
    if (state.game && ent === state.game.hero) return false;
    if (state.trains.indexOf(ent) !== -1) return false;
    var top = getBlockerTop(body);
    return top > 3 && top < 48;
  }

  function launchFromObstacle(hero, jump, bTop) {
    var now = performance.now();
    state.barrierJumpLockoutUntil = now + 240;
    state.barrierGraceUntil = 0;
    state.jumpBufferUntil = 0;
    if (hero && hero.body && typeof bTop === "number") {
      hero.body.bottom = Math.max(hero.body.bottom, bTop);
    }
    var j = jump || (hero && hero.jump);
    if (j) j.perform(20, true);
  }

  function landOnBarrier(hero, bTop) {
    var now = performance.now();
    if (now < state.barrierJumpLockoutUntil) return;
    if (hero.jump && hero.jump.isJumping && hero.jump.goingUpwards) return;

    var hb = hero.body;
    hb.bottom = bTop;
    hb.velocity.y = 0;
    if (hero.jump) {
      hero.jump.isJumping = false;
      hero.jump.goingUpwards = false;
    }
    if (hero.sneakers && hero.sneakers.isOn && hero.sneakers.isOn()) {
      hero.sneakers.isJumping = false;
      hero.sneakers.ascending = false;
    }
    state.barrierSupportTop = bTop;
    state.barrierGraceUntil = now + 360;

    if (now <= state.jumpBufferUntil && hero.jump && !hero.jump.locked) {
      launchFromObstacle(hero, hero.jump, bTop);
    }
  }

  window.MoneyMod = {
    attachGame: function (game, engine) {
      state.game = game;
      state.engine = engine || window.__MM_ENGINE || null;
      try {
        game.onReset && game.onReset.add(listener);
        game.onIdle && game.onIdle.add(listener);
        game.onRun && game.onRun.add(listener);
        game.onPause && game.onPause.add(listener);
        game.onResume && game.onResume.add(listener);
        game.onGameover && game.onGameover.add(listener);
        game.onRevive && game.onRevive.add(listener);
      } catch (e) {}
      setTimeout(function () {
        prewarmTextures();
        syncNativeUI();
      }, 350);
    },
    onTrainSpawn: function (train, speed, trigger) {
      if (!train) return;
      train._mmSpeed = speed || 0;
      train._mmTrigger = trigger || 0;
      if (state.trains.indexOf(train) === -1) state.trains.push(train);
    },
    onRampInit: function (ramp) {
      if (!ramp) return;
      if (state.ramps.indexOf(ramp) === -1) state.ramps.push(ramp);
    },
    onPickupInit: function (pickup) {
      if (!pickup) return;
      pickup._mmTrain = null;
      if (pickup.type === "multiplier") {
        if (pickup.body && typeof pickup.body.bottom === "number" && pickup.body.bottom > 1 && pickup.body.bottom < 18) {
          pickup.body.bottom = Math.max(0, pickup.body.bottom - 2);
        }
        attachStarGlow(pickup);
        attachStarToTrainIfNeeded(pickup);
        if (state.spawnedStars.indexOf(pickup) === -1) state.spawnedStars.push(pickup);
      }
    },
    syncAttachedPickup: function (entity) {
      if (!entity || !entity._mmTrain || !entity.body) return;
      var tr = entity._mmTrain;
      if (!tr.body || !tr.parent) { entity._mmTrain = null; return; }
      entity.body.x = tr.body.x;
      entity.body.z = tr.body.z + entity._mmTrainDz;
      entity.body.bottom = entity._mmTrainTop - 1.5;
    },
    onCoinInit: function (coin) { if (!coin) return; clearCoinVisual(coin); coin._mmData = null; coin.visible = true; if (coin.view3d) coin.view3d.visible = true; if (state.pendingCoins.indexOf(coin) === -1) state.pendingCoins.push(coin); },
    onCoinCollect: function (coin) {
      if (!coin) return true; if (!coin._mmData) { discardSkippedCoin(coin); return true; } var d = coin._mmData; coin._mmData = null; coin.active = false; coin.visible = false; if (coin.view3d) coin.view3d.visible = false; clearCoinVisual(coin); var mmIdx = state.activePickups.indexOf(coin); if (mmIdx !== -1) state.activePickups.splice(mmIdx, 1);
      var hero = state.game && state.game.hero;
      var highRise = Math.round(Math.max(110, state.lastBaseSize * 3.1));
      var addFxSize = Math.round(Math.max(30, Math.min(40, state.lastBaseSize * 0.94)));
      var divFxSize = Math.round(Math.max(36, Math.min(48, state.lastBaseSize * 1.14)));

      if (d.kind === "add") {
        state.balance = Math.round(state.balance + d.amount);
        flashHero("green", COL_NUM_GREEN, COL_STROKE_GREEN, 500, 0.14, false);
        addScreenFX({
          text: "+" + formatInt(d.amount),
          kind: "add",
          rise: highRise,
          size: addFxSize,
          life: 520
        });
        try { state.game.sfx.play("pickup_coin", { volume: 0.55 }); } catch (e) {}
      } else if (d.kind === "div2") {
        state.balance = Math.max(0, Math.floor(state.balance / 2));
        flashHero("red", COL_NUM_RED, COL_STROKE_RED, 560, 0.14, true);
        addScreenFX({
          text: "÷2",
          kind: "div2",
          rise: highRise,
          size: divFxSize,
          life: 520
        });
        try { state.game.sfx.play("hero_stumble", { volume: 0.65 }); } catch (e) {}
      }

      try { hero && hero.pop && hero.pop.play(); } catch (e) {}
      return true;
    },
    onPickupCollect: function (pickup) {
      if (!pickup || pickup.type !== "multiplier") return false;
      pickup._mmTrain = null;
      var hero = state.game && state.game.hero;
      var highRise = Math.round(Math.max(115, state.lastBaseSize * 3.25));
      var mulFxSize = Math.round(Math.max(36, Math.min(48, state.lastBaseSize * 1.14)));

      state.balance = Math.round(state.balance * 2);
      flashHero("gold", COL_NUM_GOLD, COL_STROKE_GOLD, 620, 0.2, false);
      addScreenFX({
        text: "×2",
        kind: "mul2",
        rise: highRise,
        size: mulFxSize,
        life: 540
      });
      try { state.game.sfx.play("pickup_powerup", { volume: 0.78 }); } catch (e) {}
      try { hero && hero.popPickup && hero.popPickup.play(); } catch (e) {}
      return true;
    },
    tryBuyHoverboard: function () {
      var cost = Math.round(state.settings.hoverboardCost);
      if (cost <= 0) return true;
      if (state.balance < cost) {
        state.hoverboardErrorUntil = performance.now() + 750;
        flashHero("red", COL_NUM_RED, COL_STROKE_RED, 520, 0.11, true);
        try { state.game && state.game.sfx.play("hero_stumble", { volume: 0.45 }); } catch (e) {}
        return false;
      }
      state.balance = Math.max(0, Math.round(state.balance - cost));
      flashHero("blue", COL_NUM_BLUE, COL_STROKE_BLUE, 380, 0.11, false);
      return true;
    },
    onBlockerInit: function (blk) {
      if (!blk) return;
      blk._mmIsBlocker = true;
      if (state.blockers.indexOf(blk) === -1) state.blockers.push(blk);
    },
    shouldIgnoreBarrierCrash: function (body, otherBody, evt) {
      if (!state.isRunning || !state.game || !state.game.hero) return false;
      var hero = state.game.hero;
      if (body !== hero.body) return false;
      var other = (evt && evt.hit) || otherBody;
      if (!isJumpableNonTrainObstacle(other)) return false;

      var bTop = getBlockerTop(other);
      var hBottom = typeof body.bottom === "number" ? body.bottom : (body.y - body.height * 0.5);
      var now = performance.now();

      if ((now < state.barrierJumpLockoutUntil || (hero.jump && hero.jump.goingUpwards)) && hBottom >= bTop - 8.5) {
        return true;
      }
      if (body.velocity.y <= 0.75 && hBottom >= bTop - 7.5 && hBottom <= bTop + 7.5) {
        landOnBarrier(hero, bTop);
        return true;
      }
      return false;
    },
    updateBarrierSupport: function (jump) {
      if (!state.isRunning || !jump || !jump.entity || !jump.entity.body) return;
      var now = performance.now();
      if (now < state.barrierJumpLockoutUntil) return;
      if (jump.isJumping && jump.goingUpwards) return;

      var hero = jump.entity;
      if ((hero.jetpack && hero.jetpack.isOn()) || (hero.pogo && hero.pogo.isOn())) return;

      var hb = hero.body;
      if (hb.velocity.y > 0.15) return;
      var hx = hb.x, hz = hb.z;
      var hBottom = typeof hb.bottom === "number" ? hb.bottom : (hb.y - hb.height * 0.5);

      for (var i = 0; i < state.blockers.length; i++) {
        var blk = state.blockers[i];
        if (!blk || !blk.body) continue;
        if (Math.abs(hx - blk.body.x) > 11) continue;
        var dz = hz - (blk.body.z - 3);
        if (dz < -8.5 || dz > 8.5) continue;

        var bTop = getBlockerTop(blk.body);
        if (hBottom >= bTop - 4.2 && hBottom <= bTop + 2.4) {
          landOnBarrier(hero, bTop);
          return;
        }
      }
    },
    onJumpInput: function (jump) {
      var now = performance.now();
      state.jumpBufferUntil = now + 240;
      if (now <= state.barrierGraceUntil) {
        launchFromObstacle(jump && jump.entity, jump, state.barrierSupportTop);
        return true;
      }
      return false;
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountUI);
  } else {
    mountUI();
  }
  requestAnimationFrame(tick);
})();