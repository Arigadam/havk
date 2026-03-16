"""
=============================================================
  HACKPUZZLE — прототип психологического хоррора про взлом
=============================================================
  Механика:
    - Генерируется случайная файловая система сервера
    - Пароль разбит на 3 фрагмента, спрятанных в файлах
    - Файлы связаны уликами — нужно читать и думать
    - 3 уровня сложности с разной глубиной вложенности
=============================================================
"""

import random
import time
import sys
import os

# ─────────────────────────────────────────────
#  ПУЛЫ ДАННЫХ для генерации контента
# ─────────────────────────────────────────────

# Имена администраторов
NAMES = ["Marcus", "Elena", "Viktor", "Anna", "Dorian", "Nora", "Felix", "Iris"]

# Слова для фрагментов пароля (3 фрагмента = итоговый пароль)
WORDS_POOL = [
    ["IRON", "COLD", "DARK", "PALE", "RUST", "VOID", "GREY", "DUSK"],
    ["GATE", "DOOR", "WALL", "TOMB", "WELL", "NEST", "CAGE", "LOCK"],
    ["7", "13", "21", "33", "47", "66", "88", "99"],
]

# Шаблоны текстов для файлов — {name}, {date}, {hint} подставляются при генерации
NOTE_TEMPLATES = [
    "Личный журнал. {date}.\nСегодня {name} снова не пришёл на смену. Никто не знает где он.\nЯ слышал что первая часть кода связана с материалом из которого сделана дверь в серверную.",
    "СЛУЖЕБНАЯ ЗАПИСКА\nОт: {name}\nДата: {date}\nТребую сменить протокол доступа. Старый скомпрометирован.\nПодсказка для нового — думай о том что бывает в конце дня.",
    "[ЗАШИФРОВАНО]\nАвтор: {name} | {date}\nЕсли ты читаешь это — значит я уже ушёл.\nЧисло которое я всегда боялся — моя часть кода.",
    "log_{date}.txt\n[WARN] Несанкционированный доступ с узла {hint}\n[INFO] Администратор {name} авторизован\n[WARN] Сессия аномально длинная — 14 часов\n[ERROR] Соединение прервано",
    "README\nЭта папка создана {name} в {date}.\nДля доступа к архиву используй слово которое описывает это место лучше всего.",
    "Заметки на полях:\n'{hint}' — вот что он написал перед тем как всё случилось.\nСпроси себя: что стоит за этим словом?",
]

# Шаблоны подсказок — куда идти дальше
HINT_TEMPLATES = [
    "Продолжение ищи в папке {next_dir}",
    "Следующий фрагмент — в директории {next_dir}",
    "Смотри в {next_dir}. Там найдёшь остальное.",
    "Путь ведёт в {next_dir}.",
]

# Названия папок для генерации структуры
DIR_NAMES = [
    "logs", "backup", "archive", "system", "users", "config",
    "private", "temp", "data", "cache", "reports", "old",
    "personnel", "network", "security", "hidden", "core", "root_files",
]

# Атмосферные сообщения при подключении (хоррор-элемент)
CONNECT_MESSAGES = [
    "Соединение установлено.",
    "Добро пожаловать.",
    "Доступ разрешён. Ты здесь не первый.",
    "Соединение установлено. Мы тебя ждали.",
    "Подключение... подключение... добро пожаловать обратно.",
]

# Сообщения при вводе неверного пароля
WRONG_PASS_MESSAGES = [
    "Неверный пароль.",
    "Отказано в доступе.",
    "Неверно. Попробуй снова.",
    "Система не узнала тебя.",
    "Нет.",
]


# ─────────────────────────────────────────────
#  ГЕНЕРАТОР УРОВНЯ
# ─────────────────────────────────────────────

