import { pathTo } from '../state/route.ts'
import { useStore } from '../state/store.ts'
import { RoundLink } from '../ui/buttons.tsx'
import { FriendFace } from '../ui/Face.tsx'
import { Plate } from '../ui/Plate.tsx'
import { Say } from '../ui/Say.tsx'
import './Chat.css'
import { LocationOff } from './LocationOff.tsx'
import { OpenChat } from './OpenChat.tsx'

const newMessages = (count: number) =>
  `${count === 0 ? 'No' : String(count)} New Message${count === 1 ? '' : 's'}`

const LockedChat = ({ unread }: { unread: number }) => {
  const lock = useStore((state) => state.lock)
  if (lock === 'refused') return <LocationOff />
  return (
    <div className="centered">
      <Say plate={<Plate icon="lock" size={168} />} title={newMessages(unread)}>
        {lock === 'vague' ? 'Can’t pin down your location.' : 'Read them when you’re at a toilet.'}
      </Say>
    </div>
  )
}

export const Chat = ({ id, me }: { id: number; me: number }) => {
  const chat = useStore(({ chats }) => chats?.find((c) => c.id === id))
  const open = useStore((state) => state.lock === 'open')
  return (
    <main className="chat">
      <div className="chat-back">
        <RoundLink icon="back" label="Back to Chats" href={pathTo({ name: 'chats' })} />
      </div>
      {chat && (
        <>
          <header className="chat-friend">
            <FriendFace person={chat.friend_id} size={52} />
            <h1 className="glass">{chat.friend}</h1>
          </header>
          {open ? <OpenChat id={id} me={me} /> : <LockedChat unread={chat.unread} />}
        </>
      )}
    </main>
  )
}
