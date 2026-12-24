import { HOME, PARK, WORK } from './spots.ts'

const PRECISE_METERS = 10
const VAGUE_METERS = 500
const PERMISSION_DENIED = 1

const readings = {
  home: { ...HOME, accuracy: PRECISE_METERS },
  work: { ...WORK, accuracy: PRECISE_METERS },
  away: { ...PARK, accuracy: PRECISE_METERS },
  vague: { ...PARK, accuracy: VAGUE_METERS },
}

const at = new URLSearchParams(location.search).get('at') ?? 'home'

const getCurrentPosition = (found: (position: object) => void, failed: (error: object) => void) => {
  if (at === 'off') {
    failed({ code: PERMISSION_DENIED, PERMISSION_DENIED })
    return
  }
  const { lat, lon, accuracy } = readings[at in readings ? (at as keyof typeof readings) : 'home']
  found({ coords: { latitude: lat, longitude: lon, accuracy } })
}

Object.defineProperty(navigator, 'geolocation', { value: { getCurrentPosition } })
