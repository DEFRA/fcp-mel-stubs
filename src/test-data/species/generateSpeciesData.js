import process from 'node:process'

import { SPECIES_FIELD_CATALOGUE_VERSION } from './catalogue.js'
import { createSpeciesFaker } from './plantSpeciesFaker.js'

const PROFILES = {
  smoke: 10,
  regression: 100,
  volume: 1000
}

function toUkDate(date) {
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${day}/${month}/${date.getFullYear()}`
}

function monthsBefore(date, months) {
  const result = new Date(date)
  result.setUTCMonth(result.getUTCMonth() - months)
  return result
}

function generateExtent(faker) {
  const hundredths = faker.number.int({ min: 0, max: 25000 })
  return hundredths / 100
}

function roundToTwoDecimalPlaces(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

function makeBaselineRecord(faker, index, deadline) {
  const useAnimal = faker.datatype.boolean()
  const species = useAnimal
    ? faker.mel.species.animal.record()
    : (() => {
        const plant = faker.mel.species.plant.record()
        return {
          Habitat_Level_3_NonStandard: plant.habitat,
          Species_Aggregate_Name: plant.aggregateName,
          Species_Scientific_Name: plant.scientificName,
          Species_Common_Name: plant.commonName,
          Species_Measurement_Unit: plant.measurementUnit,
          Temporal_Unit: faker.helpers.arrayElement([
            'Summer',
            'Winter',
            'Spring',
            'Autumn'
          ]),
          Statistical_Unit: faker.helpers.arrayElement(['Min', 'Max', 'Total'])
        }
      })()
  const surveyDate = faker.date.between({
    from: monthsBefore(deadline, 24),
    to: deadline
  })
  const initialExtent = generateExtent(faker)
  const year5 = initialExtent
  const year15 = roundToTwoDecimalPlaces(year5 + generateExtent(faker) / 10)
  const year25 = roundToTwoDecimalPlaces(year15 + generateExtent(faker) / 10)
  const projectId = faker.number.int({ min: 100000, max: 999999 })

  return {
    project_ID: projectId,
    Unique_Indicator_Ref: `SPE${faker.number.int({ min: 1, max: 999 }).toString().padStart(3, '0')}`,
    project_stage: 'PDP',
    PDP_Reporting_Deadline: toUkDate(deadline),
    Criteria: 'Species',
    Habitat_Level_3_NonStandard: species.Habitat_Level_3_NonStandard,
    Spatial_ID:
      faker.string.alpha({ length: 2, casing: 'upper' }) +
      faker.number.int({ min: 1, max: 99 }),
    Sample_ID: index % 3 === 0 ? 'N/A' : faker.number.int({ min: 1, max: 999 }),
    Spatial_Aggregate_Description: '',
    Treatment: faker.helpers.arrayElement(['Intervention', 'Control']),
    Species_Aggregate_Name: species.Species_Aggregate_Name,
    Species_Scientific_Name: species.Species_Scientific_Name,
    Species_Common_Name: species.Species_Common_Name,
    Survey_Date: toUkDate(surveyDate),
    Temporal_Unit: species.Temporal_Unit,
    Statistical_Unit: species.Statistical_Unit,
    Species_Measurement_Unit: species.Species_Measurement_Unit,
    Extent: initialExtent,
    Extent_Year_5: year5,
    Extent_Year_15: year15,
    Extent_Year_25: year25,
    Project_Comments: ''
  }
}

export const NEGATIVE_MUTATIONS = {
  missingExtent: {
    ruleId: 'SPECIES-EXTENT-REQUIRED',
    apply(record) {
      record.Extent = ''
    }
  },
  negativeExtent: {
    ruleId: 'SPECIES-EXTENT-NONNEGATIVE',
    apply(record) {
      record.Extent = -1
    }
  },
  spatialIdTbc: {
    ruleId: 'SPECIES-SPATIAL-ID-NOT-TBC',
    apply(record) {
      record.Spatial_ID = 'TBC'
    }
  },
  commentTooLong: {
    ruleId: 'SPECIES-PROJECT-COMMENTS-MAX-LENGTH',
    apply(record) {
      record.Project_Comments = 'x'.repeat(257)
    }
  }
}

export function generateSpeciesDataset({
  seed = 2025,
  profile = 'smoke',
  includeNegativeCases = true,
  reportingDeadline = new Date('2025-10-01T00:00:00Z')
} = {}) {
  if (!(profile in PROFILES)) {
    throw new Error(
      `Unknown profile "${profile}". Use ${Object.keys(PROFILES).join(', ')}`
    )
  }

  const faker = createSpeciesFaker(seed)
  const records = []
  const scenarios = []

  for (let index = 0; index < PROFILES[profile]; index += 1) {
    const record = makeBaselineRecord(faker, index, reportingDeadline)
    records.push(record)
    scenarios.push({
      scenarioId: `species-baseline-${index + 1}`,
      ruleIds: [],
      expectedOutcome: 'pass'
    })
  }

  if (includeNegativeCases) {
    const mutations = Object.entries(NEGATIVE_MUTATIONS)

    mutations.forEach(([scenarioName, mutation], index) => {
      const record = makeBaselineRecord(faker, index, reportingDeadline)
      mutation.apply(record)
      records.push(record)
      scenarios.push({
        scenarioId: `species-${scenarioName}`,
        ruleIds: [mutation.ruleId],
        expectedOutcome: 'fail'
      })
    })
  }

  return {
    records,
    manifest: {
      seed,
      profile,
      fakerVersion: '10.6.0',
      nodeVersion: process.version,
      fieldCatalogueVersion: SPECIES_FIELD_CATALOGUE_VERSION,
      generatedAt: new Date().toISOString(),
      scenarios
    }
  }
}
