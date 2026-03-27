#!/usr/bin/env python3
"""
WanderIA - Script de inicialización de base de datos
Compatible con Windows, macOS y Linux

Uso en Windows:
    python init_database.py

Este script:
1. Crea la carpeta 'data' si no existe
2. Inicializa la base de datos SQLite
3. Crea todas las tablas necesarias
"""

import os
import sqlite3
import sys
from pathlib import Path

# Colores para la consola (compatibles con Windows 10+)
class Colors:
    GREEN = '\033[92m'
    YELLOW = '\033[93m'
    RED = '\033[91m'
    BLUE = '\033[94m'
    END = '\033[0m'
    
    @staticmethod
    def enable_windows_colors():
        """Habilita colores ANSI en Windows"""
        if sys.platform == 'win32':
            import ctypes
            kernel32 = ctypes.windll.kernel32
            kernel32.SetConsoleMode(kernel32.GetStdHandle(-11), 7)

def print_header():
    print("\n" + "=" * 50)
    print("  WanderIA - Inicialización de Base de Datos")
    print("=" * 50 + "\n")

def print_success(msg):
    print(f"{Colors.GREEN}[OK]{Colors.END} {msg}")

def print_info(msg):
    print(f"{Colors.BLUE}[INFO]{Colors.END} {msg}")

def print_error(msg):
    print(f"{Colors.RED}[ERROR]{Colors.END} {msg}")

def print_warning(msg):
    print(f"{Colors.YELLOW}[AVISO]{Colors.END} {msg}")

# Schema SQL
SCHEMA = """
-- WanderIA Database Schema
-- SQLite Database for User Management and Test Results

-- Users table with password hashing support
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- User weight preferences table
CREATE TABLE IF NOT EXISTS user_preferences (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    weight_climate INTEGER DEFAULT 5 CHECK(weight_climate >= 1 AND weight_climate <= 10),
    weight_budget INTEGER DEFAULT 5 CHECK(weight_budget >= 1 AND weight_budget <= 10),
    weight_interests INTEGER DEFAULT 5 CHECK(weight_interests >= 1 AND weight_interests <= 10),
    weight_travel_style INTEGER DEFAULT 5 CHECK(weight_travel_style >= 1 AND weight_travel_style <= 10),
    weight_continent INTEGER DEFAULT 5 CHECK(weight_continent >= 1 AND weight_continent <= 10),
    weight_activities INTEGER DEFAULT 5 CHECK(weight_activities >= 1 AND weight_activities <= 10),
    weight_food INTEGER DEFAULT 5 CHECK(weight_food >= 1 AND weight_food <= 10),
    weight_accommodation INTEGER DEFAULT 5 CHECK(weight_accommodation >= 1 AND weight_accommodation <= 10),
    weight_companion INTEGER DEFAULT 5 CHECK(weight_companion >= 1 AND weight_companion <= 10),
    weight_safety INTEGER DEFAULT 5 CHECK(weight_safety >= 1 AND weight_safety <= 10),
    weight_language INTEGER DEFAULT 5 CHECK(weight_language >= 1 AND weight_language <= 10),
    weight_season INTEGER DEFAULT 5 CHECK(weight_season >= 1 AND weight_season <= 10),
    weight_nightlife INTEGER DEFAULT 5 CHECK(weight_nightlife >= 1 AND weight_nightlife <= 10),
    weight_nature INTEGER DEFAULT 5 CHECK(weight_nature >= 1 AND weight_nature <= 10),
    weight_culture INTEGER DEFAULT 5 CHECK(weight_culture >= 1 AND weight_culture <= 10),
    weight_adventure_level INTEGER DEFAULT 5 CHECK(weight_adventure_level >= 1 AND weight_adventure_level <= 10),
    weight_connectivity INTEGER DEFAULT 5 CHECK(weight_connectivity >= 1 AND weight_connectivity <= 10),
    weight_photography INTEGER DEFAULT 5 CHECK(weight_photography >= 1 AND weight_photography <= 10),
    weight_crowd_preference INTEGER DEFAULT 5 CHECK(weight_crowd_preference >= 1 AND weight_crowd_preference <= 10),
    weight_shopping INTEGER DEFAULT 5 CHECK(weight_shopping >= 1 AND weight_shopping <= 10),
    weight_sustainability INTEGER DEFAULT 5 CHECK(weight_sustainability >= 1 AND weight_sustainability <= 10),
    weight_water_activities INTEGER DEFAULT 5 CHECK(weight_water_activities >= 1 AND weight_water_activities <= 10),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Test sessions table
CREATE TABLE IF NOT EXISTS test_sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    completed_at DATETIME,
    status TEXT DEFAULT 'in_progress' CHECK(status IN ('in_progress', 'completed', 'abandoned')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Test answers table (stores all user responses)
CREATE TABLE IF NOT EXISTS test_answers (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL,
    question_id TEXT NOT NULL,
    answer_value TEXT NOT NULL,
    answered_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (session_id) REFERENCES test_sessions(id) ON DELETE CASCADE
);

-- Recommendations table (stores AI-generated recommendations)
CREATE TABLE IF NOT EXISTS recommendations (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL,
    destination_name TEXT NOT NULL,
    destination_country TEXT NOT NULL,
    match_percentage INTEGER NOT NULL,
    rank INTEGER NOT NULL,
    ai_reasoning TEXT,
    highlights TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (session_id) REFERENCES test_sessions(id) ON DELETE CASCADE
);

-- AI generated questions cache (for Ollama responses)
CREATE TABLE IF NOT EXISTS ai_questions_cache (
    id TEXT PRIMARY KEY,
    category TEXT NOT NULL,
    question_text TEXT NOT NULL,
    options_json TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    expires_at DATETIME
);

-- User saved destinations (favorites)
CREATE TABLE IF NOT EXISTS saved_destinations (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    destination_name TEXT NOT NULL,
    destination_country TEXT NOT NULL,
    notes TEXT,
    saved_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_test_sessions_user ON test_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_test_answers_session ON test_answers(session_id);
CREATE INDEX IF NOT EXISTS idx_recommendations_session ON recommendations(session_id);
CREATE INDEX IF NOT EXISTS idx_user_preferences_user ON user_preferences(user_id);
CREATE INDEX IF NOT EXISTS idx_saved_destinations_user ON saved_destinations(user_id);
"""

