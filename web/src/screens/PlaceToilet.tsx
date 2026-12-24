import { lazy, type ReactNode, Suspense, useState } from 'react'
import type { Place, Spot } from '../state/api.ts'
import { saveToilet, useStore } from '../state/store.ts'
import { RoundButton } from '../ui/buttons.tsx'
import { MapBoundary } from '../ui/MapBoundary.tsx'
import './PlaceToilet.css'

const PinMap = lazy(() => import('../ui/PinMap.tsx'))

const WHOLE_WORLD: Spot = { lat: 20, lon: 0 }

interface Props {
  place: Place
  saved: Spot | undefined
  leave?: ReactNode
  onSaved: () => void
  children: ReactNode
}

export const PlaceToilet = ({ place, saved, leave, onSaved, children }: Props) => {
  const here = useStore(
    ({ position, lock }) => position ?? (lock === 'vague' ? WHOLE_WORLD : undefined),
  )
  const [pin, setPin] = useState<Spot>()
  const [saving, setSaving] = useState(false)
  const start = saved ?? here

  const save = async (spot: Spot) => {
    setSaving(true)
    if (await saveToilet(place, spot)) onSaved()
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
          onClick={() => pin && void save(pin)}
        />
      </div>
      <p className="place-hint glass solid">{children}</p>
    </main>
  )
}
