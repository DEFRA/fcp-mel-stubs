import process from 'node:process'

import {
  SPECIES_FIELD_CATALOGUE_VERSION,
  SPECIES_EXTENT_FIELDS,
  SPECIES_PICKLISTS
} from './catalogue.js'
import { createSpeciesFaker } from './plantSpeciesFaker.js'

const REQUIRED_TEXT_FIELDS = [
  'Unique_Indicator_Ref',
  'project_stage',
  'Criteria',
  'Habitat_Level_3_NonStandard',
  'Spatial_ID',
  'Treatment',
  'Species_Aggregate_Name',
  'Species_Scientific_Name',
  'Species_Common_Name',
  'Survey_Date',
  'Temporal_Unit',
  'Statistical_Unit',
  'Species_Measurement_Unit'
]

const FIELD_PICKLISTS = {
  project_stage: SPECIES_PICKLISTS.projectStages,
  Criteria: SPECIES_PICKLISTS.criteria,
  Habitat_Level_3_NonStandard: SPECIES_PICKLISTS.habitats,
  Treatment: SPECIES_PICKLISTS.treatments,
  Species_Aggregate_Name: SPECIES_PICKLISTS.aggregateNames,
  Temporal_Unit: SPECIES_PICKLISTS.temporalUnits,
  Statistical_Unit: SPECIES_PICKLISTS.statisticalUnits,
  Species_Measurement_Unit: SPECIES_PICKLISTS.measurementUnits
}

const FIELD_MAX_LENGTHS = {
  Project_Comments: 256,
  Sample_ID: 50,
  Spatial_Aggregate_Description: 50,
  Treatment: 50
}

const PROFILES = {
  smoke: 10,
  regression: 100,
  volume: 1000
}

function toUkDate(date) {
  const day = String(date.getUTCDate()).padStart(2, '0')
  const month = String(date.getUTCMonth() + 1).padStart(2, '0')
  return `${day}/${month}/${date.getUTCFullYear()}`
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

function validateBaselineRecord(record, reportingDeadline, today = new Date()) {
  for (const field of REQUIRED_TEXT_FIELDS) {
    if (typeof record[field] !== 'string' || record[field].trim() === '') {
      throw new Error(`Generated Species record has an empty ${field}`)
    }
  }

  for (const [field, values] of Object.entries(FIELD_PICKLISTS)) {
    if (!values.includes(record[field])) {
      throw new Error(
        `Generated Species record has invalid ${field}: ${record[field]}`
      )
    }
  }

  if (/^(?:tbc|n\/a)$/iu.test(String(record.Spatial_ID).trim())) {
    throw new Error('Generated Species record has an excluded Spatial_ID')
  }

  for (const field of SPECIES_EXTENT_FIELDS) {
    const value = record[field]
    if (
      typeof value !== 'number' ||
      !Number.isFinite(value) ||
      value < 0 ||
      Number(value.toFixed(2)) !== value
    ) {
      throw new Error(`Generated Species record has invalid ${field}: ${value}`)
    }
  }

  const ukDatePattern = /^(0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/u
  const parseUkDate = (value) => {
    if (!ukDatePattern.test(value)) return null
    const [day, month, year] = value.split('/').map(Number)
    const date = new Date(Date.UTC(year, month - 1, day))
    return date.getUTCDate() === day &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCFullYear() === year
      ? date
      : null
  }
  const surveyDate = parseUkDate(record.Survey_Date)
  const deadlineDate = parseUkDate(record.PDP_Reporting_Deadline)
  const earliestSurveyDate = monthsBefore(reportingDeadline, 24)

  if (
    !surveyDate ||
    !deadlineDate ||
    surveyDate > today ||
    surveyDate < earliestSurveyDate ||
    surveyDate > deadlineDate
  ) {
    throw new Error('Generated Species record has an invalid Survey_Date')
  }

  for (const [field, maxLength] of Object.entries(FIELD_MAX_LENGTHS)) {
    if (String(record[field]).length > maxLength) {
      throw new Error('Generated Species record exceeds an allowed text length')
    }
  }

  if (record.project_ID === '' || record.Spatial_ID.trim() === '') {
    throw new Error(
      'Generated Species record has an empty project_ID or Spatial_ID'
    )
  }
}

function makeBaselineRecord(faker, index, deadline, projectId) {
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
          Temporal_Unit: faker.helpers.arrayElement(
            SPECIES_PICKLISTS.temporalUnits
          ),
          Statistical_Unit: faker.helpers.arrayElement(
            SPECIES_PICKLISTS.statisticalUnits
          )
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
  const record = {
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
    Treatment: faker.helpers.arrayElement(SPECIES_PICKLISTS.treatments),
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

  validateBaselineRecord(record, deadline)
  return record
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
  validPercentage = 100,
  includeNegativeCases = false,
  reportingDeadline = new Date('2025-10-01T00:00:00Z')
} = {}) {
  if (validPercentage !== 100) {
    throw new Error(
      'Only --valid=100 is supported until invalid data generation is implemented'
    )
  }
  if (includeNegativeCases) {
    throw new Error('Cannot include negative cases when validPercentage is 100')
  }

  if (!(profile in PROFILES)) {
    throw new Error(
      `Unknown profile "${profile}". Use ${Object.keys(PROFILES).join(', ')}`
    )
  }

  const faker = createSpeciesFaker(seed)
  const projectId = faker.number.int({ min: 100000, max: 999999 })
  const records = []
  const scenarios = []

  for (let index = 0; index < PROFILES[profile]; index += 1) {
    const record = makeBaselineRecord(
      faker,
      index,
      reportingDeadline,
      projectId
    )
    records.push(record)
    scenarios.push({
      scenarioId: `species-baseline-${index + 1}`,
      ruleIds: [],
      expectedOutcome: 'pass'
    })
  }

  return {
    records,
    manifest: {
      seed,
      profile,
      validPercentage,
      fakerVersion: '10.6.0',
      nodeVersion: process.version,
      fieldCatalogueVersion: SPECIES_FIELD_CATALOGUE_VERSION,
      generatedAt: new Date().toISOString(),
      scenarios
    }
  }
}
