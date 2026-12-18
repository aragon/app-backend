import mapLimitWithDeadline from '@helpers/mapLimitWithDeadline'
import { expect } from 'chai'

describe('Helper: mapLimitWithDeadline', () => {
  it('returns every result in order when all finish before the deadline', async () => {
    const { results, expired } = await mapLimitWithDeadline([1, 2, 3], 2, 1000, async n => n * 2)

    expect(expired).to.equal(false)
    expect(results).to.deep.equal([{ value: 2 }, { value: 4 }, { value: 6 }])
  })

  it('keeps the position of duplicate items', async () => {
    const { results } = await mapLimitWithDeadline([1, 1], 1, 1000, async n => n)

    expect(results).to.deep.equal([{ value: 1 }, { value: 1 }])
  })

  it('returns at the deadline with null for what did not finish and starts nothing new', async () => {
    const started: number[] = []
    const { results, expired } = await mapLimitWithDeadline([1, 2, 3], 1, 20, async n => {
      started.push(n)
      return n === 2 ? new Promise<number>(resolve => setTimeout(() => resolve(n), 40)) : n
    })

    expect(expired).to.equal(true)
    expect(results).to.deep.equal([{ value: 1 }, null, null])

    // Item 2 frees the only slot after the deadline: item 3 must still not start.
    await new Promise(resolve => setTimeout(resolve, 40))
    expect(started).to.deep.equal([1, 2])
  })

  it('rejects when an item fails before the deadline', async () => {
    let error: unknown
    await mapLimitWithDeadline([1], 1, 1000, async () => {
      throw new Error('boom')
    }).catch(e => (error = e))

    expect((error as Error).message).to.equal('boom')
  })
})
