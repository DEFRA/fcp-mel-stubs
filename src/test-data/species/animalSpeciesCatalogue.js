export const ANIMAL_SPECIES = {
  bear: [
    { scientificName: 'Ursus arctos', commonName: 'Brown bear' },
    { scientificName: 'Ursus maritimus', commonName: 'Polar bear' }
  ],
  bird: [
    { scientificName: 'Numenius arquata', commonName: 'Curlew' },
    { scientificName: 'Cuculus canorus', commonName: 'Cuckoo' },
    { scientificName: 'Turdus merula', commonName: 'Common blackbird' },
    { scientificName: 'Erithacus rubecula', commonName: 'European robin' },
    { scientificName: 'Motacilla alba', commonName: 'White wagtail' }
  ],
  cat: [
    { scientificName: 'Felis catus', commonName: 'Domestic cat' },
    { scientificName: 'Felis silvestris', commonName: 'European wildcat' }
  ],
  cetacean: [
    { scientificName: 'Tursiops truncatus', commonName: 'Bottlenose dolphin' },
    { scientificName: 'Phocoena phocoena', commonName: 'Harbour porpoise' }
  ],
  cow: [{ scientificName: 'Bos taurus', commonName: 'Domestic cattle' }],
  crocodilia: [
    { scientificName: 'Crocodylus niloticus', commonName: 'Nile crocodile' }
  ],
  dog: [
    { scientificName: 'Canis lupus familiaris', commonName: 'Domestic dog' },
    { scientificName: 'Vulpes vulpes', commonName: 'Red fox' }
  ],
  fish: [
    { scientificName: 'Anguilla anguilla', commonName: 'European eel' },
    { scientificName: 'Salmo trutta', commonName: 'Brown trout' },
    {
      scientificName: 'Gasterosteus aculeatus',
      commonName: 'Three-spined stickleback'
    }
  ],
  horse: [
    { scientificName: 'Equus ferus caballus', commonName: 'Domestic horse' }
  ],
  insect: [
    {
      scientificName: 'Bombus terrestris',
      commonName: 'Buff-tailed bumblebee'
    },
    { scientificName: 'Apatura iris', commonName: 'Purple emperor' },
    { scientificName: 'Pieris napi', commonName: 'Green-veined white' },
    { scientificName: 'Apis mellifera', commonName: 'Western honey bee' }
  ],
  lion: [{ scientificName: 'Panthera leo', commonName: 'Lion' }],
  rabbit: [
    { scientificName: 'Oryctolagus cuniculus', commonName: 'European rabbit' }
  ],
  rodent: [
    { scientificName: 'Apodemus sylvaticus', commonName: 'Wood mouse' },
    { scientificName: 'Clethrionomys glareolus', commonName: 'Bank vole' },
    { scientificName: 'Sciurus vulgaris', commonName: 'Red squirrel' }
  ],
  snake: [
    { scientificName: 'Natrix natrix', commonName: 'Grass snake' },
    { scientificName: 'Vipera berus', commonName: 'Adder' }
  ]
}

export const ANIMAL_AGGREGATE_NAMES = {
  bear: 'Mammals',
  bird: 'Target birds',
  cat: 'Mammals',
  cetacean: 'Mammals',
  cow: 'Mammals',
  crocodilia: 'Reptiles',
  dog: 'Mammals',
  fish: 'Target fish',
  horse: 'Mammals',
  insect: 'Other insects',
  lion: 'Mammals',
  rabbit: 'Mammals',
  rodent: 'Rodents',
  snake: 'Reptiles'
}

export const MAMMAL_SPECIES = [
  ...ANIMAL_SPECIES.bear,
  ...ANIMAL_SPECIES.cat,
  ...ANIMAL_SPECIES.cow,
  ...ANIMAL_SPECIES.dog,
  ...ANIMAL_SPECIES.horse,
  ...ANIMAL_SPECIES.lion,
  ...ANIMAL_SPECIES.rabbit,
  ...ANIMAL_SPECIES.rodent
]
