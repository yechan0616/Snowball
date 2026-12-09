'use client'

import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'

import { ResultCard } from 'features/calculator/components/ResultCard/result-card.index'
import { calculatorMessages as m } from 'features/calculator/lib/messages'
import type { ShareSummary } from 'features/calculator/lib/share-summary'
import { Button } from 'shared/ui/Button/button.index'

import * as S from './share-actions.styled'

type ShareActionsProps = {
  url: string
  title: string
  summary: ShareSummary
}

const CARD_SIZE = { width: 1080, height: 1350 }

const madeAtFormat = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium' })

const fileStamp = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('')

const isAbort = (error: unknown) => error instanceof DOMException && error.name === 'AbortError'

async function copyLink(url: string) {
  await navigator.clipboard.writeText(url)
}

export function ShareActions({ url, title, summary }: ShareActionsProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [madeAt, setMadeAt] = useState<string | null>(null)

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title, url })
        return
      }
      await copyLink(url)
      setStatus(m.share.copied)
    } catch (error) {
      if (isAbort(error)) return
      try {
        await copyLink(url)
        setStatus(m.share.copied)
      } catch {
        setStatus(m.share.copyFailed)
      }
    }
  }

  const handleSave = async () => {
    const now = new Date()
    setIsSaving(true)
    flushSync(() => setMadeAt(madeAtFormat.format(now)))
    const node = cardRef.current
    try {
      if (!node) throw new Error('Result card is not mounted')
      await document.fonts.ready
      const { toPng } = await import('html-to-image')
      const dataUrl = await toPng(node, { ...CARD_SIZE, pixelRatio: 1, cacheBust: true })
      const link = document.createElement('a')
      link.href = dataUrl
      link.download = `snowball-${summary.symbol ?? 'calc'}-${fileStamp(now)}.png`
      link.click()
      setStatus(m.share.saved)
    } catch (error) {
      console.error(error)
      setStatus(m.share.saveFailed)
    } finally {
      setMadeAt(null)
      setIsSaving(false)
    }
  }

  return (
    <S.Wrapper>
      <S.Buttons>
        <Button onClick={handleShare}>{m.share.link}</Button>
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving ? m.share.saving : m.share.save}
        </Button>
      </S.Buttons>
      <S.Status role='status'>{status}</S.Status>
      {madeAt && (
        <S.Offscreen aria-hidden>
          <ResultCard ref={cardRef} summary={summary} madeAt={madeAt} />
        </S.Offscreen>
      )}
    </S.Wrapper>
  )
}
