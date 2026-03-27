"use client"

import { useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/context/auth-context"
import { useWeights } from "@/context/weights-context"
import { Navbar } from "@/components/navbar"
import { ProtectedRoute } from "@/components/protected-route"
import { QuestionCard } from "@/components/question-card"
import { WeightsConfigPanel, WeightsConfigButton } from "@/components/weights-config"
import { testQuestions } from "@/lib/test-questions"
import { ArrowLeft, ArrowRight, Loader2, Sparkles, Brain } from "lucide-react"
import { cn } from "@/lib/utils"

type Answers = Record<string, string | string[]>

function TestContent() {
  const { token } = useAuth()
  const { weights } = useWeights()
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(0)
  const [answers, setAnswers] = useState<Answers>({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const totalSteps = testQuestions.length
  const currentQuestion = testQuestions[currentStep]
  const progress = ((currentStep + 1) / totalSteps) * 100

  const currentAnswer = answers[currentQuestion.id]

  const handleSelect = useCallback(
    (value: string) => {
      if (currentQuestion.type === "single") {
        setAnswers((prev) => ({ ...prev, [currentQuestion.id]: value }))
      } else {
        const current = (answers[currentQuestion.id] as string[]) || []
        if (current.includes(value)) {
          setAnswers((prev) => ({
            ...prev,
            [currentQuestion.id]: current.filter((v) => v !== value),
          }))
        } else if (!currentQuestion.maxSelections || current.length < currentQuestion.maxSelections) {
          setAnswers((prev) => ({
            ...prev,
            [currentQuestion.id]: [...current, value],
          }))
        }
      }
    },
    [answers, currentQuestion]
  )

  const isOptionSelected = (value: string) => {
    if (currentQuestion.type === "single") {
      return currentAnswer === value
    }
    return Array.isArray(currentAnswer) && currentAnswer.includes(value)
  }

  const canProceed = () => {
    if (currentQuestion.type === "single") {
      return !!currentAnswer
    }
    return Array.isArray(currentAnswer) && currentAnswer.length > 0
  }

  const handleNext = async () => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep((prev) => prev + 1)
    } else {
      // Submit test
      setLoading(true)
      setError("")
      try {
        const formattedAnswers = {
          climate: answers.climate as string,
          budget: answers.budget as string,
          duration: answers.duration as string,
          interests: (answers.interests as string[]) || [],
          travelStyle: answers.travelStyle as string,
          continent: answers.continent as string,
          activities: (answers.activities as string[]) || [],
          food: answers.food as string,
          accommodation: answers.accommodation as string,
          companion: answers.companion as string,
          safety: answers.safety as string,
          language: answers.language as string,
          season: answers.season as string,
          nightlife: answers.nightlife as string,
          natureType: answers.natureType as string,
          cultureType: answers.cultureType as string,
          adventureLevel: answers.adventureLevel as string,
          transport: answers.transport as string,
          connectivity: answers.connectivity as string,
          health: answers.health as string,
          photography: answers.photography as string,
          crowdPreference: answers.crowdPreference as string,
          shopping: answers.shopping as string,
          sustainability: answers.sustainability as string,
          waterActivities: answers.waterActivities as string,
        }

        const res = await fetch("/api/recommendations", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ 
            answers: formattedAnswers,
            weights: weights,
          }),
        })

        if (!res.ok) {
          throw new Error("Error al obtener recomendaciones")
        }

        const data = await res.json()
        // Store results in sessionStorage to pass to results page
        sessionStorage.setItem("wanderia_results", JSON.stringify(data))
        router.push("/results")
      } catch {
        setError("Error al generar recomendaciones. Inténtalo de nuevo.")
      } finally {
        setLoading(false)
      }
    }
  }

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex flex-1 flex-col items-center px-4 py-8">
        <div className="w-full max-w-2xl">
          {/* Header with progress and config */}
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Brain className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">
                Pregunta {currentStep + 1} de {totalSteps}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">{Math.round(progress)}%</span>
              <WeightsConfigButton />
            </div>
          </div>
          
          {/* Progress bar */}
          <div className="mb-10 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-foreground transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Question */}
          <h2 className="mb-8 text-center text-2xl font-bold leading-tight tracking-tight text-foreground md:text-3xl text-balance">
            {currentQuestion.question}
          </h2>

          {/* Options grid */}
          <div
            className={cn(
              "mx-auto grid gap-3",
              currentQuestion.options.length <= 4
                ? "max-w-lg grid-cols-2 sm:grid-cols-4"
                : currentQuestion.options.length === 5
                ? "max-w-xl grid-cols-2 sm:grid-cols-3 md:grid-cols-5"
                : "max-w-xl grid-cols-2 sm:grid-cols-3"
            )}
          >
            {currentQuestion.options.map((option) => (
              <QuestionCard
                key={option.value}
                option={option}
                isSelected={isOptionSelected(option.value)}
                onSelect={() => handleSelect(option.value)}
              />
            ))}
          </div>

          {currentQuestion.type === "multiple" && (
            <p className="mt-4 text-center text-xs text-muted-foreground">
              Selecciona hasta {currentQuestion.maxSelections} opciones
            </p>
          )}

          {error && (
            <div className="mt-6 rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3 text-center text-sm text-destructive">
              {error}
            </div>
          )}

          {/* Navigation */}
          <div className="mt-10 flex items-center justify-between">
            <button
              onClick={handleBack}
              disabled={currentStep === 0}
              className={cn(
                "flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors",
                currentStep === 0
                  ? "cursor-not-allowed text-muted-foreground/40"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              <ArrowLeft className="h-4 w-4" />
              Anterior
            </button>

            <button
              onClick={handleNext}
              disabled={!canProceed() || loading}
              className={cn(
                "flex items-center gap-2 rounded-lg px-6 py-2.5 text-sm font-medium transition-all",
                canProceed() && !loading
                  ? "bg-foreground text-background hover:opacity-90"
                  : "cursor-not-allowed bg-muted text-muted-foreground"
              )}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analizando...
                </>
              ) : currentStep === totalSteps - 1 ? (
                <>
                  <Sparkles className="h-4 w-4" />
                  Ver Resultados
                </>
              ) : (
                <>
                  Siguiente
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </main>
      
      {/* Weights configuration panel */}
      <WeightsConfigPanel />
    </div>
  )
}

export default function TestPage() {
  return (
    <ProtectedRoute>
      <TestContent />
    </ProtectedRoute>
  )
}
