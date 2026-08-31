#!/bin/bash

# 🚀 Void IDE Local - Автоматический сборщик
# Этот скрипт установит зависимости и соберёт готовое приложение

echo "========================================="
echo "🚀 Void IDE Local - Автоматическая сборка"
echo "========================================="
echo ""

# Проверка Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js не найден!"
    echo "Установите Node.js с https://nodejs.org"
    exit 1
fi

echo "✅ Node.js версии: $(node --version)"

# Проверка npm
if ! command -v npm &> /dev/null; then
    echo "❌ npm не найден!"
    exit 1
fi

echo "✅ npm версии: $(npm --version)"

# Установка зависимостей
echo ""
echo "📦 Установка зависимостей..."
npm install --production

# Сборка приложения
echo ""
echo "🔨 Сборка приложения..."
npm run electron:build

# Проверка результата
if [ -d "dist" ]; then
    echo ""
    echo "========================================="
    echo "✅ Сборка завершена успешно!"
    echo "========================================="
    echo ""
    echo "📁 Готовые файлы в папке 'dist/':"
    ls -lh dist/
    echo ""
    echo "🎉 Теперь вы можете:"
    echo "   - Windows: Запустить Void-IDE-Local-setup.exe"
    echo "   - macOS: Открыть Void-IDE-Local.dmg"
    echo "   - Linux: Запустить Void-IDE-Local.AppImage"
    echo ""
    echo "⚠️  Не забудьте установить Ollama: https://ollama.ai"
    echo "========================================="
else
    echo ""
    echo "❌ Ошибка сборки! Проверьте логи выше."
    exit 1
fi
