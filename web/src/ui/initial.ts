export const initialOf = (name: string) =>
  Array.from(new Intl.Segmenter().segment(name), ({ segment }) => segment)[0]?.toUpperCase()
