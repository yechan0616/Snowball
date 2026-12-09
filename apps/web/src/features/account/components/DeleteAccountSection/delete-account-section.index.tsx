'use client'

import { useState } from 'react'

import { accountMessages as m } from 'features/account/lib/messages'
import { Button } from 'shared/ui/Button/button.index'
import { Dialog } from 'shared/ui/Dialog/dialog.index'

import * as S from './delete-account-section.styled'

type DeleteAccountSectionProps = {
  isDeleting: boolean
  onConfirm: () => void
}

export function DeleteAccountSection({ isDeleting, onConfirm }: DeleteAccountSectionProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <S.Section>
      <S.Title>{m.delete.section}</S.Title>
      <S.Description>{m.delete.description}</S.Description>
      <Button variant='secondary' onClick={() => setIsOpen(true)}>
        <S.Danger>{m.delete.open}</S.Danger>
      </Button>
      <Dialog
        isOpen={isOpen}
        title={m.delete.title}
        onClose={() => setIsOpen(false)}
        actions={
          <>
            <Button variant='ghost' onClick={() => setIsOpen(false)}>
              {m.delete.cancel}
            </Button>
            <Button variant='danger' onClick={onConfirm} disabled={isDeleting}>
              {m.delete.confirm}
            </Button>
          </>
        }
      >
        {m.delete.body}
      </Dialog>
    </S.Section>
  )
}
