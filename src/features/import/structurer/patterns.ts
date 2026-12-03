/** Text patterns used to recognise resume content. All pure and unit-tested. */

const MONTH =
  '(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?'
const SEASON = '(?:spring|summer|fall|autumn|winter)'
const POINT = `(?:(?:${MONTH}|${SEASON})\\s*'?\\d{2,4}|\\d{1,2}[/.]\\d{2,4}|(?:19|20)\\d{2})`
const END = `(?:${POINT}|present|current|now|today|ongoing|date)`

const RANGE = new RegExp(`${POINT}\\s*(?:-|–|—|to|until|till)\\s*${END}`, 'i')
const MONTH_YEAR = new RegExp(`(?:${MONTH}|${SEASON})\\s+(?:19|20)\\d{2}`, 'i')
const PREFIXED = /(?:expected|graduated|graduating|since|from)\s+(?:19|20)\d{2}/i
const YEAR = /(?:^|[\s|,(])((?:19|20)\d{2})(?=$|[\s|,)])/

/** Finds a date or date range in a line: ranges first, then month-year, then a lone year. */
export function findDate(text: string): { value: string; index: number } | undefined {
  for (const pattern of [RANGE, MONTH_YEAR, PREFIXED]) {
    const match = pattern.exec(text)
    if (match) return { value: match[0].trim(), index: match.index }
  }
  const year = YEAR.exec(text)
  if (year?.[1] && text.split(/\s+/).length <= 10) {
    return { value: year[1], index: year.index + year[0].indexOf(year[1]) }
  }
  return undefined
}

const GLYPH_MARKER = /^[•●○◦▪▫■□‣⁃∙·►▸▹➢➤➔→✓✔❖◆◇‣-]\s*/
const ASCII_MARKER = /^(?:[-–—*>]|\d{1,2}[.)]|[a-z][.)])\s+/

/** Strips a leading bullet marker. Returns undefined when the line has none. */
export function stripBullet(text: string): string | undefined {
  const match = GLYPH_MARKER.exec(text) ?? ASCII_MARKER.exec(text)
  return match ? text.slice(match[0].length).trim() : undefined
}

export const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g
export const URL =
  /(?:https?:\/\/|www\.)[^\s|,]+|\b(?:linkedin\.com|github\.com|gitlab\.com|behance\.net|dribbble\.com|medium\.com|x\.com|twitter\.com)\/[^\s|,]+|\b[\w-]+\.(?:dev|io|me|site|portfolio)(?:\/[^\s|,]*)?/gi
export const PHONE = /(?:\+\d{1,3}[\s.-]?)?(?:\(\d{1,4}\)[\s.-]?)?\d{2,5}(?:[\s.-]?\d{2,5}){1,3}/g

const digitCount = (s: string) => (s.match(/\d/g) ?? []).length

export function findEmails(text: string): string[] {
  return text.match(EMAIL) ?? []
}

export function findUrls(text: string): string[] {
  return (text.replace(EMAIL, ' ').match(URL) ?? []).map((u) => u.replace(/[.)]+$/, ''))
}

export function findPhones(text: string): string[] {
  const cleaned = text.replace(EMAIL, ' ').replace(URL, ' ')
  return (cleaned.match(PHONE) ?? [])
    .map((p) => p.trim())
    .filter((p) => digitCount(p) >= 9 && digitCount(p) <= 15 && !findDate(p))
}

const REGIONS = [
  // Countries (common in resumes)
  'usa',
  'united states',
  'canada',
  'mexico',
  'brazil',
  'argentina',
  'uk',
  'united kingdom',
  'england',
  'scotland',
  'ireland',
  'france',
  'germany',
  'spain',
  'portugal',
  'italy',
  'netherlands',
  'belgium',
  'switzerland',
  'austria',
  'sweden',
  'norway',
  'denmark',
  'finland',
  'poland',
  'czech republic',
  'greece',
  'turkey',
  'israel',
  'uae',
  'united arab emirates',
  'saudi arabia',
  'qatar',
  'egypt',
  'nigeria',
  'kenya',
  'south africa',
  'india',
  'pakistan',
  'bangladesh',
  'sri lanka',
  'nepal',
  'china',
  'hong kong',
  'taiwan',
  'japan',
  'south korea',
  'korea',
  'singapore',
  'malaysia',
  'indonesia',
  'philippines',
  'thailand',
  'vietnam',
  'australia',
  'new zealand',
  // US states and Canadian provinces (full names)
  'alabama',
  'alaska',
  'arizona',
  'arkansas',
  'california',
  'colorado',
  'connecticut',
  'delaware',
  'florida',
  'georgia',
  'hawaii',
  'idaho',
  'illinois',
  'indiana',
  'iowa',
  'kansas',
  'kentucky',
  'louisiana',
  'maine',
  'maryland',
  'massachusetts',
  'michigan',
  'minnesota',
  'mississippi',
  'missouri',
  'montana',
  'nebraska',
  'nevada',
  'new hampshire',
  'new jersey',
  'new mexico',
  'new york',
  'north carolina',
  'north dakota',
  'ohio',
  'oklahoma',
  'oregon',
  'pennsylvania',
  'rhode island',
  'south carolina',
  'south dakota',
  'tennessee',
  'texas',
  'utah',
  'vermont',
  'virginia',
  'washington',
  'west virginia',
  'wisconsin',
  'wyoming',
  'ontario',
  'quebec',
  'british columbia',
  'alberta',
  // Indian states (common)
  'maharashtra',
  'karnataka',
  'tamil nadu',
  'telangana',
  'delhi',
  'gujarat',
  'west bengal',
  'uttar pradesh',
  'haryana',
  'kerala',
  'rajasthan',
  'punjab',
]
const REGION_SET = new Set(REGIONS)

const CITY = /^[A-Z][A-Za-z.'-]+(?: [A-Z][A-Za-z.'-]+){0,3}$/
const WORK_MODE = /^(?:remote|hybrid|on-?site)$/i

/** "Austin, TX", "London, United Kingdom", "Pune, Maharashtra, India", "Remote". */
export function isLocation(text: string): boolean {
  const trimmed = text.trim().replace(/\s*\((?:remote|hybrid|on-?site)\)$/i, '')
  if (WORK_MODE.test(trimmed)) return true
  if (/\d/.test(trimmed)) return false
  const [city, ...regions] = trimmed.split(',').map((p) => p.trim())
  if (!city || regions.length === 0 || regions.length > 2 || !CITY.test(city)) return false
  return regions.every((r) => /^[A-Z]{2}$/.test(r) || REGION_SET.has(r.toLowerCase()))
}

/** Separators commonly used between fields on one line. */
export const FIELD_SEPARATOR = /\s*[|•·]\s*|\s{2,}|\t|\s+[–—]\s+/

export const wordCount = (text: string) => text.split(/\s+/).filter(Boolean).length

export function isAllCaps(text: string): boolean {
  const letters = text.replace(/[^A-Za-z]/g, '')
  return letters.length >= 3 && letters === letters.toUpperCase()
}

/** "WORK EXPERIENCE" -> "Work Experience"; mixed-case text is left as is. */
export function toTitleCase(text: string): string {
  if (!isAllCaps(text)) return text
  return text
    .toLowerCase()
    .replace(/(^|[\s&/-])([a-z])/g, (_, sep: string, ch: string) => sep + ch.toUpperCase())
}
