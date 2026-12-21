import { Faker, en } from '@faker-js/faker'

import { PLANT_SPECIES, SPECIES_PICKLISTS } from './catalogue.js'
import { attachAnimalSpeciesDatatype } from './animalSpeciesFaker.js'

export { PLANT_SPECIES } from './catalogue.js'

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
          faker.helpers.arrayElement([
            'All plants',
            ...SPECIES_PICKLISTS.aggregateNames
          ]),
        measurementUnit: () =>
          faker.helpers.arrayElement(['Species (n)', 'Cover (%)']),
        record: () => {
          const plant = faker.helpers.arrayElement(PLANT_SPECIES)

          return {
            habitat: plant.habitat,
            aggregateName: 'All plants',
            scientificName: plant.scientificName,
            commonName: plant.commonName,
            measurementUnit: faker.helpers.arrayElement([
              'Species (n)',
              'Cover (%)'
            ])
          }
        }
      }
    }
  }
  attachAnimalSpeciesDatatype(faker)

  return faker
}
