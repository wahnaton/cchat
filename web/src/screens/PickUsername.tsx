import { useState } from 'react'
import { chooseUsername } from '../state/friends.ts'
import { cleanUsername, isUsername } from '../state/username.ts'
import { WideButton } from '../ui/buttons.tsx'
import '../ui/Field.css'
import { Plate } from '../ui/Plate.tsx'
import { Say } from '../ui/Say.tsx'
import './PickUsername.css'

export const PickUsername = ({ name }: { name: string }) => {
  const [typed, setTyped] = useState('')
  return (
    <main className="pick-username">
      <Say plate={<Plate name={name} size={160} />} title="Pick a Username">
        Friends can find you by it.
      </Say>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          void chooseUsername(typed)
        }}
      >
        <input
          className="field glass"
          aria-label="Username"
          aria-describedby="username-rule"
          placeholder="Username"
          autoCapitalize="none"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          value={typed}
          onChange={(event) => {
            setTyped(event.target.value)
          }}
        />
        <p id="username-rule">3 to 20 letters, numbers or underscores</p>
        <WideButton type="submit" disabled={!isUsername(cleanUsername(typed))}>
          Continue
        </WideButton>
      </form>
    </main>
  )
}
