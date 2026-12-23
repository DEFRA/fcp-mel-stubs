import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

import { generateSpeciesDataset } from './generateSpeciesData.js'
import { recordsToCsv } from './csv.js'

const MAX_VALID_PERCENTAGE = 100

export function readOptions(argv) {
  return argv.reduce(
    (options, argument) => {
      const [name, value] = argument.split('=')

      if (name === '--seed' && value !== undefined) {
        const seed = Number(value)

        if (value.trim() === '' || !Number.isFinite(seed)) {
          throw new Error(
            `Invalid --seed value "${value}": expected a finite number`
          )
        }

        options.seed = seed
      }
      if (name === '--valid') {
        if (value === undefined) {
          throw new Error(
            `Invalid --valid value: expected an integer from 0 to ${MAX_VALID_PERCENTAGE}`
          )
        }

        const valid = Number(value)

        if (
          value.trim() === '' ||
          !Number.isInteger(valid) ||
          valid < 0 ||
          valid > MAX_VALID_PERCENTAGE
        ) {
          throw new Error(
            `Invalid --valid value "${value}": expected an integer from 0 to ${MAX_VALID_PERCENTAGE}`
          )
        }

        if (valid !== MAX_VALID_PERCENTAGE) {
          throw new Error(
            `Only --valid=${MAX_VALID_PERCENTAGE} is supported until invalid data generation is implemented`
          )
        }

        options.valid = valid
      }
      if (name === '--profile') options.profile = value
      if (name === '--output') options.output = value

      return options
    },
    {
      seed: 2025,
      valid: MAX_VALID_PERCENTAGE,
      profile: 'smoke',
      output: 'test-data/species/generated'
    }
  )
}

export async function writeSpeciesDataset(output, options = {}) {
  const outputDirectory = path.resolve(output)
  const dataset = generateSpeciesDataset(options)

  await mkdir(outputDirectory, { recursive: true })
  await Promise.all([
    writeFile(
      path.join(outputDirectory, 'species.csv'),
      recordsToCsv(dataset.records),
      'utf8'
    ),
    writeFile(
      path.join(outputDirectory, 'manifest.json'),
      JSON.stringify(dataset.manifest, null, 2) + '\n',
      'utf8'
    )
  ])

  return {
    dataset,
    outputDirectory
  }
}

export async function runGenerateSpeciesCsv(argv = process.argv.slice(2)) {
  const options = readOptions(argv)
  const result = await writeSpeciesDataset(options.output, {
    seed: options.seed,
    profile: options.profile,
    validPercentage: options.valid
  })

  console.log(
    `Generated ${result.dataset.records.length} Species records in ${result.outputDirectory}`
  )

  return result
}

const isDirectExecution =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (isDirectExecution) {
  await runGenerateSpeciesCsv()
}
