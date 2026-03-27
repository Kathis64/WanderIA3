import { NextRequest, NextResponse } from "next/server"
import { verifyJWT } from "@/lib/database"

interface TestAnswers {
  climate: string
  budget: string
  duration: string
  interests: string[]
  travelStyle: string
  continent: string
  activities: string[]
  food: string
  accommodation: string
  companion: string
  safety?: string
  language?: string
  season?: string
  nightlife?: string
  natureType?: string
  cultureType?: string
  adventureLevel?: string
  transport?: string
  connectivity?: string
  health?: string
  photography?: string
  crowdPreference?: string
  shopping?: string
  sustainability?: string
  waterActivities?: string
}

interface Weights {
  climate: number
  budget: number
  interests: number
  travelStyle: number
  continent: number
  activities: number
  food: number
  accommodation: number
  companion: number
  safety: number
  language: number
  season: number
  nightlife: number
  nature: number
  culture: number
  adventureLevel: number
  connectivity: number
  photography: number
  crowdPreference: number
  shopping: number
  sustainability: number
  waterActivities: number
}

interface Destination {
  name: string
  country: string
  description: string
  culture: string
  gastronomy: string
  climate: { spring: string; summer: string; autumn: string; winter: string; best_season: string }
  estimated_cost: { min: number; max: number; currency: string; budget_level: number }
  flights: { from: string; min_price: number; currency: string; airlines: string[] }
  tips: string[]
  image_query: string
  // Extended properties for matching
  tags: {
    climate: string[]
    safety: string
    language: string[]
    seasons: string[]
    nightlife: string
    nature: string[]
    culture: string[]
    adventure: string
    connectivity: string
    transport: string[]
  }
}