def generate_level(depth=1):
    """
    Генерирует уровень: файловую систему и пароль.
    depth — сложность (1=лёгкий, 2=средний, 3=сложный).
    Возвращает (filesystem, password, start_dir).
    
    filesystem — словарь вида:
      { "путь/к/папке": {"files": {"имя_файла": "текст"}, "dirs": ["подпапка1",...]} }
    """

    # Выбираем 3 фрагмента пароля из разных пулов
    fragments = [random.choice(pool) for pool in WORDS_POOL]
    password = "".join(fragments)  # итоговый пароль, например "IRONGATE13"

    # Выбираем случайного "автора" уровня
    admin_name = random.choice(NAMES)

    # Случайная дата
    date = f"{random.randint(1,28):02d}.{random.randint(1,12):02d}.200{random.randint(1,9)}"

    # Перемешиваем пул папок и берём нужное количество
    num_dirs = 3 + depth * 2  # чем сложнее, тем больше папок
    dirs = random.sample(DIR_NAMES, num_dirs)

    # Папки где спрятаны фрагменты (3 штуки)
    fragment_dirs = random.sample(dirs, 3)

    # Строим файловую систему
    filesystem = {}

    # Корневая папка
    root = "server"
    filesystem[root] = {"files": {}, "dirs": dirs[:]}

    # Создаём все папки (пустые пока)
    for d in dirs:
        path = f"{root}/{d}"
        filesystem[path] = {"files": {}, "dirs": []}

    # На высоких уровнях сложности добавляем вложенность
    if depth >= 2:
        for d in random.sample(dirs, depth):
            subdir_name = random.choice([n for n in DIR_NAMES if n not in dirs])
            parent_path = f"{root}/{d}"
            sub_path = f"{root}/{d}/{subdir_name}"
            filesystem[parent_path]["dirs"].append(subdir_name)
            filesystem[sub_path] = {"files": {}, "dirs": []}
            # На 3 уровне один из фрагментов прячем глубже
            if depth == 3 and d == fragment_dirs[2]:
                fragment_dirs[2] = f"{d}/{subdir_name}"

    # Размещаем фрагменты пароля и улики
    for i, frag_dir in enumerate(fragment_dirs):
        path = f"{root}/{frag_dir}"

        # Следующий fragment_dir (для подсказки "иди туда")
        next_dir = fragment_dirs[(i + 1) % 3]

        # Выбираем шаблон и заполняем его
        template = random.choice(NOTE_TEMPLATES)
        hint_template = random.choice(HINT_TEMPLATES)

        note_text = template.format(
            name=admin_name,
            date=date,
            hint=fragments[i],  # иногда фрагмент упоминается прямо
        )

        # Добавляем подсказку куда идти дальше (кроме последнего фрагмента)
        if i < 2:
            note_text += f"\n\n[ {hint_template.format(next_dir=next_dir)} ]"

        # Файл с фрагментом
        fragment_file = f"note_{i+1}.txt"
        filesystem[path]["files"][fragment_file] = note_text

        # Файл с самим фрагментом отдельно (явно)
        filesystem[path]["files"]["fragment.dat"] = (
            f"=== ФРАГМЕНТ КОДА #{i+1} ===\n"
            f"  >> {fragments[i]} <<\n"
            f"========================="
        )

    # Наполняем остальные папки мусорными файлами (для атмосферы)
    noise_files = [
        ("error.log", "[ERROR] Процесс 4421 завершён аварийно\n[ERROR] Стек вызовов недоступен"),
        ("access.log", "192.168.0.1 -- [запрос] GET /index -- 200 OK\n192.168.0.1 -- [запрос] GET /admin -- 403 FORBIDDEN"),
        ("readme.txt", "Эта директория создана автоматически.\nНе удалять."),
        ("backup.old", "[данные повреждены]"),
        ("~temp", "tmp_session_4f8a\ntmp_session_9c2b\ntmp_session_corrupted"),
    ]

    for d in dirs:
        path = f"{root}/{d}"
        if not filesystem[path]["files"]:  # если папка пустая — добавляем мусор
            name, content = random.choice(noise_files)
            filesystem[path]["files"][name] = content

    return filesystem, password, root


# ─────────────────────────────────────────────
#  ЭМУЛЯТОР ТЕРМИНАЛА
# ─────────────────────────────────────────────

