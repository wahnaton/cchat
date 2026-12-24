export const cleanUsername = (typed: string) => typed.trim().replace(/^@/, '').toLowerCase()

export const isUsername = (name: string) => /^[a-z0-9_]{3,20}$/.test(name)
