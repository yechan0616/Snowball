'use client'

import * as S from './tabs.styled'

type TabsProps<T extends string> = {
  label: string
  options: readonly { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
}

export function Tabs<T extends string>({ label, options, value, onChange }: TabsProps<T>) {
  return (
    <S.List role='tablist' aria-label={label}>
      {options.map((option) => (
        <S.Tab
          key={option.value}
          type='button'
          role='tab'
          aria-selected={option.value === value}
          $isActive={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </S.Tab>
      ))}
    </S.List>
  )
}
