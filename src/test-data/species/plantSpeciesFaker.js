import { Faker, en } from '@faker-js/faker'

import {
  PLANT_MEASUREMENT_UNITS,
  PLANT_SPECIES,
  SPECIES_PICKLISTS
} from './catalogue.js'
import { attachAnimalSpeciesDatatype } from './animalSpeciesFaker.js'

const PLANT_AGGREGATE_NAME_OPTIONS = [
  'All plants',
  ...SPECIES_PICKLISTS.aggregateNames
]

export function createSpeciesFaker(seed) {
  const faker = new Faker({ locale: [en] })

  if (seed !== undefined) {
    faker.seed(seed)
  }

  faker.mel = {
    species: {
      plant: {
        habitat: () => faker.helpers.arrayElement(PLANT_SPECIES).habitat,
        species: () => faker.helpers.arrayElement(PLANT_SPECIES),
        aggregateName: () =>
          faker.helpers.arrayElement(PLANT_AGGREGATE_NAME_OPTIONS),
        measurementUnit: () =>
          faker.helpers.arrayElement(PLANT_MEASUREMENT_UNITS),
        record: () => {
          const plant = faker.helpers.arrayElement(PLANT_SPECIES)

          return {
            habitat: plant.habitat,
            aggregateName: 'All plants',
            scientificName: plant.scientificName,
            commonName: plant.commonName,
            measurementUnit: faker.helpers.arrayElement(PLANT_MEASUREMENT_UNITS)
          }
        }
      }
    }
  }
  attachAnimalSpeciesDatatype(faker)

  return faker
}
