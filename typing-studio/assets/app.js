const EVENT_CHANNEL_MSG = 2;

const STORAGE_KEYS = {
  profile: 'typing_studio_profile_v1',
  progress: 'typing_studio_progress_v1',
  appStorage: 'typing_studio_app_storage_v1',
  dark: 'typing_studio_dark_v1',
};

const KEYBOARD_STYLES = [
  { id: 0, slug: 'standard', label: 'Standard' },
  { id: 1, slug: 'wobbly', label: 'Wobbly' },
  { id: 2, slug: 'classic', label: 'Classic' },
  { id: 3, slug: 'modern', label: 'Modern' },
  { id: 4, slug: 'glass', label: 'Glass' },
  { id: 5, slug: 'cartoon', label: 'Cartoon' },
  { id: 6, slug: 'marble', label: 'Marble' },
  { id: 7, slug: 'colorful', label: 'Colorful' },
];

const PLAYER_THEMES = [
  { id: 'classic', img: 'classic.png', label: 'Classic' },
  { id: 'codder', img: 'codder.png', label: 'Codder' },
  { id: 'morning-blue', img: 'morning-blue.png', label: 'Morning Blue' },
  { id: 'night-sky', img: 'night-sky.png', label: 'Night Sky' },
  { id: 'bees', img: 'bees.png', label: 'Bees' },
  { id: 'bird', img: 'bird.png', label: 'Early Birds' },
  { id: 'eddie', img: 'eddie.png', label: 'Eddie' },
  { id: 'kingfish', img: 'kingfish.png', label: 'Kingfish' },
  { id: 'penguin', img: 'penguin.png', label: 'Penguin' },
  { id: 'robot', img: 'robot.png', label: 'Robot' },
  { id: 'squirrel', img: 'squirrel.png', label: 'Squirrel' },
  { id: 'taxi', img: 'taxi.png', label: 'Yellow Taxi' },
];

const KNOWN_QWERTY_ICONS = new Set([
  'C-A', 'C-C', 'C-DK', 'C-EI', 'C-FJ', 'C-GH', 'C-QP', 'C-RU', 'C-SL', 'C-TY',
  'C-VM', 'C-WO', 'C-XB', 'C-ZN', 'a', 'bn', 'c', 'dk', 'ei', 'fj', 'gh',
  'numbers', 'qy', 'ru', 'sl', 'spacebar', 'tp', 'vm', 'wo', 'x', 'zslash',
]);

const KNOWN_CMN_ICONS = new Set([
  'celebration', 'drum', 'dynamic', 'fastest-typist', 'game1', 'game2', 'game3',
  'game4', 'game5', 'home', 'homonym', 'ideas', 'introduction', 'l-hand', 'misused',
  'posture', 'practice', 'qwerty-history', 'r-hand', 'review', 'space-tab', 'speed1',
  'speed2', 'speed3', 'speed4', 'speed5', 'speed6', 'speed7', 'speed8', 'speed9',
  'speed10', 'speed11', 'speed12', 'speed13', 'spell', 'symbols', 'symbols2',
  'take-break', 'travel', 'video',
]);

function readJsonStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJsonStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function resolveLessonIcon(lesson) {
  const keyStr = lesson.key || '';
  const tokens = keyStr.split(/\s+/);
  for (const tok of tokens) {
    if (tok.startsWith('qwerty-')) {
      const name = tok.slice('qwerty-'.length);
      if (KNOWN_QWERTY_ICONS.has(name)) return `./static/static/icons/qwerty/${name}.svg`;
      if (name === 'co-zslash') return './static/static/icons/qwerty/zslash.svg';
      if (name === 'r-symbols') return './static/static/icons/cmn/symbols.svg';
      if (name.startsWith('R-')) {
        const sub = name.slice(2);
        if (KNOWN_QWERTY_ICONS.has(sub)) return `./static/static/icons/qwerty/${sub}.svg`;
        if (KNOWN_CMN_ICONS.has(sub)) return `./static/static/icons/cmn/${sub}.svg`;
        return './static/static/icons/cmn/review.svg';
      }
    }
    if (tok.startsWith('cmn-')) {
      const name = tok.slice('cmn-'.length);
      if (KNOWN_CMN_ICONS.has(name)) return `./static/static/icons/cmn/${name}.svg`;
      if (name === 'G3') return './static/static/icons/cmn/game3.svg';
      if (name === 'Hand-l2') return './static/static/icons/cmn/l-hand.svg';
      if (name === 'Hand-r2') return './static/static/icons/cmn/r-hand.svg';
      if (name === 'travel1') return './static/static/icons/cmn/travel.svg';
      if (name === 'speed14') return './static/static/icons/cmn/speed13.svg';
    }
  }
  return './static/static/icons/cmn/practice.svg';
}

