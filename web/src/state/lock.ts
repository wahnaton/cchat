import { checkLocation, type LockCheck } from './api.ts'
import { isStillFarAway, type SentCheck } from './far.ts'
import { readLocation } from './location.ts'
import { report, setLock, useStore } from './store.ts'

const CHECK_EVERY_MS = 5000
const CHECK_EVERY_MS_WHILE_OPEN = 20_000

let expiry: ReturnType<typeof setTimeout> | undefined
let last: SentCheck | undefined

const apply = ({ open, seconds, vague }: LockCheck) => {
  clearTimeout(expiry)
  if (!open) {
    setLock(vague ? 'vague' : 'away')
    return
  }
  setLock('open')
  expiry = setTimeout(() => {
    setLock('away')
  }, seconds * 1000)
}

const check = async (isStopped: () => boolean) => {
  const reading = await readLocation()
  if (isStopped()) return
  if (reading === 'refused') {
    clearTimeout(expiry)
    setLock('refused')
    return
  }
  if (reading === 'unavailable') {
    if (useStore.getState().lock !== 'open') setLock('vague')
    return
  }
  useStore.setState({ position: { lat: reading.lat, lon: reading.lon } })
  const state = useStore.getState()
  const now = performance.now()
  if (isStillFarAway(reading, state, last, now)) return
  const sent = { me: state.me, sentAt: now, foundAway: false }
  last = sent
  try {
    const result = await checkLocation(reading)
    if (isStopped()) return
    apply(result)
    sent.foundAway = !result.open && !result.vague
  } catch (error) {
    report(error)
  }
}

export const keepCheckingLocation = () => {
  let stopped = false
  let next: ReturnType<typeof setTimeout> | undefined
  let checking = false

  const run = async () => {
    clearTimeout(next)
    if (checking || document.visibilityState === 'hidden') return
    checking = true
    await check(() => stopped)
    checking = false
    if (stopped) return
    const isOpen = useStore.getState().lock === 'open'
    next = setTimeout(() => void run(), isOpen ? CHECK_EVERY_MS_WHILE_OPEN : CHECK_EVERY_MS)
  }
  const wake = () => void run()
  const sendAgain = () => {
    last = undefined
    wake()
  }

  document.addEventListener('visibilitychange', sendAgain)
  const stopWatchingToilets = useStore.subscribe((state, previous) => {
    if (state.me !== previous.me) wake()
  })
  sendAgain()

  return () => {
    stopped = true
    clearTimeout(next)
    clearTimeout(expiry)
    document.removeEventListener('visibilitychange', sendAgain)
    stopWatchingToilets()
  }
}
