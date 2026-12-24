export const TOILET_COLORS = [
  '#12275a',
  '#c4921a',
  '#1a9c8c',
  '#9b7fdc',
  '#1b4db3',
  '#8f5f14',
  '#1f5c3a',
]

export const toiletColor = (person: number) => TOILET_COLORS[person % TOILET_COLORS.length]