class Terminal:
    """
    Эмулятор командной строки.
    Поддерживает: ls, cd, cat, pwd, clear, help, crack
    """

    def __init__(self, filesystem, password, start_dir):
        self.filesystem = filesystem
        self.password = password
        self.current_dir = start_dir
        self.running = True
        self.attempts = 0          # счётчик попыток взлома
        self.files_read = set()    # для отслеживания прогресса

    # ── вспомогательные ──────────────────────

    def slow_print(self, text, delay=0.02):
        """Печатает текст с задержкой — атмосферный эффект."""
        for char in text:
            sys.stdout.write(char)
            sys.stdout.flush()
            time.sleep(delay)
        print()

    def prompt(self):
        """Возвращает строку приглашения ввода."""
        return f"\n\033[32m{self.current_dir}\033[0m > "

    def get_current(self):
        """Возвращает данные текущей директории."""
        return self.filesystem.get(self.current_dir, {"files": {}, "dirs": []})

    def resolve_path(self, target):
        """
        Разрешает путь: поддерживает '..' и вложенные пути.
        Возвращает абсолютный путь или None если не существует.
        """
        if target == "..":
            parts = self.current_dir.rsplit("/", 1)
            return parts[0] if len(parts) > 1 else self.current_dir

        # Проверяем как подпапку текущей директории
        candidate = f"{self.current_dir}/{target}"
        if candidate in self.filesystem:
            return candidate

        return None

    # ── команды ──────────────────────────────

    def cmd_ls(self, args):
        """ls — показать содержимое текущей папки."""
        node = self.get_current()
        items = []

        # Папки отображаем с /
        for d in node["dirs"]:
            items.append(f"\033[34m{d}/\033[0m")

        # Файлы обычным текстом
        for f in node["files"]:
            items.append(f)

        if items:
            print("  " + "    ".join(items))
        else:
            print("  [пусто]")

    def cmd_cd(self, args):
        """cd <папка> — перейти в директорию."""
        if not args:
            print("  Использование: cd <папка>")
            return

        target = args[0]
        new_path = self.resolve_path(target)

        if new_path and new_path in self.filesystem:
            self.current_dir = new_path
        else:
            print(f"  Директория не найдена: {target}")

    def cmd_cat(self, args):
        """cat <файл> — прочитать содержимое файла."""
        if not args:
            print("  Использование: cat <файл>")
            return

        filename = args[0]
        node = self.get_current()

        if filename in node["files"]:
            content = node["files"][filename]
            print()
            # Печатаем с небольшой задержкой для атмосферы
            for line in content.split("\n"):
                self.slow_print(f"  {line}", delay=0.01)
            # Отмечаем файл как прочитанный
            self.files_read.add(f"{self.current_dir}/{filename}")
        else:
            print(f"  Файл не найден: {filename}")

    def cmd_pwd(self, args):
        """pwd — показать текущий путь."""
        print(f"  {self.current_dir}")

    def cmd_crack(self, args):
        """crack <пароль> — попытка взломать систему."""
        if not args:
            print("  Использование: crack <пароль>")
            return

        attempt = args[0].upper()
        self.attempts += 1

        if attempt == self.password:
            self.win()
        else:
            msg = random.choice(WRONG_PASS_MESSAGES)
            print(f"  \033[31m{msg}\033[0m")

            # Хоррор-комментарий после нескольких неудач
            if self.attempts == 3:
                time.sleep(0.5)
                self.slow_print("  система: ты ищешь не там.", delay=0.04)
            elif self.attempts == 5:
                time.sleep(0.5)
                self.slow_print("  система: я слежу за каждой командой.", delay=0.04)
            elif self.attempts >= 7:
                time.sleep(0.5)
                self.slow_print("  система: ты устал. уходи.", delay=0.04)

    def cmd_help(self, args):
        """help — список команд."""
        print("""
  Доступные команды:
    ls              — содержимое текущей директории
    cd <папка>      — перейти в папку
    cd ..           — вернуться назад
    cat <файл>      — прочитать файл
    pwd             — текущий путь
    crack <пароль>  — попытка взлома
    clear           — очистить экран
    help            — эта справка
    exit            — выйти
        """)

    def cmd_clear(self, args):
        """clear — очистить экран."""
        os.system("cls" if os.name == "nt" else "clear")

    # ── победа / поражение ───────────────────

    def win(self):
        """Экран победы."""
        print()
        self.slow_print("  \033[32mДОСТУП РАЗРЕШЁН\033[0m", delay=0.05)
        time.sleep(0.5)
        self.slow_print("  Добро пожаловать в систему.", delay=0.04)
        time.sleep(0.3)
        self.slow_print("  ...", delay=0.1)
        time.sleep(0.5)
        self.slow_print("  хотя... зачем ты сюда пришёл?", delay=0.05)
        print()
        self.running = False

    # ── главный цикл ─────────────────────────

    def run(self):
        """Запускает терминал и обрабатывает ввод."""
        # Приветствие
        os.system("cls" if os.name == "nt" else "clear")
        print("\033[31m" + "=" * 50 + "\033[0m")
        self.slow_print("  УДАЛЁННОЕ ПОДКЛЮЧЕНИЕ К СЕРВЕРУ...")
        time.sleep(0.8)
        self.slow_print(f"  {random.choice(CONNECT_MESSAGES)}", delay=0.04)
        print("\033[31m" + "=" * 50 + "\033[0m")
        time.sleep(0.3)
        print('  Введи "help" для списка команд.')

        # Словарь команд → методы
        commands = {
            "ls":    self.cmd_ls,
            "cd":    self.cmd_cd,
            "cat":   self.cmd_cat,
            "pwd":   self.cmd_pwd,
            "crack": self.cmd_crack,
            "help":  self.cmd_help,
            "clear": self.cmd_clear,
        }

        while self.running:
            try:
                raw = input(self.prompt()).strip()
            except (KeyboardInterrupt, EOFError):
                print("\n  Соединение прервано.")
                break

            if not raw:
                continue

            if raw.lower() == "exit":
                self.slow_print("  Отключение...", delay=0.05)
                break

            # Парсим команду и аргументы
            parts = raw.split()
            cmd = parts[0].lower()
            args = parts[1:]

            if cmd in commands:
                commands[cmd](args)
            else:
                print(f"  Неизвестная команда: {cmd}")


