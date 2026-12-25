import { pathTo, replaceRoute } from '../state/route.ts'
import { useStore } from '../state/store.ts'
import '../ui/Card.css'
import { FriendFace } from '../ui/Face.tsx'
import { Sheet } from '../ui/Sheet.tsx'
import './NewMessageSheet.css'

const close = () => {
  replaceRoute({ name: 'chats' })
}

export const NewMessageSheet = () => {
  const chats = useStore((state) => state.chats)
  return (
    <Sheet title="New Message" onClose={close}>
      <ul className="card new-message">
        {chats
          ?.toSorted((a, b) => a.friend.localeCompare(b.friend))
          .map(({ id, friend_id, friend }) => (
            <li key={id}>
              <a className="row" href={pathTo({ name: 'chat', id })}>
                <FriendFace person={friend_id} />
                <span className="row-text">
                  <span className="row-name">{friend}</span>
                </span>
              </a>
            </li>
          ))}
      </ul>
    </Sheet>
  )
}
