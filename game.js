// ═══════════════════════════════════════════════════════
//  HACKPUZZLE — game.js
//  Данные встроены напрямую — файл работает без сервера
// ═══════════════════════════════════════════════════════

// ── Данные ─────────────────────────────────────────────

const POOL = {
  names: ["Marcus", "Elena", "Viktor", "Anna", "Dorian", "Nora", "Felix", "Iris", "Caden", "Mira"],

  fragments: [
    ["IRON", "COLD", "DARK", "PALE", "RUST", "VOID", "GREY", "DUSK", "BONE", "ASH"],
    ["GATE", "DOOR", "WALL", "TOMB", "WELL", "NEST", "CAGE", "LOCK", "VEIL", "ARCH"],
    ["7", "13", "21", "33", "47", "66", "88", "99", "04", "17"]
  ],

  dirs: [
    "logs", "backup", "archive", "system", "users", "config",
    "private", "temp", "data", "cache", "reports", "old",
    "personnel", "network", "security", "hidden", "core", "root_files",
    "audit", "sessions", "journal", "deleted", "quarantine", "shadow"
  ],

  notes: [
    { text: "Личный журнал. {date}.\nСегодня {name} снова не пришёл на смену. Никто не знает где он.\nЯ слышал что первая часть кода связана с материалом из которого сделана дверь в серверную." },
    { text: "СЛУЖЕБНАЯ ЗАПИСКА\nОт: {name}\nДата: {date}\nТребую сменить протокол доступа. Старый скомпрометирован.\nПодсказка для нового — думай о том что бывает в конце дня." },
    { text: "[ЗАШИФРОВАНО]\nАвтор: {name} | {date}\nЕсли ты читаешь это — значит я уже ушёл.\nЧисло которое я всегда боялся — моя часть кода." },
    { text: "log_{date}.txt\n[WARN] Несанкционированный доступ с узла {fragment}\n[INFO] Администратор {name} авторизован\n[WARN] Сессия аномально длинная — 14 часов\n[ERROR] Соединение прервано" },
    { text: "README\nЭта папка создана {name} в {date}.\nДля доступа к архиву используй слово которое описывает это место лучше всего." },
    { text: "Заметки на полях:\n'{fragment}' — вот что он написал перед тем как всё случилось.\nСпроси себя: что стоит за этим словом?" },
    { text: "ОТЧЁТ О ИНЦИДЕНТЕ #{date}\nСотрудник: {name}\nСтатус: ПРОПАЛ БЕЗ ВЕСТИ\nПримечание: оставил что-то важное. Ищи внимательно." },
    { text: "// транскрипт голосового сообщения //\n{name}: не открывай это... код начинается с того что ты видишь прямо сейчас...\nсмотри на название этой папки... это и есть ответ...\n// конец записи //" }
  ],

  noise_files: [
    { name: "error.log",  content: "[ERROR] Процесс 4421 завершён аварийно\n[ERROR] Стек вызовов недоступен\n[ERROR] Core dumped" },
    { name: "access.log", content: "192.168.0.1 -- GET /index -- 200 OK\n192.168.0.1 -- GET /admin -- 403 FORBIDDEN\n0.0.0.0 -- GET / -- ???" },
    { name: "readme.txt", content: "Эта директория создана автоматически.\nНе удалять.\n[последнее изменение: неизвестно]" },
    { name: "backup.old", content: "[данные повреждены]\n[восстановление невозможно]" },
    { name: "~temp",      content: "tmp_session_4f8a\ntmp_session_9c2b\ntmp_session_corrupted" },
    { name: "ping.log",   content: "PING 10.0.0.1 — time=0.4ms\nPING 10.0.0.1 — time=0.4ms\nPING 10.0.0.1 — Request timeout" },
    { name: "cron.log",   content: "[03:00] задача выполнена\n[03:00] задача выполнена\n[03:00] " },
    { name: ".DS_EYES",   content: "я вижу тебя" }
  ],

  hint_templates: [
    "Продолжение ищи в папке {next}",
    "Следующий фрагмент — в директории {next}",
    "Смотри в {next}. Там найдёшь остальное.",
    "Путь ведёт в {next}.",
    "// {next} // — там ждут"
  ],

  connect_messages: [
    "Соединение установлено.",
    "Добро пожаловать.",
    "Доступ разрешён. Ты здесь не первый.",
    "Соединение установлено. Мы тебя ждали.",
    "Подключение... подключение... добро пожаловать обратно.",
    "Авторизация пройдена. Осторожно."
  ],

  wrong_password: [
    "Неверный пароль.",
    "Отказано в доступе.",
    "Неверно. Попробуй снова.",
    "Система не узнала тебя.",
    "Нет.",
    "...",
    "Ты не тот."
  ],

  horror_comments: [
    { attempts: 3,  text: "система: ты ищешь не там." },
    { attempts: 5,  text: "система: я слежу за каждой командой." },
    { attempts: 7,  text: "система: ты устал. уходи." },
    { attempts: 10, text: "система: зачем ты ещё здесь?" }
  ],

  win_sequence: [
    "ДОСТУП РАЗРЕШЁН",
    "Добро пожаловать в систему.",
    "...",
    "хотя... зачем ты сюда пришёл?"
  ],

  timeout_messages: [
    "время вышло.",
    "сессия завершена принудительно.",
    "слишком долго. система закрылась.",
    "ты не успел. она ждала."
  ],

  // Названия слоёв по порядку
  layer_names: ["EXTERNAL", "INTERNAL", "SECURE", "CORE", "ROOT", "KERNEL", "VOID"],

  // Сообщения при пробое очередного слоя
  layer_breach: [
    "СЛОЙ {n} ПРОБИТ. Углубляемся...",
    "ЗАЩИТА {n} СНЯТА. Идём дальше.",
    "УРОВЕНЬ {n} ВЗЛОМАН. Система реагирует.",
    "БАРЬЕР {n} ОБОЙДЁН. Ты ближе.",
  ],

  // Хоррор после пробоя слоя
  layer_horror: [
    "система: ты не должен был так глубоко зайти.",
    "система: каждый слой — это чья-то тайна.",
    "система: разворачивайся. пока не поздно.",
    "система: здесь уже были. они не вернулись.",
    "система: ты слышишь это? это я.",
  ],

  modes: {
    classic:  { label: "Классический", description: "Найди фрагменты пароля и взломай каждый слой", timer: null },
    timed:    { label: "На время",      description: "Взломай все слои как можно быстрее", timer: null },
    survival: { label: "Выживание",     description: "У тебя 180 секунд. Система закроется.", timer: 180 },
    custom:   { label: "Кастомный",     description: "Твои правила", timer: null }
  }
};

