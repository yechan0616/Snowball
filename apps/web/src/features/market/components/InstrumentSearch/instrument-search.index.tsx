'use client'

import { useId, useState } from 'react'

import type { Market } from '@snowball/calc'
import type { Instrument } from '@snowball/contracts'

import { useInstrumentSearch } from 'features/market/api/use-instrument-search'
import { marketMessages as m } from 'features/market/lib/messages'
import { useDebouncedValue } from 'shared/hooks/use-debounced-value'
import { Button } from 'shared/ui/Button/button.index'

import * as S from './instrument-search.styled'

const SEARCH_DELAY_MS = 200

type InstrumentSearchProps = {
  id: string
  market: Market
  selected: Instrument | null
  onSelect: (instrument: Instrument | null) => void
}

export function InstrumentSearch({ id, market, selected, onSelect }: InstrumentSearchProps) {
  const listId = useId()
  const [query, setQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const debounced = useDebouncedValue(query, SEARCH_DELAY_MS)
  const search = useInstrumentSearch(market, debounced)
  const results = search.data ?? []

  if (selected) {
    return (
      <S.Selected>
        <S.SelectedText>
          <S.Name>{selected.name}</S.Name>
          <S.Meta>
            {selected.symbol} · {selected.exchange}
          </S.Meta>
        </S.SelectedText>
        <Button
          variant='ghost'
          size='sm'
          aria-label={m.search.clear}
          onClick={() => onSelect(null)}
        >
          {m.search.change}
        </Button>
      </S.Selected>
    )
  }

  const choose = (instrument: Instrument | undefined) => {
    if (!instrument) return
    onSelect(instrument)
    setQuery('')
    setIsOpen(false)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setIsOpen(true)
      setActiveIndex((index) => Math.min(index + 1, results.length - 1))
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((index) => Math.max(index - 1, 0))
    }
    if (event.key === 'Enter' && isOpen) {
      event.preventDefault()
      choose(results[activeIndex])
    }
    if (event.key === 'Escape') setIsOpen(false)
  }

  const showList = isOpen && query.trim().length > 0
  const activeId = results[activeIndex] ? `${listId}-${activeIndex}` : undefined

  return (
    <S.Wrapper>
      <S.Input
        id={id}
        role='combobox'
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete='list'
        aria-activedescendant={showList ? activeId : undefined}
        autoComplete='off'
        value={query}
        placeholder={m.search.placeholder[market]}
        onChange={(event) => {
          setQuery(event.target.value)
          setActiveIndex(0)
          setIsOpen(true)
        }}
        onFocus={() => setIsOpen(true)}
        onBlur={() => setIsOpen(false)}
        onKeyDown={handleKeyDown}
      />
      {showList && (
        <S.List id={listId} role='listbox'>
          {search.isError && <S.Status>{m.search.failed}</S.Status>}
          {search.isFetching && results.length === 0 && <S.Status>{m.search.loading}</S.Status>}
          {search.isSuccess && !search.isFetching && results.length === 0 && (
            <S.Status>{m.search.empty}</S.Status>
          )}
          {results.map((instrument, index) => (
            <S.Option
              key={`${instrument.market}:${instrument.symbol}`}
              id={`${listId}-${index}`}
              role='option'
              aria-selected={index === activeIndex}
              $isActive={index === activeIndex}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(instrument)}
              onMouseEnter={() => setActiveIndex(index)}
            >
              <S.Name>{instrument.name}</S.Name>
              <S.Meta>
                {instrument.symbol} · {instrument.exchange}
              </S.Meta>
            </S.Option>
          ))}
        </S.List>
      )}
    </S.Wrapper>
  )
}
