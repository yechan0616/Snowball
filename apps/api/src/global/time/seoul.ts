import type { Clock } from './clock'

const seoulDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

export const toSeoulDate = (date: Date) => seoulDate.format(date)

export const todayInSeoul = (clock: Clock) => toSeoulDate(clock.now())
