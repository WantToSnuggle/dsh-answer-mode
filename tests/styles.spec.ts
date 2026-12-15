import { describe, expect, it } from 'vitest'
import {
  I_HAVE_ADHD_PROMPT,
  I_HAVE_ADHD_SOURCE_REVISION,
  I_HAVE_ADHD_SOURCE_URL,
} from '../src/i-have-adhd'
import { OUTPUT_STYLES } from '../src/styles'

describe('I Have ADHD adaptation', () => {
  it('uses the adapted upstream prompt for the ADHD-friendly style', () => {
    expect(OUTPUT_STYLES['adhd-friendly'].prompt).toBe(I_HAVE_ADHD_PROMPT)
    expect(OUTPUT_STYLES['adhd-friendly'].name).toBe('Start doing')
    expect(OUTPUT_STYLES['adhd-friendly'].description).toBe('Turn the task into one clear next step I can do now.')
  })

  it('retains all ten canonical behavioral rules', () => {
    const ruleHeadings = [
      'Lead with the next action',
      'Number multi-step tasks',
      'End with one concrete next action',
      'Suppress tangents',
      'Restate state every turn',
      'Give specific time estimates',
      'Make completed work visible',
      'Matter-of-fact tone for errors',
      'Cap lists at 5 items',
      'No preamble, no recap, no closing pleasantries',
    ]

    for (const [index, heading] of ruleHeadings.entries()) {
      expect(I_HAVE_ADHD_PROMPT).toContain(`### ${index + 1}. ${heading}`)
    }
  })

  it('leaves activation to DSH and cannot switch the agent operating mode', () => {
    expect(I_HAVE_ADHD_PROMPT).not.toContain('stop adhd mode')
    expect(I_HAVE_ADHD_PROMPT).not.toContain('normal mode')
    expect(I_HAVE_ADHD_PROMPT).toContain('Do not enter or leave an agent operating mode')
  })

  it('pins its provenance', () => {
    expect(I_HAVE_ADHD_SOURCE_URL).toBe('https://github.com/ayghri/i-have-adhd')
    expect(I_HAVE_ADHD_SOURCE_REVISION).toMatch(/^[0-9a-f]{40}$/)
  })
})

describe('terse and evidence styles', () => {
  it('keeps terse result-first, capped, and verbatim for technical text', () => {
    const prompt = OUTPUT_STYLES.terse.prompt
    expect(prompt).toContain('in the first sentence')
    expect(prompt).toContain('at most five bullet points')
    expect(prompt).toContain('Delete preamble, restatement of the question, and closing pleasantries')
    expect(prompt).toContain('Keep code, commands, file paths, identifiers, and error messages exactly as they are')
    expect(prompt).toContain('Expand only when the user asks a follow-up')
  })

  it('makes evidence label its basis without calling extra tools', () => {
    const prompt = OUTPUT_STYLES.evidence.prompt
    expect(prompt).toContain('file:line')
    expect(prompt).toContain('command output')
    expect(prompt).toContain('the user\'s own words')
    expect(prompt).toContain('inference')
    expect(prompt).toContain('unverified')
    expect(prompt).toContain('Do not call extra tools just to produce a label')
  })

  it('leaves activation, persistence, and agent modes to DSH', () => {
    for (const id of ['terse', 'evidence'] as const) {
      expect(OUTPUT_STYLES[id].prompt).not.toContain('/style')
      expect(OUTPUT_STYLES[id].prompt).not.toContain('plan mode')
      expect(OUTPUT_STYLES[id].prompt).not.toContain('normal mode')
    }
  })
})
