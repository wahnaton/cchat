import { useEffect, useState } from 'react'
import { acceptInvite, fetchInviter } from '../state/api.ts'
import { replaceRoute } from '../state/route.ts'
import { loadChats, report } from '../state/store.ts'
import { WideButton } from '../ui/buttons.tsx'
import { Plate } from '../ui/Plate.tsx'
import { Say } from '../ui/Say.tsx'
import './AcceptInvite.css'

const leave = (error: unknown) => {
  report(error)
  replaceRoute({ name: 'chats' })
}

const accept = async (code: string) => {
  try {
    const { chat } = await acceptInvite(code)
    replaceRoute({ name: 'chat', id: chat })
    await loadChats()
  } catch (error) {
    leave(error)
  }
}

export const AcceptInvite = ({ code }: { code: string }) => {
  const [inviter, setInviter] = useState<string>()

  useEffect(() => {
    fetchInviter(code).then(({ name }) => {
      setInviter(name)
    }, leave)
  }, [code])

  if (!inviter) return null
  return (
    <main className="accept centered">
      <Say plate={<Plate name={inviter} size={200} />} title={inviter}>
        Invited you to CrapChat.
      </Say>
      <div className="accept-action">
        <WideButton onClick={() => void accept(code)}>Add Friend</WideButton>
      </div>
    </main>
  )
}
