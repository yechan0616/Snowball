import type { Clock } from 'global/time/clock'

type Entry<V> = {
  value: V
  storedAt: number
}

export class TtlCache<K, V> {
  private readonly entries = new Map<K, Entry<V>>()
  private readonly pending = new Map<K, Promise<V>>()

  constructor(
    private readonly clock: Clock,
    private readonly ttlMs: number,
  ) {}

  get(key: K) {
    const entry = this.entries.get(key)
    if (!entry || this.ageOf(entry) >= this.ttlMs) return undefined
    return entry.value
  }

  getStale(key: K, graceMs: number) {
    const entry = this.entries.get(key)
    if (!entry || this.ageOf(entry) >= this.ttlMs + graceMs) return undefined
    return entry.value
  }

  getOrLoad(key: K, load: () => Promise<V>) {
    const cached = this.get(key)
    if (cached !== undefined) return Promise.resolve(cached)
    return this.reload(key, load)
  }

  reload(key: K, load: () => Promise<V>) {
    const running = this.pending.get(key)
    if (running) return running

    const loading = load()
      .then((value) => {
        this.entries.set(key, { value, storedAt: this.clock.now().getTime() })
        return value
      })
      .finally(() => this.pending.delete(key))
    this.pending.set(key, loading)
    return loading
  }

  delete(key: K) {
    this.entries.delete(key)
  }

  clear() {
    this.entries.clear()
  }

  private ageOf(entry: Entry<V>) {
    return this.clock.now().getTime() - entry.storedAt
  }
}
