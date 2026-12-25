import { pathTo } from '../state/route.ts'
import { useStore } from '../state/store.ts'
import { Badge } from '../ui/Badge.tsx'
import { RoundLink } from '../ui/buttons.tsx'
import { FriendFace } from '../ui/Face.tsx'
import './ChatsCorner.css'

export const ChatsCorner = ({ me }: { me: number }) => {
  const requests = useStore((state) => state.requests.length)
  return (
    <div className="chats-corner">
      <div className="add-friend">
        <RoundLink
          icon="plus"
          label="Add a friend"
          href={pathTo({ name: 'invite' })}
          aria-describedby="request-count"
        />
        <span id="request-count">
          <Badge count={requests} of="friend requests" />
        </span>
      </div>
      <a className="profile-link" aria-label="Profile" href={pathTo({ name: 'profile' })}>
        <FriendFace person={me} size={44} />
      </a>
    </div>
  )
}
