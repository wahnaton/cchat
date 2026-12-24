import { useEffect, useState } from 'react'
import { acceptInvite, findInviter } from '../state/invite.ts'
import { WideButton } from '../ui/buttons.tsx'
import { Plate } from '../ui/Plate.tsx'
import { Say } from '../ui/Say.tsx'
import './AcceptInvite.css'

export const AcceptInvite = ({ code }: { code: string }) => {
  const [inviter, setInviter] = useState<string>()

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
      <Say plate={<Plate name={inviter} size={200} />} title={inviter}>
        Invited you to CrapChat.
      </Say>
      <div className="accept-action">
        <WideButton onClick={() => void acceptInvite(code)}>Add Friend</WideButton>
      </div>
    </main>
  )
}
