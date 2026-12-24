export const TOILET_COLORS = [
  '#12275a',
  '#c4921a',
  '#1a9c8c',
  '#9b7fdc',
  '#1b4db3',
  '#8f5f14',
  '#1f5c3a',
]

const HASH_FACTOR = 131

const hash = (text: string) =>
  Array.from(text).reduce(
    (sum, letter) => (Math.imul(sum, HASH_FACTOR) + (letter.codePointAt(0) ?? 0)) >>> 0,
    0,
  )

export const toiletColor = (person: string) => TOILET_COLORS[hash(person) % TOILET_COLORS.length]
