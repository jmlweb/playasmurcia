/**
 * English names for the catalog rows stored in Spanish in the database
 * (`data/tags.json`, `services.json`, `activities.json`, `seas.json`) and for
 * the closed set of `soilType` values. Keyed by the stable id, or by the
 * Spanish value where the data has no id.
 */
export const TAG_NAMES_EN: Readonly<Record<string, string>> = {
  'arena-fina': 'Fine sand',
  calas: 'Coves',
  familiar: 'Family-friendly',
  'aguas-tranquilas': 'Calm water',
  urbana: 'Urban',
  'paseo-maritimo': 'Promenade',
  accesible: 'Accessible',
  chiringuito: 'Beach bar',
  snorkel: 'Snorkelling',
  salvaje: 'Wild',
  aislada: 'Remote',
  rocosa: 'Rocky',
  acantilados: 'Cliffs',
  nudista: 'Nudist',
  canina: 'Dog beach',
  fotogenica: 'Photogenic',
  'puesta-sol': 'Sunset',
}

export const SERVICE_NAMES_EN: Readonly<Record<string, string>> = {
  parking: 'Parking',
  showers: 'Showers',
  toilets: 'Toilets',
  footwash: 'Foot showers',
  umbrellas: 'Parasols',
  sunbeds: 'Sunloungers',
  chiringuito: 'Beach bar',
  'first-aid': 'First aid',
  'wheelchair-ramp': 'Access ramp',
  'assisted-bathing': 'Assisted bathing',
}

export const ACTIVITY_NAMES_EN: Readonly<Record<string, string>> = {
  swimming: 'Swimming',
  snorkeling: 'Snorkelling',
  kayak: 'Kayaking',
  paddleboard: 'Paddleboarding',
  diving: 'Diving',
  fishing: 'Fishing',
  sailing: 'Sailing',
  windsurf: 'Windsurfing',
  kitesurf: 'Kitesurfing',
  volleyball: 'Beach volleyball',
}

export const SEA_NAMES_EN: Readonly<Record<string, string>> = {
  'Mar Mediterráneo': 'Mediterranean Sea',
  'Mar Menor': 'Mar Menor',
}

export const SOIL_TYPES_EN: Readonly<Record<string, string>> = {
  'Arena fina': 'Fine sand',
  'Arena fina y blanca': 'Fine white sand',
  'Arena fina y bolos': 'Fine sand and cobbles',
  'Arena fina y dorada': 'Fine golden sand',
  'Arena fina y grava': 'Fine sand and gravel',
  'Arena fina y gris': 'Fine grey sand',
  'Arena gruesa': 'Coarse sand',
  'Arena gruesa y bolos': 'Coarse sand and cobbles',
  'Arena gruesa y dorada': 'Coarse golden sand',
  'Arena gruesa y grava': 'Coarse sand and gravel',
  'Arena gruesa y gris': 'Coarse grey sand',
  'Arena gruesa, grava y bolos': 'Coarse sand, gravel and cobbles',
  'Arena media': 'Medium sand',
  'Arena media y blanca': 'Medium white sand',
  'Arena media y dorada': 'Medium golden sand',
  'Arena media y grava': 'Medium sand and gravel',
  'Arena media y gris': 'Medium grey sand',
  Bolos: 'Cobbles',
  'Bolos y piedras': 'Cobbles and stones',
  'Bolos y roca': 'Cobbles and rock',
  Grava: 'Gravel',
  'Grava y bolos': 'Gravel and cobbles',
  'Piedras y roca': 'Stones and rock',
  Roca: 'Rock',
  'Sin determinar': 'Not determined',
}
