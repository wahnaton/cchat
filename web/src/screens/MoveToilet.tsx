import type { Place, Toilet } from '../state/api.ts'
import { toiletMove } from '../state/dates.ts'
import { replaceRoute } from '../state/route.ts'
import { RoundButton } from '../ui/buttons.tsx'
import { useNow } from '../ui/useNow.ts'
import './MoveToilet.css'
import { PlaceToilet } from './PlaceToilet.tsx'

const close = () => {
  replaceRoute({ name: 'profile' })
}

const Hint = ({ toilet }: { toilet: Toilet }) => {
  const move = toiletMove(toilet.changed_at, useNow())
  if (move.kind !== 'fix') return 'You can change each toilet once a year.'
  return (
    <>
      Fix a mistake until {move.until}.
      <br />
      After that, once a year.
    </>
  )
}

export const MoveToilet = ({ place, toilets }: { place: Place; toilets: Toilet[] }) => {
  const saved = toilets.find((toilet) => toilet.place === place)
  if (!saved) return null
  return (
    <div className="move-toilet">
      <PlaceToilet
        place={place}
        saved={saved}
        leave={<RoundButton icon="close" label="Cancel" onClick={close} />}
        onSaved={close}
      >
        <Hint toilet={saved} />
      </PlaceToilet>
    </div>
  )
}
