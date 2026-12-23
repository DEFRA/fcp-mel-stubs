import process from 'node:process'

import {
  SPECIES_FIELD_CATALOGUE_VERSION,
  SPECIES_EXTENT_FIELDS,
  SPECIES_PICKLISTS,
  PLANT_SPECIES
} from './catalogue.js'
import { ANIMAL_SPECIES } from './animalSpeciesCatalogue.js'
import { createSpeciesFaker } from './plantSpeciesFaker.js'

const REQUIRED_TEXT_FIELDS = [
  'Unique_Indicator_Ref',
  'project_stage',
  'Criteria',
  'Habitat_Level_3_NonStandard',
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

const SPECIES_NAME_PAIRS = new Set(
  [...PLANT_SPECIES, ...Object.values(ANIMAL_SPECIES).flat()].map(
    ({ scientificName, commonName }) => `${scientificName}\u0000${commonName}`
  )
)

const OPTIONAL_PICKLIST_FIELDS = new Set(['Treatment'])
const EXCLUDED_SPATIAL_IDS = new Set([
  'tbc',
  'tbd',
  'tobeconfirmed',
  'na',
  'notapplicable',
  'notavailable'
])

const PROFILES = {
  smoke: 10,
  regression: 100,
  volume: 1000
}

export const MAX_VALID_PERCENTAGE = 100

function toUkDate(date) {
  const day = String(date.getUTCDate()).padStart(2, '0')
  const month = String(date.getUTCMonth() + 1).padStart(2, '0')
  return `${day}/${month}/${date.getUTCFullYear()}`
}

function monthsBefore(date, months) {
  const monthIndex = date.getUTCMonth() - months
  const lastDayOfMonth = new Date(
    Date.UTC(date.getUTCFullYear(), monthIndex + 1, 0)
  ).getUTCDate()

  return new Date(
    Date.UTC(
      date.getUTCFullYear(),
      monthIndex,
      Math.min(date.getUTCDate(), lastDayOfMonth)
    )
  )
}

function generateExtent(faker) {
  const hundredths = faker.number.int({ min: 0, max: 25000 })
  return hundredths / 100
}

function roundToTwoDecimalPlaces(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

function parseUkDate(value) {
  if (typeof value !== 'string') return null
  const normalizedValue = value.trim()
  const pattern = /^(0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/u

  if (!pattern.test(normalizedValue)) return null
  const [day, month, year] = normalizedValue.split('/').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))

  return date.getUTCDate() === day &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCFullYear() === year
    ? date
    : null
}

function isNonBlankTextOrNumber(value) {
  return (
    (typeof value === 'string' && value.trim() !== '') ||
    (typeof value === 'number' && Number.isFinite(value))
  )
}

function parseExtent(value) {
  if (typeof value === 'number') {
    return Number.isFinite(value) && Number(value.toFixed(2)) === value
      ? value
      : null
  }

  if (typeof value !== 'string') return null
  const normalizedValue = value.trim()

  if (!/^\d+(?:\.\d{1,2})?$/u.test(normalizedValue)) return null
  return Number(normalizedValue)
}

export function validateBaselineRecord(record, today = new Date()) {
  for (const field of REQUIRED_TEXT_FIELDS) {
    if (typeof record[field] !== 'string' || record[field].trim() === '') {
      throw new Error(`Generated Species record has an empty ${field}`)
    }
  }

  for (const field of ['project_ID', 'Spatial_ID']) {
    if (!isNonBlankTextOrNumber(record[field])) {
      throw new Error(`Generated Species record has an empty ${field}`)
    }
  }

  for (const [field, values] of Object.entries(FIELD_PICKLISTS)) {
    const value = record[field]
    const normalizedValue = typeof value === 'string' ? value.trim() : value

    if (
      OPTIONAL_PICKLIST_FIELDS.has(field) &&
      (normalizedValue === '' || normalizedValue == null)
    ) {
      continue
    }

    if (
      typeof normalizedValue !== 'string' ||
      !values.includes(normalizedValue)
    ) {
      throw new Error(`Generated Species record has invalid ${field}: ${value}`)
    }
  }

  const normalizedSpatialId = String(record.Spatial_ID)
    .trim()
    .toLowerCase()
    .replace(/[\s./_-]/gu, '')

  if (EXCLUDED_SPATIAL_IDS.has(normalizedSpatialId)) {
    throw new Error('Generated Species record has an excluded Spatial_ID')
  }

  const speciesNamePair = `${record.Species_Scientific_Name.trim()}\u0000${record.Species_Common_Name.trim()}`
  if (!SPECIES_NAME_PAIRS.has(speciesNamePair)) {
    throw new Error('Generated Species record has an unknown species name pair')
  }

  for (const field of SPECIES_EXTENT_FIELDS) {
    const value = parseExtent(record[field])
    if (value === null || value < 0) {
      throw new Error(
        `Generated Species record has invalid ${field}: ${record[field]}`
      )
    }
  }

  const surveyDate = parseUkDate(record.Survey_Date)
  const pdpDeadlineDate = parseUkDate(record.PDP_Reporting_Deadline)
  const pipDeadlineDate =
    record.PIP_Reporting_Deadline == null
      ? null
      : parseUkDate(record.PIP_Reporting_Deadline)
  const isPipRecord = record.project_stage.trim() === 'PIP'
  const deadlineDate = isPipRecord ? pipDeadlineDate : pdpDeadlineDate
  const deadlineWindowMonths = isPipRecord ? 12 : 24
  const earliestSurveyDate = deadlineDate
    ? monthsBefore(deadlineDate, deadlineWindowMonths)
    : null
  const todayDate = new Date(
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())
  )

  if (
    !surveyDate ||
    !pdpDeadlineDate ||
    (isPipRecord && !pipDeadlineDate) ||
    surveyDate > todayDate ||
    surveyDate < earliestSurveyDate ||
    surveyDate > deadlineDate
  ) {
    throw new Error('Generated Species record has an invalid Survey_Date')
  }

  for (const [field, maxLength] of Object.entries(FIELD_MAX_LENGTHS)) {
    const value = record[field]
    if (value == null) continue

    const textValue =
      field === 'Sample_ID' &&
      typeof value === 'number' &&
      Number.isFinite(value)
        ? String(value)
        : value

    if (typeof textValue !== 'string' || textValue.trim().length > maxLength) {
      throw new Error('Generated Species record exceeds an allowed text length')
    }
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

  validateBaselineRecord(record)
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
  },
  missingRequiredFields: {
    ruleId: 'SPECIES-REQUIRED-FIELDS',
    apply(record) {
      for (const field of REQUIRED_TEXT_FIELDS) {
        record[field] = ''
      }
    }
  },
  invalidPicklistValues: {
    ruleId: 'SPECIES-PICKLIST-VALUES',
    apply(record) {
      for (const field of Object.keys(FIELD_PICKLISTS)) {
        record[field] = 'INVALID'
      }
    }
  },
  missingProjectId: {
    ruleId: 'SPECIES-PROJECT-ID-REQUIRED',
    apply(record) {
      record.project_ID = ''
    }
  },
  missingReportingDeadline: {
    ruleId: 'SPECIES-REPORTING-DEADLINE-REQUIRED',
    apply(record) {
      record.PDP_Reporting_Deadline = ''
    }
  }
}

