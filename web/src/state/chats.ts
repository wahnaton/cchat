import type { Chat } from './api.ts'

export const moveToTop = (chats: Chat[], id: number, unread?: number) => {
  const chat = chats.find((c) => c.id === id)
  if (!chat) return undefined
  return [{ ...chat, unread: unread ?? chat.unread }, ...chats.filter((c) => c.id !== id)]
}