// Comprehensive destination database with extended attributes
const destinations: Destination[] = [
  {
    name: "Kioto",
    country: "Japón",
    description: "Antigua capital imperial de Japón, Kioto alberga más de 2.000 templos, santuarios y jardines. Es el corazón cultural del país, donde las tradiciones milenarias conviven con la modernidad.",
    culture: "Un destino donde el cambio se mezcla con tradiciones culturales, maravillas y una rica gastronomía. La escena artística y la convivialidad en sus calles lo hacen único.",
    gastronomy: "Ramen, sushi artesanal, kaiseki (cocina tradicional multi-plato), matcha, tofu de Kioto y dulces wagashi.",
    climate: { spring: "15-20°C", summer: "25-35°C", autumn: "15-25°C", winter: "2-10°C", best_season: "Primavera (marzo-mayo) para los cerezos en flor" },
    estimated_cost: { min: 600, max: 1000, currency: "USD", budget_level: 3 },
    flights: { from: "Madrid/CDMX", min_price: 800, currency: "USD", airlines: ["ANA", "Japan Airlines", "KLM", "Turkish Airlines"] },
    tips: ["Comprar el Japan Rail Pass antes de llegar", "Visitar Fushimi Inari al amanecer para evitar multitudes", "Alquilar un kimono para pasear por Gion"],
    image_query: "kyoto japan cherry blossoms temple",
    tags: {
      climate: ["templado"],
      safety: "muy_seguro",
      language: ["ingles", "aprender"],
      seasons: ["primavera", "otono"],
      nightlife: "cenas",
      nature: ["bosques", "montanas"],
      culture: ["arquitectura", "religion", "tradiciones"],
      adventure: "relajado",
      connectivity: "esencial",
      transport: ["transporte", "caminando"],
    }
  },
  {
    name: "Barcelona",
    country: "España",
    description: "Ciudad cosmopolita bañada por el Mediterráneo. Su arquitectura modernista de Gaudí, playas urbanas, y vibrante vida nocturna la convierten en un destino completo para todo tipo de viajeros.",
    culture: "Mezcla única de cultura catalana y española, con una rica tradición artística que va desde Gaudí hasta Picasso. Las Ramblas, el Barrio Gótico y la Sagrada Familia son imperdibles.",
    gastronomy: "Tapas, paella, crema catalana, jamón ibérico, pa amb tomàquet y mariscos frescos del Mediterráneo.",
    climate: { spring: "15-22°C", summer: "25-32°C", autumn: "15-24°C", winter: "8-15°C", best_season: "Primavera y otoño para clima ideal" },
    estimated_cost: { min: 400, max: 800, currency: "USD", budget_level: 2 },
    flights: { from: "Bogotá/CDMX", min_price: 500, currency: "USD", airlines: ["Iberia", "Air Europa", "Avianca", "LATAM"] },
    tips: ["Reservar entradas a la Sagrada Familia con anticipación", "Usar el metro con tarjeta T-Casual para ahorrar", "Cenar después de las 21:00 como los locales"],
    image_query: "barcelona spain sagrada familia",
    tags: {
      climate: ["templado", "calido"],
      safety: "seguro",
      language: ["espanol", "ingles"],
      seasons: ["primavera", "verano", "otono"],
      nightlife: "fiestas",
      nature: ["playas"],
      culture: ["arquitectura", "arte"],
      adventure: "moderado",
      connectivity: "esencial",
      transport: ["transporte", "caminando"],
    }
  },
  {
    name: "Bali",
    country: "Indonesia",
    description: "La Isla de los Dioses ofrece una combinación perfecta de playas paradisíacas, templos hindúes milenarios, arrozales en terrazas y una espiritualidad que se siente en cada rincón.",
    culture: "Cultura hindú-balinesa única con ceremonias diarias, ofrendas florales y danzas tradicionales. Los templos como Tanah Lot y Uluwatu ofrecen experiencias espirituales al atardecer.",
    gastronomy: "Nasi goreng, satay, babi guling (cerdo asado), smoothie bowls tropicales y café Luwak.",
    climate: { spring: "27-30°C", summer: "26-29°C", autumn: "27-30°C", winter: "27-30°C", best_season: "Abril a octubre (temporada seca)" },
    estimated_cost: { min: 300, max: 600, currency: "USD", budget_level: 1 },
    flights: { from: "Madrid/CDMX", min_price: 700, currency: "USD", airlines: ["Qatar Airways", "Emirates", "Singapore Airlines", "Turkish Airlines"] },
    tips: ["Alquilar una moto para explorar libremente", "Visitar Ubud para la experiencia cultural completa", "Respetar las ceremonias locales en los templos"],
    image_query: "bali indonesia rice terraces temple",
    tags: {
      climate: ["tropical"],
      safety: "seguro",
      language: ["ingles", "aprender"],
      seasons: ["primavera", "verano", "otono", "invierno"],
      nightlife: "bares",
      nature: ["playas", "selva", "montanas"],
      culture: ["religion", "tradiciones"],
      adventure: "moderado",
      connectivity: "importante",
      transport: ["auto", "caminando"],
    }
  },
  {
    name: "Estambul",
    country: "Turquía",
    description: "La única ciudad del mundo que se extiende entre dos continentes. Estambul es un crisol de culturas donde Oriente y Occidente se encuentran en sus bazares, mezquitas y palacios.",
    culture: "Herencia bizantina y otomana fusionada con la modernidad turca. Santa Sofía, la Mezquita Azul y el Palacio Topkapi cuentan siglos de historia en cada piedra.",
    gastronomy: "Kebab, baklava, lahmacun, pide, çay (té turco), café turco y deliciosos mezes en los restaurantes junto al Bósforo.",
    climate: { spring: "12-20°C", summer: "22-30°C", autumn: "12-22°C", winter: "3-9°C", best_season: "Primavera y otoño para clima agradable" },
    estimated_cost: { min: 350, max: 700, currency: "USD", budget_level: 2 },
    flights: { from: "Bogotá/Madrid", min_price: 450, currency: "USD", airlines: ["Turkish Airlines", "Avianca", "Iberia", "Pegasus"] },
    tips: ["Regatear en el Gran Bazar es parte de la experiencia", "Tomar un ferry por el Bósforo al atardecer", "Probar un hammam turco tradicional"],
    image_query: "istanbul turkey blue mosque bosphorus",
    tags: {
      climate: ["templado", "calido"],
      safety: "seguro",
      language: ["ingles", "aprender"],
      seasons: ["primavera", "otono"],
      nightlife: "cenas",
      nature: [],
      culture: ["arquitectura", "religion", "tradiciones"],
      adventure: "moderado",
      connectivity: "esencial",
      transport: ["transporte", "caminando"],
    }
  },
  {
    name: "Cusco",
    country: "Perú",
    description: "Ombligo del mundo inca y puerta de entrada a Machu Picchu. Cusco combina ruinas incas con arquitectura colonial española en una ciudad vibrante a 3.400 metros de altitud.",
    culture: "Capital del antiguo Imperio Inca con una fusión cultural única entre tradiciones indígenas y coloniales. Cada piedra cuenta la historia de civilizaciones milenarias.",
    gastronomy: "Ceviche andino, lomo saltado, cuy, alpaca, chicha morada y la exquisita cocina novoandina reconocida mundialmente.",
    climate: { spring: "5-20°C", summer: "5-18°C", autumn: "3-20°C", winter: "0-19°C", best_season: "Mayo a septiembre (temporada seca)" },
    estimated_cost: { min: 250, max: 500, currency: "USD", budget_level: 1 },
    flights: { from: "Bogotá/CDMX", min_price: 300, currency: "USD", airlines: ["LATAM", "Avianca", "JetSMART", "Viva Air"] },
    tips: ["Aclimatarse a la altitud los primeros dos días", "Reservar el ingreso a Machu Picchu con meses de anticipación", "Tomar mate de coca para el soroche"],
    image_query: "cusco peru machu picchu andes",
    tags: {
      climate: ["templado", "frio"],
      safety: "seguro",
      language: ["espanol"],
      seasons: ["primavera", "verano", "otono"],
      nightlife: "bares",
      nature: ["montanas"],
      culture: ["arquitectura", "tradiciones", "religion"],
      adventure: "activo",
      connectivity: "importante",
      transport: ["tours", "caminando"],
    }
  },
  {
    name: "Reikiavik",
    country: "Islandia",
    description: "Capital más septentrional del mundo. Islandia ofrece paisajes de otro planeta: glaciares, géiseres, volcanes, auroras boreales y aguas termales naturales en una naturaleza indómita.",
    culture: "Cultura vikinga con una sociedad moderna e igualitaria. Rica tradición literaria con las sagas islandesas y una escena musical única que dio al mundo a Björk y Sigur Rós.",
    gastronomy: "Cordero islandés, skyr, pescado fresco del Atlántico Norte, pan de centeno cocido geotérmicamente y hot dogs islandeses.",
    climate: { spring: "0-8°C", summer: "8-15°C", autumn: "0-8°C", winter: "-5-2°C", best_season: "Junio-agosto para sol de medianoche, sept-marzo para auroras boreales" },
    estimated_cost: { min: 800, max: 1500, currency: "USD", budget_level: 4 },
    flights: { from: "Madrid/NYC", min_price: 400, currency: "USD", airlines: ["Icelandair", "PLAY", "Iberia", "Transavia"] },
    tips: ["Alquilar un coche para recorrer la Ring Road", "Reservar la Blue Lagoon con anticipación", "Llevar ropa impermeable y de abrigo en capas"],
    image_query: "iceland reykjavik northern lights glacier",
    tags: {
      climate: ["frio"],
      safety: "muy_seguro",
      language: ["ingles"],
      seasons: ["verano", "invierno"],
      nightlife: "tranquila",
      nature: ["montanas", "desiertos"],
      culture: ["tradiciones", "literatura"],
      adventure: "activo",
      connectivity: "importante",
      transport: ["auto"],
    }
  },
  {
    name: "Cartagena",
    country: "Colombia",
    description: "Ciudad amurallada del Caribe colombiano declarada Patrimonio de la Humanidad. Sus calles coloniales coloridas, playas de arena blanca y vibrante vida cultural la hacen mágica.",
    culture: "Herencia colonial española fusionada con influencias africanas y caribeñas. La ciudad amurallada, Getsemaní y las Islas del Rosario cuentan historias de piratas y libertadores.",
    gastronomy: "Ceviche de camarón, arepa de huevo, patacón, cocadas, jugos de frutas tropicales y la famosa bandeja paisa.",
    climate: { spring: "27-32°C", summer: "28-33°C", autumn: "27-31°C", winter: "26-31°C", best_season: "Diciembre a abril (temporada seca)" },
    estimated_cost: { min: 200, max: 450, currency: "USD", budget_level: 1 },
    flights: { from: "Bogotá/CDMX", min_price: 150, currency: "USD", airlines: ["Avianca", "LATAM", "Wingo", "Copa Airlines"] },
    tips: ["Caminar por la ciudad amurallada al atardecer", "Visitar las Islas del Rosario en lancha", "Negociar precios antes de subir a un taxi"],
    image_query: "cartagena colombia colonial old town",
    tags: {
      climate: ["tropical", "calido"],
      safety: "moderado",
      language: ["espanol"],
      seasons: ["invierno", "primavera"],
      nightlife: "fiestas",
      nature: ["playas"],
      culture: ["arquitectura", "tradiciones"],
      adventure: "relajado",
      connectivity: "importante",
      transport: ["caminando", "tours"],
    }
  },
  {
    name: "Praga",
    country: "República Checa",
    description: "La Ciudad de las Cien Torres fascina con su arquitectura gótica, barroca y art nouveau. Puentes, castillos y cervecerías centenarias la convierten en un cuento de hadas europeo.",
    culture: "Capital cultural de Europa Central con una rica tradición en literatura (Kafka), música clásica y cerveza artesanal. El Castillo de Praga y el Puente de Carlos son icónicos.",
    gastronomy: "Trdelník, svíčková (solomillo en salsa de crema), goulash checo, cerveza Pilsner y vino Moravo.",
    climate: { spring: "5-18°C", summer: "15-27°C", autumn: "5-18°C", winter: "-3-3°C", best_season: "Primavera y otoño para clima agradable y menos turistas" },
    estimated_cost: { min: 300, max: 600, currency: "USD", budget_level: 2 },
    flights: { from: "Madrid/Bogotá", min_price: 350, currency: "USD", airlines: ["Ryanair", "Vueling", "Czech Airlines", "Lufthansa"] },
    tips: ["Subir a la Torre del Reloj Astronómico para vistas panorámicas", "Explorar el barrio de Malá Strana a pie", "Probar la cerveza checa en una pivnice local"],
    image_query: "prague czech republic charles bridge castle",
    tags: {
      climate: ["templado", "frio"],
      safety: "muy_seguro",
      language: ["ingles"],
      seasons: ["primavera", "otono"],
      nightlife: "bares",
      nature: [],
      culture: ["arquitectura", "arte", "literatura"],
      adventure: "relajado",
      connectivity: "esencial",
      transport: ["transporte", "caminando"],
    }
  },
  {
    name: "Marrakech",
    country: "Marruecos",
    description: "La Ciudad Roja cautiva con sus zocos laberínticos, palacios ornamentados y la embriagadora plaza Jemaa el-Fna. Una puerta de entrada a la cultura bereber y al desierto del Sahara.",
    culture: "Fusión de culturas bereber, árabe y francesa. Los riads tradicionales, los hammams y el arte del regateo en los zocos son experiencias culturales inmersivas.",
    gastronomy: "Tagine, cuscús, pastilla, harira, té de menta con hierbabuena y dulces de almendra y miel.",
    climate: { spring: "15-28°C", summer: "22-40°C", autumn: "15-30°C", winter: "5-18°C", best_season: "Marzo a mayo y octubre a noviembre" },
    estimated_cost: { min: 250, max: 500, currency: "USD", budget_level: 1 },
    flights: { from: "Madrid/París", min_price: 100, currency: "USD", airlines: ["Ryanair", "Royal Air Maroc", "EasyJet", "Vueling"] },
    tips: ["Contratar un guía local para los zocos", "Regatear siempre comenzando por la mitad del precio", "Llevar ropa que cubra hombros y rodillas"],
    image_query: "marrakech morocco medina jemaa el fna",
    tags: {
      climate: ["calido"],
      safety: "moderado",
      language: ["aprender"],
      seasons: ["primavera", "otono"],
      nightlife: "cenas",
      nature: ["desiertos"],
      culture: ["arquitectura", "tradiciones"],
      adventure: "moderado",
      connectivity: "ocasional",
      transport: ["caminando", "tours"],
    }
  },
  {
    name: "Queenstown",
    country: "Nueva Zelanda",
    description: "Capital mundial de la aventura, rodeada de montañas nevadas y lagos cristalinos. Bungy jumping, esquí, senderismo y paisajes de película (El Señor de los Anillos) te esperan.",
    culture: "Cultura maorí ancestral combinada con un espíritu aventurero moderno. La hospitalidad kiwi y el respeto por la naturaleza definen el estilo de vida neozelandés.",
    gastronomy: "Cordero neozelandés, pavlova, fish and chips, vinos de Central Otago y la cocina fusion kiwi.",
    climate: { spring: "5-15°C", summer: "12-25°C", autumn: "5-15°C", winter: "-2-8°C", best_season: "Diciembre a febrero para aventura, junio a agosto para esquí" },
    estimated_cost: { min: 700, max: 1200, currency: "USD", budget_level: 3 },
    flights: { from: "Santiago/CDMX", min_price: 900, currency: "USD", airlines: ["Air New Zealand", "LATAM", "Qantas", "Emirates"] },
    tips: ["Alquilar un coche o campervan para explorar", "Reservar actividades de aventura con anticipación", "Visitar Milford Sound en una excursión de un día"],
    image_query: "queenstown new zealand mountains lake",
    tags: {
      climate: ["templado", "frio"],
      safety: "muy_seguro",
      language: ["ingles"],
      seasons: ["verano", "invierno"],
      nightlife: "bares",
      nature: ["montanas", "bosques"],
      culture: ["tradiciones"],
      adventure: "extremo",
      connectivity: "importante",
      transport: ["auto"],
    }
  },
  // Additional destinations for more variety
  {
    name: "Ciudad del Cabo",
    country: "Sudáfrica",
    description: "Donde el océano Atlántico y el Índico se encuentran bajo la majestuosa Table Mountain. Una ciudad de contrastes con viñedos, safaris cercanos y una escena cultural vibrante.",
    culture: "Crisol de culturas africanas, europeas y asiáticas. La historia del apartheid, los coloridos barrios como Bo-Kaap y la nueva escena artística definen esta ciudad renaciente.",
    gastronomy: "Braai (barbacoa sudafricana), bobotie, bunny chow, vinos de Stellenbosch y Franschhoek, y la cocina Cape Malay.",
    climate: { spring: "12-20°C", summer: "18-28°C", autumn: "14-22°C", winter: "8-16°C", best_season: "Noviembre a marzo (verano austral)" },
    estimated_cost: { min: 400, max: 800, currency: "USD", budget_level: 2 },
    flights: { from: "Madrid/Bogotá", min_price: 600, currency: "USD", airlines: ["Emirates", "Qatar Airways", "British Airways", "KLM"] },
    tips: ["Madrugar para subir a Table Mountain sin colas", "Visitar Robben Island para entender la historia", "Hacer la Ruta de los Vinos en Stellenbosch"],
    image_query: "cape town south africa table mountain",
    tags: {
      climate: ["templado", "calido"],
      safety: "moderado",
      language: ["ingles"],
      seasons: ["verano", "primavera"],
      nightlife: "bares",
      nature: ["montanas", "playas"],
      culture: ["tradiciones", "arte"],
      adventure: "activo",
      connectivity: "importante",
      transport: ["auto", "tours"],
    }
  },
  {
    name: "Hanói",
    country: "Vietnam",
    description: "La milenaria capital vietnamita mezcla templos ancestrales con el bullicio de motocicletas y vendedores ambulantes. El Casco Antiguo es un laberinto de calles donde cada esquina cuenta una historia.",
    culture: "Tradiciones confucianas y budistas fusionadas con influencias francesas coloniales. El culto a los ancestros, los templos y la vida callejera son el alma de la ciudad.",
    gastronomy: "Pho, banh mi, bun cha, egg coffee, spring rolls y la incomparable cerveza bia hoi en las esquinas.",
    climate: { spring: "20-28°C", summer: "28-35°C", autumn: "22-30°C", winter: "14-22°C", best_season: "Octubre a diciembre y marzo a abril" },
    estimated_cost: { min: 200, max: 400, currency: "USD", budget_level: 1 },
    flights: { from: "Madrid/CDMX", min_price: 600, currency: "USD", airlines: ["Vietnam Airlines", "Qatar Airways", "Emirates", "Korean Air"] },
    tips: ["Cruzar la calle con confianza, el tráfico fluye alrededor", "Probar el café con huevo en Giang Cafe", "Visitar la Bahía de Ha Long en una excursión de 2 días"],
    image_query: "hanoi vietnam old quarter temple",
    tags: {
      climate: ["calido", "tropical"],
      safety: "seguro",
      language: ["aprender"],
      seasons: ["otono", "primavera"],
      nightlife: "bares",
      nature: ["bosques"],
      culture: ["tradiciones", "religion"],
      adventure: "moderado",
      connectivity: "importante",
      transport: ["transporte", "caminando"],
    }
  },
  {
    name: "Lisboa",
    country: "Portugal",
    description: "La ciudad de las siete colinas encanta con sus tranvías amarillos, azulejos pintados a mano y miradores con vistas al Tajo. Una capital europea accesible, melancólica y acogedora.",
    culture: "El fado, la saudade y los descubrimientos marítimos definen el alma portuguesa. Barrios como Alfama, Bairro Alto y Belém cuentan siglos de historia.",
    gastronomy: "Pastéis de nata, bacalhau en mil formas, sardinas asadas, ginjinha y los vinos de Porto y el Alentejo.",
    climate: { spring: "14-22°C", summer: "20-30°C", autumn: "15-24°C", winter: "10-16°C", best_season: "Primavera y otoño para clima perfecto" },
    estimated_cost: { min: 350, max: 700, currency: "USD", budget_level: 2 },
    flights: { from: "Bogotá/CDMX", min_price: 450, currency: "USD", airlines: ["TAP Portugal", "Iberia", "Avianca", "Air Europa"] },
    tips: ["Usar el tranvía 28 como tour turístico barato", "Ver el atardecer desde un miradouro", "Escaparse a Sintra para un día de castillos"],
    image_query: "lisbon portugal tram belem tower",
    tags: {
      climate: ["templado", "calido"],
      safety: "muy_seguro",
      language: ["espanol", "ingles"],
      seasons: ["primavera", "verano", "otono"],
      nightlife: "bares",
      nature: ["playas"],
      culture: ["arquitectura", "arte", "tradiciones"],
      adventure: "relajado",
      connectivity: "esencial",
      transport: ["transporte", "caminando"],
    }
  },
  {
    name: "Dubái",
    country: "Emiratos Árabes Unidos",
    description: "La ciudad del futuro donde los rascacielos más altos del mundo compiten con islas artificiales y centros comerciales gigantescos. Lujo, extravagancia y ambición sin límites.",
    culture: "Tradiciones beduinas árabes en contraste con una modernidad desenfrenada. El zoco del oro, las mezquitas y el desierto conviven con la arquitectura más vanguardista.",
    gastronomy: "Shawarma, hummus, falafel, mariscos premium, brunch de lujo en hoteles y la cocina fusion internacional de los mejores chefs.",
    climate: { spring: "25-35°C", summer: "35-45°C", autumn: "28-38°C", winter: "18-26°C", best_season: "Noviembre a marzo para clima agradable" },
    estimated_cost: { min: 500, max: 1500, currency: "USD", budget_level: 4 },
    flights: { from: "Madrid/Bogotá", min_price: 400, currency: "USD", airlines: ["Emirates", "Etihad", "Flydubai", "Turkish Airlines"] },
    tips: ["Reservar entradas al Burj Khalifa con anticipación", "Negociar en los zocos tradicionales", "Hacer un safari en el desierto al atardecer"],
    image_query: "dubai burj khalifa skyline desert",
    tags: {
      climate: ["calido"],
      safety: "muy_seguro",
      language: ["ingles"],
      seasons: ["invierno", "primavera"],
      nightlife: "cenas",
      nature: ["desiertos"],
      culture: ["arquitectura"],
      adventure: "moderado",
      connectivity: "esencial",
      transport: ["auto", "transporte"],
    }
  },
  {
    name: "Buenos Aires",
    country: "Argentina",
    description: "La París de Sudamérica seduce con su arquitectura europea, el tango en cada esquina, la pasión por el fútbol y la mejor carne del mundo. Una ciudad que nunca duerme.",
    culture: "El tango, el mate, el fútbol y la literatura definen el alma porteña. Barrios como San Telmo, La Boca, Palermo y Recoleta tienen personalidades únicas.",
    gastronomy: "Asado, empanadas, dulce de leche, alfajores, pizza argentina, helado artesanal y el vino Malbec.",
    climate: { spring: "15-25°C", summer: "25-35°C", autumn: "15-24°C", winter: "8-16°C", best_season: "Primavera y otoño (marzo-mayo, sept-nov)" },
    estimated_cost: { min: 250, max: 500, currency: "USD", budget_level: 1 },
    flights: { from: "Bogotá/CDMX", min_price: 350, currency: "USD", airlines: ["Aerolíneas Argentinas", "LATAM", "Avianca", "Copa"] },
    tips: ["Ver un show de tango en San Telmo", "Visitar el mercado de San Telmo los domingos", "Ir a una cancha de fútbol para vivir la pasión"],
    image_query: "buenos aires argentina la boca tango",
    tags: {
      climate: ["templado"],
      safety: "moderado",
      language: ["espanol"],
      seasons: ["primavera", "otono"],
      nightlife: "fiestas",
      nature: [],
      culture: ["arte", "tradiciones", "literatura"],
      adventure: "relajado",
      connectivity: "esencial",
      transport: ["transporte", "caminando"],
    }
  },
]

