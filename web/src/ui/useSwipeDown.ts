import { type PointerEvent, type RefObject, useRef } from 'react'

const CLOSING_SHARE = 0.3
const FLICK_PX_PER_MS = 0.5

export const isDismissal = (distance: number, elapsedMs: number, height: number) =>
  distance > height * CLOSING_SHARE || distance / Math.max(elapsedMs, 1) > FLICK_PX_PER_MS

export const useSwipeDown = (sheet: RefObject<HTMLElement | null>, onDismiss: () => void) => {
  const start = useRef<{ y: number; at: number }>(undefined)

  const settle = (transform: string) => {
    start.current = undefined
    sheet.current?.classList.remove('dragging')
    sheet.current?.style.setProperty('transform', transform)
  }

  return {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      if (!event.isPrimary || (event.target as Element).closest('button')) return
      event.currentTarget.setPointerCapture(event.pointerId)
      start.current = { y: event.clientY, at: event.timeStamp }
    },
    onPointerMove: ({ clientY }: PointerEvent<HTMLElement>) => {
      if (!start.current) return
      const distance = Math.max(clientY - start.current.y, 0)
      sheet.current?.classList.add('dragging')
      sheet.current?.style.setProperty('transform', `translateY(${String(distance)}px)`)
    },
    onPointerUp: ({ clientY, timeStamp }: PointerEvent<HTMLElement>) => {
      if (!start.current || !sheet.current) return
      const { y, at } = start.current
      if (!isDismissal(clientY - y, timeStamp - at, sheet.current.offsetHeight)) {
        settle('')
        return
      }
      settle('translateY(110%)')
      const sliding = sheet.current.getAnimations().map(({ finished }) => finished)
      void Promise.allSettled(sliding).then(onDismiss)
    },
    onPointerCancel: () => {
      settle('')
    },
  }
}