function convertApiProfileToPlayer(meData, savedOverrides) {
  const s = (meData && meData.settings) || {};
  const guide = s.guide || 'show_hands_and_keyboard';
  const handMap = { both_hands: null, left_hand: 'left', right_hand: 'right' };
  const voiceMap = { off: 'OFF', words: 'WORDS', chars: 'CHARS', full: 'FULL' };
  const blockMap = { do_not_block: null, block_on_1st: 1, block_on_2nd: 2, block_on_3rd: 3 };

  const base = {
    font_size: s.font_size || 'med',
    font_face: s.font_face ?? undefined,
    typing_theme: s.theme || 'codder',
    dashboard_view: s.dashboard_view || 'standard',
    keyboard: s.keyboard || 'en,us',
    keyboard_layout: typeof s.keyboard_layout === 'number' ? s.keyboard_layout : 6,
    keyboard_lowercase: s.keyboard_lowercase ?? undefined,
    keyboard_sfx: s.keyboard_sfx !== false,
    show_keyboard: guide === 'show_keyboard' || guide === 'show_hands_and_keyboard',
    show_hand: guide === 'show_hands' || guide === 'show_hands_and_keyboard',
    use_hand: handMap[s.use_hand] ?? null,
    is_blind: Boolean(s.is_blind),
    is_low_vision: Boolean(s.is_low_vision),
    is_dyslexic: Boolean(s.is_dyslexic),
    is_right_hand_only: Boolean(s.is_right_hand_only),
    is_left_hand_only: Boolean(s.is_left_hand_only),
    is_hard_of_hearing: Boolean(s.is_hard_of_hearing),
    voicefx: voiceMap[s.voicefx || 'off'] || 'OFF',
    prevent_mistakes: Boolean(s.prevent_mistakes),
    block_on_errors: blockMap[s.block_on_errors || 'do_not_block'] ?? null,
    show_live_stats: s.show_live_stats !== false,
    show_live_extras: s.show_live_extras !== false,
    disable_backspace: s.allow_backspace === false,
    locale: (meData && meData.locale) || 'en_US',
  };
  return { ...base, ...savedOverrides };
}

function buildTeamSettings(teamsJson) {
  const team = Array.isArray(teamsJson) && teamsJson[0] ? teamsJson[0] : {};
  const ts = team.settings || {};
  return {
    keyboard_guide: ts.use_keyboard_guide !== false,
    keyboard: ts.keyboard || 'en,us',
    hands_guide: ts.use_hands_guide !== false,
    use_hand: 0,
    keyboard_sfx: ts.use_keyboard_sfx !== false,
    voicefx: null,
    block_on_errors: null,
    lock_keyboard_guide: false,
    lock_keyboard: false,
    lock_hands_guide: false,
    lock_use_hand: false,
    lock_keyboard_sfx: false,
    lock_voicefx: false,
    lock_block_on_errors: false,
    lock_themes: false,
    lock_restart: false,
    lock_font_face: false,
    min_stars: ts.min_stars || 1,
    is_keyboard_lowercase: Boolean(ts.is_keyboard_lowercase),
  };
}

function normalizeLessonForPlayer(rawLesson) {
  const act = rawLesson.activity || {};
  const textSample = act.text || act.text1 || '';
  const isClassic = act.app === 'typing.classic_typing_app';
  const fallbackEngine = typeof textSample === 'string' && textSample.includes(' ') ? 'normal' : 'boxed';

  const normalizedActivity = {
    ...act,
    app: 'typing.classic_typing_app',
    render_engine: isClassic ? (act.render_engine || 'normal') : fallbackEngine,
    goal_wpm: act.goal_wpm || 20,
    min_wpm: act.min_wpm || 3,
    min_accuracy: act.min_accuracy || 80,
    max_secs: act.max_secs || 600,
    voiceover_words: act.voiceover_words ?? true,
    on_error: isClassic ? (act.on_error || 'continue') : 'continue',
    deletable: act.deletable ?? true,
  };

  return {
    ...rawLesson,
    activity: normalizedActivity,
  };
}

function calculateAttemptMetrics(payload, lesson) {
  const stats = payload?.stats || {};
  const act = lesson.activity || {};
  const wpm = Math.round(stats.wpm ?? payload?.attemptAttributes?.wpm ?? 0);
  const accuracy = Math.round(stats.accuracy ?? payload?.attemptAttributes?.accuracy ?? 100);
  const realAcc = Math.round(stats.real_accuracy ?? payload?.attemptAttributes?.real_accuracy ?? accuracy);
  const minWpm = act.min_wpm || 3;
  const goalWpm = act.goal_wpm || 20;
  const minAcc = act.min_accuracy || 80;
  const baseScore = act.score || lesson.score || 1000;

  let stars = 0;
  let score = 0;
  if (typeof payload?.stars === 'number') {
    stars = payload.stars;
    score = payload.score ?? Math.round((stars / 5) * baseScore);
  } else if (lesson.objective_completion) {
    stars = accuracy >= minAcc ? 5 : 3;
    score = baseScore;
  } else if (accuracy < minAcc || wpm < minWpm) {
    stars = 0;
    score = 0;
  } else {
    const ratio = goalWpm > minWpm ? (wpm - minWpm) / (goalWpm - minWpm) : 1;
    if (ratio >= 1 && accuracy === 100) stars = 5;
    else if (ratio >= 0.85) stars = 4;
    else if (ratio >= 0.5) stars = 3;
    else if (ratio >= 0.2) stars = 2;
    else stars = 1;
    score = Math.round(baseScore * (0.4 + 0.6 * (stars / 5)));
  }

  return {
    id: Date.now(),
    lesson_id: lesson.id,
    program_id: 3,
    wpm,
    accuracy,
    real_accuracy: realAcc,
    stars,
    score,
    is_score_zero: score === 0,
    is_redo: false,
    duration: stats.duration || 0,
    dump: stats,
  };
}

