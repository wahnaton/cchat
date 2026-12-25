import { useState } from 'react'
import { usePeople } from '../state/friends.ts'
import { replaceRoute } from '../state/route.ts'
import { SearchField } from '../ui/SearchField.tsx'
import { Sheet } from '../ui/Sheet.tsx'
import './AddFriendSheet.css'
import { FoundPeople } from './FoundPeople.tsx'
import { FriendRequests } from './FriendRequests.tsx'
import { InviteLink } from './InviteLink.tsx'

const close = () => {
  replaceRoute({ name: 'chats' })
}

export const AddFriendSheet = () => {
  const [typed, setTyped] = useState('')
  const { people, update } = usePeople(typed)
  const searching = typed.trim() !== ''
  return (
    <Sheet
      title="Add a Friend"
      onClose={close}
      bar={
        <search>
          <SearchField
            label="Find friends by username"
            placeholder="Find friends…"
            look="glass"
            typed={typed}
            onType={setTyped}
          />
        </search>
      }
    >
      <div className="friend-tray">
        <div className={searching ? 'covered' : ''}>
          <InviteLink />
          <FriendRequests />
        </div>
        {searching && <FoundPeople people={people} onAsked={update} />}
      </div>
    </Sheet>
  )
}
