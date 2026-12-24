import { declineFriend, requestFriend } from '../state/friends.ts'
import { useStore } from '../state/store.ts'
import { RoundButton, SmallButton } from '../ui/buttons.tsx'
import '../ui/Card.css'
import { PersonRow } from '../ui/PersonRow.tsx'
import './FriendRequests.css'

export const FriendRequests = () => {
  const requests = useStore((state) => state.requests)
  if (requests.length === 0) return null
  return (
    <section aria-labelledby="requests-title">
      <h2 id="requests-title" className="requests-title">
        Friend Requests
      </h2>
      <ul className="card">
        {requests.map((person) => (
          <PersonRow key={person.id} person={person}>
            <SmallButton
              aria-label={`Accept ${person.name}`}
              onClick={() => void requestFriend(person.id)}
            >
              Accept
            </SmallButton>
            <RoundButton
              icon="close"
              label={`Decline ${person.name}`}
              look="flat"
              onClick={() => void declineFriend(person.id)}
            />
          </PersonRow>
        ))}
      </ul>
    </section>
  )
}
