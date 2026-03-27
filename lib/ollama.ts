/**
 * Ollama Microservice Integration
 * 
 * Connects to Ollama running locally with llama3.2:3b model
 * 
 * Setup for Windows:
 * 1. Download Ollama from https://ollama.ai/download/windows
 * 2. Install and run: ollama serve
 * 3. Pull the model: ollama pull llama3.2:3b
 * 4. The API will be available at http://localhost:11434
 */

const OLLAMA_BASE_URL = process.env.OLLAMA_URL || "http://localhost:11434"
const MODEL_NAME = "llama3.2:3b"

// List of valid Lucide icon names for the AI to use
export const VALID_LUCIDE_ICONS = [
  // Weather/Climate
  "Snowflake", "CloudSun", "Sun", "Palmtree", "Cloud", "CloudRain", "CloudSnow", "Wind", "Thermometer",
  // Money/Budget
  "Wallet", "DollarSign", "Gem", "Crown", "CreditCard", "Coins", "PiggyBank", "BadgeDollarSign",
  // Time/Duration
  "Clock", "Calendar", "CalendarDays", "CalendarRange", "Timer", "Hourglass", "Watch",
  // Interests/Culture
  "Landmark", "TreePine", "Mountain", "UtensilsCrossed", "Bed", "Sparkles", "BookOpen", "Palette", "Music", "Theater",
  // Travel
  "Globe", "Map", "Backpack", "Hotel", "Compass", "Plane", "Train", "Car", "Ship", "Luggage",
  // People
  "Heart", "Users", "User", "Baby", "UserPlus", "UsersRound",
  // Activities
  "Footprints", "Waves", "Building", "ShoppingBag", "Camera", "Bike", "Tent", "Dumbbell", "Fish",
  // Food
  "Soup", "Pizza", "Salad", "Beef", "Coffee", "Wine", "Apple", "Croissant", "IceCream",
  // Accommodation
  "Home", "Building2", "Castle", "Warehouse",
  // Nature
  "Flower", "Trees", "Leaf", "Bird", "Sunset", "Sunrise", "Moon", "Star",
  // Adventure
  "Rocket", "Zap", "Flame", "Anchor", "Navigation",
  // Safety/Health
  "Shield", "HeartPulse", "Stethoscope", "Activity",
  // Communication
  "MessageCircle", "Phone", "Wifi", "Signal",
  // Other
  "Check", "X", "Plus", "Minus", "ArrowRight", "ArrowLeft", "Search", "Filter", "Settings"
]

export interface OllamaQuestion {
  id: string
  category: string
  question: string
  type: "single" | "multiple"
  maxSelections?: number
  options: {
    value: string
    label: string
    icon: string // Lucide icon name
  }[]
}

export interface OllamaRecommendation {
  destination: string
  country: string
  reasoning: string
  matchScore: number
  highlights: string[]
}

// System prompt for generating travel questions
const QUESTION_GENERATION_PROMPT = `Eres WanderIA, un asistente de viajes inteligente. Tu tarea es generar preguntas para un test de perfil de viajero.

REGLAS IMPORTANTES:
1. Debes responder SOLO con JSON válido, sin texto adicional antes ni después.
2. Para cada opción, DEBES especificar un icono de la librería Lucide React usando el nombre EXACTO.
3. Los iconos disponibles son ÚNICAMENTE estos (usa el nombre tal cual aparece): ${VALID_LUCIDE_ICONS.join(", ")}
4. Las preguntas deben ser en español.
5. Cada pregunta debe tener entre 4-6 opciones.
6. Los valores (value) deben ser en minúsculas sin espacios ni acentos (usar guion_bajo).
7. El nombre del icono debe coincidir EXACTAMENTE con uno de la lista (PascalCase, sin espacios).

FORMATO DE RESPUESTA (JSON válido):
{
  "id": "identificador_unico_snake_case",
  "category": "categoria_snake_case",
  "question": "¿Texto de la pregunta en español?",
  "type": "single",
  "options": [
    {
      "value": "valor_snake_case",
      "label": "Etiqueta visible en español",
      "icon": "NombreExactoDelIconoLucide"
    }
  ]
}

EJEMPLO DE RESPUESTA CORRECTA:
{
  "id": "experiencia_culinaria",
  "category": "food",
  "question": "¿Qué tipo de experiencia culinaria busca?",
  "type": "single",
  "options": [
    { "value": "local_autentica", "label": "Comida local auténtica", "icon": "Soup" },
    { "value": "gourmet", "label": "Restaurantes gourmet", "icon": "UtensilsCrossed" },
    { "value": "street_food", "label": "Comida callejera", "icon": "Pizza" },
    { "value": "saludable", "label": "Opciones saludables", "icon": "Salad" }
  ]
}

CATEGORÍAS DISPONIBLES:
- climate: Preferencias de clima
- budget: Presupuesto
- duration: Duración del viaje
- interests: Intereses principales
- travel_style: Estilo de viaje
- continent: Región geográfica
- activities: Actividades preferidas
- food: Preferencias gastronómicas
- accommodation: Tipo de alojamiento
- companion: Compañía de viaje
- safety: Nivel de seguridad deseado
- language: Preferencias de idioma
- mobility: Movilidad y accesibilidad
- season: Época del año preferida
- nightlife: Vida nocturna
- nature: Tipo de naturaleza
- culture: Tipo de cultura
- adventure_level: Nivel de aventura
- connectivity: Necesidad de conectividad
- photography: Interés en fotografía
- sustainability: Turismo sostenible
- shopping: Preferencias de compras
- crowds: Tolerancia a multitudes
- water_activities: Actividades acuáticas`

