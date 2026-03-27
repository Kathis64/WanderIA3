"use client"

import { DollarSign, Sun, Plane, Lightbulb } from "lucide-react"
import { cn } from "@/lib/utils"

interface Recommendation {
  rank: number
  match_percentage: number
  name: string
  country: string
  description: string
  culture: string
  gastronomy: string
  climate: {
    spring: string
    summer: string
    autumn: string
    winter: string
    best_season: string
  }
  estimated_cost: {
    min: number
    max: number
    currency: string
    budget_level: number
  }
  flights: {
    from: string
    min_price: number
    currency: string
    airlines: string[]
  }
  tips: string[]
  image_query: string
}

interface DestinationCardProps {
  recommendation: Recommendation
  isMain?: boolean
}

// Map destination names to Unsplash image IDs for real photos
const destinationImages: Record<string, string> = {
  "Kioto": "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=1200&h=500&fit=crop",
  "Barcelona": "https://images.unsplash.com/photo-1583422409516-2895a77efded?w=1200&h=500&fit=crop",
  "Bali": "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1200&h=500&fit=crop",
  "Estambul": "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=1200&h=500&fit=crop",
  "Cusco": "https://images.unsplash.com/photo-1526392060635-9d6019884377?w=1200&h=500&fit=crop",
  "Reikiavik": "https://images.unsplash.com/photo-1504829857797-ddff29c27927?w=1200&h=500&fit=crop",
  "Cartagena": "https://images.unsplash.com/photo-1583997052103-b4a1cb974ce5?w=1200&h=500&fit=crop",
  "Praga": "https://images.unsplash.com/photo-1541849546-216549ae216d?w=1200&h=500&fit=crop",
  "Marrakech": "https://images.unsplash.com/photo-1597212618440-806262de4f6b?w=1200&h=500&fit=crop",
  "Queenstown": "https://images.unsplash.com/photo-1589871973318-9ca1258faa5d?w=1200&h=500&fit=crop",
}

export function DestinationCard({ recommendation, isMain = false }: DestinationCardProps) {
  const imageUrl = destinationImages[recommendation.name] ||
    `https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1200&h=500&fit=crop`

  const budgetDots = Array.from({ length: 5 }, (_, i) => i < recommendation.estimated_cost.budget_level)

  return (
    <div className={cn("flex flex-col gap-4", isMain && "mb-8")}>
      {/* Hero image */}
      <div className="relative overflow-hidden rounded-xl">
        <img
          src={imageUrl}
          alt={`${recommendation.name}, ${recommendation.country}`}
          className="h-48 w-full object-cover sm:h-64 md:h-72"
          crossOrigin="anonymous"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <div className="absolute bottom-4 left-4 flex flex-col gap-1">
          <h2 className="text-2xl font-bold text-[#ffffff] md:text-3xl">
            {recommendation.name}, {recommendation.country}
          </h2>
          {isMain && (
            <span className="w-fit rounded-full bg-[#ffffff]/20 px-3 py-1 text-xs font-medium text-[#ffffff] backdrop-blur-sm">
              {recommendation.match_percentage}% compatibilidad
            </span>
          )}
        </div>
      </div>

      {/* Info cards following mockup layout */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Culture & Gastronomy */}
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5">
          <h3 className="text-base font-semibold text-card-foreground">Cultura y Gastronomía</h3>
          <p className="text-sm leading-relaxed text-muted-foreground">{recommendation.culture}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            <span className="font-medium text-card-foreground">Gastronomía:</span>{" "}
            {recommendation.gastronomy}
          </p>
        </div>

        {/* Estimated costs */}
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5">
          <h3 className="text-base font-semibold text-card-foreground">Costos Estimados</h3>
          <div className="flex gap-1">
            {budgetDots.map((filled, i) => (
              <div
                key={i}
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full",
                  filled ? "bg-foreground" : "bg-secondary"
                )}
              >
                <DollarSign className={cn("h-4 w-4", filled ? "text-background" : "text-muted-foreground")} />
              </div>
            ))}
          </div>
          <p className="text-sm font-medium text-card-foreground">
            Precio: ${recommendation.estimated_cost.min} - ${recommendation.estimated_cost.max} {recommendation.estimated_cost.currency}
          </p>
        </div>

        {/* Climate & Flights */}
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5">
          <h3 className="text-base font-semibold text-card-foreground">Clima y Vuelos</h3>
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Sun className="h-4 w-4 shrink-0" />
              <span>Primavera: {recommendation.climate.spring}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Sun className="h-4 w-4 shrink-0" />
              <span>Mejor época: {recommendation.climate.best_season}</span>
            </div>
            <div className="mt-1 flex items-center gap-2 text-sm font-medium text-card-foreground">
              <Plane className="h-4 w-4 shrink-0" />
              <span>Vuelos desde ${recommendation.flights.min_price}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tips */}
      {isMain && recommendation.tips.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-3 flex items-center gap-2 text-base font-semibold text-card-foreground">
            <Lightbulb className="h-4 w-4" />
            Consejos para tu viaje
          </h3>
          <ul className="flex flex-col gap-2">
            {recommendation.tips.map((tip, i) => (
              <li key={i} className="text-sm leading-relaxed text-muted-foreground">
                <span className="mr-2 text-foreground">-</span>
                {tip}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Airlines */}
      {isMain && (
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-3 flex items-center gap-2 text-base font-semibold text-card-foreground">
            <Plane className="h-4 w-4" />
            Aerolíneas disponibles desde {recommendation.flights.from}
          </h3>
          <div className="flex flex-wrap gap-2">
            {recommendation.flights.airlines.map((airline) => (
              <span
                key={airline}
                className="rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground"
              >
                {airline}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
