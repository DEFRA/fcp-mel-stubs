import { generateSpeciesDataset } from './generateSpeciesData.js'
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
    const first = generateSpeciesDataset({ seed: 456, profile: 'smoke' })
    const second = generateSpeciesDataset({ seed: 456, profile: 'smoke' })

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

  test('rejects unsupported valid percentages', () => {
    expect(() => generateSpeciesDataset({ validPercentage: 75 })).toThrow(
      'Only --valid=100 is supported'
    )
  })

  test('does not allow negative cases in a fully valid dataset', () => {
    expect(() =>
      generateSpeciesDataset({ includeNegativeCases: true })
    ).toThrow('Cannot include negative cases')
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