// ── Утилиты ────────────────────────────────────────────

const rand    = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const sample  = (arr, n) => [...arr].sort(() => Math.random() - 0.5).slice(0, n);
const pad2    = (n) => String(n).padStart(2, '0');
const randDate = () => `${pad2(randInt(1,28))}.${pad2(randInt(1,12))}.200${randInt(1,9)}`;

// ── Генератор уровня ───────────────────────────────────

function generateLevel(depth) {
  const fragments  = POOL.fragments.map(pool => rand(pool));
  const password   = fragments.join('');
  const adminName  = rand(POOL.names);
  const date       = randDate();
  const numDirs    = 3 + depth * 2;
  const dirs       = sample(POOL.dirs, numDirs);
  let fragmentDirs = sample(dirs, 3);

  const fs   = {};
  const root = 'server';
  fs[root]   = { files: {}, dirs: [...dirs] };

  for (const d of dirs) {
    fs[root + '/' + d] = { files: {}, dirs: [] };
  }

  if (depth >= 2) {
    const extraDirs = POOL.dirs.filter(d => !dirs.includes(d));
    const deepDirs  = sample(dirs, depth);
    for (const d of deepDirs) {
      const subName    = rand(extraDirs);
      const parentPath = root + '/' + d;
      const subPath    = root + '/' + d + '/' + subName;
      fs[parentPath].dirs.push(subName);
      fs[subPath] = { files: {}, dirs: [] };
      if (depth === 3 && d === fragmentDirs[2]) {
        fragmentDirs[2] = d + '/' + subName;
      }
    }
  }

  for (let i = 0; i < 3; i++) {
    const fragDir = fragmentDirs[i];
    const path    = root + '/' + fragDir;
    const nextDir = fragmentDirs[(i + 1) % 3];
    const tpl     = rand(POOL.notes);

    let noteText = tpl.text
      .replace(/{name}/g,     adminName)
      .replace(/{date}/g,     date)
      .replace(/{fragment}/g, fragments[i]);

    if (i < 2) {
      const hintTpl = rand(POOL.hint_templates);
      noteText += '\n\n[ ' + hintTpl.replace('{next}', nextDir.split('/').pop()) + ' ]';
    }

    fs[path].files['note_' + (i + 1) + '.txt'] = noteText;
    fs[path].files['fragment.dat'] =
      '=== ФРАГМЕНТ КОДА #' + (i + 1) + ' ===\n  >> ' + fragments[i] + ' <<\n=========================';
  }

  for (const d of dirs) {
    const path = root + '/' + d;
    if (Object.keys(fs[path].files).length === 0) {
      const noise = rand(POOL.noise_files);
      fs[path].files[noise.name] = noise.content;
    }
  }

  return { fs, password, root };
}