def main():
    try:
        Colors.enable_windows_colors()
    except:
        pass  # Si falla, continuamos sin colores
    
    print_header()
    
    # Obtener el directorio del script
    script_dir = Path(__file__).parent.absolute()
    project_dir = script_dir.parent
    data_dir = project_dir / "data"
    db_path = data_dir / "wanderia.db"
    
    # Crear carpeta de datos si no existe
    print_info(f"Directorio del proyecto: {project_dir}")
    
    if not data_dir.exists():
        print_info("Creando carpeta de datos...")
        data_dir.mkdir(parents=True, exist_ok=True)
        print_success(f"Carpeta creada: {data_dir}")
    else:
        print_info(f"Carpeta de datos existe: {data_dir}")
    
    # Verificar si la base de datos ya existe
    db_exists = db_path.exists()
    if db_exists:
        print_warning(f"La base de datos ya existe: {db_path}")
        response = input("¿Desea reinicializarla? (s/N): ").strip().lower()
        if response != 's':
            print_info("Operación cancelada.")
            return
        print_info("Reinicializando base de datos...")
        os.remove(db_path)
    
    # Crear y configurar la base de datos
    print_info("Conectando a SQLite...")
    conn = sqlite3.connect(str(db_path))
    cursor = conn.cursor()
    
    # Habilitar claves foráneas
    cursor.execute("PRAGMA foreign_keys = ON;")
    
    # Ejecutar el schema
    print_info("Creando tablas...")
    cursor.executescript(SCHEMA)
    
    # Verificar las tablas creadas
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;")
    tables = cursor.fetchall()
    
    print_success("Base de datos inicializada correctamente!")
    print_info("Tablas creadas:")
    for table in tables:
        print(f"  - {table[0]}")
    
    # Cerrar conexión
    conn.commit()
    conn.close()
    
    print("\n" + "=" * 50)
    print("  Configuración completada")
    print("=" * 50)
    print(f"\nBase de datos: {db_path}")
    print("\nPróximos pasos:")
    print("1. Configurar Ollama: ejecutar setup-ollama.bat")
    print("2. Iniciar la aplicación: pnpm dev")
    print()

if __name__ == "__main__":
    main()
