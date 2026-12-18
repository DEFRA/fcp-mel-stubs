import { SPECIES_CSV_HEADERS } from './catalogue.js'

function escapeCsvValue(value) {
  if (value === null || value === undefined) {
    return ''
  }

  const text = String(value)
  return /[",\r\n]/u.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

export function recordsToCsv(records) {
  const header = SPECIES_CSV_HEADERS.join(',')
  const rows = records.map((record) =>
    SPECIES_CSV_HEADERS.map((field) => escapeCsvValue(record[field])).join(',')
  )

  return [header, ...rows].join('\n') + '\n'
}
