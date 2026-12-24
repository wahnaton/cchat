import './Plate.css'
import { type IconName, Shape } from './Icon.tsx'
import { initialOf } from './initial.ts'

const PETALS = Array.from({ length: 12 }, (_, index) => index * 30)

const Petal = ({ angle }: { angle: number }) => (
  <>
    <g transform={`rotate(${String(angle)} 100 100)`} fill="currentColor">
      <path d="M100 34c-7-6-9-13 0-20 9 7 7 14 0 20z" />
      <path
        d="M93 33c-7 0-12-4-13-11 7 0 12 4 13 11zM107 33c7 0 12-4 13-11-7 0-12 4-13 11z"
        opacity=".55"
      />
    </g>
    <g transform={`rotate(${String(angle + 15)} 100 100)`}>
      <path
        d="M88 37q12-9 24 0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="100" cy="24" r="2.4" fill="currentColor" />
    </g>
  </>
)

const Paints = () => (
  <defs>
    <radialGradient id="glaze" cx=".34" cy=".24" r=".9">
      <stop offset=".25" stopColor="#fff" />
      <stop offset="1" stopColor="#d5e0f0" />
    </radialGradient>
    <radialGradient id="well" cx=".6" cy=".72" r=".75">
      <stop offset=".3" stopColor="#fff" />
      <stop offset="1" stopColor="#e3ebf6" />
    </radialGradient>
    <linearGradient id="brass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#ebd5a0" />
      <stop offset=".5" stopColor="#b8924a" />
      <stop offset="1" stopColor="#e2c88c" />
    </linearGradient>
  </defs>
)

type Props = { size: number } & ({ icon: IconName } | { name: string })

export const Plate = ({ size, ...middle }: Props) => (
  <svg className="plate" width={size} height={size} viewBox="0 0 200 200" aria-hidden="true">
    <Paints />
    <circle cx="100" cy="100" r="98" fill="url(#glaze)" stroke="url(#brass)" strokeWidth="3" />
    <circle cx="100" cy="100" r="91" fill="none" stroke="currentColor" strokeWidth="1.4" />
    {PETALS.map((angle) => (
      <Petal key={angle} angle={angle} />
    ))}
    <circle cx="100" cy="100" r="59" fill="url(#well)" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="100" cy="100" r="55.5" fill="none" stroke="currentColor" strokeWidth=".7" />
    {'icon' in middle ? (
      <g transform="translate(61 61) scale(3.25)">
        <Shape name={middle.icon} />
      </g>
    ) : (
      <text x="100" y="121" textAnchor="middle" fill="currentColor">
        {initialOf(middle.name)}
      </text>
    )}
    <path
      d="M26 70A80 80 0 0 1 68 27"
      fill="none"
      stroke="#fff"
      strokeWidth="4"
      strokeLinecap="round"
      opacity=".4"
    />
  </svg>
)
