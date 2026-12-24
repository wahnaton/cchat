import { useState } from 'react'
import type { Place, Toilet } from '../state/api.ts'
import { toiletMove } from '../state/dates.ts'
import { RoundButton } from '../ui/buttons.tsx'
import { useNow } from '../ui/useNow.ts'
import { PlaceToilet } from './PlaceToilet.tsx'

export const Onboarding = ({ toilets }: { toilets: Toilet[] }) => {
  const home = toilets.find((toilet) => toilet.place === 'home')
  const [place, setPlace] = useState<Place>(home ? 'work' : 'home')
  const now = useNow()
  const canChangeHome = !home || toiletMove(home.changed_at, now).kind !== 'wait'
  return (
    <PlaceToilet
      key={place}
      place={place}
      saved={place === 'home' ? home : undefined}
      leave={
        place === 'work' &&
        canChangeHome && (
          <RoundButton
            icon="back"
            label="Back"
            onClick={() => {
              setPlace('home')
            }}
          />
        )
      }
      onSaved={() => {
        setPlace('work')
      }}
    >
      Drag the pin onto your bathroom.
      <br />
      Friends never see it.
    </PlaceToilet>
  )
}
