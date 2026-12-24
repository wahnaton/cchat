import * as api from './api.ts'
import { replaceRoute } from './route.ts'
import { loadChats, report, RETRY_MS } from './store.ts'

const REFUSALS = [400, 404]

const leaveIfRefused = (error: unknown) => {
  report(error)
  const refused = error instanceof api.ApiError && REFUSALS.includes(error.status)
  if (refused) replaceRoute({ name: 'chats' })
  return refused
}

export const findInviter = async (code: string, isStopped: () => boolean) => {
  while (!isStopped()) {
    try {
      return (await api.fetchInviter(code)).name
    } catch (error) {
      if (isStopped() || leaveIfRefused(error)) return undefined
      await new Promise((resolve) => setTimeout(resolve, RETRY_MS))
    }
  }
  return undefined
}

export const acceptInvite = async (code: string) => {
  try {
    const { chat } = await api.acceptInvite(code)
    replaceRoute({ name: 'chat', id: chat })
    await loadChats()
  } catch (error) {
    leaveIfRefused(error)
  }
}
