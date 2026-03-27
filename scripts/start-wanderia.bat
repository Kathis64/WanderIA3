@echo off
REM WanderIA - Script de inicio completo para Windows
REM Inicia todos los servicios necesarios para la aplicacion

echo.
echo ========================================
echo   WanderIA - Iniciando Aplicacion
echo ========================================
echo.

REM Verificar Ollama
echo [1/3] Verificando Ollama...
where ollama >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Ollama no instalado. Ejecuta setup-ollama.bat primero.
    pause
    exit /b 1
)

REM Iniciar servicio Ollama si no esta corriendo
curl -s http://localhost:11434/api/tags >nul 2>&1
if %errorlevel% neq 0 (
    echo Iniciando servicio Ollama...
    start /b ollama serve
    timeout /t 3 /nobreak >nul
)
echo [OK] Ollama activo.

REM Verificar Node.js
echo.
echo [2/3] Verificando Node.js...
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js no instalado.
    echo Descargalo desde: https://nodejs.org/
    pause
    exit /b 1
)
echo [OK] Node.js encontrado.

REM Verificar pnpm
echo.
echo [3/3] Verificando pnpm...
where pnpm >nul 2>&1
if %errorlevel% neq 0 (
    echo Instalando pnpm...
    npm install -g pnpm
)
echo [OK] pnpm listo.

echo.
echo ========================================
echo   Iniciando servidor de desarrollo
echo ========================================
echo.
echo La aplicacion estara disponible en: http://localhost:3000
echo Presiona Ctrl+C para detener el servidor.
echo.

cd ..
pnpm dev
