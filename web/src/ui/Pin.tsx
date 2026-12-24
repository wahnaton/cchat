import { Shape } from './Icon.tsx'

const DROP = 'M32 70c-3-7-8-9-13-12a27 27 0 1 1 26 0c-5 3-10 5-13 12z'

export const Pin = () => (
  <svg width="64" height="78" viewBox="0 0 64 78" aria-hidden="true">
    <circle cx="32" cy="74" r="3.5" fill="#1b4db3" stroke="#fff" strokeWidth="1.5" />
    <path d={DROP} fill="#b8924a" stroke="#b8924a" strokeWidth="5.5" />
    <path d={DROP} fill="#fff" />
    <circle cx="32" cy="34" r="22.5" fill="none" stroke="#1b4db3" strokeWidth="1.6" />
    <g transform="translate(17.5 18) scale(1.2)" color="#1b4db3">
      <Shape name="toilet" />
    </g>
  </svg>
)
