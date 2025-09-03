"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { AuthGuard } from "@/components/auth-guard"
import { AppSidebar } from "@/components/ui/app-sidebar"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"
import {
  ContentStep,
  GoalsStep,
  ReviewStep,
  PreviewCard
} from "@/components/deck-builder"

interface ContentSource {
  id: string;
  type: 'paste' | 'file' | 'url';
  content?: string | undefined;
  file?: File | undefined;
  url?: string | undefined;
  status: 'pending' | 'processing' | 'success' | 'error';
  error?: string | undefined;
}

interface EstimatorData {
  language: string;
  subject: string;
  contentLength: number;
  projectedCards: number;
  hasWarning: boolean;
}

export default function GeneratePage() {
  const searchParams = useSearchParams()
  const [step, setStep] = useState(1)
  const [sources, setSources] = useState<ContentSource[]>([])
  const [pastedText, setPastedText] = useState("")
  const [syllabusKeywords, setSyllabusKeywords] = useState<string[]>([])
  const [privacy, setPrivacy] = useState<'private' | 'org' | 'public'>('private')
  const [estimator] = useState<EstimatorData>({
    language: 'English',
    subject: 'General',
    contentLength: 0,
    projectedCards: 0,
    hasWarning: false
  })

  // Handle quick prompt from landing page
  const quickPrompt = searchParams.get('prompt')
  if (quickPrompt && step === 1 && sources.length === 0) {
    setPastedText(quickPrompt)
  }

  const canContinue = sources.length > 0 || pastedText.length >= 200

  const handleCreateDeck = () => {
    // TODO: Implement deck creation logic
    console.log('Creating deck with:', { sources, syllabusKeywords, privacy, estimator })
  }

  const renderStep = () => {
    switch (step) {
      case 2:
        return (
          <GoalsStep
            onBack={() => setStep(1)}
            onContinue={() => setStep(3)}
          />
        )
      case 3:
        return (
          <ReviewStep
            sources={sources}
            privacy={privacy}
            projectedCards={estimator.projectedCards}
            onBack={() => setStep(2)}
            onCreateDeck={handleCreateDeck}
          />
        )
      default: // step === 1
        return (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <ContentStep
                sources={sources}
                pastedText={pastedText}
                syllabusKeywords={syllabusKeywords}
                privacy={privacy}
                onSourcesChange={setSources}
                onPastedTextChange={setPastedText}
                onSyllabusKeywordsChange={setSyllabusKeywords}
                onPrivacyChange={setPrivacy}
                onContinue={() => setStep(2)}
                canContinue={canContinue}
              />
            </div>
            <div className="lg:col-span-1">
              <PreviewCard estimator={estimator} />
            </div>
          </div>
        )
    }
  }

  return (
    <AuthGuard>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset>
          {/* Header */}
          <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]:h-12">
            <div className="flex items-center gap-2 px-4">
              <h1 className="text-lg font-semibold">Create Deck</h1>
              <Badge variant="secondary" className="hidden sm:inline-block">
                Step {step} of 3: {step === 1 ? 'Content' : step === 2 ? 'Goal & Controls' : 'Review & Create'}
              </Badge>
            </div>
          </header>

          {/* Content */}
          <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
            {step === 1 ? (
              renderStep()
            ) : (
              <div className="max-w-3xl mx-auto w-full">
                {renderStep()}
              </div>
            )}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </AuthGuard>
  )
}
