import {
  ANIMAL_AGGREGATE_NAMES,
  ANIMAL_SPECIES
} from './animalSpeciesCatalogue.js'

export {
  ANIMAL_SPECIES,
  ANIMAL_AGGREGATE_NAMES
} from './animalSpeciesCatalogue.js'

export function attachAnimalSpeciesDatatype(faker) {
  const methods = Object.keys(ANIMAL_SPECIES)

  if (!faker.mel) faker.mel = {}
  if (!faker.mel.species) faker.mel.species = {}

  faker.mel.species.animal = {
    types: methods,
    species: (type) => {
      const species = ANIMAL_SPECIES[type]
      if (!species) {
        throw new Error(`Unknown animal species datatype "${type}"`)
      }
      return faker.helpers.arrayElement(species)
    },
    bird: () => faker.helpers.arrayElement(ANIMAL_SPECIES.bird),
    fish: () => faker.helpers.arrayElement(ANIMAL_SPECIES.fish),
    insect: () => faker.helpers.arrayElement(ANIMAL_SPECIES.insect),
    mammal: () =>
      faker.helpers.arrayElement([
        ...ANIMAL_SPECIES.bear,
        ...ANIMAL_SPECIES.cat,
        ...ANIMAL_SPECIES.cow,
        ...ANIMAL_SPECIES.dog,
        ...ANIMAL_SPECIES.horse,
        ...ANIMAL_SPECIES.lion,
        ...ANIMAL_SPECIES.rabbit,
        ...ANIMAL_SPECIES.rodent
      ]),
    record: (type) => {
      const animalType =
        type && ANIMAL_SPECIES[type]
          ? type
          : faker.helpers.arrayElement(methods)
      const animal = faker.helpers.arrayElement(ANIMAL_SPECIES[animalType])

      return {
        Habitat_Level_3_NonStandard: faker.helpers.arrayElement([
          'Acid grassland',
          'Arable and horticulture',
          'Broadleaved and mixed woodland',
          'Dense scrub',
          'Dwarf shrub heath',
          'Fen marsh and swamp',
          'Rivers and streams',
          'Standing open water and canals',
          'Supralittoral Rock',
          'Supralittoral Sediment'
        ]),
        Species_Aggregate_Name: ANIMAL_AGGREGATE_NAMES[animalType],
        Species_Scientific_Name: animal.scientificName,
        Species_Common_Name: animal.commonName,
        Temporal_Unit: faker.helpers.arrayElement([
          'Spring',
          'Summer',
          'Autumn',
          'Winter'
        ]),
        Statistical_Unit: faker.helpers.arrayElement(['Min', 'Max', 'Total']),
        Species_Measurement_Unit:
          animalType === 'fish'
            ? faker.helpers.arrayElement(['Abundance (n)', 'Extent (km2)'])
            : faker.helpers.arrayElement(['Species (n)', 'Abundance (n)'])
      }
    }
  }

  return faker.mel.species.animal
}