# ─────────────────────────────────────────────
#  МЕНЮ ВЫБОРА УРОВНЯ
# ─────────────────────────────────────────────

def select_difficulty():
    """Показывает меню и возвращает выбранный уровень сложности (1-3)."""
    print("""
╔══════════════════════════════╗
║       HACKPUZZLE v0.1        ║
║   психологический хоррор     ║
╚══════════════════════════════╝

  Выбери уровень сложности:

  [1] Лёгкий   — неглубокая структура, явные подсказки
  [2] Средний  — больше папок, подсказки косвенные
  [3] Сложный  — глубокая вложенность, мало подсказок
    """)

    while True:
        choice = input("  Выбор (1/2/3): ").strip()
        if choice in ("1", "2", "3"):
            return int(choice)
        print("  Введи 1, 2 или 3.")


# ─────────────────────────────────────────────
#  ТОЧКА ВХОДА
# ─────────────────────────────────────────────

def main():
    while True:
        difficulty = select_difficulty()

        # Генерируем уровень
        print("\n  Генерация сервера...")
        time.sleep(0.8)
        filesystem, password, start_dir = generate_level(depth=difficulty)

        # DEBUG-режим: раскомментируй чтобы видеть пароль при тестировании
        # print(f"\n  [DEBUG] пароль: {password}\n")

        # Запускаем терминал
        terminal = Terminal(filesystem, password, start_dir)
        terminal.run()

        # Предложение сыграть снова
        print()
        again = input("  Сыграть ещё раз? (y/n): ").strip().lower()
        if again != "y":
            print("  Выход.\n")
            break


if __name__ == "__main__":
    main()
