import type { Place } from '../state/api.ts'
import { nextMoveAfter } from '../state/dates.ts'
import { WideButton } from '../ui/buttons.tsx'
import { Sheet } from '../ui/Sheet.tsx'
import { useNow } from '../ui/useNow.ts'
import './ConfirmMove.css'

interface Props {
  place: Place
  saving: boolean
  onConfirm: () => void
  onClose: () => void
}

export const ConfirmMove = ({ place, saving, onConfirm, onClose }: Props) => (
  <Sheet title={place === 'home' ? 'Move Home Toilet?' : 'Move Work Toilet?'} onClose={onClose}>
    <p className="confirm-move">
      You can fix a mistake for 24 hours. After that, you can’t change it until{' '}
      <strong>{nextMoveAfter(useNow())}</strong>.
    </p>
    <WideButton disabled={saving} onClick={onConfirm}>
      Move Toilet
    </WideButton>
  </Sheet>
)
