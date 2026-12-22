import {
  ANIMAL_AGGREGATE_NAMES,
  MAMMAL_SPECIES,
  ANIMAL_SPECIES
} from './animalSpeciesCatalogue.js'
import {
  ANIMAL_FISH_MEASUREMENT_UNITS,
  ANIMAL_OTHER_MEASUREMENT_UNITS,
  SPECIES_PICKLISTS
} from './catalogue.js'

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
    freshwaterSpecies: () =>
      faker.helpers.arrayElement(ANIMAL_SPECIES.freshwaterSpecies),
    insect: () => faker.helpers.arrayElement(ANIMAL_SPECIES.insect),
    mammal: () => faker.helpers.arrayElement(MAMMAL_SPECIES),
    record: (type) => {
      const animalType =
        type && ANIMAL_SPECIES[type]
          ? type
          : faker.helpers.arrayElement(methods)
      const animal = faker.helpers.arrayElement(ANIMAL_SPECIES[animalType])

      return {
        Habitat_Level_3_NonStandard: faker.helpers.arrayElement(
          SPECIES_PICKLISTS.habitats
        ),
        Species_Aggregate_Name: ANIMAL_AGGREGATE_NAMES[animalType],
        Species_Scientific_Name: animal.scientificName,
        Species_Common_Name: animal.commonName,
        Temporal_Unit: faker.helpers.arrayElement(
          SPECIES_PICKLISTS.temporalUnits
        ),
        Statistical_Unit: faker.helpers.arrayElement(
          SPECIES_PICKLISTS.statisticalUnits
        ),
        Species_Measurement_Unit:
          animalType === 'fish' || animalType === 'freshwaterSpecies'
            ? faker.helpers.arrayElement(ANIMAL_FISH_MEASUREMENT_UNITS)
            : faker.helpers.arrayElement(ANIMAL_OTHER_MEASUREMENT_UNITS)
      }
    }
  }

  return faker.mel.species.animal
}
