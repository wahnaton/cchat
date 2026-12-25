import { useState } from 'react'
import { deleteAccount } from '../state/store.ts'
import { WideButton } from '../ui/buttons.tsx'
import { Sheet } from '../ui/Sheet.tsx'
import './DeleteAccount.css'

export const DeleteAccount = ({ onClose }: { onClose: () => void }) => {
  const [erasing, setErasing] = useState(false)

  const erase = async () => {
    setErasing(true)
    await deleteAccount()
    setErasing(false)
  }

  return (
    <Sheet title="Delete Account?" onClose={onClose}>
      <p className="delete-warning">
        This erases your profile, toilets, friends and every chat, for your friends too. You can’t
        undo it.
      </p>
      <WideButton look="card" disabled={erasing} onClick={() => void erase()}>
        <span className="delete-forever">Delete Account</span>
      </WideButton>
    </Sheet>
  )
}
