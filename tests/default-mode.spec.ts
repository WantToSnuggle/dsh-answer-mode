import { describe, expect, it } from 'vitest'
import {
  ANSWER_MODE_IDS,
  DEFAULT_ANSWER_MODE,
  formatAnswerMode,
  methodSeed,
  parseAnswerMode,
  styleSeed,
} from '../src/default-mode'

describe('answer mode tokens', () => {
  it('starts the list on the plain default and covers both axes', () => {
    expect(ANSWER_MODE_IDS[0]).toBe(DEFAULT_ANSWER_MODE)
    expect(DEFAULT_ANSWER_MODE).toBe('style:default')
    expect(ANSWER_MODE_IDS).toContain('style:eli5')
    expect(ANSWER_MODE_IDS).toContain('style:terse')
    expect(ANSWER_MODE_IDS).toContain('style:evidence')
    expect(ANSWER_MODE_IDS).toContain('method:feynman')
    expect(ANSWER_MODE_IDS).toContain('method:red-team')
    // "off"/"default" style ids and the method's own off are not modes.
    expect(ANSWER_MODE_IDS).not.toContain('style:adhd')
    expect(ANSWER_MODE_IDS).not.toContain('method:off')
  })

  it('round-trips every listed token and rejects anything else', () => {
    for (const id of ANSWER_MODE_IDS) {
      const mode = parseAnswerMode(id)
      expect(mode).toBeDefined()
      expect(formatAnswerMode(mode!.kind, mode!.value)).toBe(id)
    }
    expect(parseAnswerMode('style:bogus')).toBeUndefined()
    expect(parseAnswerMode('bogus:eli5')).toBeUndefined()
    expect(parseAnswerMode('eli5')).toBeUndefined()
    expect(parseAnswerMode(':eli5')).toBeUndefined()
  })
})

describe('fold seeds', () => {
  it('seeds each axis from the matching half of the token', () => {
    expect(styleSeed('style:eli5')).toEqual({ current: 'eli5', pending: null })
    expect(methodSeed('style:eli5')).toEqual({ current: 'off', pending: null })
    expect(methodSeed('method:feynman')).toEqual({ current: 'feynman', pending: null })
    expect(styleSeed('method:feynman')).toEqual({ current: 'default', pending: null })
  })

  it('seeds the new styles and the red-team method', () => {
    expect(styleSeed('style:terse')).toEqual({ current: 'terse', pending: null })
    expect(styleSeed('style:evidence')).toEqual({ current: 'evidence', pending: null })
    expect(methodSeed('style:terse')).toEqual({ current: 'off', pending: null })
    expect(methodSeed('method:red-team')).toEqual({ current: 'red-team', pending: null })
    expect(styleSeed('method:red-team')).toEqual({ current: 'default', pending: null })
  })

  it('falls back to the built-in empty state for the plain default', () => {
    expect(styleSeed(DEFAULT_ANSWER_MODE)).toEqual({ current: 'default', pending: null })
    expect(styleSeed('nonsense')).toEqual({ current: 'default', pending: null })
    expect(methodSeed('nonsense')).toEqual({ current: 'off', pending: null })
  })
})
