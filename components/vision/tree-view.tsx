"use client"

import { useRef, useEffect, useState, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  QUESTIONS, ALL_IDS, LEVELS, getNodeColor,
  TOTAL_QUESTIONS, PHASES, PARENTS,
} from "@/lib/tree-data"
import { QuestionModal } from "./question-modal"
import {
  Check, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Lock, X, CheckCircle2,
} from "lucide-react"

interface TreeViewProps {
  nombre: string
  answers: Record<string, string>
  unlocked: string[]
  onAnswer: (nodeId: string, answer: string) => void
}

// ─── Progress header ──────────────────────────────────────────────────────────

function Header({
  nombre,
  answeredCount,
  phase,
}: {
  nombre: string
  answeredCount: number
  phase: number
}) {
  const pct = Math.round((answeredCount / TOTAL_QUESTIONS) * 100)
  return (
    <div className="shrink-0 bg-background/95 backdrop-blur border-b border-border/30">
      <div className="flex items-center justify-between px-4 md:px-6 py-3 gap-3">

        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground hidden md:block">
            Exploración
          </p>
          <h1 className="text-base md:text-lg font-bold font-serif text-foreground truncate">
            {nombre}
          </h1>
        </div>

        <p className="text-sm font-bold text-foreground shrink-0 text-center">
          Etapa {phase + 1}
        </p>

        <div className="flex items-center gap-3 shrink-0 flex-1 justify-end">
          <div className="text-right">
            <p className="text-xl font-bold text-primary tabular-nums leading-none">
              {answeredCount}
              <span className="text-sm font-normal text-muted-foreground">/{TOTAL_QUESTIONS}</span>
            </p>
            <p className="text-[9px] text-muted-foreground uppercase tracking-wide">respondidas</p>
          </div>
        </div>
      </div>

      <div className="h-[2px] bg-muted/50 mx-4 md:mx-6 mb-2 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-primary rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
      </div>
    </div>
  )
}

// ─── Shared card ──────────────────────────────────────────────────────────────

type PathEntry = { d: string; color: string; key: string }
type Axis = 'x' | 'y'

const ITEMS_PER_PAGE_X = 4
const MAX_ROW_Y = 3 // mobile: rows of 1–3 share space & center; more than this paginates
const CARD_W_X = 208
const CARD_H_X = 70
const CARD_H_Y = 100
const CARD_W_Y_PAGED = 96 // fixed width used only when a row needs pagination (>3 items)

function NodeCard({
  id,
  answers,
  isNew,
  onSelect,
  cardRefsMap,
  width,
  height,
  flexible,
}: {
  id: string
  answers: Record<string, string>
  isNew: boolean
  onSelect: (id: string) => void
  cardRefsMap: Map<string, HTMLButtonElement>
  width?: number
  height: number
  flexible?: boolean
}) {
  const node = QUESTIONS[id]
  const isAnswered = answers[id] !== undefined
  const parents = PARENTS[id] ?? []
  const needsAllParents = parents.length > 1 && !parents.every(p => answers[p] !== undefined)
  const isLocked = (node.lockedUntil !== undefined && answers[node.lockedUntil] === undefined) || needsAllParents
  const color = getNodeColor(id)

  const registerRef = useCallback((el: HTMLButtonElement | null) => {
    if (el) cardRefsMap.set(id, el)
    else cardRefsMap.delete(id)
  }, [id, cardRefsMap])

  return (
    <motion.button
      ref={registerRef}
      layout
      initial={isNew ? { opacity: 0, scale: 0.85, y: 8 } : false}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 380, damping: 24 }}
      onClick={() => !isLocked && onSelect(id)}
      style={{
        ...(width !== undefined ? { width } : {}),
        height,
        ...(isAnswered && !isLocked ? { backgroundColor: getNodeColor(id, 0.07) } : {}),
      }}
      className={[
        "text-left rounded-2xl border px-3 py-2.5 flex items-start gap-2.5 overflow-hidden",
        flexible ? "flex-1 min-w-0" : "shrink-0",
        isLocked
          ? "bg-foreground/[0.03] border-border/30 cursor-default select-none"
          : [
              "cursor-pointer select-none",
              isAnswered
                ? "border-border/40 hover:border-border/60"
                : "bg-card border-border/60 hover:shadow-md",
              "active:scale-[0.97]",
            ].join(' '),
        "transition-all duration-150 relative",
      ].join(' ')}
    >
      <div className="shrink-0 mt-0.5">
        {isLocked
          ? <Lock className="w-3 h-3 text-muted-foreground/40" />
          : isAnswered
          ? <Check className="w-3.5 h-3.5" style={{ color }} />
          : <span className="w-2 h-2 rounded-full block mt-0.5" style={{ backgroundColor: color }} />
        }
      </div>

      <div className="min-w-0 flex-1">
        <p className={[
          "text-[12px] font-bold truncate leading-tight",
          isLocked ? "text-muted-foreground/50" : "text-foreground",
        ].join(' ')}>
          {node.label}
        </p>
        {!isLocked && (
          <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2 leading-snug">
            {isAnswered ? answers[id] : node.question}
          </p>
        )}
      </div>

      <AnimatePresence>
        {isNew && (
          <motion.div
            className="absolute inset-0 rounded-2xl pointer-events-none"
            style={{ border: `1.5px solid ${color}` }}
            initial={{ opacity: 0.9, scale: 1 }}
            animate={{ opacity: 0, scale: 1.05 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: "easeOut" }}
          />
        )}
      </AnimatePresence>
    </motion.button>
  )
}

