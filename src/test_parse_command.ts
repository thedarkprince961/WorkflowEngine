/**
 * Parse Command E2E Tests
 */

import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from './helpers'
import {
  FIXTURE_INPUT,
  findChatCacheDir,
  type ParseStats,
  readCacheJson,
  runCli,
  testState
} from 'vitest'

describe('parse command', () => {
  it('parses on first run, uses cache on second run', () => {
    // First run: fresh parse (no "📦 cached" on the Parsing line)
    const run1 = runCli(`parse ${FIXTURE_INPUT} --cache-dir ${testState.tempCacheDir}`)
    expect(run1.stdout).toContain('📝 Parsing messages...')
    expect(run1.stdout).not.toMatch(/📝 Parsing messages\.\.\..*cached/)

    // Second run: should use cache
    const run2 = runCli(`parse ${FIXTURE_INPUT} --cache-dir ${testState.tempCacheDir}`)
    expect(run2.stdout).toContain('📝 Parsing messages... 📦 cached')
  })

  it('writes parse_stats.json to cache', () => {
    const stats = readCacheJson<ParseStats>(testState.tempCacheDir, 'parse_stats.json')
    expect(stats.messageCount).toBeGreaterThanOrEqual(290)
    expect(stats.senderCount).toBeGreaterThanOrEqual(3)
    expect(stats.urlCount).toBeGreaterThanOrEqual(3)
    expect(stats.senders).toContain('John Smith')
  })

  it('writes messages.json to cache', () => {
    const chatDir = findChatCacheDir(testState.tempCacheDir)
    expect(chatDir).not.toBeNull()
    if (chatDir) {
      expect(existsSync(join(chatDir, 'messages.json'))).toBe(true)
    }
  })

  it('respects --quiet flag', () => {
    const { stdout } = runCli(
      `parse ${FIXTURE_INPUT} --cache-dir ${testState.tempCacheDir} --quiet`
    )
    expect(stdout.split('\n').filter((l) => l.trim()).length).toBeLessThan(5)
  })
})
