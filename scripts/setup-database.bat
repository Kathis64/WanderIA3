@echo off
REM WanderIA - Script de configuracion de base de datos para Windows
REM Este script inicializa la base de datos SQLite y crea las tablas necesarias

echo.
echo ========================================
echo   WanderIA - Configuracion de Base de Datos
echo ========================================
echo.

REM Verificar si existe la carpeta de datos
if not exist "..\data" (
    echo Creando carpeta de datos...
    mkdir "..\data"
)

REM Verificar si SQLite esta instalado
where sqlite3 >nul 2>&1
if %errorlevel% neq 0 (
    echo.
    echo [ERROR] SQLite3 no esta instalado o no esta en el PATH.
    echo.
    echo Para instalar SQLite en Windows:
    echo 1. Descargar desde: https://www.sqlite.org/download.html
    echo 2. Descargar "sqlite-tools-win32-x86-*.zip"
    echo 3. Extraer y agregar la carpeta al PATH del sistema
    echo.
    pause
    exit /b 1
)

echo SQLite3 encontrado. Inicializando base de datos...
echo.

REM Crear la base de datos y ejecutar el schema
sqlite3 "..\data\wanderia.db" < "..\database\schema.sql"

if %errorlevel% equ 0 (
    echo.
    echo [OK] Base de datos creada exitosamente en: data\wanderia.db
    echo.
) else (
    echo.
    echo [ERROR] Hubo un problema al crear la base de datos.
    echo.
    pause
    exit /b 1
)

echo ========================================
echo   Configuracion completada
echo ========================================
echo.
pause
