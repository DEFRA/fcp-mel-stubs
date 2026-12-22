import { createSpeciesFaker } from './plantSpeciesFaker.js'
import { ANIMAL_SPECIES } from './animalSpeciesCatalogue.js'
import {
  ANIMAL_FISH_MEASUREMENT_UNITS,
  PLANT_MEASUREMENT_UNITS,
  PLANT_SPECIES
} from './catalogue.js'
import { attachAnimalSpeciesDatatype } from './animalSpeciesFaker.js'
import { Faker, en } from '@faker-js/faker'

describe('#createSpeciesFaker', () => {
  test('generates a known plant species record', () => {
    const faker = createSpeciesFaker(123)
    const record = faker.mel.species.plant.record()

    expect(PLANT_SPECIES).toContainEqual(
      expect.objectContaining({
        habitat: record.habitat,
        scientificName: record.scientificName,
        commonName: record.commonName
      })
    )
  })

  test('reproduces a custom species datatype for the same seed', () => {
    const first = createSpeciesFaker(987)
    const second = createSpeciesFaker(987)

    expect(first.mel.species.plant.record()).toEqual(
      second.mel.species.plant.record()
    )
  })

  test('provides curated data for every Faker animal datatype', () => {
    const faker = createSpeciesFaker(456)

    for (const type of faker.mel.species.animal.types) {
      expect(faker.mel.species.animal.species(type)).toEqual(
        expect.objectContaining({
          scientificName: expect.any(String),
          commonName: expect.any(String)
        })
      )
      expect(ANIMAL_SPECIES[type]).not.toHaveLength(0)
    }
  })

  test('uses the replacement animal species catalogue', () => {
    expect(ANIMAL_SPECIES.bird).toContainEqual({
      scientificName: 'Cuculus canorus',
      commonName: 'Cuckoo'
    })
    expect(ANIMAL_SPECIES.insect).toContainEqual({
      scientificName: 'Colletes halophilus',
      commonName: 'Sea Aster Bee'
    })
    expect(ANIMAL_SPECIES.mammal).toContainEqual({
      scientificName: 'Arvicola amphibius',
      commonName: 'Water Vole'
    })
    expect(ANIMAL_SPECIES.freshwaterSpecies).toContainEqual({
      scientificName: 'Anguilla anguilla',
      commonName: 'European Eel'
    })
  })

  test('generates CSV-header-compatible bird records', () => {
    const faker = createSpeciesFaker(789)
    const record = faker.mel.species.animal.record('bird')

    expect(record.Species_Aggregate_Name).toBe('Target birds')
    expect(record.Species_Scientific_Name).toBeTruthy()
    expect(record.Species_Common_Name).toBeTruthy()
  })

  test('provides individual plant datatype methods', () => {
    const faker = createSpeciesFaker(321)

    expect(PLANT_SPECIES).toContainEqual(faker.mel.species.plant.species())
    expect(PLANT_SPECIES.map((plant) => plant.habitat)).toContain(
      faker.mel.species.plant.habitat()
    )
    expect(faker.mel.species.plant.aggregateName()).toBeTruthy()
    expect(PLANT_MEASUREMENT_UNITS).toContain(
      faker.mel.species.plant.measurementUnit()
    )
  })

  test('provides bird, fish, insect and mammal convenience methods', () => {
    const faker = createSpeciesFaker(654)
    const animal = faker.mel.species.animal

    expect(ANIMAL_SPECIES.bird).toContainEqual(animal.bird())
    expect(ANIMAL_SPECIES.fish).toContainEqual(animal.fish())
    expect(ANIMAL_SPECIES.insect).toContainEqual(animal.insect())

    const mammal = animal.mammal()
    expect(mammal).toEqual(
      expect.objectContaining({
        scientificName: expect.any(String),
        commonName: expect.any(String)
      })
    )
  })

  test('rejects an unknown animal species datatype', () => {
    const faker = createSpeciesFaker(111)

    expect(() =>
      faker.mel.species.animal.species('not-an-animal-type')
    ).toThrow('Unknown animal species datatype')
  })

  test('generates known, unknown and fish animal CSV records', () => {
    const faker = createSpeciesFaker(222)
    const animal = faker.mel.species.animal
    const fish = animal.record('fish')
    const bird = animal.record('bird')
    const selectedRandomly = animal.record('unknown-animal-type')

    expect(fish.Species_Aggregate_Name).toBe('Target fish')
    expect(ANIMAL_FISH_MEASUREMENT_UNITS).toContain(
      fish.Species_Measurement_Unit
    )
    expect(bird.Species_Measurement_Unit).toMatch(
      /Species \(n\)|Abundance \(n\)/
    )
    expect(selectedRandomly.Species_Scientific_Name).toBeTruthy()
  })

  test('attaches animal data to a Faker instance without MEL state', () => {
    const faker = new Faker({ locale: [en] })
    faker.seed(333)

    const animal = attachAnimalSpeciesDatatype(faker)

    expect(animal.types.length).toBeGreaterThan(0)
  })

  test('attaches animal data when MEL exists but species does not', () => {
    const faker = new Faker({ locale: [en] })
    faker.mel = {}

    const animal = attachAnimalSpeciesDatatype(faker)

    expect(animal.record('bird').Species_Aggregate_Name).toBe('Target birds')
  })
})
