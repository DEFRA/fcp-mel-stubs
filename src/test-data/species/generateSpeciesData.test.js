import {
  generateSpeciesDataset,
  validateBaselineRecord
} from './generateSpeciesData.js'
import { recordsToCsv } from './csv.js'
import {
  SPECIES_CSV_HEADERS,
  SPECIES_PICKLISTS,
  UKHAB_LEVEL_3_SOURCE,
  UKSI_SOURCE,
  GBIF_PLANT_NAMES_SOURCE,
  MEL_ILLUSTRATIVE_PICKLIST_SOURCE,
  PLANT_SPECIES,
  SPECIES_EXTENT_FIELDS
} from './catalogue.js'

describe('#generateSpeciesDataset', () => {
  test('creates valid baseline records by default', () => {
    const dataset = generateSpeciesDataset({
      seed: 123,
      profile: 'smoke'
    })

    expect(dataset.records).toHaveLength(10)
    expect(
      new Set(dataset.records.map((record) => record.project_ID)).size
    ).toBe(1)
    expect(
      dataset.records.every(
        (record) =>
          Number(record.Extent) >= 0 &&
          SPECIES_PICKLISTS.habitats.includes(
            record.Habitat_Level_3_NonStandard
          ) &&
          SPECIES_PICKLISTS.aggregateNames.includes(
            record.Species_Aggregate_Name
          ) &&
          SPECIES_PICKLISTS.statisticalUnits.includes(
            record.Statistical_Unit
          ) &&
          SPECIES_PICKLISTS.temporalUnits.includes(record.Temporal_Unit) &&
          SPECIES_PICKLISTS.measurementUnits.includes(
            record.Species_Measurement_Unit
          ) &&
          SPECIES_EXTENT_FIELDS.map((field) => record[field]).every(
            (extent) =>
              Number.isFinite(extent) &&
              extent >= 0 &&
              Number(extent.toFixed(2)) === extent
          )
      )
    ).toBe(true)
    expect(dataset.manifest.scenarios).toHaveLength(10)
    expect(dataset.manifest.validPercentage).toBe(100)
  })

  test('same seed and profile generate equivalent records', () => {
    const first = generateSpeciesDataset({
      seed: 456,
      profile: 'smoke',
      validPercentage: 70
    })
    const second = generateSpeciesDataset({
      seed: 456,
      profile: 'smoke',
      validPercentage: 70
    })

    expect(first.records).toEqual(second.records)
  })

  test('exports every catalogue header to CSV', () => {
    const csv = recordsToCsv([
      { [SPECIES_CSV_HEADERS[0]]: 123245, Project_Comments: 'a,b' }
    ])

    expect(csv.split('\n')[0].split(',')).toEqual(SPECIES_CSV_HEADERS)
    expect(csv).toContain('"a,b"')
  })

  test('rejects unknown profiles', () => {
    expect(() =>
      generateSpeciesDataset({ seed: 123, profile: 'unknown' })
    ).toThrow('Unknown profile')
  })

  test.each([-1, 101, 75.5])(
    'rejects invalid valid percentages: %s',
    (value) => {
      expect(() => generateSpeciesDataset({ validPercentage: value })).toThrow(
        'validPercentage must be an integer from 0 to 100'
      )
    }
  )

  test('does not allow negative cases in a fully valid dataset', () => {
    expect(() =>
      generateSpeciesDataset({ includeNegativeCases: true })
    ).toThrow('Cannot include negative cases')
  })

  test.each([
    [100, 10, 0],
    [80, 8, 2],
    [75, 7, 3],
    [0, 0, 10]
  ])(
    'generates the requested valid/invalid record counts at %i%% valid',
    (validPercentage, validRecordCount, invalidRecordCount) => {
      const dataset = generateSpeciesDataset({
        seed: 321,
        profile: 'smoke',
        validPercentage
      })

      expect(dataset.manifest.validRecordCount).toBe(validRecordCount)
      expect(dataset.manifest.invalidRecordCount).toBe(invalidRecordCount)
      expect(
        dataset.manifest.scenarios.filter(
          (scenario) => scenario.expectedOutcome === 'pass'
        )
      ).toHaveLength(validRecordCount)
      expect(
        dataset.manifest.scenarios.filter(
          (scenario) => scenario.expectedOutcome === 'fail'
        )
      ).toHaveLength(invalidRecordCount)
    }
  )

  test('makes invalid rows visibly fail across most columns', () => {
    const dataset = generateSpeciesDataset({
      seed: 654,
      profile: 'smoke',
      validPercentage: 50
    })
    const invalidScenarios = dataset.manifest.scenarios
      .map((scenario, index) => ({ scenario, record: dataset.records[index] }))
      .filter(({ scenario }) => scenario.expectedOutcome === 'fail')

    for (const { record } of invalidScenarios) {
      const invalidFields = SPECIES_CSV_HEADERS.filter((field) => {
        const value = record[field]
        return (
          value === '' ||
          value === 'INVALID' ||
          value === 'TBC' ||
          value === -1 ||
          (field === 'Project_Comments' && value.length > 256)
        )
      })

      expect(invalidFields.length).toBeGreaterThan(
        SPECIES_CSV_HEADERS.length / 2
      )
    }
  })

  test('validates required fields, trimmed picklists and optional treatment', () => {
    const record = generateSpeciesDataset({ seed: 777 }).records[0]
    record.project_ID = '  project-123  '
    record.Spatial_ID = 123
    record.Habitat_Level_3_NonStandard = `  ${record.Habitat_Level_3_NonStandard}  `
    record.Treatment = null
    record.Project_Comments = null
    record.Sample_ID = null
    record.Spatial_Aggregate_Description = null

    expect(() => validateBaselineRecord(record)).not.toThrow()
  })

  test.each([
    'T.B.C.',
    'to be confirmed',
    'N.A.',
    'not applicable',
    'not available'
  ])('rejects excluded Spatial_ID variants: %s', (spatialId) => {
    const record = generateSpeciesDataset({ seed: 778 }).records[0]
    record.Spatial_ID = ` ${spatialId} `

    expect(() => validateBaselineRecord(record)).toThrow('excluded Spatial_ID')
  })

  test.each([
    [' 12.34 ', true],
    ['1,234', false],
    ['12.345', false],
    [-1, false],
    ['', false]
  ])('validates extent values (%s)', (extent, isValid) => {
    const record = generateSpeciesDataset({ seed: 779 }).records[0]
    record.Extent = extent

    if (isValid) {
      expect(() => validateBaselineRecord(record)).not.toThrow()
    } else {
      expect(() => validateBaselineRecord(record)).toThrow('invalid Extent')
    }
  })

  test('requires an exact catalogue species name pair', () => {
    const record = generateSpeciesDataset({ seed: 780 }).records[0]
    record.Species_Common_Name = record.Species_Common_Name.toLowerCase()

    expect(() => validateBaselineRecord(record)).toThrow(
      'unknown species name pair'
    )
  })

  test('applies the PDP 24-month and PIP 12-month survey windows', () => {
    const record = generateSpeciesDataset({ seed: 781 }).records[0]
    record.Survey_Date = '01/10/2023'
    expect(() =>
      validateBaselineRecord(record, new Date('2025-10-01T00:00:00Z'))
    ).not.toThrow()

    record.Survey_Date = '30/09/2023'
    expect(() =>
      validateBaselineRecord(record, new Date('2025-10-01T00:00:00Z'))
    ).toThrow('invalid Survey_Date')

    record.project_stage = 'PIP'
    record.PIP_Reporting_Deadline = '01/10/2025'
    record.Survey_Date = '01/10/2024'
    expect(() =>
      validateBaselineRecord(record, new Date('2025-10-01T00:00:00Z'))
    ).not.toThrow()

    record.Survey_Date = '30/09/2024'
    expect(() =>
      validateBaselineRecord(record, new Date('2025-10-01T00:00:00Z'))
    ).toThrow('invalid Survey_Date')
  })

  test.each(['2025-10-01', '32/10/2025'])(
    'rejects malformed Survey_Date values: %s',
    (surveyDate) => {
      const record = generateSpeciesDataset({ seed: 782 }).records[0]
      record.Survey_Date = surveyDate

      expect(() => validateBaselineRecord(record)).toThrow(
        'invalid Survey_Date'
      )
    }
  )

  test('rejects Survey_Date values later than the validation date', () => {
    const record = generateSpeciesDataset({ seed: 783 }).records[0]
    record.PDP_Reporting_Deadline = '31/12/2025'
    record.Survey_Date = '02/10/2025'

    expect(() =>
      validateBaselineRecord(record, new Date('2025-10-01T00:00:00Z'))
    ).toThrow('invalid Survey_Date')
  })

  test('uses the UKHab Level 3 habitat names picklist', () => {
    expect(SPECIES_PICKLISTS.habitats).toHaveLength(20)
    expect(SPECIES_PICKLISTS.habitats).toContain('Dwarf shrub heath')
    expect(SPECIES_PICKLISTS.habitats).toContain('Rivers and streams')
    expect(UKHAB_LEVEL_3_SOURCE).toContain('ukhab_hierarchy.csv')
  })

  test('limits online-derived picklists to 50 values', () => {
    expect(PLANT_SPECIES).toHaveLength(50)
    expect(SPECIES_PICKLISTS.aggregateNames.length).toBeLessThanOrEqual(50)
    expect(UKSI_SOURCE).toContain('10.15468/rm6pm4')
    expect(GBIF_PLANT_NAMES_SOURCE).toContain('api.gbif.org')
  })

  test('marks MEL-only illustrative values as unapproved metadata', () => {
    expect(MEL_ILLUSTRATIVE_PICKLIST_SOURCE).toContain('illustrative')
    expect(SPECIES_PICKLISTS.projectStages).toContain('PDP')
    expect(SPECIES_PICKLISTS.projectStages).toContain('PIP')
  })
})
