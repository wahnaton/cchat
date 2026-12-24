export interface Waiting {
  chat: number
  sender: number
  from: string
  unread: number
}

interface Listener {
  onOpen: () => void
  onWaiting: (waiting: Waiting) => void
  onFriends: () => void
}

const FIRST_RETRY_MS = 1000
const LONGEST_RETRY_MS = 30_000

export const listenForMessages = ({ onOpen, onWaiting, onFriends }: Listener) => {
  let socket: WebSocket
  let retry: ReturnType<typeof setTimeout> | undefined
  let delay = FIRST_RETRY_MS
  let stopped = false

  const connect = () => {
    socket = new WebSocket(`${location.origin.replace(/^http/, 'ws')}/events`)
    socket.onopen = () => {
      delay = FIRST_RETRY_MS
      onOpen()
    }
    socket.onmessage = (event: MessageEvent<string>) => {
      const update = JSON.parse(event.data) as Waiting & { kind: string }
      if (update.kind === 'friends') onFriends()
      else onWaiting(update)
    }
    socket.onclose = () => {
      if (stopped) return
      retry = setTimeout(connect, delay)
      delay = Math.min(delay * 2, LONGEST_RETRY_MS)
    }
  }
  connect()

  return () => {
    stopped = true
    clearTimeout(retry)
    socket.close()
  }
}
