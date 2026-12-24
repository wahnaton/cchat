import { useEffect, useState } from 'react'
import * as api from './api.ts'
import { loadChats, report, useStore } from './store.ts'
import { cleanUsername, isUsername } from './username.ts'

const TYPING_PAUSE_MS = 300

export const chooseUsername = async (name: string) => {
  try {
    const { username } = await api.saveUsername(cleanUsername(name))
    useStore.setState(({ me }) => (typeof me === 'object' ? { me: { ...me, username } } : {}))
  } catch (error) {
    report(error)
  }
}

export const loadRequests = async () => {
  try {
    useStore.setState({ requests: await api.fetchRequests() })
  } catch (error) {
    report(error)
  }
}

export const requestFriend = async (id: number) => {
  try {
    const person = await api.requestFriend(id)
    if (person.friendship === 'friends') await Promise.all([loadChats(), loadRequests()])
    return person
  } catch (error) {
    report(error)
    return undefined
  }
}

export const declineFriend = async (id: number) => {
  try {
    await api.declineFriend(id)
    await loadRequests()
  } catch (error) {
    report(error)
  }
}

export const usePeople = (typed: string) => {
  const username = cleanUsername(typed)
  const [found, setFound] = useState<{ username: string; people: api.Person[] }>()

  useEffect(() => {
    if (!isUsername(username)) return undefined
    let stale = false
    const timer = setTimeout(() => {
      api.findPeople(username).then((people) => {
        if (!stale) setFound({ username, people })
      }, report)
    }, TYPING_PAUSE_MS)
    return () => {
      stale = true
      clearTimeout(timer)
    }
  }, [username])

  const update = (person: api.Person) => {
    setFound(
      (current) =>
        current && {
          ...current,
          people: current.people.map((p) => (p.id === person.id ? person : p)),
        },
    )
  }
  return { people: found?.username === username ? found.people : undefined, update }
}
