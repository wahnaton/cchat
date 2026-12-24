import type { Chat } from '../state/api.ts'
import { pathTo } from '../state/route.ts'
import { type Lock, useStore } from '../state/store.ts'
import { Badge } from '../ui/Badge.tsx'
import { RoundLink } from '../ui/buttons.tsx'
import '../ui/Card.css'
import { FriendFace } from '../ui/Face.tsx'
import { Icon } from '../ui/Icon.tsx'
import { Loading } from '../ui/Loading.tsx'
import { Page } from '../ui/Page.tsx'
import { Plate } from '../ui/Plate.tsx'
import { Say } from '../ui/Say.tsx'
import './Chats.css'
import { InviteSheet } from './InviteSheet.tsx'

const STATUS: Record<Lock, string> = {
  open: 'Open',
  away: 'Locked until you’re at a toilet',
  vague: 'Can’t pin down your location',
  refused: 'Location is off',
}

const invite = pathTo({ name: 'invite' })

const NoFriends = () => (
  <div className="no-friends">
    <Say plate={<Plate icon="people" size={160} />} title="No Friends Yet">
      Send someone your invite link.
    </Say>
    <a className="wide-button primary" href={invite}>
      Invite a Friend
    </a>
  </div>
)

const Friends = ({ chats }: { chats: Chat[] }) => {
  const lock = useStore((state) => state.lock)
  return (
    <>
      <p className="page-status" role="status">
        <Icon name={lock === 'open' ? 'unlocked' : 'lock'} size={14} />
        {STATUS[lock]}
      </p>
      <ul className="card">
        {chats.map(({ id, friend, unread }) => (
          <li key={id}>
            <a className="row" href={pathTo({ name: 'chat', id })}>
              <FriendFace name={friend} />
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
    </>
  )
}

export const Chats = ({ inviting }: { inviting: boolean }) => {
  const chats = useStore((state) => state.chats)
  return (
    <>
      <Page tab="chats">
        <h1>Chats</h1>
        {!chats && <Loading />}
        {chats?.length === 0 && <NoFriends />}
        {chats && chats.length > 0 && (
          <>
            <Friends chats={chats} />
            <div className="page-corner">
              <RoundLink icon="plus" label="Invite a friend" href={invite} />
            </div>
          </>
        )}
      </Page>
      {inviting && <InviteSheet />}
    </>
  )
}
