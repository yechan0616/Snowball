import { Clock } from 'global/time/clock'

const START = '2026-12-09T01:00:00.000Z'

export class MutableClock extends Clock {
  private current = new Date(START).getTime()

  now() {
    return new Date(this.current)
  }

  advance(ms: number) {
    this.current += ms
  }

  set(iso: string) {
    this.current = new Date(iso).getTime()
  }

  reset() {
    this.set(START)
  }
}
