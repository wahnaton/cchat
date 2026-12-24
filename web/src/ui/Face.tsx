import type { CSSProperties, ReactNode } from 'react'
import './Face.css'
import { Icon } from './Icon.tsx'
import { toiletColor } from './toiletColor.ts'

const ICON_SHARE = 0.55

interface Props {
  size: number
  color?: string | undefined
  children: ReactNode
}

const Face = ({ size, color, children }: Props) => (
  <span
    aria-hidden="true"
    className="face"
    style={{ '--size': `${String(size)}px`, color } as CSSProperties}
  >
    {children}
  </span>
)

export const FriendFace = ({ person, size = 40 }: { person: number; size?: number }) => (
  <Face size={size} color={toiletColor(person)}>
    <Icon name="toilet" size={size * ICON_SHARE} />
  </Face>
)

export const IconFace = ({ children }: { children: ReactNode }) => <Face size={40}>{children}</Face>
