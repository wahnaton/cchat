import { pathTo } from '../state/route.ts'
import { RoundLink } from '../ui/buttons.tsx'
import { SearchField } from '../ui/SearchField.tsx'
import './ChatsBar.css'

interface Props {
  typed: string
  onType: (typed: string) => void
}

export const ChatsBar = ({ typed, onType }: Props) => (
  <div className="chats-bar">
    <search>
      <SearchField label="Search chats" placeholder="Search" typed={typed} onType={onType} />
    </search>
    <RoundLink
      icon="compose"
      label="New message"
      look="glass solid"
      href={pathTo({ name: 'compose' })}
    />
  </div>
)
