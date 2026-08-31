#!/bin/bash

# 🚀 BobrIDE - Автоматический сборщик
# Этот скрипт установит зависимости и соберёт готовое приложение

echo "========================================="
echo "BobrIDE - Automatic Build Script"
echo "========================================="
echo ""

# Проверка Node.js
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js not found!"
    echo "Please install Node.js from https://nodejs.org"
    exit 1
fi

echo "OK: Node.js version: $(node --version)"

# Проверка npm
if ! command -v npm &> /dev/null; then
    echo "ERROR: npm not found!"
    exit 1
fi

echo "OK: npm version: $(npm --version)"

# Установка зависимостей
echo ""
echo "Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "ERROR: Failed to install dependencies!"
    exit 1
fi

# Сборка приложения
echo ""
echo "Building application..."
npm run electron:build

# Проверка результата
if [ -d "dist" ]; then
    echo ""
    echo "========================================="
    echo "Build completed successfully!"
    echo "========================================="
    echo ""
    echo "Ready files in 'dist/' folder:"
    ls -lh dist/
    echo ""
    echo "You can now:"
    echo "   - Windows: Run BobrIDE-setup.exe"
    echo "   - macOS: Open BobrIDE.dmg"
    echo "   - Linux: Run BobrIDE.AppImage"
    echo ""
    echo "IMPORTANT: Don't forget to install Ollama: https://ollama.ai"
    echo "========================================="
else
    echo ""
    echo "ERROR: Build failed! Check the logs above."
    exit 1
fi