class SoundFX {
  constructor() {
    this.tags = new Map();
    this.nextTagId = 1;
    this.ctx = null;
    this.buffers = new Map();
    this.loading = new Map();
    this.htmlAudio = new Map();
    this._unlock = this._unlock.bind(this);
    if (typeof window !== 'undefined') {
      window.addEventListener('pointerdown', this._unlock, { passive: true, capture: true });
      window.addEventListener('keydown', this._unlock, { passive: true, capture: true });
    }
  }

  _ensureContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) this.ctx = new Ctx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _unlock() {
    this._ensureContext();
    this.preload(['./player/assets/typewriter-CM9d8CiL.mp3', './player/assets/error-CNyHMUnE.mp3']);
  }

  resolveUrl(source) {
    if (typeof source !== 'string' || !source) return '';
    if (source.includes('typewriter-CM9d8CiL.mp3')) return './player/assets/typewriter-CM9d8CiL.mp3';
    if (source.includes('error-CNyHMUnE.mp3')) return './player/assets/error-CNyHMUnE.mp3';
    if (source.startsWith('http://') || source.startsWith('https://')) return source;
    return `./${source.replace(/^\/+/, '')}`;
  }

  preload(source) {
    const items = Array.isArray(source) ? source : [source];
    for (const item of items) {
      const url = this.resolveUrl(item);
      if (!url) continue;
      if (!this.htmlAudio.has(url)) {
        const audio = new Audio(url);
        audio.preload = 'auto';
        this.htmlAudio.set(url, audio);
      }
      if (!this.buffers.has(url) && !this.loading.has(url)) {
        const req = fetch(url)
          .then((res) => (res.ok ? res.arrayBuffer() : null))
          .then((buf) => {
            if (!buf) return null;
            const ctx = this._ensureContext();
            return ctx ? ctx.decodeAudioData(buf) : null;
          })
          .then((decoded) => {
            if (decoded) this.buffers.set(url, decoded);
          })
          .catch(() => {});
        this.loading.set(url, req);
      }
    }
  }

  createTag(autoClean = false) {
    const tagId = this.nextTagId++;
    this.tags.set(tagId, { autoClean, activeAudio: null, activeNode: null });
    return { tagId };
  }

  playAudio({ tagId, source, options }) {
    const url = this.resolveUrl(source);
    if (!url) return Promise.resolve(0);
    this.preload(url);
    const vol = typeof options?.volume === 'number' ? Math.max(0, Math.min(1, options.volume)) : 0.75;
    const ctx = this._ensureContext();
    const buffer = this.buffers.get(url);
    if (ctx && buffer) {
      try {
        const srcNode = ctx.createBufferSource();
        srcNode.buffer = buffer;
        const gainNode = ctx.createGain();
        gainNode.gain.value = vol;
        srcNode.connect(gainNode);
        gainNode.connect(ctx.destination);
        srcNode.start(0);
        const tag = this.tags.get(tagId);
        if (tag) tag.activeNode = srcNode;
        return Promise.resolve(buffer.duration || 0.15);
      } catch {
        // Fall through to HTMLAudio fallback
      }
    }
    try {
      const audio = this.htmlAudio.get(url) || new Audio(url);
      if (!this.htmlAudio.has(url)) this.htmlAudio.set(url, audio);
      audio.currentTime = 0;
      audio.volume = vol;
      const tag = this.tags.get(tagId);
      if (tag) tag.activeAudio = audio;
      audio.play().catch(() => {});
    } catch {
      // Ignore autoplay blocks
    }
    return Promise.resolve(0.2);
  }

  speak({ text, options }) {
    if (!text || !('speechSynthesis' in window) || options?.silent) return Promise.resolve(0);
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(String(text));
      utter.rate = options?.rate || 1.0;
      utter.volume = typeof options?.volume === 'number' ? options.volume : 0.8;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore speech errors
    }
    return Promise.resolve(0.3);
  }

  stop(tagId) {
    const tag = this.tags.get(tagId);
    if (tag?.activeNode) {
      try {
        tag.activeNode.stop();
      } catch {
        // Ignore
      }
    }
    if (tag?.activeAudio) {
      try {
        tag.activeAudio.pause();
        tag.activeAudio.currentTime = 0;
      } catch {
        // Ignore
      }
    }
  }

  dispose(tagId) {
    this.stop(tagId);
    this.tags.delete(tagId);
  }
}

class PlayerBridge {
  constructor(iframeEl, handlers) {
    this.iframe = iframeEl;
    this.handlers = handlers;
    this.port = null;
    this.pending = new Set();
    this.isConnected = false;
    this.sfx = new SoundFX();
    this._onWindowMessage = this._onWindowMessage.bind(this);
    window.addEventListener('message', this._onWindowMessage);
  }

  destroy() {
    window.removeEventListener('message', this._onWindowMessage);
    if (this.port) {
      try {
        this.port.close();
      } catch {
        // Ignore
      }
    }
    this.pending.forEach((reject) => reject(new Error('Bridge destroyed')));
    this.pending.clear();
    this.port = null;
    this.iframe.src = 'about:blank';
  }

