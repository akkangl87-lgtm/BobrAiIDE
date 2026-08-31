@echo off
REM 🚀 Void IDE Local - Автоматический сборщик для Windows
REM Этот скрипт установит зависимости и соберёт готовое приложение

echo =========================================
echo 🚀 Void IDE Local - Автоматическая сборка
echo =========================================
echo.

REM Проверка Node.js
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js не найден!
    echo Установите Node.js с https://nodejs.org
    pause
    exit /b 1
)

echo ✅ Node.js установлен
node --version

REM Проверка npm
where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ npm не найден!
    pause
    exit /b 1
)

echo ✅ npm установлен
npm --version

REM Установка зависимостей
echo.
echo 📦 Установка зависимостей...
call npm install --production

REM Сборка приложения
echo.
echo 🔨 Сборка приложения...
call npm run electron:build

REM Проверка результата
if exist "dist" (
    echo.
    echo =========================================
    echo ✅ Сборка завершена успешно!
    echo =========================================
    echo.
    echo 📁 Готовые файлы в папке 'dist\':
    dir /b dist\
    echo.
    echo 🎉 Теперь вы можете:
    echo    - Запустить Void-IDE-Local-setup.exe для установки
    echo    - Или использовать портативную версию из dist\Void-IDE-Local-win-x64\
    echo.
    echo ⚠️  Не забудьте установить Ollama: https://ollama.ai
    echo =========================================
    pause
) else (
    echo.
    echo ❌ Ошибка сборки! Проверьте логи выше.
    pause
    exit /b 1
)