const DEFAULT_WEIGHTS: Weights = {
  climate: 5,
  budget: 5,
  interests: 5,
  travelStyle: 5,
  continent: 5,
  activities: 5,
  food: 5,
  accommodation: 5,
  companion: 5,
  safety: 5,
  language: 5,
  season: 5,
  nightlife: 5,
  nature: 5,
  culture: 5,
  adventureLevel: 5,
  connectivity: 5,
}

function normalizeWeight(weight: number): number {
  // Normalize weight from 1-10 to a multiplier (0.1 to 1.0)
  return weight / 10
}

function scoreDestination(destination: Destination, answers: TestAnswers, weights: Weights): number {
  let score = 0
  let maxPossibleScore = 0

  // Climate matching (base: 30 points)
  const climateWeight = normalizeWeight(weights.climate)
  const baseClimateScore = 30
  maxPossibleScore += baseClimateScore * climateWeight
  if (destination.tags.climate.includes(answers.climate)) {
    score += baseClimateScore * climateWeight
  }

  // Budget matching (base: 25 points)
  const budgetWeight = normalizeWeight(weights.budget)
  const baseBudgetScore = 25
  maxPossibleScore += baseBudgetScore * budgetWeight
  const budgetMap: Record<string, number[]> = {
    bajo: [1],
    medio: [1, 2],
    alto: [2, 3],
    premium: [3, 4],
  }
  if (budgetMap[answers.budget]?.includes(destination.estimated_cost.budget_level)) {
    score += baseBudgetScore * budgetWeight
  }

  // Interests matching (base: 20 points, distributed)
  const interestsWeight = normalizeWeight(weights.interests)
  const baseInterestsScore = 20
  const interestMatchCount = answers.interests.filter(interest => {
    const interestMap: Record<string, string[]> = {
      cultura: ["arquitectura", "arte", "tradiciones", "religion", "literatura"],
      naturaleza: destination.tags.nature,
      aventura: ["activo", "extremo"],
      gastronomia: [],
      relax: ["relajado"],
      historia: ["arquitectura", "religion", "tradiciones"],
    }
    return interestMap[interest]?.some(tag => 
      destination.tags.culture.includes(tag) || 
      destination.tags.adventure === tag ||
      destination.tags.nature.includes(tag)
    )
  }).length
  maxPossibleScore += baseInterestsScore * interestsWeight
  score += (baseInterestsScore * (interestMatchCount / Math.max(answers.interests.length, 1))) * interestsWeight

  // Travel style matching (base: 15 points)
  const styleWeight = normalizeWeight(weights.travelStyle)
  const baseStyleScore = 15
  maxPossibleScore += baseStyleScore * styleWeight
  const styleMap: Record<string, { budget: number[]; adventure: string[] }> = {
    mochilero: { budget: [1], adventure: ["moderado", "activo"] },
    comfort: { budget: [2, 3], adventure: ["relajado", "moderado"] },
    lujo: { budget: [3, 4], adventure: ["relajado"] },
    cultural: { budget: [1, 2, 3], adventure: ["relajado", "moderado"] },
  }
  const style = styleMap[answers.travelStyle]
  if (style) {
    if (style.budget.includes(destination.estimated_cost.budget_level)) score += baseStyleScore * 0.5 * styleWeight
    if (style.adventure.includes(destination.tags.adventure)) score += baseStyleScore * 0.5 * styleWeight
  }

  // Continent matching (base: 20 points)
  const continentWeight = normalizeWeight(weights.continent)
  const baseContinentScore = 20
  maxPossibleScore += baseContinentScore * continentWeight
  const continentMap: Record<string, string[]> = {
    europa: ["España", "República Checa", "Portugal", "Islandia"],
    asia: ["Japón", "Indonesia", "Turquía", "Vietnam", "Emiratos Árabes Unidos"],
    americas: ["Perú", "Colombia", "Argentina"],
    africa: ["Marruecos", "Sudáfrica"],
    oceania: ["Nueva Zelanda"],
  }
  if (continentMap[answers.continent]?.includes(destination.country)) {
    score += baseContinentScore * continentWeight
  }

  // Activities matching (base: 15 points)
  const activitiesWeight = normalizeWeight(weights.activities)
  const baseActivitiesScore = 15
  maxPossibleScore += baseActivitiesScore * activitiesWeight
  const activityMatches = answers.activities.filter(activity => {
    const activityMap: Record<string, (d: Destination) => boolean> = {
      senderismo: (d) => d.tags.adventure === "activo" || d.tags.adventure === "extremo",
      playa: (d) => d.tags.nature.includes("playas"),
      museos: (d) => d.tags.culture.includes("arte") || d.tags.culture.includes("arquitectura"),
      compras: () => true,
      fotografia: () => true,
      vida_nocturna: (d) => d.tags.nightlife === "fiestas" || d.tags.nightlife === "bares",
    }
    return activityMap[activity]?.(destination)
  }).length
  score += (baseActivitiesScore * (activityMatches / Math.max(answers.activities.length, 1))) * activitiesWeight

  // Safety matching (base: 10 points)
  if (answers.safety) {
    const safetyWeight = normalizeWeight(weights.safety)
    const baseSafetyScore = 10
    maxPossibleScore += baseSafetyScore * safetyWeight
    if (destination.tags.safety === answers.safety) {
      score += baseSafetyScore * safetyWeight
    } else if (
      (answers.safety === "seguro" && destination.tags.safety === "muy_seguro") ||
      (answers.safety === "moderado" && (destination.tags.safety === "seguro" || destination.tags.safety === "muy_seguro"))
    ) {
      score += baseSafetyScore * 0.7 * safetyWeight
    }
  }

  // Language matching (base: 10 points)
  if (answers.language) {
    const languageWeight = normalizeWeight(weights.language)
    const baseLanguageScore = 10
    maxPossibleScore += baseLanguageScore * languageWeight
    if (destination.tags.language.includes(answers.language)) {
      score += baseLanguageScore * languageWeight
    }
  }

  // Season matching (base: 10 points)
  if (answers.season) {
    const seasonWeight = normalizeWeight(weights.season)
    const baseSeasonScore = 10
    maxPossibleScore += baseSeasonScore * seasonWeight
    if (destination.tags.seasons.includes(answers.season)) {
      score += baseSeasonScore * seasonWeight
    }
  }

  // Nightlife matching (base: 8 points)
  if (answers.nightlife) {
    const nightlifeWeight = normalizeWeight(weights.nightlife)
    const baseNightlifeScore = 8
    maxPossibleScore += baseNightlifeScore * nightlifeWeight
    if (destination.tags.nightlife === answers.nightlife) {
      score += baseNightlifeScore * nightlifeWeight
    }
  }

  // Nature type matching (base: 12 points)
  if (answers.natureType) {
    const natureWeight = normalizeWeight(weights.nature)
    const baseNatureScore = 12
    maxPossibleScore += baseNatureScore * natureWeight
    const natureMap: Record<string, string> = {
      montanas: "montanas",
      playas: "playas",
      bosques: "bosques",
      desiertos: "desiertos",
      selva: "selva",
    }
    if (destination.tags.nature.includes(natureMap[answers.natureType])) {
      score += baseNatureScore * natureWeight
    }
  }

  // Culture type matching (base: 12 points)
  if (answers.cultureType) {
    const cultureWeight = normalizeWeight(weights.culture)
    const baseCultureScore = 12
    maxPossibleScore += baseCultureScore * cultureWeight
    if (destination.tags.culture.includes(answers.cultureType)) {
      score += baseCultureScore * cultureWeight
    }
  }

  // Adventure level matching (base: 10 points)
  if (answers.adventureLevel) {
    const adventureWeight = normalizeWeight(weights.adventureLevel)
    const baseAdventureScore = 10
    maxPossibleScore += baseAdventureScore * adventureWeight
    if (destination.tags.adventure === answers.adventureLevel) {
      score += baseAdventureScore * adventureWeight
    }
  }

  // Connectivity matching (base: 8 points)
  if (answers.connectivity) {
    const connectivityWeight = normalizeWeight(weights.connectivity)
    const baseConnectivityScore = 8
    maxPossibleScore += baseConnectivityScore * connectivityWeight
    if (destination.tags.connectivity === answers.connectivity) {
      score += baseConnectivityScore * connectivityWeight
    } else if (
      (answers.connectivity === "importante" && destination.tags.connectivity === "esencial") ||
      (answers.connectivity === "ocasional" && (destination.tags.connectivity === "importante" || destination.tags.connectivity === "esencial"))
    ) {
      score += baseConnectivityScore * 0.6 * connectivityWeight
    }
  }

  // Transport matching (base: 8 points)
  if (answers.transport) {
    const transportWeight = normalizeWeight(weights.travelStyle) // Use travel style weight
    const baseTransportScore = 8
    maxPossibleScore += baseTransportScore * transportWeight
    if (destination.tags.transport.includes(answers.transport)) {
      score += baseTransportScore * transportWeight
    }
  }

  // Calculate percentage
  const percentage = maxPossibleScore > 0 ? Math.round((score / maxPossibleScore) * 100) : 0
  return Math.min(98, Math.max(55, percentage))
}

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const token = authHeader.split(" ")[1]
    const payload = verifyJWT(token)
    if (!payload) {
      return NextResponse.json({ error: "Token inválido o expirado" }, { status: 401 })
    }

    const { answers, weights: userWeights } = await request.json() as { 
      answers: TestAnswers
      weights?: Partial<Weights>
    }

    if (!answers) {
      return NextResponse.json({ error: "Respuestas del test requeridas" }, { status: 400 })
    }

    // Merge user weights with defaults
    const weights: Weights = { ...DEFAULT_WEIGHTS, ...userWeights }

    // Score all destinations
    const scored = destinations.map((dest) => ({
      destination: dest,
      score: scoreDestination(dest, answers, weights),
    }))

    // Sort by score descending and take top 3
    scored.sort((a, b) => b.score - a.score)
    const topDestinations = scored.slice(0, 3)

    // Format the response with AI-style personalized descriptions
    const recommendations = topDestinations.map((item, index) => ({
      rank: index + 1,
      match_percentage: item.score,
      name: item.destination.name,
      country: item.destination.country,
      description: item.destination.description,
      culture: item.destination.culture,
      gastronomy: item.destination.gastronomy,
      climate: item.destination.climate,
      estimated_cost: item.destination.estimated_cost,
      flights: item.destination.flights,
      tips: item.destination.tips,
      image_query: item.destination.image_query,
    }))

    return NextResponse.json({
      success: true,
      recommendations,
      profile_summary: {
        climate: answers.climate,
        budget: answers.budget,
        interests: answers.interests,
        travel_style: answers.travelStyle,
      },
      weights_used: weights,
    })
  } catch {
    return NextResponse.json(
      { error: "Error al generar recomendaciones" },
      { status: 500 }
    )
  }
}
