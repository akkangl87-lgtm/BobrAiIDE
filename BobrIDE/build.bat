@echo off
chcp 65001 >nul
REM 🚀 BobrIDE - Автоматический сборщик для Windows
REM Этот скрипт установит зависимости и соберёт готовое приложение

echo =========================================
echo BobrIDE - Automatic Build Script
echo =========================================
echo.

REM Проверка Node.js
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Node.js not found!
    echo Please install Node.js from https://nodejs.org
    pause
    exit /b 1
)

echo OK: Node.js is installed
node --version

REM Проверка npm
where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: npm not found!
    pause
    exit /b 1
)

echo OK: npm is installed
npm --version

REM Установка зависимостей
echo.
echo Installing dependencies...
call npm install

if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Failed to install dependencies!
    pause
    exit /b 1
)

REM Сборка приложения
echo.
echo Building application...
call npm run electron:build

REM Проверка результата
if exist "dist" (
    echo.
    echo =========================================
    echo Build completed successfully!
    echo =========================================
    echo.
    echo Ready files in 'dist\' folder:
    dir /b dist\
    echo.
    echo You can now:
    echo    - Run BobrIDE-setup.exe to install
    echo    - Or use portable version from dist\BobrIDE-win-x64\
    echo.
    echo IMPORTANT: Don't forget to install Ollama: https://ollama.ai
    echo =========================================
    pause
) else (
    echo.
    echo ERROR: Build failed! Check the logs above.
    pause
    exit /b 1
)
