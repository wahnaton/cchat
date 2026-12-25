import { lazy, type ReactNode, Suspense, useState } from 'react'
import type { Place, Spot, Toilet } from '../state/api.ts'
import { toiletMove } from '../state/dates.ts'
import { saveToilet, useStore } from '../state/store.ts'
import { RoundButton } from '../ui/buttons.tsx'
import { MapBoundary } from '../ui/MapBoundary.tsx'
import { useNow } from '../ui/useNow.ts'
import { ConfirmMove } from './ConfirmMove.tsx'
import './PlaceToilet.css'

const PinMap = lazy(() => import('../ui/PinMap.tsx'))

const WHOLE_WORLD: Spot = { lat: 20, lon: 0 }

interface Props {
  place: Place
  saved: Toilet | undefined
  leave?: ReactNode
  onSaved: () => void
  children: ReactNode
}

export const PlaceToilet = ({ place, saved, leave, onSaved, children }: Props) => {
  const here = useStore(
    ({ position, lock }) =>
      position ?? (lock === 'vague' || lock === 'refused' ? WHOLE_WORLD : undefined),
  )
  const [pin, setPin] = useState<Spot>()
  const [saving, setSaving] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const now = useNow()
  const start = saved ?? here
  const isYearly = saved && toiletMove(saved.changed_at, now).kind === 'change'
  const isMoved = pin && (pin.lat !== saved?.lat || pin.lon !== saved.lon)

  const save = async (spot: Spot) => {
    setSaving(true)
    if (await saveToilet(place, spot)) onSaved()
    else setConfirming(false)
    setSaving(false)
  }

  return (
    <main className="place">
      {start && (
        <MapBoundary>
          <Suspense>
            <PinMap start={start} zoomedOut={start === WHOLE_WORLD} onPin={setPin} />
          </Suspense>
        </MapBoundary>
      )}
      <div className="place-bar">
        {leave}
        <h1>{place === 'home' ? 'Home Toilet' : 'Work Toilet'}</h1>
        <RoundButton
          icon="check"
          label="Save"
          look="primary"
          disabled={!pin || saving}
          onClick={() => {
            if (isYearly && isMoved) setConfirming(true)
            else if (pin) void save(pin)
          }}
        />
      </div>
      <p className="place-hint glass solid">{children}</p>
      {confirming && pin && (
        <ConfirmMove
          place={place}
          saving={saving}
          onConfirm={() => void save(pin)}
          onClose={() => {
            setConfirming(false)
          }}
        />
      )}
    </main>
  )
}
