"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { QUESTIONS, GROUP_LABELS } from "@/lib/tree-data"
import { X } from "lucide-react"

interface QuestionModalProps {
  nodeId: string | null
  existingAnswer?: string
  onSave: (nodeId: string, answer: string) => void
  onClose: () => void
}

function ModalContent({
  node,
  draft,
  setDraft,
  canSave,
  onSave,
  onClose,
  showHandle,
}: {
  node: ReturnType<typeof QUESTIONS[string]>
  draft: string
  setDraft: (v: string) => void
  canSave: boolean
  onSave: () => void
  onClose: () => void
  showHandle?: boolean
}) {
  return (
    <>
      {showHandle && (
        <div className="flex justify-center pt-3 pb-1 shrink-0">
          <div className="w-9 h-1 rounded-full bg-border/60" />
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between gap-3 px-6 pt-4 pb-2 shrink-0">
        <div className="space-y-0.5 min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            {GROUP_LABELS[node.group]}
          </p>
          <h2 className="text-[18px] font-bold text-foreground font-serif leading-snug">
            {node.label}
          </h2>
        </div>
        <button
          onClick={onClose}
          className="mt-0.5 p-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shrink-0"
          aria-label="Cerrar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Question */}
      <p className="px-6 pb-4 text-[15px] text-foreground leading-relaxed shrink-0">
        {node.question}
      </p>

      <div className="mx-6 border-t border-border/30 shrink-0" />

      {/* Answer */}
      <div className="px-6 pt-4 pb-6 flex flex-col gap-3 flex-1 overflow-y-auto min-h-0">
        <Textarea
          value={draft}
          onChange={e => setDraft(e.target.value)}
          placeholder="Escribí tu respuesta aquí..."
          className="flex-1 min-h-[130px] rounded-2xl bg-background/60 text-[15px] border-border/50 focus-visible:border-primary/60 resize-none"
          autoFocus
        />
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-muted-foreground tabular-nums">
            {draft.trim().length < 10
              ? `${10 - draft.trim().length} caracteres más`
              : `${draft.trim().length} caracteres`}
          </span>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={onClose} size="sm" className="rounded-full px-4">
              Cancelar
            </Button>
            <Button
              onClick={onSave}
              disabled={!canSave}
              size="sm"
              className="rounded-full px-5 font-semibold disabled:opacity-40 disabled:pointer-events-none"
            >
              Guardar
            </Button>
          </div>
        </div>
      </div>
    </>
  )
}

export function QuestionModal({ nodeId, existingAnswer, onSave, onClose }: QuestionModalProps) {
  const [draft, setDraft] = useState("")

  useEffect(() => {
    if (nodeId) setDraft(existingAnswer ?? "")
  }, [nodeId, existingAnswer])

  const node = nodeId ? QUESTIONS[nodeId] : null
  const canSave = draft.trim().length >= 10

  function handleSave() {
    if (!nodeId || !canSave) return
    onSave(nodeId, draft.trim())
    setDraft("")
  }

  const sharedProps = { node: node!, draft, setDraft, canSave, onSave: handleSave, onClose }

  return (
    <AnimatePresence>
      {nodeId && node && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-40 bg-foreground/15 backdrop-blur-[2px]"
            onClick={onClose}
          />

          {/* ── Mobile: bottom sheet ── */}
          <motion.div
            key="sheet-mobile"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 320, mass: 0.85 }}
            className="md:hidden fixed inset-x-0 bottom-0 z-50 bg-card shadow-2xl border border-border/40 rounded-t-3xl max-h-[92dvh] flex flex-col"
          >
            <ModalContent {...sharedProps} showHandle />
          </motion.div>

          {/* ── Desktop: centered card ── */}
          <div className="hidden md:flex fixed inset-0 z-50 items-center justify-center pointer-events-none">
            <motion.div
              key="sheet-desktop"
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ type: 'spring', damping: 30, stiffness: 340 }}
              className="pointer-events-auto w-[540px] max-h-[85vh] bg-card shadow-2xl border border-border/40 rounded-3xl flex flex-col overflow-hidden"
            >
              <ModalContent {...sharedProps} />
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  )
}