// ─── Section (one depth level — column on desktop, row on mobile) ─────────────

function Section({
  depth,
  nodes,
  answers,
  newlyUnlocked,
  onSelect,
  cardRefsMap,
  axis,
}: {
  depth: number
  nodes: string[]
  answers: Record<string, string>
  newlyUnlocked: Set<string>
  onSelect: (id: string) => void
  cardRefsMap: Map<string, HTMLButtonElement>
  axis: Axis
}) {
  // ── Desktop: fixed-width column, up to 4 stacked, with up/down pagination ──
  if (axis === 'x') {
    const perPage = ITEMS_PER_PAGE_X
    const [offset, setOffset] = useState(0)

    useEffect(() => {
      const newIdx = nodes.findIndex(id => newlyUnlocked.has(id))
      if (newIdx !== -1) setOffset(Math.floor(newIdx / perPage) * perPage)
    }, [nodes, newlyUnlocked])

    useEffect(() => {
      if (offset >= nodes.length && nodes.length > 0) {
        setOffset(Math.max(0, nodes.length - perPage))
      }
    }, [nodes.length, offset])

    const visible = nodes.slice(offset, offset + perPage)
    const canPrev = offset > 0
    const canNext = offset + perPage < nodes.length

    return (
      <motion.div
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 12 }}
        transition={{ type: 'spring', damping: 26, stiffness: 280 }}
        style={{ width: CARD_W_X }}
        className="flex flex-col gap-1.5 shrink-0"
      >
        <button
          onClick={() => setOffset(o => Math.max(0, o - perPage))}
          disabled={!canPrev}
          className="flex items-center justify-center h-6 rounded-xl border border-border/40 bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground transition-all disabled:opacity-0 disabled:pointer-events-none"
        >
          <ChevronUp className="w-3 h-3" />
        </button>

        <div className="flex flex-col gap-1.5">
          <AnimatePresence mode="popLayout">
            {visible.map(id => (
              <NodeCard
                key={id}
                id={id}
                answers={answers}
                isNew={newlyUnlocked.has(id)}
                onSelect={onSelect}
                cardRefsMap={cardRefsMap}
                width={CARD_W_X}
                height={CARD_H_X}
              />
            ))}
          </AnimatePresence>
          {visible.length < perPage &&
            Array.from({ length: perPage - visible.length }).map((_, i) => (
              <div key={`empty-${i}`} style={{ height: CARD_H_X }} />
            ))
          }
        </div>

        <button
          onClick={() => setOffset(o => Math.min(nodes.length - perPage, o + perPage))}
          disabled={!canNext}
          className="flex items-center justify-center h-6 rounded-xl border border-border/40 bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground transition-all disabled:opacity-0 disabled:pointer-events-none"
        >
          <ChevronDown className="w-3 h-3" />
        </button>
      </motion.div>
    )
  }

  // ── Mobile: rows of 1–3 share space & center; >3 paginates with fixed-width cards ──
  const [offset, setOffset] = useState(0)
  const paginated = nodes.length > MAX_ROW_Y
  const perPage = MAX_ROW_Y

  useEffect(() => {
    if (!paginated) return
    const newIdx = nodes.findIndex(id => newlyUnlocked.has(id))
    if (newIdx !== -1) setOffset(Math.floor(newIdx / perPage) * perPage)
  }, [nodes, newlyUnlocked, paginated])

  useEffect(() => {
    if (paginated && offset >= nodes.length) {
      setOffset(Math.max(0, nodes.length - perPage))
    }
  }, [nodes.length, offset, paginated])

  if (!paginated) {
    // 1, 2 or 3 items: share the row width and center
    const maxWidth = nodes.length === 1 ? 220 : nodes.length === 2 ? 300 : 343
    return (
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 12 }}
        transition={{ type: 'spring', damping: 26, stiffness: 280 }}
        className="flex justify-center shrink-0"
      >
        <div className="flex gap-2 w-full" style={{ maxWidth }}>
          <AnimatePresence mode="popLayout">
            {nodes.map(id => (
              <NodeCard
                key={id}
                id={id}
                answers={answers}
                isNew={newlyUnlocked.has(id)}
                onSelect={onSelect}
                cardRefsMap={cardRefsMap}
                height={CARD_H_Y}
                flexible
              />
            ))}
          </AnimatePresence>
        </div>
      </motion.div>
    )
  }

  // >3 items: paginate, fixed-width cards with left/right arrows
  const visible = nodes.slice(offset, offset + perPage)
  const canPrev = offset > 0
  const canNext = offset + perPage < nodes.length

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ type: 'spring', damping: 26, stiffness: 280 }}
      className="flex items-center gap-2 shrink-0"
    >
      <button
        onClick={() => setOffset(o => Math.max(0, o - perPage))}
        disabled={!canPrev}
        style={{ height: CARD_H_Y }}
        className="flex items-center justify-center w-6 rounded-xl border border-border/40 bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground transition-all disabled:opacity-0 disabled:pointer-events-none shrink-0"
      >
        <ChevronLeft className="w-3 h-3" />
      </button>

      <div className="flex gap-2 flex-1 justify-center">
        <AnimatePresence mode="popLayout">
          {visible.map(id => (
            <NodeCard
              key={id}
              id={id}
              answers={answers}
              isNew={newlyUnlocked.has(id)}
              onSelect={onSelect}
              cardRefsMap={cardRefsMap}
              width={CARD_W_Y_PAGED}
              height={CARD_H_Y}
            />
          ))}
        </AnimatePresence>
        {visible.length < perPage &&
          Array.from({ length: perPage - visible.length }).map((_, i) => (
            <div key={`empty-${i}`} style={{ width: CARD_W_Y_PAGED }} />
          ))
        }
      </div>

      <button
        onClick={() => setOffset(o => Math.min(nodes.length - perPage, o + perPage))}
        disabled={!canNext}
        style={{ height: CARD_H_Y }}
        className="flex items-center justify-center w-6 rounded-xl border border-border/40 bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground transition-all disabled:opacity-0 disabled:pointer-events-none shrink-0"
      >
        <ChevronRight className="w-3 h-3" />
      </button>
    </motion.div>
  )
}