export function generateSpeciesDataset({
  seed = 2025,
  profile = 'smoke',
  validPercentage = MAX_VALID_PERCENTAGE,
  includeNegativeCases = false,
  reportingDeadline = new Date('2025-10-01T00:00:00Z')
} = {}) {
  if (
    !Number.isInteger(validPercentage) ||
    validPercentage < 0 ||
    validPercentage > MAX_VALID_PERCENTAGE
  ) {
    throw new Error(
      `validPercentage must be an integer from 0 to ${MAX_VALID_PERCENTAGE}`
    )
  }
  if (includeNegativeCases && validPercentage === MAX_VALID_PERCENTAGE) {
    throw new Error(
      `Cannot include negative cases when validPercentage is ${MAX_VALID_PERCENTAGE}`
    )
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
  const recordCount = PROFILES[profile]
  const invalidRecordCount = Math.ceil(
    (recordCount * (MAX_VALID_PERCENTAGE - validPercentage)) /
      MAX_VALID_PERCENTAGE
  )
  const validRecordCount = recordCount - invalidRecordCount

  for (let index = 0; index < recordCount; index += 1) {
    const record = makeBaselineRecord(
      faker,
      index,
      reportingDeadline,
      projectId
    )

    if (index >= validRecordCount) {
      const invalidIndex = index - validRecordCount
      const extentMutation =
        invalidIndex % 2 === 0
          ? NEGATIVE_MUTATIONS.missingExtent
          : NEGATIVE_MUTATIONS.negativeExtent
      const mutations = [
        NEGATIVE_MUTATIONS.missingRequiredFields,
        NEGATIVE_MUTATIONS.invalidPicklistValues,
        extentMutation,
        NEGATIVE_MUTATIONS.spatialIdTbc,
        NEGATIVE_MUTATIONS.commentTooLong,
        NEGATIVE_MUTATIONS.missingProjectId,
        NEGATIVE_MUTATIONS.missingReportingDeadline
      ]

      for (const mutation of mutations) {
        mutation.apply(record)
      }

      records.push(record)
      scenarios.push({
        scenarioId: `species-invalid-${invalidIndex + 1}`,
        ruleIds: mutations.map((mutation) => mutation.ruleId),
        expectedOutcome: 'fail'
      })
      continue
    }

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
      validRecordCount,
      invalidRecordCount,
      fakerVersion: '10.6.0',
      nodeVersion: process.version,
      fieldCatalogueVersion: SPECIES_FIELD_CATALOGUE_VERSION,
      generatedAt: new Date().toISOString(),
      scenarios
    }
  }
}