  load() {
    const channelId = `ch-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    this.isConnected = false;
    this.iframe.src = `./player/index.html?nst=1&channelId=${encodeURIComponent(channelId)}`;
  }

  _onWindowMessage(event) {
    const win = this.iframe.contentWindow;
    if (!win || event.source !== win) return;
    if (!event.data || event.data.type !== EVENT_CHANNEL_MSG) return;
    const port = event.ports && event.ports[0];
    if (!port) return;

    this.port = port;
    port.onmessage = async (msgEvent) => {
      const replyPort = msgEvent.ports && msgEvent.ports[0];
      let evName = '';
      let payload = null;
      try {
        [evName, payload] = JSON.parse(msgEvent.data);
      } catch {
        if (replyPort) replyPort.postMessage(JSON.stringify([null, 'Invalid JSON']));
        return;
      }

      let result = null;
      let errStr = null;
      try {
        result = await this.handleIncoming(evName, payload);
      } catch (err) {
        errStr = String(err);
      }
      if (replyPort) {
        replyPort.postMessage(JSON.stringify([result === undefined ? null : result, errStr]));
      }
    };

    if (!this.isConnected) {
      this.isConnected = true;
      this.handlers.onConnected(this);
    }
  }

  send(eventName, payload) {
    if (!this.port) return Promise.resolve(null);
    return new Promise((resolve, reject) => {
      this.pending.add(reject);
      const mc = new MessageChannel();
      mc.port1.onmessage = (ev) => {
        this.pending.delete(reject);
        mc.port1.close();
        try {
          const [res, err] = JSON.parse(ev.data);
          if (err) reject(err);
          else resolve(res);
        } catch (parseErr) {
          reject(parseErr);
        }
      };
      this.port.postMessage(JSON.stringify([eventName, payload]), [mc.port2]);
    });
  }

  async remoteAssign(data) {
    for (const [property, value] of Object.entries(data)) {
      await this.send('remoteAssign', { property, value });
    }
  }

  async handleIncoming(ev, payload) {
    switch (ev) {
      case 'configure':
      case 'focusMoved':
      case 'setFrameHeight':
      case 'pause':
      case 'resume':
      case 'focusBeforeFrame':
      case 'focusAfterFrame':
      case 'actionbar:configUpdate':
      case 'adslots:setSlots':
      case 'promotion:setConfig':
      case 'promotion:hideAll':
      case 'promotion:showAll':
        return null;
      case 'header:header':
        return null;
      case 'header:headerEndWidth':
        return 0;
      case 'footer:footer':
        this.handlers.onFooterUpdate(payload);
        return null;
      case 'stats:getKeyboardStats':
        return null;
      case 'updateProfile':
        return this.handlers.onUpdateProfile(payload || {});
      case 'pushResult':
        return this.handlers.onPushResult(payload || {});
      case 'result:setConfig':
        this.handlers.onResultConfig(payload || {});
        return null;
      case 'result:show':
        this.handlers.onResultShow();
        return null;
      case 'refresh':
        this.handlers.onRefresh();
        return null;
      case 'moveOn':
        this.handlers.onMoveOn();
        return null;
      case 'exit':
        this.handlers.onExit();
        return null;
      case 'storage:getLessonData':
      case 'storage:getProgramData':
      case 'storage:getAppData':
        return readJsonStorage(`${STORAGE_KEYS.appStorage}:${ev}`, null);
      case 'storage:saveLessonData':
      case 'storage:saveProgramData':
      case 'storage:saveAppData':
        writeJsonStorage(`${STORAGE_KEYS.appStorage}:${ev.replace('save', 'get')}`, payload?.data ?? null);
        return null;
      case 'storage:clearLessonData':
      case 'storage:clearProgramData':
      case 'storage:clearAppData':
        window.localStorage.removeItem(`${STORAGE_KEYS.appStorage}:${ev.replace('clear', 'get')}`);
        return null;
      case 'audio:preload_audio':
        this.sfx.preload(payload);
        return null;
      case 'audio:create_tag':
        return this.sfx.createTag(Boolean(payload?.autoClean));
      case 'audio:play_audio':
        return this.sfx.playAudio(payload || {});
      case 'audio:speak':
        return this.sfx.speak(payload || {});
      case 'audio:prepare_speech':
        return { duration: 0.2, words: [] };
      case 'audio:wait_audio':
        return 0;
      case 'audio:stop_audio':
        this.sfx.stop(payload?.tagId);
        return null;
      case 'audio:dispose_tag':
        this.sfx.dispose(payload?.tagId);
        return null;
      default:
        return null;
    }
  }
}

/* Application State */
const state = {
  program: null,
  sections: [],
  playableLessons: [],
  profile: null,
  teamSettings: null,
  progressByLessonId: {},
  filterStatus: 'all',
  filterChapter: 'all',
  searchQuery: '',
  currentPlayableIndex: -1,
  lastAttempt: null,
  lastResultConfig: null,
  bridge: null,
  isDark: false,
};

const el = {
  courseHeader: document.getElementById('course-header'),
  courseView: document.getElementById('course-view'),
  playerView: document.getElementById('player-view'),
  curriculum: document.getElementById('curriculum-container'),
  chapterSelect: document.getElementById('chapter-select'),
  searchInput: document.getElementById('lesson-search'),
  btnContinue: document.getElementById('btn-continue'),
  statProgress: document.getElementById('stat-progress'),
  statProgressBar: document.getElementById('stat-progress-bar'),
  statStars: document.getElementById('stat-stars'),
  statWpm: document.getElementById('stat-wpm'),
  statScore: document.getElementById('stat-score'),
  playerChapterLabel: document.getElementById('player-chapter-label'),
  playerLessonTitle: document.getElementById('player-lesson-title'),
  playerIframe: document.getElementById('player-iframe'),
  playerLoading: document.getElementById('player-loading'),
  lessonProgressFill: document.getElementById('lesson-progress-fill'),
  lessonProgressText: document.getElementById('lesson-progress-text'),
  btnBackCourse: document.getElementById('btn-back-course'),
  btnPrevLesson: document.getElementById('btn-prev-lesson'),
  btnRestartLesson: document.getElementById('btn-restart-lesson'),
  btnNextLesson: document.getElementById('btn-next-lesson'),
  settingsDialog: document.getElementById('settings-dialog'),
  resultDialog: document.getElementById('result-dialog'),
  optShowKeyboard: document.getElementById('opt-show-keyboard'),
  optShowHand: document.getElementById('opt-show-hand'),
  optSound: document.getElementById('opt-sound'),
  optLiveStats: document.getElementById('opt-live-stats'),
  kbStyleGrid: document.getElementById('kb-style-grid'),
  themeGrid: document.getElementById('theme-grid'),
};

function applyDarkMode(dark) {
  state.isDark = Boolean(dark);
  document.documentElement.classList.toggle('dark', state.isDark);
  writeJsonStorage(STORAGE_KEYS.dark, state.isDark);
  if (state.bridge?.isConnected) {
    state.bridge.send('darkModeChange', state.isDark).catch(() => {});
  }
}

function buildStarsHtml(stars) {
  let out = '';
  for (let i = 1; i <= 5; i++) {
    out += `<span class="${i <= stars ? 'lit' : ''}">&#9733;</span>`;
  }
  return out;
}

