import type { ComponentProps } from 'react'
import { useStore } from '../state/store.ts'
import { Badge } from './Badge.tsx'
import { FriendFace } from './Face.tsx'
import './Notice.css'

const showOnTop = (notice: HTMLDivElement | null) => {
  notice?.showPopover()
}

const Banner = ({ className, ...props }: ComponentProps<'div'>) => (
  <div
    ref={showOnTop}
    popover="manual"
    className={`notice glass solid ${className ?? ''}`}
    {...props}
  />
)

export const Notice = () => {
  const notice = useStore((state) => state.notice)
  if (!notice) return null
  if (notice.kind === 'problem') {
    return (
      <Banner key={notice.text} role="alert" className="problem">
        {notice.text}
      </Banner>
    )
  }
  return (
    <Banner role="status">
      <FriendFace person={notice.sender} size={44} />
      <div className="notice-text">
        <strong>{notice.from}</strong>
        <span>New message</span>
      </div>
      <Badge count={notice.unread} />
    </Banner>
  )
}
