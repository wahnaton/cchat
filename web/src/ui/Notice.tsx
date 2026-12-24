import { useStore } from '../state/store.ts'
import { Badge } from './Badge.tsx'
import { FriendFace } from './Face.tsx'
import './Notice.css'

export const Notice = () => {
  const notice = useStore((state) => state.notice)
  if (!notice) return null
  if (notice.kind === 'problem') {
    return (
      <div role="alert" className="notice problem glass solid">
        {notice.text}
      </div>
    )
  }
  return (
    <div role="status" className="notice glass solid">
      <FriendFace person={notice.sender} size={44} />
      <div className="notice-text">
        <strong>{notice.from}</strong>
        <span>New message</span>
      </div>
      <Badge count={notice.unread} />
    </div>
  )
}
