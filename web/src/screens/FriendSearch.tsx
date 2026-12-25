import { useState } from 'react'
import type { Person } from '../state/api.ts'
import { requestFriend, usePeople } from '../state/friends.ts'
import { SmallButton } from '../ui/buttons.tsx'
import '../ui/Card.css'
import { PersonRow } from '../ui/PersonRow.tsx'
import { SearchField } from '../ui/SearchField.tsx'
import './FriendSearch.css'

const Friendship = ({ person, onAsked }: { person: Person; onAsked: (person: Person) => void }) => {
  if (person.friendship === 'friends') return 'Friends'
  if (person.friendship === 'sent') return 'Requested'
  const label = person.friendship === 'received' ? 'Accept' : 'Add'
  const ask = async () => {
    const asked = await requestFriend(person.id)
    if (asked) onAsked(asked)
  }
  return (
    <SmallButton aria-label={`${label} ${person.name}`} onClick={() => void ask()}>
      {label}
    </SmallButton>
  )
}

export const FriendSearch = () => {
  const [typed, setTyped] = useState('')
  const { people, update } = usePeople(typed)
  return (
    <search>
      <SearchField
        label="Search by username"
        placeholder="Search by username"
        typed={typed}
        onType={setTyped}
      />
      {people?.length === 0 && (
        <p className="nobody" role="status">
          No one has that username.
        </p>
      )}
      {people && people.length > 0 && (
        <ul className="card found">
          {people.map((person) => (
            <PersonRow key={person.id} person={person}>
              <Friendship person={person} onAsked={update} />
            </PersonRow>
          ))}
        </ul>
      )}
    </search>
  )
}
