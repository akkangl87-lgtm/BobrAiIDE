# Void IDE Local - AI-Powered Code Editor

Полноценная локальная IDE с ИИ-агентом, работающая через Ollama. Аналог Cursor, но полностью локальный.

## Возможности

- 🤖 **Локальный ИИ-агент** - работает через Ollama без облака
- 💬 **Умные чаты с директивами** - настройте поведение ИИ для каждой задачи
- 📝 **Monaco Editor** - тот же редактор, что в VS Code
- 📂 **Работа с файлами** - открытие, редактирование, сохранение файлов
- 🔌 **Поддержка расширений** - возможность установки VSIX-файлов
- 🎨 **Тёмная тема** - приятный интерфейс в стиле VS Code
- ⚡ **Стриминг ответов** - мгновенное получение ответов от ИИ

## Требования

1. **Node.js** (версия 18+)
2. **Ollama** - установите с https://ollama.ai
3. **Модель Ollama** - например, codellama, llama2, mistral и т.д.

## Установка

### 1. Установите Ollama

```bash
# macOS
brew install ollama

# Linux
curl -fsSL https://ollama.ai/install.sh | sh

# Windows - скачайте installer с https://ollama.ai
```

### 2. Скачайте модель

```bash
# Рекомендуется для кодинга
ollama pull codellama

# Или другие модели
ollama pull llama2
ollama pull mistral
ollama pull mixtral
```

### 3. Запустите Ollama

```bash
ollama serve
```

### 4. Установите и запустите IDE

```bash
cd void-ide-local
npm install
npm run electron:dev
```

## Сборка приложения

```bash
# Для вашей ОС
npm run electron:build
```

Приложение будет собрано в папке `dist-electron/`.

## Структура проекта

```
void-ide-local/
├── electron/           # Electron главный процесс
│   ├── main.js        # Основной процесс Electron
│   └── preload.js     # Preload скрипт
├── src/               # React приложение
│   ├── components/    # React компоненты
│   │   ├── App.jsx
│   │   ├── TopBar.jsx
│   │   ├── Sidebar.jsx
│   │   ├── Editor.jsx
│   │   └── ChatPanel.jsx
│   ├── hooks/         # Custom hooks
│   └── utils/         # Утилиты
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## Использование

### Создание чата с директивой

1. Нажмите "+" в панели чатов
2. Введите название чата
3. Нажмите на ⚙️ чтобы установить директиву
4. Директива определяет специализацию ИИ (например: "React разработчик", "Python эксперт", "Code reviewer")

### Работа с кодом

1. Откройте файл через кнопку "📂 Open"
2. Редактируйте код в Monaco Editor
3. Используйте Ctrl+S для сохранения
4. Задавайте вопросы ИИ о вашем коде

### Интеграция с ИИ

ИИ имеет доступ к:
- Текущему содержимому файла
- Контексту проекта
- Вашим предыдущим сообщениям
- Специальной директиве чата

## Примеры директив

- **General coding assistant** - универсальный помощник
- **React/TypeScript expert** - специализация на React
- **Python data science** - для работы с данными
- **Code reviewer** - тщательный анализ кода
- **Security auditor** - поиск уязвимостей
- **Performance optimizer** - оптимизация кода

## Горячие клавиши

- `Ctrl/Cmd + S` - сохранить файл
- `Ctrl/Cmd + O` - открыть файл
- `Enter` - отправить сообщение
- `Shift + Enter` - новая строка в сообщении

## Поддерживаемые языки

JavaScript, TypeScript, Python, Java, C++, C#, Go, Rust, Ruby, PHP, HTML, CSS, SCSS, JSON, XML, Markdown, SQL, Shell, YAML и многие другие.

## Лицензия

MIT

## Contributing

Проект открыт для contributions! Создавайте issues и pull requests.
