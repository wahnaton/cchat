import { Plate } from '../ui/Plate.tsx'
import { Say } from '../ui/Say.tsx'

export const LocationOff = () => (
  <main className="centered">
    <Say plate={<Plate icon="location" size={200} />} title="Location Is Off">
      CrapChat needs it to know when you’re at a toilet. Allow location for CrapChat in your
      browser’s settings.
    </Say>
  </main>
)
