'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import SanityImage from '@/components/SanityImage'
import { Button } from '@/components/ui/ds-index'
import { dsCn } from '@/components/ui/ds-cn'
import { dsFocusRing } from '@/components/ui/ds-focus'
import { truckStillAlt } from '@/lib/imageAlt'
import {
  ROUND,
  SECONDS,
  choicesFor,
  readBestStreak,
  writeBestStreak,
  type GameStill,
} from '@/lib/gameDeck'
import { displayModelTitle } from '@/lib/makes'

const shellClass = 'mx-auto w-full max-w-[860px] px-4 py-6 pb-10 md:py-8'

export default function NameThatTruck({ stills }: { stills: GameStill[] }) {
  const router = useRouter()
  const deck = useMemo(() => stills.slice(0, ROUND), [stills])
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [roundBest, setRoundBest] = useState(0)
  const [best, setBest] = useState(0)
  const [phase, setPhase] = useState<'play' | 'reveal' | 'done'>('play')
  const [timeLeft, setTimeLeft] = useState(SECONDS)
  const [choices, setChoices] = useState<string[]>([])
  const [correct, setCorrect] = useState('')
  const [selected, setSelected] = useState<string | null>(null)
  const [flash, setFlash] = useState<'right' | 'wrong' | null>(null)
  const lock = useRef(false)
  const correctRef = useRef('')
  useEffect(() => {
    setBest(readBestStreak())
  }, [])

  useEffect(() => {
    if (phase !== 'play') return
    const dealt = choicesFor(stills, index)
    setCorrect(dealt?.correct ?? '')
    setChoices(dealt?.choices ?? [])
    setTimeLeft(SECONDS)
    setSelected(null)
    setFlash(null)
    lock.current = false
  }, [phase, index, stills])

  correctRef.current = correct

  function finishAnswer(choice: string | null) {
    if (lock.current || phase !== 'play') return
    lock.current = true
    const answer = correctRef.current
    const hit = choice != null && choice === answer
    setSelected(choice)
    setFlash(hit ? 'right' : 'wrong')
    setPhase('reveal')
    if (hit) {
      setScore((value) => value + 1)
      setStreak((value) => {
        const next = value + 1
        setRoundBest((peak) => Math.max(peak, next))
        setBest((current) => {
          const top = Math.max(current, next)
          if (top > current) writeBestStreak(top)
          return top
        })
        return next
      })
      return
    }
    setStreak(0)
  }

  useEffect(() => {
    if (phase !== 'play') return
    if (timeLeft <= 0) {
      finishAnswer(null)
      return
    }
    const timer = window.setTimeout(() => setTimeLeft((value) => value - 1), 1000)
    return () => window.clearTimeout(timer)
    // finishAnswer closes over the current question on purpose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, timeLeft])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return
      if (phase === 'play' && ['1', '2', '3', '4'].includes(event.key)) {
        const choice = choices[Number(event.key) - 1]
        if (!choice) return
        event.preventDefault()
        finishAnswer(choice)
      }
      if (phase === 'reveal' && (event.key === 'Enter' || event.key === 'n' || event.key === 'N')) {
        event.preventDefault()
        goNext()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  function goNext() {
    if (index + 1 >= deck.length || index + 1 >= ROUND) {
      setPhase('done')
      return
    }
    setTimeLeft(SECONDS)
    setIndex((value) => value + 1)
    setPhase('play')
  }

  function replay() {
    lock.current = false
    setIndex(0)
    setScore(0)
    setStreak(0)
    setRoundBest(0)
    setPhase('play')
    setFlash(null)
    setSelected(null)
  }

  if (deck.length < 4) {
    return (
      <section className={shellClass} aria-labelledby="game-title">
        <p id="game-title" className="font-ds-mono text-ds-meta uppercase tracking-wide text-ds-muted">
          Name that truck
        </p>
        <p className="mt-2 text-ds-body text-ds-muted">Not enough stills to deal a round.</p>
        <Link
          href="/"
          className={dsCn(
            'mt-4 inline-flex min-h-11 items-center justify-center rounded-ds-md border border-ds-line bg-ds-surface px-4 text-ds-body font-medium',
            dsFocusRing,
          )}
        >
          Back home
        </Link>
      </section>
    )
  }

  const still = deck[index]
  const years = still?.yearRange?.trim()
  const truckHref = still?.manufacturerSlug && still.truckSlug ? `/${still.manufacturerSlug}/${still.truckSlug}` : null
  const hit = selected != null && selected === correct

  if (phase === 'done') {
    return (
      <section className={dsCn(shellClass, 'flex min-h-[calc(100vh-120px)] flex-col justify-center')} aria-labelledby="game-score">
        <p className="font-ds-mono text-ds-meta uppercase tracking-wide text-ds-muted">Round over</p>
        <h2 id="game-score" className="mt-2 text-ds-display font-semibold tracking-tight">
          {score} / {deck.length}
        </h2>
        <p className="mt-2 text-ds-body text-ds-muted">
          {score === deck.length
            ? 'Named every truck.'
            : `You named ${score} ${score === 1 ? 'truck' : 'trucks'}.`}
        </p>
        <dl className="mt-6 flex flex-wrap gap-3">
          <div className="min-w-[120px] rounded-ds-md border border-ds-line bg-ds-surface-soft px-4 py-3">
            <dt className="font-ds-mono text-ds-meta font-medium uppercase tracking-wide text-ds-muted">Best streak</dt>
            <dd className="mt-1 text-ds-h1 font-semibold tabular-nums">{best}</dd>
          </div>
          <div className="min-w-[120px] rounded-ds-md border border-ds-line bg-ds-surface-soft px-4 py-3">
            <dt className="font-ds-mono text-ds-meta font-medium uppercase tracking-wide text-ds-muted">This round</dt>
            <dd className="mt-1 text-ds-h1 font-semibold tabular-nums">{roundBest}</dd>
          </div>
        </dl>
        <div className="mt-6 flex flex-wrap gap-2">
          <Button type="button" onClick={replay}>
            Play again
          </Button>
          <Button type="button" variant="secondary" onClick={() => router.push('/')}>
            Exit
          </Button>
        </div>
      </section>
    )
  }

  return (
    <section className={shellClass} aria-label="Name that truck">
      <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1 font-ds-mono text-ds-meta uppercase tracking-wide text-ds-muted">
        <span>Q {index + 1} / {deck.length}</span>
        <span>Score {score}</span>
        <span>Streak {streak}</span>
        <span>Best {best}</span>
        <span>{timeLeft}s</span>
      </div>
      <div className="mb-4 flex gap-1" aria-hidden="true">
        {deck.map((item, itemIndex) => (
          <span
            key={item.asset?._ref ?? itemIndex}
            className={dsCn(
              'ds-progress-fill h-1.5 flex-1 rounded-ds-pill bg-ds-line motion-safe:transition-colors motion-safe:duration-[var(--duration-ds-base)]',
              itemIndex < index && 'bg-ds-accent',
              itemIndex === index && 'bg-ds-ink',
            )}
          />
        ))}
      </div>
      <div
        className={dsCn(
          'relative mb-4 w-full overflow-hidden rounded-ds-md border border-ds-line bg-ds-ink',
          'h-[min(32vh,240px)] min-h-[168px] md:h-[min(42vh,420px)]',
          flash === 'right' && 'ring-4 ring-ds-success',
          flash === 'wrong' && 'ring-4 ring-ds-danger',
        )}
      >
        {still?.asset?._ref ? (
          <SanityImage
            key={still.asset._ref ?? index}
            image={still}
            alt={truckStillAlt(still.alt, still)}
            sizes="(max-width: 800px) 100vw, 860px"
            fill
            cropRatio={0.625}
            eager
            className="ds-game-photo object-cover"
          />
        ) : null}
      </div>
      <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
        {choices.map((choice, choiceIndex) => {
          const right = phase === 'reveal' && choice === correct
          const wrong = phase === 'reveal' && choice === selected && choice !== correct
          const dim = phase === 'reveal' && !right && !wrong
          return (
            <button
              key={choice}
              type="button"
              className={dsCn(
                'flex min-h-14 w-full items-center gap-3 rounded-ds-md border border-ds-line bg-ds-surface px-3 text-left text-ds-body font-medium text-ds-ink',
                dsFocusRing,
                'motion-safe:active:scale-[0.98]',
                'hover:bg-ds-surface-soft disabled:cursor-default',
                right && 'border-ds-success bg-ds-success-soft motion-safe:ds-game-answer-right',
                wrong && 'border-ds-danger bg-ds-danger-soft',
                dim && 'opacity-45',
              )}
              onClick={() => finishAnswer(choice)}
              disabled={phase !== 'play'}
            >
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-ds-sm border border-ds-line bg-ds-surface-soft font-ds-mono text-ds-meta">
                {choiceIndex + 1}
              </span>
              <span className="min-w-0 flex-1 break-words">{choice}</span>
            </button>
          )
        })}
      </div>
      {phase === 'reveal' ? (
        <div
          className="mt-6 rounded-ds-md border border-ds-line bg-ds-surface-soft p-4 md:p-5"
          role="status"
        >
          <p
            className={dsCn(
              'font-ds-mono text-ds-meta font-medium uppercase tracking-wide',
              hit ? 'text-ds-success' : 'text-ds-danger',
            )}
          >
            {hit ? 'Correct' : selected == null ? "Time's up" : 'Not that one'}
          </p>
          <h2 className="mt-2 text-ds-h2 font-semibold tracking-tight">
            {still ? displayModelTitle(still.manufacturerName, still.truckTitle) : ''}
          </h2>
          {years ? <p className="mt-1 font-ds-mono text-ds-meta text-ds-muted">{years}</p> : null}
          <div className="mt-4 flex flex-wrap gap-2">
            {truckHref ? (
              <Link
                href={truckHref}
                className={dsCn(
                  'inline-flex min-h-11 items-center justify-center rounded-ds-md border border-ds-line bg-ds-surface px-4 text-ds-body font-medium hover:bg-ds-surface-soft',
                  dsFocusRing,
                )}
              >
                See truck page
              </Link>
            ) : null}
            <Button type="button" onClick={goNext}>
              Next
            </Button>
          </div>
        </div>
      ) : null}
    </section>
  )
}