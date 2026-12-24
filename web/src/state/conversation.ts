import type { Message } from './api.ts'

export interface Conversation {
  chat: number
  messages: Message[]
  hasOlder: boolean
}

export const joinNewest = (current: Message[], newest: Message[]) => {
  const [first] = newest
  const last = current.at(-1)
  const lastNewest = newest.at(-1)
  if (!first || !lastNewest) return current
  if (!last || first.id > last.id) return newest
  return [
    ...current.filter((message) => message.id < first.id),
    ...newest,
    ...current.filter((message) => message.id > lastNewest.id),
  ]
}

export const joinSent = (current: Message[], sent: Message) =>
  [...current.filter((message) => message.id !== sent.id), sent].toSorted((a, b) => a.id - b.id)
