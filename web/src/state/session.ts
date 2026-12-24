import { loadRequests } from './friends.ts'
import { keepCheckingLocation } from './lock.ts'
import { listenForMessages } from './socket.ts'
import { loadChats, loadNewest, receive } from './store.ts'

const refresh = () => {
  if (document.visibilityState === 'hidden') return
  void loadChats()
  void loadRequests()
  void loadNewest()
}

export const startSession = () => {
  const stopChecking = keepCheckingLocation()
  const stopListening = listenForMessages({
    onOpen: refresh,
    onWaiting: (waiting) => void receive(waiting),
    onFriends: () => {
      void loadChats()
      void loadRequests()
    },
  })
  document.addEventListener('visibilitychange', refresh)
  return () => {
    stopChecking()
    stopListening()
    document.removeEventListener('visibilitychange', refresh)
  }
}
