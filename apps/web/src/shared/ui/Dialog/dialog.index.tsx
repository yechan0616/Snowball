'use client'

import { useEffect, useId, useRef } from 'react'

import * as S from './dialog.styled'

type DialogProps = {
  isOpen: boolean
  title: string
  onClose: () => void
  children?: React.ReactNode
  actions: React.ReactNode
}

export function Dialog({ isOpen, title, onClose, children, actions }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (isOpen && !dialog.open) dialog.showModal()
    if (!isOpen && dialog.open) dialog.close()
  }, [isOpen])

  return (
    <S.Dialog ref={ref} aria-labelledby={titleId} onClose={onClose}>
      <S.Title id={titleId}>{title}</S.Title>
      {children && <S.Body>{children}</S.Body>}
      <S.Actions>{actions}</S.Actions>
    </S.Dialog>
  )
}
