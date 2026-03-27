# WanderIA - Guia de Configuracion para Windows

## Requisitos Previos

1. **Node.js** (v18 o superior)
   - Descargar desde: https://nodejs.org/
   - Verificar instalacion: `node --version`

2. **pnpm** (Gestor de paquetes)
   - Instalar: `npm install -g pnpm`
   - Verificar: `pnpm --version`

3. **Ollama** (IA Local)
   - Descargar desde: https://ollama.ai/download/windows
   - Ejecutar el instalador
   - Reiniciar la terminal despues de instalar

4. **SQLite3** (Opcional, para gestion directa de BD)
   - Descargar desde: https://www.sqlite.org/download.html
   - Extraer y agregar al PATH

## Configuracion Rapida

### 1. Instalar Dependencias
```cmd
cd wanderia
pnpm install
```

### 2. Configurar Ollama
```cmd
REM Iniciar el servicio de Ollama
ollama serve

REM En otra terminal, descargar el modelo
ollama pull llama3.2:3b
```

O ejecutar el script automatico:
```cmd
cd scripts
setup-ollama.bat
```

### 3. Inicializar la Base de Datos
```cmd
cd scripts
python init_database.py
```

O usando el script batch:
```cmd
cd scripts
setup-database.bat
```

### 4. Iniciar la Aplicacion
```cmd
pnpm dev
```

La aplicacion estara disponible en: http://localhost:3000

## Estructura de Carpetas

```
wanderia/
├── app/                    # Paginas y rutas de Next.js
│   ├── api/               # Endpoints del API
│   │   ├── auth/         # Autenticacion (login/signup)
│   │   ├── ollama/       # Integracion con Ollama
│   │   └── recommendations/  # Generacion de recomendaciones
│   ├── login/            # Pagina de login
│   ├── signup/           # Pagina de registro
│   ├── test/             # Test de preferencias
│   └── results/          # Resultados y recomendaciones
├── components/            # Componentes React
├── context/              # Contextos (Auth, Weights, Theme)
├── data/                 # Base de datos SQLite (se crea automaticamente)
├── database/             # Schema SQL
├── lib/                  # Utilidades y logica de negocio
├── scripts/              # Scripts de configuracion
└── public/               # Archivos estaticos
```

## Configuracion de Pesos

Los pesos de recomendacion se pueden ajustar desde la pagina de test:
1. Ir a /test
2. Hacer clic en el icono de engranaje (esquina superior derecha)
3. Ajustar los sliders para cada parametro (1-10)

Los parametros disponibles son:
- Clima
- Presupuesto
- Intereses
- Estilo de viaje
- Region geografica
- Actividades
- Gastronomia
- Alojamiento
- Compania
- Seguridad
- Idioma
- Temporada
- Vida nocturna
- Naturaleza
- Cultura
- Nivel de aventura
- Conectividad
- Fotografia
- Multitudes
- Compras
- Sostenibilidad
- Actividades acuaticas

## Sistema de Hash de Contrasenas

WanderIA utiliza SHA-256 con salt aleatorio para el hash de contrasenas:

```
Formato: sha256$[salt_16_chars]$[hash_hex_64_chars]
```

El proceso:
1. Se genera un salt aleatorio de 16 caracteres
2. Se concatena: salt + password
3. Se aplica SHA-256 al resultado
4. Se almacena: `sha256$salt$hash`

## API de Ollama

La integracion con Ollama utiliza el modelo `llama3.2:3b`:

- **URL base**: http://localhost:11434
- **Modelo**: llama3.2:3b
- **Endpoints utilizados**:
  - `/api/generate` - Generacion de texto
  - `/api/tags` - Verificar modelos disponibles

### Prompts del Sistema

La IA recibe instrucciones especificas para:
1. Generar preguntas con iconos de Lucide React
2. Evaluar respuestas del usuario
3. Recomendar destinos basados en el perfil

## Solucion de Problemas

### Ollama no responde
```cmd
REM Verificar que el servicio este corriendo
curl http://localhost:11434/api/tags

REM Si no responde, reiniciar
taskkill /f /im ollama.exe
ollama serve
```

### Error de base de datos
```cmd
REM Eliminar y recrear la base de datos
del data\wanderia.db
python scripts/init_database.py
```

### Puerto 3000 en uso
```cmd
REM Buscar y terminar el proceso
netstat -ano | findstr :3000
taskkill /f /pid [PID]
```

## Desarrollo

### Ejecutar en modo desarrollo
```cmd
pnpm dev
```

### Compilar para produccion
```cmd
pnpm build
pnpm start
```

### Limpiar cache
```cmd
rmdir /s /q .next
rmdir /s /q node_modules\.cache
```
