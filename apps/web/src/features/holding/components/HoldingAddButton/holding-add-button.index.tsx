'use client'

import { holdingMessages as m } from 'features/holding/lib/messages'
import { Button } from 'shared/ui/Button/button.index'

import * as S from './holding-add-button.styled'

type HoldingAddButtonProps = {
  disabled: boolean
  status: string | null
  onClick: () => void
}

export function HoldingAddButton({ disabled, status, onClick }: HoldingAddButtonProps) {
  return (
    <S.Wrapper>
      <Button variant='primary' disabled={disabled} onClick={onClick}>
        {m.addToHoldings}
      </Button>
      {status && (
        <S.Status role='status'>
          <span>{status}</span>
          <S.StatusLink href='/portfolio'>{m.view}</S.StatusLink>
        </S.Status>
      )}
    </S.Wrapper>
  )
}
