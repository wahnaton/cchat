import { useState } from 'react'
import { signIn } from '../state/store.ts'
import { WideButton } from '../ui/buttons.tsx'
import '../ui/Field.css'
import { Plate } from '../ui/Plate.tsx'
import './SignIn.css'

export const SignIn = () => {
  const [name, setName] = useState('')
  return (
    <main className="sign-in">
      <Plate icon="toilet" size={224} />
      <h1>CrapChat</h1>
      <p>The “Number 2” app</p>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          void signIn(name)
        }}
      >
        <input
          className="field glass"
          aria-label="Your name"
          placeholder="Your name"
          autoComplete="name"
          value={name}
          onChange={(event) => {
            setName(event.target.value)
          }}
        />
        <WideButton type="submit" disabled={!name.trim()}>
          Continue
        </WideButton>
      </form>
    </main>
  )
}
