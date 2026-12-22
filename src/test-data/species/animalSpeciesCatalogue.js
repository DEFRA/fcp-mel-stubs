export const ANIMAL_SPECIES = {
  bird: [
    { scientificName: 'Cuculus canorus', commonName: 'Cuckoo' },
    { scientificName: 'Streptopelia turtur', commonName: 'Turtle Dove' },
    { scientificName: 'Luscinia megarhynchos', commonName: 'Nightingale' },
    { scientificName: 'Tringa totanus', commonName: 'Redshank' },
    { scientificName: 'Vanellus vanellus', commonName: 'Lapwing' },
    { scientificName: 'Branta bernicla', commonName: 'Brent Goose' },
    { scientificName: 'Mareca penelope', commonName: 'Wigeon' },
    { scientificName: 'Pluvialis apricaria', commonName: 'Golden Plover' },
    { scientificName: 'Numenius arquata', commonName: 'Curlew' },
    { scientificName: 'Plegadis falcinellus', commonName: 'Glossy Ibis' },
    { scientificName: 'Chlidonias niger', commonName: 'Black Tern' },
    { scientificName: 'Haematopus ostralegus', commonName: 'Oystercatcher' },
    { scientificName: 'Recurvirostra avosetta', commonName: 'Avocet' },
    {
      scientificName: 'Himantopus himantopus',
      commonName: 'Black-winged Stilt'
    },
    { scientificName: 'Charadrius dubius', commonName: 'Little Ringed Plover' },
    { scientificName: 'Charadrius hiaticula', commonName: 'Ringed Plover' },
    { scientificName: 'Calidris pugnax', commonName: 'Ruff' },
    { scientificName: 'Gallinago gallinago', commonName: 'Snipe' },
    { scientificName: 'Limosa limosa', commonName: 'Black-tailed Godwit' },
    { scientificName: 'Platalea leucorodia', commonName: 'Spoonbill' },
    { scientificName: 'Poecile montanus', commonName: 'Willow Tit' },
    { scientificName: 'Botaurus stellaris', commonName: 'Bittern' },
    { scientificName: 'Acrocephalus scirpaceus', commonName: 'Reed Warbler' },
    { scientificName: 'Mareca strepera', commonName: 'Gadwall' },
    { scientificName: 'Rallus aquaticus', commonName: 'Water Rail' },
    { scientificName: 'Circus aeruginosus', commonName: 'Marsh Harrier' },
    { scientificName: 'Lymnocryptes minimus', commonName: 'Jack Snipe' }
  ],
  freshwaterSpecies: [
    { scientificName: 'Anguilla anguilla', commonName: 'European Eel' },
    { scientificName: 'Triturus cristatus', commonName: 'Great Crested Newt' },
    { scientificName: 'Lissotriton vulgaris', commonName: 'Smooth Newt' },
    { scientificName: 'Rana temporaria', commonName: 'Common Frog' },
    { scientificName: 'Bufo bufo', commonName: 'Common Toad' }
  ],
  insect: [
    { scientificName: 'Colletes halophilus', commonName: 'Sea Aster Bee' }
  ],
  mammal: [{ scientificName: 'Arvicola amphibius', commonName: 'Water Vole' }]
}

Object.defineProperty(ANIMAL_SPECIES, 'fish', {
  value: [{ scientificName: 'Anguilla anguilla', commonName: 'European Eel' }],
  enumerable: false
})

export const ANIMAL_AGGREGATE_NAMES = {
  bird: 'Target birds',
  freshwaterSpecies: 'Freshwater fish',
  fish: 'Target fish',
  insect: 'Other insects',
  mammal: 'Mammals'
}

export const MAMMAL_SPECIES = ANIMAL_SPECIES.mammal
