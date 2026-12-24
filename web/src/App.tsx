import { useEffect } from 'react'
import { AcceptInvite } from './screens/AcceptInvite.tsx'
import { Chat } from './screens/Chat.tsx'
import { Chats } from './screens/Chats.tsx'
import { LocationOff } from './screens/LocationOff.tsx'
import { MoveToilet } from './screens/MoveToilet.tsx'
import { Onboarding } from './screens/Onboarding.tsx'
import { PickUsername } from './screens/PickUsername.tsx'
import { SignIn } from './screens/SignIn.tsx'
import { Toilets } from './screens/Toilets.tsx'
import type { Me } from './state/api.ts'
import { useRoute } from './state/route.ts'
import { startSession } from './state/session.ts'
import { useStore } from './state/store.ts'
import { Loading } from './ui/Loading.tsx'
import { Notice } from './ui/Notice.tsx'

const SignedIn = ({ me }: { me: Me }) => {
  const route = useRoute()
  const refused = useStore((state) => state.lock === 'refused')
  useEffect(startSession, [])

  if (refused) return <LocationOff />
  if (route.name === 'accept') return <AcceptInvite key={route.code} code={route.code} />
  if (!me.username) return <PickUsername name={me.name} />
  if (me.toilets.length < 2) return <Onboarding toilets={me.toilets} />
  switch (route.name) {
    case 'chat':
      return <Chat key={route.id} id={route.id} me={me.id} />
    case 'toilets':
      return <Toilets toilets={me.toilets} />
    case 'toilet':
      return <MoveToilet key={route.place} place={route.place} toilets={me.toilets} />
    case 'chats':
    case 'invite':
      return <Chats adding={route.name === 'invite'} username={me.username} />
  }
}

export const App = () => {
  const me = useStore((state) => state.me)
  return (
    <div className="app">
      {me === 'loading' && <Loading />}
      {me === 'signed-out' && <SignIn />}
      {typeof me === 'object' && <SignedIn me={me} />}
      <Notice />
    </div>
  )
}
