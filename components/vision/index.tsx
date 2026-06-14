"use client"

import { useState, useCallback } from "react"
import { IntroScreen, type UserInfo } from "./intro-screen"
import { TreeView } from "./tree-view"
import { QUESTIONS } from "@/lib/tree-data"

type Phase = 'intro' | 'tree'

export function VisionModule() {
  const [phase, setPhase] = useState<Phase>('intro')
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [unlocked, setUnlocked] = useState<string[]>(['scene'])

  const handleStart = useCallback((info: UserInfo) => {
    setUserInfo(info)
    setAnswers({})
    setUnlocked(['scene'])
    setPhase('tree')
  }, [])

  const handleAnswer = useCallback((nodeId: string, answer: string) => {
    setAnswers(prev => ({ ...prev, [nodeId]: answer }))
    setUnlocked(prev => {
      const children = QUESTIONS[nodeId]?.childrenIds ?? []
      const next = [...prev]
      for (const child of children) {
        if (!next.includes(child)) next.push(child)
      }
      return next
    })
  }, [])

  if (phase === 'intro') return <IntroScreen onStart={handleStart} />

  if (userInfo) {
    return (
      <TreeView
        nombre={userInfo.nombre}
        answers={answers}
        unlocked={unlocked}
        onAnswer={handleAnswer}
      />
    )
  }

  return null
}
