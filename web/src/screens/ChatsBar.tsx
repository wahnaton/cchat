import { pathTo } from '../state/route.ts'
import { RoundLink } from '../ui/buttons.tsx'
import { Icon } from '../ui/Icon.tsx'
import './ChatsBar.css'

interface Props {
  typed: string
  onType: (typed: string) => void
}

export const ChatsBar = ({ typed, onType }: Props) => (
  <div className="chats-bar">
    <search className="chats-search glass solid">
      <Icon name="search" size={20} />
      <input
        type="search"
        aria-label="Search chats"
        placeholder="Search"
        autoComplete="off"
        enterKeyHint="search"
        value={typed}
        onChange={(event) => {
          onType(event.target.value)
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.currentTarget.blur()
        }}
      />
    </search>
    <RoundLink
      icon="compose"
      label="New message"
      look="glass solid"
      href={pathTo({ name: 'compose' })}
    />
  </div>
)