// Генерирует массив из N слоёв с нарастающей сложностью
function generateLayers(numLayers, depth) {
  const layers = [];
  for (let i = 0; i < numLayers; i++) {
    const layerDepth = Math.min(depth + Math.floor(i / 2), 3);
    const level = generateLevel(layerDepth);
    level.name = POOL.layer_names[i] || ('LAYER_' + (i + 1));
    level.index = i;
    layers.push(level);
  }
  return layers;
}

let audioCtx = null;

function ensureAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
}

function playKeyClick() {
  try {
    ensureAudio();
    const osc  = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.frequency.setValueAtTime(randInt(800, 1200), audioCtx.currentTime);
    gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.06);
    osc.start(); osc.stop(audioCtx.currentTime + 0.06);
  } catch(e) {}
}

function playBeep(freq, dur, vol) {
  try {
    ensureAudio();
    const osc  = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.start(); osc.stop(audioCtx.currentTime + dur);
  } catch(e) {}
}

function playError() {
  playBeep(120, 0.3, 0.12);
  setTimeout(() => playBeep(100, 0.3, 0.1), 150);
}

function playSuccess() {
  [523, 659, 784, 1047].forEach((f, i) =>
    setTimeout(() => playBeep(f, 0.2, 0.08), i * 100)
  );
}

function playHorror() {
  try {
    ensureAudio();
    const osc  = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(60, audioCtx.currentTime);
    osc.frequency.linearRampToValueAtTime(30, audioCtx.currentTime + 1.5);
    gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 1.5);
    osc.start(); osc.stop(audioCtx.currentTime + 1.5);
  } catch(e) {}
}

// ── Терминал ───────────────────────────────────────────

class Terminal {
  constructor(outputEl, inputEl, promptEl) {
    this.output      = outputEl;
    this.input       = inputEl;
    this.promptEl    = promptEl;
    this.fs          = null;
    this.password    = null;
    this.cwd         = 'server';
    this.attempts    = 0;
    this.history     = [];
    this.histIdx     = -1;
    this.running     = false;
    this.onWin       = null;
    this.onDirChange = null;

    this.commands = {
      ls:    (a) => this.cmdLs(a),
      cd:    (a) => this.cmdCd(a),
      cat:   (a) => this.cmdCat(a),
      pwd:   (a) => this.cmdPwd(a),
      crack: (a) => this.cmdCrack(a),
      clear: (a) => this.cmdClear(a),
      help:  (a) => this.cmdHelp(a),
    };
  }

  init(level) {
    this.fs       = level.fs;
    this.password = level.password;
    this.cwd      = level.root;
    this.attempts = 0;
    this.running  = true;
    this.updatePrompt();
  }

  updatePrompt() {
    this.promptEl.textContent = this.cwd + ' >';
  }

