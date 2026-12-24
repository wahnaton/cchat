import type { Reading } from './api.ts'

const READING_TIMEOUT_MS = 10_000

export const readLocation = () =>
  new Promise<Reading | 'refused' | 'unavailable'>((resolve) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        resolve({ lat: coords.latitude, lon: coords.longitude, accuracy: coords.accuracy })
      },
      (error) => {
        resolve(error.code === error.PERMISSION_DENIED ? 'refused' : 'unavailable')
      },
      { enableHighAccuracy: true, timeout: READING_TIMEOUT_MS, maximumAge: 0 },
    )
  })
