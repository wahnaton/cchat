import { expect, test } from 'vitest'
import { isDismissal } from '../src/ui/useSwipeDown.ts'

test('a short, slow drag keeps the sheet open', () => {
  expect(isDismissal(60, 400, 500)).toBe(false)
})

test('a long drag closes the sheet at any speed', () => {
  expect(isDismissal(200, 5000, 500)).toBe(true)
})

test('a quick flick closes the sheet', () => {
  expect(isDismissal(60, 60, 500)).toBe(true)
})

test('a flick up keeps the sheet open', () => {
  expect(isDismissal(-200, 60, 500)).toBe(false)
})