  print(text, cls) {
    cls = cls || '';
    String(text).split('\n').forEach(line => {
      const el = document.createElement('div');
      el.className = 'line ' + cls;
      el.textContent = line;
      this.output.appendChild(el);
    });
    this.output.scrollTop = this.output.scrollHeight;
  }

  printSlow(text, cls, delay) {
    cls   = cls   || '';
    delay = delay || 18;
    return new Promise(resolve => {
      const el = document.createElement('div');
      el.className = 'line ' + cls;
      this.output.appendChild(el);
      let i = 0;
      const tick = () => {
        if (i < text.length) {
          el.textContent += text[i++];
          this.output.scrollTop = this.output.scrollHeight;
          setTimeout(tick, delay);
        } else {
          resolve();
        }
      };
      tick();
    });
  }

  printSep() {
    const el = document.createElement('div');
    el.className = 'line sep';
    el.textContent = '─'.repeat(50);
    this.output.appendChild(el);
  }

  cmdLs() {
    const node = this.fs[this.cwd];
    if (!node) { this.print('Ошибка: директория не найдена.', 'err'); return; }
    const items = node.dirs.map(d => d + '/').concat(Object.keys(node.files));
    this.print(items.length ? '  ' + items.join('    ') : '  [пусто]', 'ls-output');
  }

  cmdCd(args) {
    const target = args[0];
    if (!target) { this.print('  использование: cd <папка>', 'dim'); return; }
    let next;
    if (target === '..') {
      const parts = this.cwd.split('/');
      if (parts.length <= 1) { this.print('  уже в корне.', 'dim'); return; }
      parts.pop();
      next = parts.join('/');
    } else {
      next = this.cwd + '/' + target;
    }
    if (this.fs[next]) {
      this.cwd = next;
      this.updatePrompt();
      if (this.onDirChange) this.onDirChange();
    } else {
      this.print('  директория не найдена: ' + target, 'err');
      playError();
    }
  }

  cmdCat(args) {
    const filename = args[0];
    if (!filename) { this.print('  использование: cat <файл>', 'dim'); return; }
    const node = this.fs[this.cwd];
    if (node && node.files[filename] !== undefined) {
      this.print('');
      this.print(node.files[filename].split('\n').map(l => '  ' + l).join('\n'), 'file-content');
      this.print('');
    } else {
      this.print('  файл не найден: ' + filename, 'err');
      playError();
    }
  }

  cmdPwd() { this.print('  ' + this.cwd, 'dim'); }

  cmdCrack(args) {
    const attempt = args[0];
    if (!attempt) { this.print('  использование: crack <пароль>', 'dim'); return; }
    this.attempts++;
    if (attempt.toUpperCase() === this.password) {
      this.running = false;
      playSuccess();
      if (this.onWin) this.onWin(this.attempts);
    } else {
      playError();
      this.print('  ' + rand(POOL.wrong_password), 'err');
      const horror = POOL.horror_comments.find(h => h.attempts === this.attempts);
      if (horror) {
        setTimeout(() => {
          playHorror();
          this.print('  ' + horror.text, 'horror');
        }, 600);
      }
    }
  }

  cmdClear() { this.output.innerHTML = ''; }

  cmdHelp() {
    this.print([
      '',
      '  ls              — содержимое текущей директории',
      '  cd <папка>      — перейти в папку',
      '  cd ..           — вернуться назад',
      '  cat <файл>      — прочитать файл',
      '  pwd             — текущий путь',
      '  crack <пароль>  — попытка взлома',
      '  clear           — очистить экран',
      '  help            — эта справка',
      ''
    ].join('\n'), 'help-text');
  }

  execute(raw) {
    if (!raw.trim()) return;
    playKeyClick();
    if (this.history[0] !== raw) this.history.unshift(raw);
    if (this.history.length > 50) this.history.pop();
    this.histIdx = -1;

    this.print(this.cwd + ' > ' + raw, 'cmd-echo');
    if (!this.running) return;

    const parts = raw.trim().split(/\s+/);
    const cmd   = parts[0].toLowerCase();
    const args  = parts.slice(1);

    if (cmd === 'exit') { this.print('  отключение...', 'dim'); this.running = false; return; }
    if (this.commands[cmd]) {
      this.commands[cmd](args);
    } else {
      this.print('  неизвестная команда: ' + cmd, 'err');
    }
  }

