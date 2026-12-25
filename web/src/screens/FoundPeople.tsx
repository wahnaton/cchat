import type { Person } from '../state/api.ts'
import { requestFriend } from '../state/friends.ts'
import { SmallButton } from '../ui/buttons.tsx'
import '../ui/Card.css'
import { PersonRow } from '../ui/PersonRow.tsx'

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

interface Props {
  people: Person[] | undefined
  onAsked: (person: Person) => void
}

export const FoundPeople = ({ people, onAsked }: Props) => {
  if (!people) return null
  if (people.length === 0) return <p role="status">No one has that username.</p>
  return (
    <ul className="card">
      {people.map((person) => (
        <PersonRow key={person.id} person={person}>
          <Friendship person={person} onAsked={onAsked} />
        </PersonRow>
      ))}
    </ul>
  )
}