function buildSections(lessons) {
  const sections = [];
  const playable = [];
  let currentSection = { id: 'sec-0', title: 'Lessons', items: [] };
  let numberCounter = 0;

  for (const item of lessons) {
    if (!item.activity) {
      if (currentSection.items.length > 0) sections.push(currentSection);
      currentSection = {
        id: `sec-${item.id}`,
        title: item.name || 'Section',
        items: [],
      };
    } else {
      numberCounter += 1;
      const playableIdx = playable.length;
      const entry = {
        ...item,
        displayNumber: numberCounter,
        playableIndex: playableIdx,
        sectionTitle: currentSection.title,
      };
      playable.push(entry);
      currentSection.items.push(entry);
    }
  }
  if (currentSection.items.length > 0) sections.push(currentSection);
  return { sections, playable };
}

function updateStatsSummary() {
  const total = state.playableLessons.length;
  let completed = 0;
  let totalStars = 0;
  let bestWpm = 0;
  let totalScore = 0;
  let nextTodoIdx = 0;
  let foundTodo = false;

  for (let i = 0; i < state.playableLessons.length; i++) {
    const l = state.playableLessons[i];
    const p = state.progressByLessonId[l.id];
    if (p && p.score > 0) {
      completed += 1;
      totalStars += p.stars || 0;
      totalScore += p.score || 0;
      if ((p.wpm || 0) > bestWpm) bestWpm = p.wpm;
    } else if (!foundTodo) {
      nextTodoIdx = i;
      foundTodo = true;
    }
  }

  el.statProgress.textContent = `${completed} / ${total}`;
  el.statProgressBar.style.width = total > 0 ? `${Math.round((completed / total) * 100)}%` : '0%';
  el.statStars.textContent = String(totalStars);
  el.statWpm.textContent = `${bestWpm} WPM`;
  el.statScore.textContent = totalScore.toLocaleString();

  const nextLesson = state.playableLessons[nextTodoIdx];
  if (nextLesson) {
    el.btnContinue.textContent = completed > 0
      ? `Continue: ${nextLesson.displayNumber}. ${nextLesson.name}`
      : `Start Lesson 1: ${nextLesson.name}`;
    el.btnContinue.dataset.playableIndex = String(nextTodoIdx);
  }
}

function populateChapterDropdown() {
  const frag = document.createDocumentFragment();
  const allOpt = document.createElement('option');
  allOpt.value = 'all';
  allOpt.textContent = `All Chapters (${state.sections.length})`;
  frag.appendChild(allOpt);

  for (const sec of state.sections) {
    const opt = document.createElement('option');
    opt.value = sec.id;
    opt.textContent = `${sec.title} (${sec.items.length})`;
    frag.appendChild(opt);
  }
  el.chapterSelect.replaceChildren(frag);
}

