import { generateSpeciesDataset } from './generateSpeciesData.js'
import { recordsToCsv } from './csv.js'
import {
  SPECIES_CSV_HEADERS,
  SPECIES_PICKLISTS,
  UKHAB_LEVEL_3_SOURCE,
  UKSI_SOURCE,
  GBIF_PLANT_NAMES_SOURCE,
  MEL_ILLUSTRATIVE_PICKLIST_SOURCE,
  PLANT_SPECIES
} from './catalogue.js'

describe('#generateSpeciesDataset', () => {
  test('creates valid baseline and targeted negative records', () => {
    const dataset = generateSpeciesDataset({
      seed: 123,
      profile: 'smoke'
    })

    expect(dataset.records).toHaveLength(14)
    expect(
      dataset.records.slice(0, 10).every((record) => Number(record.Extent) >= 0)
    ).toBe(true)
    expect(dataset.manifest.scenarios).toHaveLength(14)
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
    expect(SPECIES_PICKLISTS.projectStages).toEqual(['PDP', 'PIP'])
  })
})
