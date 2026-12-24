import { useState } from 'react'
import type { Place, Toilet } from '../state/api.ts'
import { RoundButton } from '../ui/buttons.tsx'
import { PlaceToilet } from './PlaceToilet.tsx'

export const Onboarding = ({ toilets }: { toilets: Toilet[] }) => {
  const home = toilets.find((toilet) => toilet.place === 'home')
  const [place, setPlace] = useState<Place>(home ? 'work' : 'home')
  return (
    <PlaceToilet
      key={place}
      place={place}
      saved={place === 'home' ? home : undefined}
      leave={
        place === 'work' && (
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
