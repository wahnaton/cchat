import type { ReactNode } from 'react'
import { pathTo } from '../state/route.ts'
import { useStore } from '../state/store.ts'
import { Badge } from './Badge.tsx'
import { Icon } from './Icon.tsx'
import './Page.css'

const Tabs = ({ current }: { current: 'chats' | 'toilets' }) => {
  const unread = useStore(({ chats }) => chats?.reduce((sum, chat) => sum + chat.unread, 0) ?? 0)
  const currentIf = (tab: typeof current) => (tab === current ? 'page' : undefined)
  return (
    <nav aria-label="Main" className="tabs glass">
      <a className="tab" href={pathTo({ name: 'chats' })} aria-current={currentIf('chats')}>
        <Icon name="chat" size={25} />
        Chats
        <Badge count={unread} />
      </a>
      <a className="tab" href={pathTo({ name: 'toilets' })} aria-current={currentIf('toilets')}>
        <Icon name="toilet" size={25} />
        Toilets
      </a>
    </nav>
  )
}

export const Page = ({ tab, children }: { tab: 'chats' | 'toilets'; children: ReactNode }) => (
  <>
    <main className="page">{children}</main>
    <Tabs current={tab} />
  </>
)