  historyUp() {
    if (this.histIdx < this.history.length - 1) {
      this.histIdx++;
      this.input.value = this.history[this.histIdx];
    }
  }

  historyDown() {
    if (this.histIdx > 0) {
      this.histIdx--;
      this.input.value = this.history[this.histIdx];
    } else {
      this.histIdx = -1;
      this.input.value = '';
    }
  }
}

// ── Таймер ─────────────────────────────────────────────

class GameTimer {
  constructor(onTick, onExpire) {
    this.onTick   = onTick;
    this.onExpire = onExpire;
    this._id      = null;
    this.elapsed  = 0;
    this.limit    = null;
  }

  start(limitSeconds) {
    this.stop();
    this.elapsed = 0;
    this.limit   = limitSeconds || null;
    this._id = setInterval(() => {
      this.elapsed++;
      this.onTick(this.elapsed, this.limit);
      if (this.limit && this.elapsed >= this.limit) {
        this.stop();
        this.onExpire();
      }
    }, 1000);
  }

  stop() { clearInterval(this._id); this._id = null; }

  fmt(sec) { return pad2(Math.floor(sec / 60)) + ':' + pad2(sec % 60); }
}

// ── Главный контроллер ─────────────────────────────────

window.Game = {
  terminal: null,
  timer:    null,
  mode:     'classic',
  depth:    1,

  // Многослойная защита
  layers:       [],   // массив сгенерированных слоёв
  currentLayer: 0,    // индекс текущего слоя
  totalAttempts: 0,   // суммарные попытки за всю игру

  // Кастомные настройки
  custom: {
    layers:    2,
    depth:     1,
    timer:     120,
  },

  init() {
    const outputEl = document.getElementById('output');
    const inputEl  = document.getElementById('cmd-input');
    const promptEl = document.getElementById('prompt-path');

    this.terminal = new Terminal(outputEl, inputEl, promptEl);
    this.timer    = new GameTimer(
      (elapsed, limit) => this.onTick(elapsed, limit),
      () => this.onTimeout()
    );

    // Ввод
    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const val = inputEl.value;
        inputEl.value = '';
        this.terminal.execute(val);
        this.updateMobileUI();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        this.terminal.historyUp();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        this.terminal.historyDown();
      } else {
        playKeyClick();
      }
    });

    document.getElementById('terminal-wrap').addEventListener('click', () => inputEl.focus());

    // Фикс высоты под мобильную клавиатуру
    const fixHeight = () => {
      const vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
      document.getElementById('app').style.height = vh + 'px';
    };
    if (window.visualViewport) window.visualViewport.addEventListener('resize', fixHeight);
    window.addEventListener('resize', fixHeight);
    fixHeight();

    // Кнопки режима
    document.querySelectorAll('[data-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-mode]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.mode = btn.dataset.mode;
      });
    });

    // Кнопки сложности
    document.querySelectorAll('[data-depth]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-depth]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.depth = parseInt(btn.dataset.depth);
      });
    });

    document.getElementById('btn-start').addEventListener('click', () => this.startGame());
    document.getElementById('btn-restart').addEventListener('click', () => this.showMenu());
    document.getElementById('btn-play-again').addEventListener('click', () => this.showMenu());

    // Кастомные настройки — слушаем изменения
    const syncCustom = () => {
      this.custom.layers = parseInt(document.getElementById('custom-layers').value) || 2;
      this.custom.depth  = parseInt(document.getElementById('custom-depth').value)  || 1;
      this.custom.timer  = parseInt(document.getElementById('custom-timer').value)  || 0;
      document.getElementById('custom-layers-val').textContent = this.custom.layers;
      document.getElementById('custom-depth-val').textContent  = this.custom.depth;
      document.getElementById('custom-timer-val').textContent  =
        this.custom.timer > 0 ? this.custom.timer + 'с' : '∞';
    };
    ['custom-layers', 'custom-depth', 'custom-timer'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', syncCustom);
    });
    syncCustom();

    // Показывать/скрывать кастомные настройки
    document.querySelectorAll('[data-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        const isCustom = btn.dataset.mode === 'custom';
        document.getElementById('custom-settings').classList.toggle('hidden', !isCustom);
      });
    });

    // Quickbar
    document.querySelectorAll('.qbtn').forEach(btn => {
      btn.addEventListener('click', () => {
        const cmd = btn.dataset.cmd;
        if (cmd.endsWith(' ')) {
          inputEl.value = cmd;
          inputEl.focus();
        } else {
          this.terminal.execute(cmd);
          inputEl.focus();
          this.updateMobileUI();
        }
      });
    });

    this.showMenu();
  },

  showMenu() {
    this.timer.stop();
    document.getElementById('screen-menu').classList.remove('hidden');
    document.getElementById('screen-game').classList.add('hidden');
    document.getElementById('screen-end').classList.add('hidden');
  },

  async startGame() {
    document.getElementById('screen-menu').classList.add('hidden');
    document.getElementById('screen-game').classList.remove('hidden');
    document.getElementById('screen-end').classList.add('hidden');

    document.getElementById('output').innerHTML = '';

    // Определяем параметры из режима
    const modeInfo = POOL.modes[this.mode];
    let numLayers = 1;
    let depth     = this.depth;
    let timerLimit = modeInfo.timer;

    if (this.mode === 'classic')  { numLayers = 1; }
    if (this.mode === 'timed')    { numLayers = 2; }
    if (this.mode === 'survival') { numLayers = 2; timerLimit = 180; }
    if (this.mode === 'custom') {
      numLayers  = this.custom.layers;
      depth      = this.custom.depth;
      timerLimit = this.custom.timer > 0 ? this.custom.timer : null;
    }

    // Генерируем все слои сразу
    this.layers        = generateLayers(numLayers, depth);
    this.currentLayer  = 0;
    this.totalAttempts = 0;

    document.getElementById('mode-label').textContent = modeInfo.label;
    this.updateLayerIndicator();

    // Таймер — один на всю игру
    this.timer.stop();
    const timerEl = document.getElementById('timer-display');
    if (timerLimit) {
      timerEl.classList.remove('hidden');
      this.timer.start(timerLimit);
    } else if (this.mode === 'timed') {
      timerEl.classList.remove('hidden');
      this.timer.start(null);
    } else {
      timerEl.classList.add('hidden');
      this.timer.start(null);
    }

    // Запускаем первый слой
    await this.startLayer(0, true);
  },

  // Запустить конкретный слой (isFirst — показывать ли полное приветствие)
  async startLayer(idx, isFirst) {
    const layer = this.layers[idx];
    this.terminal.init(layer);
    this.terminal.onWin       = (attempts) => this.onLayerWin(attempts);
    this.terminal.onDirChange = () => this.updateMobileUI();
    this.updateMobileUI();
    this.updateLayerIndicator();

    if (isFirst) {
      await this.terminal.printSlow('УСТАНОВКА УДАЛЁННОГО СОЕДИНЕНИЯ...', 'connect', 30);
      await new Promise(r => setTimeout(r, 400));
      await this.terminal.printSlow(rand(POOL.connect_messages), 'connect', 40);
    } else {
      // Анимация пробоя слоя
      playHorror();
      await new Promise(r => setTimeout(r, 300));
      const msg = rand(POOL.layer_breach).replace('{n}', idx);
      await this.terminal.printSlow(msg, 'win', 35);
      await new Promise(r => setTimeout(r, 300));
      await this.terminal.printSlow(rand(POOL.layer_horror), 'horror', 40);
      await new Promise(r => setTimeout(r, 500));
    }

    this.terminal.printSep();
    this.terminal.print(
      '  СЛОЙ: ' + layer.name + '  [' + (idx + 1) + '/' + this.layers.length + ']',
      'connect'
    );
    this.terminal.printSep();
    if (isFirst) this.terminal.print('  введи "help" для списка команд.', 'dim');
    this.terminal.print('');

    document.getElementById('cmd-input').focus();
  },

  // Обновляет индикатор слоёв в topbar
  updateLayerIndicator() {
    const el = document.getElementById('layer-indicator');
    if (!el || !this.layers.length) return;
    let html = '';
    for (let i = 0; i < this.layers.length; i++) {
      if (i < this.currentLayer)       html += '<span class="layer-dot done">■</span>';
      else if (i === this.currentLayer) html += '<span class="layer-dot current">▶</span>';
      else                              html += '<span class="layer-dot">□</span>';
    }
    el.innerHTML = html;
  },

  updateMobileUI() {
    const acBar = document.getElementById('autocomplete-bar');
    if (!acBar) return;
    acBar.innerHTML = '';
    if (!this.terminal.fs) return;
    const node = this.terminal.fs[this.terminal.cwd];
    if (!node) return;

    const items = node.dirs.map(d => ({ label: d + '/', cmd: 'cd ' + d }))
      .concat(Object.keys(node.files).map(f => ({ label: f, cmd: 'cat ' + f })));

    items.forEach(item => {
      const el = document.createElement('span');
      el.className   = 'ac-item';
      el.textContent = item.label;
      el.addEventListener('click', () => {
        this.terminal.execute(item.cmd);
        document.getElementById('cmd-input').focus();
        this.updateMobileUI();
      });
      acBar.appendChild(el);
    });
  },

  onTick(elapsed, limit) {
    const timerEl = document.getElementById('timer-display');
    if (limit) {
      const left = limit - elapsed;
      timerEl.textContent = '⏱ ' + this.timer.fmt(left);
      if (left <= 30) timerEl.classList.add('danger');
      if (left <= 10) playBeep(200, 0.1, 0.05);
    } else {
      timerEl.textContent = '⏱ ' + this.timer.fmt(elapsed);
    }
  },

  async onTimeout() {
    this.terminal.running = false;
    playHorror();
    await this.terminal.printSlow(rand(POOL.timeout_messages), 'horror', 50);
    setTimeout(() => this.showEnd(false, 0), 2000);
  },

  async onLayerWin(attempts) {
    this.totalAttempts += attempts;
    this.currentLayer++;

    if (this.currentLayer < this.layers.length) {
      // Есть ещё слои — переходим к следующему
      await this.startLayer(this.currentLayer, false);
    } else {
      // Все слои взломаны — победа
      this.timer.stop();
      const elapsed = this.timer.elapsed;
      playSuccess();
      for (const line of POOL.win_sequence) {
        await this.terminal.printSlow(line, line === 'ДОСТУП РАЗРЕШЁН' ? 'win' : 'horror', 40);
        await new Promise(r => setTimeout(r, 400));
      }
      setTimeout(() => this.showEnd(true, this.totalAttempts, elapsed), 2000);
    }
  },

  showEnd(won, attempts, elapsed) {
    elapsed = elapsed || 0;
    document.getElementById('screen-game').classList.add('hidden');
    document.getElementById('screen-end').classList.remove('hidden');

    const title    = document.getElementById('end-title');
    const subtitle = document.getElementById('end-subtitle');
    const stats    = document.getElementById('end-stats');

    if (won) {
      title.textContent    = 'ДОСТУП ПОЛУЧЕН';
      title.className      = 'end-title win';
      subtitle.textContent = 'ты взломал систему.';
    } else {
      title.textContent    = 'СЕССИЯ ПРЕРВАНА';
      title.className      = 'end-title lose';
      subtitle.textContent = 'система не узнала тебя.';
    }

    stats.innerHTML =
      '<div>попыток взлома: <span>' + attempts + '</span></div>' +
      '<div>слоёв взломано: <span>' + this.layers.length + '</span></div>' +
      '<div>время: <span>' + this.timer.fmt(elapsed) + '</span></div>' +
      '<div>сложность: <span>' + this.depth + '</span></div>' +
      '<div>режим: <span>' + POOL.modes[this.mode].label + '</span></div>';
  }
};

window.addEventListener('DOMContentLoaded', () => Game.init());