function renderCurriculum() {
  const q = state.searchQuery.trim().toLowerCase();
  const frag = document.createDocumentFragment();
  let visibleCards = 0;

  for (const sec of state.sections) {
    if (state.filterChapter !== 'all' && sec.id !== state.filterChapter) continue;

    const matched = sec.items.filter((item) => {
      const p = state.progressByLessonId[item.id];
      const isDone = Boolean(p && p.score > 0);
      if (state.filterStatus === 'done' && !isDone) return false;
      if (state.filterStatus === 'todo' && isDone) return false;
      if (q) {
        const hay = `${item.displayNumber} ${item.name} ${sec.title}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (matched.length === 0) continue;

    const sectionEl = document.createElement('section');
    sectionEl.className = 'chapter-section';
    sectionEl.id = sec.id;

    const headerEl = document.createElement('div');
    headerEl.className = 'chapter-header';
    const h2 = document.createElement('h2');
    h2.textContent = sec.title;
    const countSpan = document.createElement('span');
    countSpan.className = 'chapter-count';
    countSpan.textContent = `${matched.length} lessons`;
    headerEl.append(h2, countSpan);

    const gridEl = document.createElement('div');
    gridEl.className = 'lessons-grid';

    for (const item of matched) {
      visibleCards += 1;
      const p = state.progressByLessonId[item.id];
      const isDone = Boolean(p && p.score > 0);
      const stars = p?.stars || 0;

      const card = document.createElement('button');
      card.type = 'button';
      card.className = `lesson-card${isDone ? ' is-completed' : ''}`;
      card.dataset.playableIndex = String(item.playableIndex);

      const numSpan = document.createElement('span');
      numSpan.className = 'lesson-num';
      numSpan.textContent = `#${item.displayNumber}`;

      const iconWrap = document.createElement('div');
      iconWrap.className = 'lesson-icon-wrap';
      const img = document.createElement('img');
      img.src = resolveLessonIcon(item);
      img.alt = '';
      img.loading = 'lazy';
      iconWrap.appendChild(img);

      const nameDiv = document.createElement('div');
      nameDiv.className = 'lesson-name';
      nameDiv.textContent = item.name;

      const footerDiv = document.createElement('div');
      footerDiv.className = 'lesson-footer';
      const starsSpan = document.createElement('span');
      starsSpan.className = 'stars-mini';
      starsSpan.innerHTML = buildStarsHtml(stars);

      footerDiv.appendChild(starsSpan);
      if (p?.wpm > 0) {
        const wpmSpan = document.createElement('span');
        wpmSpan.className = 'wpm-pill';
        wpmSpan.textContent = `${p.wpm} WPM`;
        footerDiv.appendChild(wpmSpan);
      }

      card.append(numSpan, iconWrap, nameDiv, footerDiv);
      gridEl.appendChild(card);
    }

    sectionEl.append(headerEl, gridEl);
    frag.appendChild(sectionEl);
  }

  if (visibleCards === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.textContent = 'No matching lessons found.';
    el.curriculum.replaceChildren(empty);
  } else {
    el.curriculum.replaceChildren(frag);
  }
}

function showCourseView() {
  if (state.bridge) {
    state.bridge.destroy();
    state.bridge = null;
  }
  el.playerView.hidden = true;
  el.courseHeader.hidden = false;
  el.courseView.hidden = false;
  el.resultDialog.close();
  if (window.location.hash) {
    history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  updateStatsSummary();
  renderCurriculum();
}

function openLessonByIndex(playableIdx) {
  const rawLesson = state.playableLessons[playableIdx];
  if (!rawLesson) return;

  state.currentPlayableIndex = playableIdx;
  state.lastAttempt = null;
  state.lastResultConfig = null;

  el.courseHeader.hidden = true;
  el.courseView.hidden = true;
  el.playerView.hidden = false;
  el.playerLoading.hidden = false;
  el.resultDialog.close();

  el.playerChapterLabel.textContent = rawLesson.sectionTitle;
  el.playerLessonTitle.textContent = `${rawLesson.displayNumber}. ${rawLesson.name}`;
  el.btnPrevLesson.disabled = playableIdx <= 0;
  el.btnNextLesson.disabled = playableIdx >= state.playableLessons.length - 1;
  el.lessonProgressFill.style.width = '0%';
  el.lessonProgressText.textContent = '0%';

  if (window.location.hash !== `#lesson-${rawLesson.id}`) {
    history.replaceState(null, '', `#lesson-${rawLesson.id}`);
  }

  if (state.bridge) {
    state.bridge.destroy();
    state.bridge = null;
  }

  const normalizedLesson = normalizeLessonForPlayer(rawLesson);

  state.bridge = new PlayerBridge(el.playerIframe, {
    onConnected: async (bridge) => {
      try {
        await bridge.send('setLocale', state.profile.locale || 'en_US');
        await bridge.send('darkModeChange', state.isDark);
        await bridge.remoteAssign({
          lesson: normalizedLesson,
          lessonIndex: playableIdx,
          program: {
            id: state.program.id || 3,
            name: state.program.name || 'Typing Jungle',
            locale: state.program.locale || 'en_US',
            is_junior: Boolean(state.program.is_junior),
            program_type: state.program.program_type || 'standard',
            difficulty: state.program.difficulty || 0,
          },
          assets: {},
          difficulty: state.program.difficulty || 0,
          teamSettings: state.teamSettings,
          IS_PROD: true,
          isProduction: true,
          isDarkMode: state.isDark,
          appId: 'typing.classic_typing_app',
          firstName: 'Student',
          lastInitial: '',
          muteVoice: state.profile.voicefx === 'OFF',
          locked: false,
          profile: state.profile,
        });
        await bridge.send('connected', null);
        await bridge.send('start', null);
        el.playerLoading.hidden = true;
        el.playerIframe.focus();
        await bridge.send('focusContent', null);
      } catch (err) {
        console.error('Player startup failed:', err);
        el.playerLoading.hidden = true;
      }
    },
    onFooterUpdate: (cfg) => {
      const bars = cfg?.progress;
      if (Array.isArray(bars) && bars.length > 0) {
        const [done, total] = bars[0];
        const pct = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;
        el.lessonProgressFill.style.width = `${pct}%`;
        el.lessonProgressText.textContent = `${pct}%`;
      }
    },
    onUpdateProfile: async (patch) => {
      state.profile = { ...state.profile, ...patch };
      writeJsonStorage(STORAGE_KEYS.profile, state.profile);
      syncSettingsDialogUI();
      if (state.bridge?.isConnected) {
        state.bridge.send('profileUpdated', state.profile).catch(() => {});
      }
      return state.profile;
    },
    onPushResult: async (payload) => {
      const attempt = calculateAttemptMetrics(payload, normalizedLesson);
      state.lastAttempt = attempt;

      const prev = state.progressByLessonId[rawLesson.id];
      const best = {
        stars: Math.max(prev?.stars || 0, attempt.stars),
        score: Math.max(prev?.score || 0, attempt.score),
        wpm: Math.max(prev?.wpm || 0, attempt.wpm),
        accuracy: Math.max(prev?.accuracy || 0, attempt.accuracy),
      };
      state.progressByLessonId[rawLesson.id] = best;
      writeJsonStorage(STORAGE_KEYS.progress, state.progressByLessonId);
      updateStatsSummary();
      return { attempt, game: {} };
    },
    onResultConfig: (cfg) => {
      state.lastResultConfig = cfg;
      updateResultDialogContent();
    },
    onResultShow: () => {
      updateResultDialogContent();
      if (!el.resultDialog.open) el.resultDialog.showModal();
    },
    onRefresh: () => openLessonByIndex(state.currentPlayableIndex),
    onMoveOn: () => {
      if (state.currentPlayableIndex + 1 < state.playableLessons.length) {
        openLessonByIndex(state.currentPlayableIndex + 1);
      } else {
        showCourseView();
      }
    },
    onExit: () => showCourseView(),
  });

  state.bridge.load();
}

function updateResultDialogContent() {
  const a = state.lastAttempt || { wpm: 0, accuracy: 100, real_accuracy: 100, score: 0, stars: 0 };
  document.getElementById('result-stars').innerHTML = buildStarsHtml(a.stars);
  document.getElementById('res-wpm').textContent = `${a.wpm} WPM`;
  document.getElementById('res-acc').textContent = `${a.accuracy}%`;
  document.getElementById('res-real-acc').textContent = `${a.real_accuracy}%`;
  document.getElementById('res-score').textContent = a.score.toLocaleString();

  const fb = state.lastResultConfig?.feedback?.feedback || '';
  document.getElementById('result-feedback').textContent = fb || 'Great practice! Ready for the next lesson?';
  const hasNext = state.currentPlayableIndex + 1 < state.playableLessons.length;
  document.getElementById('btn-result-next').hidden = !hasNext;
}

function applyProfilePatch(patch) {
  state.profile = { ...state.profile, ...patch };
  writeJsonStorage(STORAGE_KEYS.profile, state.profile);
  syncSettingsDialogUI();
  if (state.bridge?.isConnected) {
    state.bridge.send('profileUpdated', state.profile).catch(() => {});
  }
}

function renderSettingsChoices() {
  el.kbStyleGrid.innerHTML = '';
  for (const st of KEYBOARD_STYLES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'style-tile';
    btn.dataset.kbStyle = String(st.id);
    btn.innerHTML = `<img src="./player/settings/kb-styles/${st.slug}.svg" alt="" /><span>${st.label}</span>`;
    btn.addEventListener('click', () => applyProfilePatch({ keyboard_layout: st.id }));
    el.kbStyleGrid.appendChild(btn);
  }

  el.themeGrid.innerHTML = '';
  for (const th of PLAYER_THEMES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'theme-tile';
    btn.dataset.themeId = th.id;
    btn.innerHTML = `<img src="./player/settings/themes/${th.img}" alt="" /><span>${th.label}</span>`;
    btn.addEventListener('click', () => applyProfilePatch({ typing_theme: th.id }));
    el.themeGrid.appendChild(btn);
  }
}

function syncSettingsDialogUI() {
  if (!state.profile) return;
  el.optShowKeyboard.checked = Boolean(state.profile.show_keyboard);
  el.optShowHand.checked = Boolean(state.profile.show_hand);
  el.optSound.checked = Boolean(state.profile.keyboard_sfx);
  el.optLiveStats.checked = state.profile.show_live_stats !== false;

  const handVal = state.profile.use_hand === 'left' ? 'left' : state.profile.use_hand === 'right' ? 'right' : 'both';
  document.querySelectorAll('#hand-mode-choices [data-hand]').forEach((btn) => {
    btn.classList.toggle('selected', btn.dataset.hand === handVal);
  });
  document.querySelectorAll('#kb-style-grid [data-kb-style]').forEach((btn) => {
    btn.classList.toggle('selected', Number(btn.dataset.kbStyle) === state.profile.keyboard_layout);
  });
  document.querySelectorAll('#theme-grid [data-theme-id]').forEach((btn) => {
    btn.classList.toggle('selected', btn.dataset.themeId === (state.profile.typing_theme || 'classic'));
  });
}

function wireEvents() {
  document.getElementById('btn-dark-mode').addEventListener('click', () => applyDarkMode(!state.isDark));
  document.getElementById('btn-player-dark').addEventListener('click', () => applyDarkMode(!state.isDark));
  document.getElementById('btn-quick-settings').addEventListener('click', () => {
    syncSettingsDialogUI();
    el.settingsDialog.showModal();
  });
  document.getElementById('btn-player-settings').addEventListener('click', () => {
    syncSettingsDialogUI();
    el.settingsDialog.showModal();
  });

  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dlg = document.getElementById(btn.dataset.close);
      if (dlg) dlg.close();
    });
  });

  el.settingsDialog.addEventListener('click', (e) => {
    if (e.target === el.settingsDialog) el.settingsDialog.close();
  });
  el.resultDialog.addEventListener('click', (e) => {
    if (e.target === el.resultDialog) el.resultDialog.close();
  });

  el.optShowKeyboard.addEventListener('change', () => applyProfilePatch({ show_keyboard: el.optShowKeyboard.checked }));
  el.optShowHand.addEventListener('change', () => applyProfilePatch({ show_hand: el.optShowHand.checked }));
  el.optSound.addEventListener('change', () => applyProfilePatch({ keyboard_sfx: el.optSound.checked }));
  el.optLiveStats.addEventListener('change', () => applyProfilePatch({ show_live_stats: el.optLiveStats.checked }));

  document.querySelectorAll('#hand-mode-choices [data-hand]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const h = btn.dataset.hand;
      applyProfilePatch({
        show_hand: true,
        use_hand: h === 'left' ? 'left' : h === 'right' ? 'right' : null,
      });
    });
  });

  document.getElementById('btn-reset-progress').addEventListener('click', () => {
    window.localStorage.removeItem(STORAGE_KEYS.progress);
    window.localStorage.removeItem(STORAGE_KEYS.profile);
    window.location.reload();
  });

  el.searchInput.addEventListener('input', () => {
    state.searchQuery = el.searchInput.value;
    renderCurriculum();
  });

  el.chapterSelect.addEventListener('change', () => {
    state.filterChapter = el.chapterSelect.value;
    renderCurriculum();
  });

  document.querySelectorAll('.filter-pills .pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.filterStatus = btn.dataset.filter;
      document.querySelectorAll('.filter-pills .pill').forEach((b) => b.classList.toggle('active', b === btn));
      renderCurriculum();
    });
  });

  el.curriculum.addEventListener('click', (e) => {
    const card = e.target.closest('.lesson-card');
    if (card) openLessonByIndex(Number(card.dataset.playableIndex));
  });

  el.btnContinue.addEventListener('click', () => {
    const idx = Number(el.btnContinue.dataset.playableIndex || 0);
    openLessonByIndex(idx);
  });

  el.btnBackCourse.addEventListener('click', showCourseView);
  el.btnPrevLesson.addEventListener('click', () => {
    if (state.currentPlayableIndex > 0) openLessonByIndex(state.currentPlayableIndex - 1);
  });
  el.btnNextLesson.addEventListener('click', () => {
    if (state.currentPlayableIndex + 1 < state.playableLessons.length) {
      openLessonByIndex(state.currentPlayableIndex + 1);
    }
  });
  el.btnRestartLesson.addEventListener('click', () => {
    if (state.currentPlayableIndex >= 0) openLessonByIndex(state.currentPlayableIndex);
  });

  document.getElementById('btn-result-back').addEventListener('click', showCourseView);
  document.getElementById('btn-result-retry').addEventListener('click', () => {
    el.resultDialog.close();
    openLessonByIndex(state.currentPlayableIndex);
  });
  document.getElementById('btn-result-next').addEventListener('click', () => {
    el.resultDialog.close();
    if (state.currentPlayableIndex + 1 < state.playableLessons.length) {
      openLessonByIndex(state.currentPlayableIndex + 1);
    }
  });
}

