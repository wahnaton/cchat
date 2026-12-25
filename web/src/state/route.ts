import { useSyncExternalStore } from 'react'
import type { Place } from './api.ts'

export type Route =
  | { name: 'chats' }
  | { name: 'invite' }
  | { name: 'compose' }
  | { name: 'chat'; id: number }
  | { name: 'profile' }
  | { name: 'toilet'; place: Place }
  | { name: 'accept'; code: string }

export const pathTo = (route: Route) => {
  switch (route.name) {
    case 'chats':
      return '#/'
    case 'invite':
      return '#/invite'
    case 'compose':
      return '#/new'
    case 'chat':
      return `#/chats/${String(route.id)}`
    case 'profile':
      return '#/profile'
    case 'toilet':
      return `#/toilets/${route.place}`
    case 'accept':
      return `#/invite/${route.code}`
  }
}

export const parseRoute = (hash: string): Route => {
  const [, section, detail] = hash.split('/')
  if (section === 'new') return { name: 'compose' }
  if (section === 'profile') return { name: 'profile' }
  if (section === 'toilets' && (detail === 'home' || detail === 'work')) {
    return { name: 'toilet', place: detail }
  }
  if (section === 'invite') {
    return detail && /^\w+$/.test(detail) ? { name: 'accept', code: detail } : { name: 'invite' }
  }
  if (section === 'chats' && detail && /^\d+$/.test(detail)) {
    return { name: 'chat', id: Number(detail) }
  }
  return { name: 'chats' }
}

export const inviteLink = (code: string) => `${location.origin}/${pathTo({ name: 'accept', code })}`

export const replaceRoute = (route: Route) => {
  location.replace(pathTo(route))
}

const onHashChange = (listener: () => void) => {
  window.addEventListener('hashchange', listener)
  return () => {
    window.removeEventListener('hashchange', listener)
  }
}

export const useRoute = () => parseRoute(useSyncExternalStore(onHashChange, () => location.hash))
