export type Place = 'home' | 'work'

export interface Spot {
  lat: number
  lon: number
}

export interface Reading extends Spot {
  accuracy: number
}

export interface Toilet extends Spot {
  place: Place
  changed_at: number
}

export interface Me {
  id: number
  name: string
  username: string | null
  toilets: Toilet[]
}

export interface Person {
  id: number
  name: string
  username: string
  friendship: 'none' | 'sent' | 'received' | 'friends'
}

export interface Chat {
  id: number
  friend_id: number
  friend: string
  unread: number
}

export interface Inviter {
  id: number
  name: string
}

export interface Message {
  id: number
  sender: number
  content: string
  sent_at: number
}

export interface LockCheck {
  open: boolean
  seconds: number
  vague: boolean
}

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

const UNREACHABLE = 'Can’t reach CrapChat.'

const problemIn = (body: string) => {
  try {
    return (JSON.parse(body) as { error?: string }).error ?? UNREACHABLE
  } catch {
    return UNREACHABLE
  }
}

const call = async (method: string, path: string, body?: object): Promise<unknown> => {
  const { ok, status, text } = await fetch(path, {
    method,
    ...(body && {
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    }),
  })
    .then(async (response) => ({
      ok: response.ok,
      status: response.status,
      text: await response.text(),
    }))
    .catch(() => {
      throw new ApiError(0, UNREACHABLE)
    })
  if (!ok) throw new ApiError(status, problemIn(text))
  try {
    return JSON.parse(text)
  } catch {
    throw new ApiError(0, UNREACHABLE)
  }
}

export const signIn = (name: string) => call('POST', '/sessions', { name })

export const signOut = () => call('DELETE', '/sessions')

export const deleteAccount = () => call('DELETE', '/me')

export const fetchMe = async () => (await call('GET', '/me')) as Me

export const saveName = async (name: string) =>
  (await call('PUT', '/me/name', { name })) as { name: string }

export const saveUsername = async (username: string) =>
  (await call('PUT', '/me/username', { username })) as { username: string }

export const findPeople = async (username: string) =>
  (await call('GET', `/people?username=${encodeURIComponent(username)}`)) as Person[]

export const fetchRequests = async () => (await call('GET', '/friend-requests')) as Person[]

export const requestFriend = async (id: number) =>
  (await call('POST', '/friend-requests', { id })) as Person

export const declineFriend = (id: number) => call('DELETE', `/friend-requests/${String(id)}`)

export const saveToilet = async (place: Place, { lat, lon }: Spot) =>
  (await call('PUT', `/toilets/${place}`, { lat, lon })) as Toilet

export const checkLocation = async (reading: Reading) =>
  (await call('POST', '/location-checks', reading)) as LockCheck

export const createInvite = async () => (await call('POST', '/invites')) as { code: string }

export const fetchInviter = async (code: string) =>
  (await call('GET', `/invites/${code}`)) as Inviter

export const acceptInvite = async (code: string) =>
  (await call('POST', '/friendships', { code })) as { chat: number }

export const fetchChats = async () => (await call('GET', '/chats')) as Chat[]

export const fetchMessages = async (chat: number, before?: number) =>
  (await call(
    'GET',
    `/chats/${String(chat)}/messages${before ? `?before=${String(before)}` : ''}`,
  )) as Message[]

export const sendMessage = async (chat: number, text: string) =>
  (await call('POST', `/chats/${String(chat)}/messages`, { text })) as Message
