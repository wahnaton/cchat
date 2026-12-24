import { useEffect, useState } from 'react'
import type { Inviter } from '../state/api.ts'
import { acceptInvite, findInviter } from '../state/invite.ts'
import { WideButton } from '../ui/buttons.tsx'
import { Plate } from '../ui/Plate.tsx'
import { Say } from '../ui/Say.tsx'
import './AcceptInvite.css'

export const AcceptInvite = ({ code }: { code: string }) => {
  const [inviter, setInviter] = useState<Inviter>()

  useEffect(() => {
    let stopped = false
    void findInviter(code, () => stopped).then(setInviter)
    return () => {
      stopped = true
    }
  }, [code])

  if (!inviter) return null
  return (
    <main className="accept centered">
      <Say plate={<Plate person={inviter.id} size={200} />} title={inviter.name}>
        Invited you to CrapChat.
      </Say>
      <div className="accept-action">
        <WideButton onClick={() => void acceptInvite(code)}>Add Friend</WideButton>
      </div>
    </main>
  )
}
