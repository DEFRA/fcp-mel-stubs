import { mkdtemp, readFile, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

import {
  readOptions,
  runGenerateSpeciesCsv,
  writeSpeciesDataset
} from './generateSpeciesCsv.js'

describe('#generateSpeciesCsv', () => {
  let outputDirectory

  beforeEach(async () => {
    outputDirectory = await mkdtemp(path.join(os.tmpdir(), 'fcp-mel-species-'))
  })

  afterEach(async () => {
    await rm(outputDirectory, { recursive: true, force: true })
  })

  test('readOptions returns defaults', () => {
    expect(readOptions([])).toEqual({
      seed: 2025,
      profile: 'smoke',
      output: 'test-data/species/generated'
    })
  })

  test('readOptions parses seed, profile and output arguments', () => {
    expect(
      readOptions([
        '--seed=123',
        '--profile=regression',
        '--output=/tmp/species'
      ])
    ).toEqual({
      seed: 123,
      profile: 'regression',
      output: '/tmp/species'
    })
  })

  test('readOptions ignores a missing seed value', () => {
    expect(readOptions(['--seed']).seed).toBe(2025)
  })

  test('writeSpeciesDataset creates CSV and manifest files', async () => {
    const result = await writeSpeciesDataset(outputDirectory, {
      seed: 123,
      profile: 'smoke'
    })

    const csv = await readFile(
      path.join(outputDirectory, 'species.csv'),
      'utf8'
    )
    const manifest = JSON.parse(
      await readFile(path.join(outputDirectory, 'manifest.json'), 'utf8')
    )

    expect(result.dataset.records).toHaveLength(14)
    expect(csv.split('\n')[0]).toContain('project_ID')
    expect(manifest.seed).toBe(123)
    expect(manifest.profile).toBe('smoke')
    expect(result.outputDirectory).toBe(path.resolve(outputDirectory))
  })

  test('runGenerateSpeciesCsv writes output and reports the record count', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})

    const result = await runGenerateSpeciesCsv([
      '--seed=456',
      '--profile=smoke',
      `--output=${outputDirectory}`
    ])

    expect(result.dataset.records).toHaveLength(14)
    expect(log).toHaveBeenCalledWith(
      expect.stringContaining(
        `Generated 14 Species records in ${path.resolve(outputDirectory)}`
      )
    )

    log.mockRestore()
  })
})
