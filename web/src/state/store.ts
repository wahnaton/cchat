import { create } from 'zustand'
import * as api from './api.ts'
import { moveToTop } from './chats.ts'
import { type Conversation, joinNewest, joinSent } from './conversation.ts'
import { replaceRoute } from './route.ts'
import type { Waiting } from './socket.ts'

export type Lock = 'open' | 'away' | 'vague' | 'refused'

export type Notice =
  | { kind: 'message'; sender: number; from: string; unread: number }
  | { kind: 'problem'; text: string }

interface State {
  me: api.Me | 'loading' | 'signed-out'
  lock: Lock
  position: api.Spot | undefined
  chats: api.Chat[] | undefined
  requests: api.Person[]
  conversation: Conversation | undefined
  notice: Notice | undefined
}

export const useStore = create<State>(() => ({
  me: 'loading',
  lock: 'away',
  position: undefined,
  chats: undefined,
  requests: [],
  conversation: undefined,
  notice: undefined,
}))

const { getState: get, setState: set } = useStore

const NOTICE_MS = 5000
export const RETRY_MS = 3000
let noticeTimer: ReturnType<typeof setTimeout> | undefined

const show = (notice: Notice) => {
  clearTimeout(noticeTimer)
  set({ notice })
  noticeTimer = setTimeout(() => {
    set({ notice: undefined })
  }, NOTICE_MS)
}

export const setLock = (lock: Lock) => {
  set(lock === 'open' ? { lock } : { lock, conversation: undefined })
}

export const report = (error: unknown) => {
  if (!(error instanceof api.ApiError)) throw error
  if (error.status === 401)
    set({ me: 'signed-out', chats: undefined, requests: [], conversation: undefined })
  else if (error.status === 403) setLock('away')
  else show({ kind: 'problem', text: error.message })
}

const loadMe = async () => {
  try {
    set({ me: await api.fetchMe() })
  } catch (error) {
    report(error)
    if (get().me === 'loading') setTimeout(() => void loadMe(), RETRY_MS)
  }
}

let latestLoad: symbol | undefined

export const loadChats = async () => {
  const load = Symbol('load')
  latestLoad = load
  try {
    const chats = await api.fetchChats()
    if (latestLoad === load || !get().chats) set({ chats })
  } catch (error) {
    report(error)
  } finally {
    if (latestLoad === load) latestLoad = undefined
  }
}

export const start = () => Promise.all([loadMe(), loadChats()])

export const signIn = async (name: string) => {
  try {
    await api.signIn(name)
    await start()
  } catch (error) {
    report(error)
  }
}

export const rename = async (typed: string) => {
  try {
    const { name } = await api.saveName(typed)
    set(({ me }) => (typeof me === 'object' ? { me: { ...me, name } } : {}))
    return true
  } catch (error) {
    report(error)
    return false
  }
}

const leaveWith = async (request: () => Promise<unknown>) => {
  try {
    await request()
    replaceRoute({ name: 'chats' })
    location.reload()
  } catch (error) {
    report(error)
  }
}

export const signOut = () => leaveWith(api.signOut)

export const deleteAccount = () => leaveWith(api.deleteAccount)

const raiseChat = async (chat: number, unread?: number) => {
  const chats = moveToTop(get().chats ?? [], chat, unread)
  if (chats) set({ chats })
  if (!chats || latestLoad) await loadChats()
}

const setUnread = (chat: number, unread: number) => {
  set(({ chats }) => ({ chats: chats?.map((c) => (c.id === chat ? { ...c, unread } : c)) }))
}

const updateConversation = (chat: number, change: (current: Conversation) => Conversation) => {
  set(({ conversation }) =>
    conversation?.chat === chat ? { conversation: change(conversation) } : {},
  )
}

export const loadNewest = async () => {
  const chat = get().conversation?.chat
  if (chat === undefined) return
  try {
    const newest = await api.fetchMessages(chat)
    updateConversation(chat, (current) => ({
      ...current,
      messages: joinNewest(current.messages, newest),
    }))
    setUnread(chat, 0)
  } catch (error) {
    report(error)
  }
}

export const openConversation = (chat: number) => {
  set({ conversation: { chat, messages: [], hasOlder: true } })
  return loadNewest()
}

export const closeConversation = () => {
  set({ conversation: undefined })
}

let loadingOlder = false

export const loadOlder = async () => {
  const { conversation } = get()
  const before = conversation?.messages[0]?.id
  if (!conversation?.hasOlder || before === undefined || loadingOlder) return
  loadingOlder = true
  try {
    const older = await api.fetchMessages(conversation.chat, before)
    updateConversation(conversation.chat, (current) =>
      current.messages[0]?.id === before
        ? { ...current, messages: [...older, ...current.messages], hasOlder: older.length > 0 }
        : current,
    )
  } catch (error) {
    report(error)
  } finally {
    loadingOlder = false
  }
}

export const send = async (chat: number, text: string) => {
  try {
    const sent = await api.sendMessage(chat, text)
    updateConversation(chat, (current) => ({
      ...current,
      messages: joinSent(current.messages, sent),
    }))
    void raiseChat(chat)
    return true
  } catch (error) {
    report(error)
    return false
  }
}

export const receive = async ({ chat, sender, from, unread }: Waiting) => {
  if (get().conversation?.chat === chat && document.visibilityState === 'visible') {
    await loadNewest()
    await raiseChat(chat)
    return
  }
  show({ kind: 'message', sender, from, unread })
  await raiseChat(chat, unread)
}

export const saveToilet = async (place: api.Place, spot: api.Spot) => {
  try {
    const saved = await api.saveToilet(place, spot)
    setLock('away')
    set(({ me }) =>
      typeof me === 'object'
        ? { me: { ...me, toilets: [...me.toilets.filter((t) => t.place !== place), saved] } }
        : {},
    )
    return true
  } catch (error) {
    report(error)
    return false
  }
}
