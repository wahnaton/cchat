import { useState } from 'react'
import type { Chat } from '../state/api.ts'
import { findChats } from '../state/chats.ts'
import { pathTo } from '../state/route.ts'
import { type Lock, useStore } from '../state/store.ts'
import { Badge } from '../ui/Badge.tsx'
import '../ui/Card.css'
import { FriendFace } from '../ui/Face.tsx'
import { Icon } from '../ui/Icon.tsx'
import { Loading } from '../ui/Loading.tsx'
import '../ui/Page.css'
import { Plate } from '../ui/Plate.tsx'
import { Say } from '../ui/Say.tsx'
import './Chats.css'
import { ChatsBar } from './ChatsBar.tsx'
import { ChatsCorner } from './ChatsCorner.tsx'

const LOCKED: Record<Exclude<Lock, 'open'>, string> = {
  away: 'Locked until you’re at a toilet',
  vague: 'Can’t pin down your location',
  refused: 'Location is off',
}

const invite = pathTo({ name: 'invite' })

const NoFriends = () => (
  <div className="no-friends">
    <Say plate={<Plate icon="people" size={160} />} title="No Friends Yet">
      Search for a username or send your invite link.
    </Say>
    <a className="wide-button primary" href={invite}>
      Add a Friend
    </a>
  </div>
)

const Status = () => {
  const lock = useStore((state) => state.lock)
  return (
    <p className="page-status" role="status">
      {lock !== 'open' && (
        <>
          <Icon name="lock" size={14} />
          {LOCKED[lock]}
        </>
      )}
    </p>
  )
}

const Friends = ({ chats }: { chats: Chat[] }) => (
  <ul className="card">
    {chats.map(({ id, friend_id, friend, unread }) => (
      <li key={id}>
        <a className="row" href={pathTo({ name: 'chat', id })}>
          <FriendFace person={friend_id} />
          <span className="row-text">
            <span className="row-name" style={{ fontWeight: unread ? 600 : 400 }}>
              {friend}
            </span>
            <Badge count={unread} />
          </span>
        </a>
      </li>
    ))}
  </ul>
)

const Found = ({ chats, typed }: { chats: Chat[]; typed: string }) => {
  const found = findChats(chats, typed)
  if (found.length === 0) return <p className="none-found">No chats with “{typed.trim()}”.</p>
  return <Friends chats={found} />
}

export const Chats = ({ me }: { me: number }) => {
  const chats = useStore((state) => state.chats)
  const [typed, setTyped] = useState('')
  const hasChats = chats !== undefined && chats.length > 0
  return (
    <>
      <main className="page">
        <h1>Chats</h1>
        <ChatsCorner me={me} />
        {hasChats && <Status />}
        {!chats && <Loading />}
        {chats && (
          <div className="page-content">
            {hasChats ? <Found chats={chats} typed={typed} /> : <NoFriends />}
          </div>
        )}
      </main>
      {hasChats && <ChatsBar typed={typed} onType={setTyped} />}
    </>
  )
}
