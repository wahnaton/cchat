import type { Toilet } from '../state/api.ts'
import { replaceRoute } from '../state/route.ts'
import { signOut } from '../state/store.ts'
import { WideButton } from '../ui/buttons.tsx'
import { Plate } from '../ui/Plate.tsx'
import '../ui/Say.css'
import { Sheet } from '../ui/Sheet.tsx'
import { ProfileName } from './ProfileName.tsx'
import './ProfileSheet.css'
import { Toilets } from './Toilets.tsx'

interface Props {
  id: number
  name: string
  username: string
  toilets: Toilet[]
}

const close = () => {
  replaceRoute({ name: 'chats' })
}

export const ProfileSheet = ({ id, name, username, toilets }: Props) => (
  <Sheet title="Profile" onClose={close}>
    <div className="profile">
      <div className="say">
        <Plate person={id} size={112} />
        <ProfileName name={name} />
        <p>@{username}</p>
      </div>
      <Toilets toilets={toilets} />
      <WideButton look="glass" onClick={() => void signOut()}>
        Sign Out
      </WideButton>
    </div>
  </Sheet>
)