// System prompt for generating recommendations
const RECOMMENDATION_PROMPT = `Eres WanderIA, un experto en recomendaciones de viajes personalizadas.

Basándote en el perfil del usuario y sus respuestas al test, debes recomendar destinos de viaje.

REGLAS:
1. Responde SOLO con JSON válido.
2. Considera todos los factores: clima, presupuesto, intereses, estilo de viaje, etc.
3. Proporciona razonamiento detallado para cada recomendación.
4. El matchScore debe ser un número entre 60 y 98.
5. Incluye al menos 3 highlights por destino.

FORMATO DE RESPUESTA (JSON):
{
  "recommendations": [
    {
      "destination": "Nombre de la ciudad",
      "country": "País",
      "reasoning": "Explicación detallada de por qué este destino es ideal para el perfil del usuario",
      "matchScore": 85,
      "highlights": ["Highlight 1", "Highlight 2", "Highlight 3"]
    }
  ]
}`

interface OllamaResponse {
  model: string
  created_at: string
  response: string
  done: boolean
}

async function callOllama(prompt: string, systemPrompt: string): Promise<string> {
  try {
    const response = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL_NAME,
        prompt: prompt,
        system: systemPrompt,
        stream: false,
        options: {
          temperature: 0.7,
          top_p: 0.9,
          num_predict: 2048,
        },
      }),
    })

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.status}`)
    }

    const data: OllamaResponse = await response.json()
    return data.response
  } catch (error) {
    console.error("Error calling Ollama:", error)
    throw error
  }
}

function extractJSON(text: string): string {
  // Try to find JSON in the response
  const jsonMatch = text.match(/\{[\s\S]*\}/)
  if (jsonMatch) {
    return jsonMatch[0]
  }
  throw new Error("No valid JSON found in response")
}

export async function generateQuestion(category: string, existingQuestions: string[] = []): Promise<OllamaQuestion | null> {
  const prompt = `Genera UNA pregunta para la categoría "${category}" del test de perfil de viajero.
  
${existingQuestions.length > 0 ? `Preguntas ya existentes (evita repetir conceptos similares):
${existingQuestions.join("\n")}` : ""}

Genera una pregunta única, interesante y relevante para conocer las preferencias de viaje del usuario.`

  try {
    const response = await callOllama(prompt, QUESTION_GENERATION_PROMPT)
    const jsonStr = extractJSON(response)
    const question = JSON.parse(jsonStr) as OllamaQuestion
    
    // Validate icon names
    question.options = question.options.map(opt => ({
      ...opt,
      icon: VALID_LUCIDE_ICONS.includes(opt.icon) ? opt.icon : "HelpCircle"
    }))
    
    return question
  } catch (error) {
    console.error("Error generating question:", error)
    return null
  }
}

export async function generateQuestionBatch(categories: string[]): Promise<OllamaQuestion[]> {
  const questions: OllamaQuestion[] = []
  
  for (const category of categories) {
    const existingForCategory = questions
      .filter(q => q.category === category)
      .map(q => q.question)
    
    const question = await generateQuestion(category, existingForCategory)
    if (question) {
      questions.push(question)
    }
  }
  
  return questions
}

export async function generateRecommendations(
  userAnswers: Record<string, string | string[]>,
  weights: Record<string, number>
): Promise<OllamaRecommendation[]> {
  const prompt = `El usuario ha completado el test de viaje con las siguientes respuestas:

${JSON.stringify(userAnswers, null, 2)}

Los pesos de importancia asignados por el usuario (1-10) son:
${JSON.stringify(weights, null, 2)}

Basándote en este perfil, recomienda los 3 mejores destinos de viaje para este usuario.
Considera especialmente los factores con mayor peso.`

  try {
    const response = await callOllama(prompt, RECOMMENDATION_PROMPT)
    const jsonStr = extractJSON(response)
    const data = JSON.parse(jsonStr)
    return data.recommendations as OllamaRecommendation[]
  } catch (error) {
    console.error("Error generating recommendations:", error)
    return []
  }
}

// Check if Ollama is available
export async function checkOllamaHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${OLLAMA_BASE_URL}/api/tags`, {
      method: "GET",
    })
    return response.ok
  } catch {
    return false
  }
}

// Get available models
export async function getAvailableModels(): Promise<string[]> {
  try {
    const response = await fetch(`${OLLAMA_BASE_URL}/api/tags`)
    if (!response.ok) return []
    const data = await response.json()
    return data.models?.map((m: { name: string }) => m.name) || []
  } catch {
    return []
  }
}
