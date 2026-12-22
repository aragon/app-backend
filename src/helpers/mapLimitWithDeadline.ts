import { mapLimit } from 'async'

/** What `mapLimitWithDeadline` returns, one entry per item in order: `null` for an item the deadline cut off. */
export interface IDeadlineResult<R> {
  results: Array<{ value: R } | null>
  expired: boolean
}

/**
 * `mapLimit` that stops waiting after `timeoutMs`. Once it passes, no new item is started and the call returns what
 * finished; an item that is still running keeps going in the background and its result is dropped, so the iteratee
 * should leave its own side effects (a cache write, say) complete on their own.
 *
 * An error from the iteratee before the deadline rejects, as with `mapLimit`; one after it is ignored.
 */
export default async function mapLimitWithDeadline<T, R>(
  items: T[],
  limit: number,
  timeoutMs: number,
  iteratee: (item: T) => Promise<R>,
): Promise<IDeadlineResult<R>> {
  const results: Array<{ value: R } | null> = items.map(() => null)
  let expired = false
  let timer: NodeJS.Timeout | undefined
  const deadline = new Promise<void>(resolve => {
    timer = setTimeout(() => {
      expired = true
      resolve()
    }, timeoutMs)
  })

  const work = mapLimit(
    items.map((item, index) => ({ item, index })),
    limit,
    async ({ item, index }: { item: T; index: number }) => {
      if (expired) return
      results[index] = { value: await iteratee(item) }
    },
  )
  // The race stops observing `work` at the deadline, so a late rejection must not go unhandled.
  work.catch(() => undefined)

  try {
    await Promise.race([work, deadline])
  } finally {
    clearTimeout(timer)
  }
  return { results, expired }
}
