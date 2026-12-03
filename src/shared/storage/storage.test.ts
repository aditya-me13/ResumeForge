import 'fake-indexeddb/auto'
import { createStore } from 'idb-keyval'
import { describe, expect, it, vi } from 'vitest'
import { createIndexedDbAdapter, createMemoryAdapter, requestPersistentStorage } from '.'

describe('createIndexedDbAdapter', () => {
  it('saves, loads and clears data', async () => {
    const adapter = createIndexedDbAdapter(createStore('test-db', 'test-store'))
    expect(await adapter.load()).toBeUndefined()

    await adapter.save({ hello: 'world' })
    expect(await adapter.load()).toEqual({ hello: 'world' })

    await adapter.clear()
    expect(await adapter.load()).toBeUndefined()
  })
})

describe('createMemoryAdapter', () => {
  it('isolates stored data from later mutation and counts saves', async () => {
    const value = { list: [1] }
    const adapter = createMemoryAdapter()
    await adapter.save(value)
    value.list.push(2)

    expect(await adapter.load()).toEqual({ list: [1] })
    expect(adapter.saves).toBe(1)
  })
})

describe('requestPersistentStorage', () => {
  it('reports unsupported when the Storage API is missing', async () => {
    expect(await requestPersistentStorage(undefined)).toBe('unsupported')
  })

  it('skips the request when storage is already persisted', async () => {
    const persist = vi.fn<() => Promise<boolean>>()
    const status = await requestPersistentStorage({
      persisted: () => Promise.resolve(true),
      persist,
    })
    expect(status).toBe('persisted')
    expect(persist).not.toHaveBeenCalled()
  })

  it.each([
    [true, 'persisted'],
    [false, 'best-effort'],
  ] as const)('maps a persist() answer of %s to %s', async (granted, expected) => {
    const status = await requestPersistentStorage({
      persisted: () => Promise.resolve(false),
      persist: () => Promise.resolve(granted),
    })
    expect(status).toBe(expected)
  })

  it('treats a failing request as best-effort', async () => {
    const status = await requestPersistentStorage({
      persisted: () => Promise.reject(new Error('denied')),
      persist: () => Promise.resolve(true),
    })
    expect(status).toBe('best-effort')
  })
})
