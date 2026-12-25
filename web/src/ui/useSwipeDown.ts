import { type PointerEvent, type RefObject, useRef } from 'react'

const CLOSING_SHARE = 0.3
const FLICK_PX_PER_MS = 0.5
const TAP_SLOP_PX = 8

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
      const selectsText =
        event.pointerType === 'mouse' && (event.target as Element).closest('input')
      if (!event.isPrimary || selectsText) return
      start.current = { y: event.clientY, at: event.timeStamp }
    },
    onPointerMove: ({ clientY, currentTarget, pointerId }: PointerEvent<HTMLElement>) => {
      if (!start.current) return
      const distance = Math.max(clientY - start.current.y, 0)
      const dragging = currentTarget.hasPointerCapture(pointerId)
      if (!dragging && distance < TAP_SLOP_PX) return
      if (!dragging) currentTarget.setPointerCapture(pointerId)
      sheet.current?.classList.add('dragging')
      sheet.current?.style.setProperty('transform', `translateY(${String(distance)}px)`)
    },
    onPointerUp: ({ clientY, timeStamp, currentTarget, pointerId }: PointerEvent<HTMLElement>) => {
      if (!start.current || !sheet.current) return
      if (!currentTarget.hasPointerCapture(pointerId)) {
        start.current = undefined
        return
      }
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