// ─── Section view (branching layout — horizontal on desktop, vertical on mobile) ─

function SectionView({
  answers,
  unlocked,
  newlyUnlocked,
  onSelect,
  axis,
  minDepth,
  maxDepth,
}: {
  answers: Record<string, string>
  unlocked: string[]
  newlyUnlocked: Set<string>
  onSelect: (id: string) => void
  axis: Axis
  minDepth: number
  maxDepth: number
}) {
  const scrollRef = useRef<HTMLDivElement>(null)
  // Stable Map shared with all NodeCard instances via prop
  const cardRefsMap = useRef(new Map<string, HTMLButtonElement>()).current
  const [paths, setPaths] = useState<PathEntry[]>([])
  const prevPathKeys = useRef(new Set<string>())
  const newPathKeys = useRef(new Set<string>())

  const sections = LEVELS.map((levelIds, depth) => ({
    depth,
    nodes: levelIds.filter(id => answers[id] !== undefined || unlocked.includes(id)),
  })).filter(sec => sec.nodes.length > 0 && sec.depth >= minDepth && sec.depth <= maxDepth)

  // Recompute SVG branch paths after every render via RAF.
  // The signature comparison in setPaths prevents infinite loops:
  // if positions didn't change, setPaths returns the same reference → no re-render.
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const scrollEl = scrollRef.current
      if (!scrollEl) return

      const scrollRect = scrollEl.getBoundingClientRect()
      const newPaths: PathEntry[] = []

      for (const [parentId, parentEl] of cardRefsMap) {
        if (!answers[parentId]) continue

        const node = QUESTIONS[parentId]
        for (const childId of node.childrenIds) {
          const childEl = cardRefsMap.get(childId)
          if (!childEl) continue

          const pRect = parentEl.getBoundingClientRect()
          const cRect = childEl.getBoundingClientRect()

          let d: string
          if (axis === 'x') {
            const px = pRect.right - scrollRect.left + scrollEl.scrollLeft
            const py = pRect.top - scrollRect.top + scrollEl.scrollTop + pRect.height / 2
            const cx = cRect.left - scrollRect.left + scrollEl.scrollLeft
            const cy = cRect.top - scrollRect.top + scrollEl.scrollTop + cRect.height / 2
            const mx = (px + cx) / 2
            d = `M ${px} ${py} C ${mx} ${py} ${mx} ${cy} ${cx} ${cy}`
          } else {
            const px = pRect.left - scrollRect.left + scrollEl.scrollLeft + pRect.width / 2
            const py = pRect.bottom - scrollRect.top + scrollEl.scrollTop
            const cx = cRect.left - scrollRect.left + scrollEl.scrollLeft + cRect.width / 2
            const cy = cRect.top - scrollRect.top + scrollEl.scrollTop
            const my = (py + cy) / 2
            d = `M ${px} ${py} C ${px} ${my} ${cx} ${my} ${cx} ${cy}`
          }

          newPaths.push({ d, color: getNodeColor(childId), key: `${parentId}→${childId}` })
        }
      }

      // Identify newly appearing paths for animation
      const nextKeys = new Set(newPaths.map(p => p.key))
      newPathKeys.current = new Set([...nextKeys].filter(k => !prevPathKeys.current.has(k)))
      prevPathKeys.current = nextKeys

      // Only trigger re-render if path geometry actually changed
      setPaths(current => {
        const sig = (arr: PathEntry[]) => arr.map(p => `${p.key}|${p.d}`).join()
        if (sig(current) === sig(newPaths)) return current
        return newPaths
      })
    })
    return () => cancelAnimationFrame(raf)
  })

  const containerClass = axis === 'x'
    ? "flex-1 overflow-x-auto"
    : "flex-1 overflow-y-auto"
  // gap gives the SVG curves room to flow between sections
  const innerClass = axis === 'x'
    ? "relative flex items-start gap-10 px-8 py-8 min-w-fit"
    : "relative flex flex-col gap-8 px-4 py-6 min-h-fit"

  return (
    <div ref={scrollRef} className={containerClass}>
      <div className={innerClass}>
        <svg
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            overflow: 'visible',
          }}
          aria-hidden
        >
          {paths.map(path => (
            <motion.path
              key={path.key}
              d={path.d}
              fill="none"
              stroke={path.color}
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeOpacity={0.5}
              initial={newPathKeys.current.has(path.key) ? { pathLength: 0 } : false}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
            />
          ))}
        </svg>

        <AnimatePresence mode="sync">
          {sections.map(sec => (
            <Section
              key={sec.depth}
              depth={sec.depth}
              nodes={sec.nodes}
              answers={answers}
              newlyUnlocked={newlyUnlocked}
              onSelect={onSelect}
              cardRefsMap={cardRefsMap}
              axis={axis}
            />
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}

// ─── Root ─────────────────────────────────────────────────────────────────────

export function TreeView({ nombre, answers, unlocked, onAnswer }: TreeViewProps) {
  const [selectedNode, setSelectedNode] = useState<string | null>(null)
  const [newlyUnlocked, setNewlyUnlocked] = useState<Set<string>>(new Set())
  const [phase, setPhase] = useState(0)
  const [maxPhaseReached, setMaxPhaseReached] = useState(0)
  const [congrats, setCongrats] = useState<number | null>(null)
  const [showCompletion, setShowCompletion] = useState(false)
  const [completionDismissed, setCompletionDismissed] = useState(false)

  const answeredCount = Object.keys(answers).length
  const allDone = answeredCount === TOTAL_QUESTIONS

  useEffect(() => {
    if (allDone && !completionDismissed) setShowCompletion(true)
  }, [allDone, completionDismissed])

  const phaseIds = PHASES[phase].flat()
  const phaseComplete = phaseIds.every(id => answers[id] !== undefined)

  useEffect(() => {
    if (phaseComplete && phase === maxPhaseReached && phase < PHASES.length - 1) {
      setCongrats(phase + 1)
      setMaxPhaseReached(phase + 1)
      setPhase(phase + 1)
    }
  }, [phaseComplete, phase, maxPhaseReached])

  useEffect(() => {
    if (congrats === null) return
    const timer = setTimeout(() => setCongrats(null), 4000)
    return () => clearTimeout(timer)
  }, [congrats])

  const handleAnswer = useCallback((nodeId: string, answer: string) => {
    const children = QUESTIONS[nodeId].childrenIds
    const unlockedSiblings = ALL_IDS.filter(id => QUESTIONS[id].lockedUntil === nodeId)
    const bloom = [...children, ...unlockedSiblings]
    if (bloom.length > 0) {
      setNewlyUnlocked(new Set(bloom))
      setTimeout(() => setNewlyUnlocked(new Set()), 1400)
    }
    onAnswer(nodeId, answer)
    setSelectedNode(null)
  }, [onAnswer])

  let depthOffset = 0
  for (let p = 0; p < phase; p++) depthOffset += PHASES[p].length
  const minDepth = depthOffset
  const maxDepth = depthOffset + PHASES[phase].length - 1

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-background">
      <Header
        nombre={nombre}
        answeredCount={answeredCount}
        phase={phase}
      />

      {/* Mobile: rows stacked vertically, branches flow downward */}
      <div className="md:hidden flex flex-col flex-1 overflow-hidden">
        <SectionView
          key={phase}
          answers={answers}
          unlocked={unlocked}
          newlyUnlocked={newlyUnlocked}
          onSelect={setSelectedNode}
          axis="y"
          minDepth={minDepth}
          maxDepth={maxDepth}
        />
      </div>

      {/* Desktop: columns side by side, branches flow rightward */}
      <div className="hidden md:flex flex-col flex-1 overflow-hidden">
        <SectionView
          key={phase}
          answers={answers}
          unlocked={unlocked}
          newlyUnlocked={newlyUnlocked}
          onSelect={setSelectedNode}
          axis="x"
          minDepth={minDepth}
          maxDepth={maxDepth}
        />
      </div>

      {/* Stage navigation */}
      <div className="shrink-0 flex items-center justify-center gap-4 py-2 border-t border-border/30 bg-background/95">
        <button
          onClick={() => setPhase(p => Math.max(0, p - 1))}
          disabled={phase === 0}
          className="flex items-center justify-center w-8 h-8 rounded-full border border-border/40 bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground transition-all disabled:opacity-30 disabled:pointer-events-none"
          aria-label="Etapa anterior"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="text-xs font-semibold text-muted-foreground tabular-nums">
          Etapa {phase + 1} de {PHASES.length}
        </span>
        <button
          onClick={() => setPhase(p => Math.min(maxPhaseReached, p + 1))}
          disabled={phase >= maxPhaseReached}
          className="flex items-center justify-center w-8 h-8 rounded-full border border-border/40 bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground transition-all disabled:opacity-30 disabled:pointer-events-none"
          aria-label="Siguiente etapa"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Congratulations toast */}
      <AnimatePresence>
        {congrats !== null && (
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.95 }}
            transition={{ type: 'spring', damping: 24, stiffness: 320 }}
            className="fixed top-4 inset-x-0 z-50 flex justify-center px-4"
          >
            <div className="flex items-center gap-3 bg-card border border-border/40 shadow-xl rounded-2xl px-4 py-3 max-w-sm">
              <p className="text-sm font-semibold text-foreground">
                ¡Felicidades, etapa {congrats} completada!
              </p>
              <button
                onClick={() => setCongrats(null)}
                className="shrink-0 p-1 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <QuestionModal
        nodeId={selectedNode}
        existingAnswer={selectedNode ? answers[selectedNode] : undefined}
        onSave={handleAnswer}
        onClose={() => setSelectedNode(null)}
      />

      {/* Completion screen */}
      <AnimatePresence>
        {showCompletion && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[60] bg-background flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: 'spring', damping: 22, stiffness: 260, delay: 0.1 }}
              className="flex flex-col items-center text-center gap-4 max-w-sm"
            >
              <CheckCircle2 className="w-14 h-14 text-primary" />
              <h2 className="text-2xl font-bold font-serif text-foreground">
                ¡Gracias por completar todo!
              </h2>
              <p className="text-sm text-muted-foreground">
                Tus respuestas fueron guardadas.
              </p>
              <button
                onClick={() => {
                  setShowCompletion(false)
                  setCompletionDismissed(true)
                }}
                className="mt-2 px-6 py-2 rounded-full bg-primary text-primary-foreground text-sm font-bold shadow hover:bg-primary/90 transition-colors"
              >
                Volver
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
