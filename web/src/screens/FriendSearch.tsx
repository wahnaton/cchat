import { useState } from 'react'
import type { Person } from '../state/api.ts'
import { requestFriend, usePeople } from '../state/friends.ts'
import { SmallButton } from '../ui/buttons.tsx'
import '../ui/Card.css'
import '../ui/Field.css'
import { PersonRow } from '../ui/PersonRow.tsx'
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
      <input
        className="field glass"
        aria-label="Search by username"
        placeholder="Search by username"
        autoCapitalize="none"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        value={typed}
        onChange={(event) => {
          setTyped(event.target.value)
        }}
      />
      {people?.length === 0 && <p role="status">No one has that username.</p>}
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