async function fetchJson(path, fallback = null) {
  try {
    const res = await fetch(path);
    if (!res.ok) return fallback;
    return await res.json();
  } catch {
    return fallback;
  }
}

async function init() {
  const savedDark = readJsonStorage(STORAGE_KEYS.dark, null);
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyDarkMode(savedDark !== null ? savedDark : prefersDark);

  renderSettingsChoices();
  wireEvents();

  const [programData, meData, teamsData, completedData] = await Promise.all([
    fetchJson('./api/napi/program/3.html'),
    fetchJson('./api/j/common/users/me.html', {}),
    fetchJson('./api/j/student/teams/index.html', []),
    fetchJson('./api/j/student/progress/lessons-completed.json', []),
  ]);

  if (!programData || !Array.isArray(programData.lessons)) {
    el.curriculum.innerHTML = '<div class="empty-state">Unable to load course data. Please run from a local web server or GitHub Pages.</div>';
    return;
  }

  state.program = programData;
  const savedOverrides = readJsonStorage(STORAGE_KEYS.profile, {});
  state.profile = convertApiProfileToPlayer(meData, savedOverrides);
  state.teamSettings = buildTeamSettings(teamsData);

  const baselineProgress = {};
  if (Array.isArray(completedData)) {
    for (const row of completedData) {
      if (row && row.lesson_id) baselineProgress[row.lesson_id] = row;
    }
  }
  const savedProgress = readJsonStorage(STORAGE_KEYS.progress, {});
  state.progressByLessonId = { ...baselineProgress, ...savedProgress };

  const { sections, playable } = buildSections(programData.lessons);
  state.sections = sections;
  state.playableLessons = playable;

  el.courseView.querySelector('#course-title').textContent = programData.name || 'Typing Jungle';
  populateChapterDropdown();
  updateStatsSummary();
  renderCurriculum();
  syncSettingsDialogUI();

  // Direct deep link support: #lesson-<id>
  const hashMatch = window.location.hash.match(/^#lesson-(\d+)$/);
  if (hashMatch) {
    const targetId = Number(hashMatch[1]);
    const idx = state.playableLessons.findIndex((l) => l.id === targetId);
    if (idx >= 0) openLessonByIndex(idx);
  }
}

init();
