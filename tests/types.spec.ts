import { describe, expect, it } from 'vitest'
import { CONVERSATION_METHOD_IDS, CONVERSATION_METHODS } from '../src/methods'
import { OUTPUT_STYLE_IDS, OUTPUT_STYLES } from '../src/styles'
import {
  conversationMethodViewSchema,
  methodFoldStateSchema,
  outputStyleViewSchema,
  styleFoldStateSchema,
} from '../src/types'

describe('projection wire schemas', () => {
  it('accepts every catalogued style id in the view', () => {
    const view = {
      options: OUTPUT_STYLE_IDS.map(id => ({
        value: id,
        name: OUTPUT_STYLES[id].name,
        description: OUTPUT_STYLES[id].description,
      })),
      current: 'terse',
      defaultMode: 'style:evidence',
    }
    expect(outputStyleViewSchema.parse(view).current).toBe('terse')
    expect(outputStyleViewSchema.parse({ ...view, current: 'evidence' }).current).toBe('evidence')
    expect(() => outputStyleViewSchema.parse({ ...view, current: 'bogus' })).toThrow()
  })

  it('parks a terse or evidence switch in the persisted fold state', () => {
    for (const id of ['terse', 'evidence'] as const) {
      const parked = { current: 'default', pending: { commandId: 'c1', target: id } }
      expect(styleFoldStateSchema.parse(parked)).toEqual(parked)
      expect(styleFoldStateSchema.parse({ current: id, pending: null })).toEqual({ current: id, pending: null })
    }
    expect(() => styleFoldStateSchema.parse({ current: 'bogus', pending: null })).toThrow()
  })

  it('accepts every catalogued method id in the view and the fold state', () => {
    const view = {
      options: CONVERSATION_METHOD_IDS.map(id => ({
        value: id,
        name: CONVERSATION_METHODS[id].name,
        description: CONVERSATION_METHODS[id].description,
      })),
      current: 'red-team',
    }
    expect(conversationMethodViewSchema.parse(view).current).toBe('red-team')
    const parked = { current: 'off', pending: { commandId: 'm1', target: 'red-team' } }
    expect(methodFoldStateSchema.parse(parked)).toEqual(parked)
    expect(() => methodFoldStateSchema.parse({ current: 'bogus', pending: null })).toThrow()
  })
})
