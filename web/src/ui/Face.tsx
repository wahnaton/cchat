import type { CSSProperties, ReactNode } from 'react'
import './Face.css'
import { initialOf } from './initial.ts'

interface Props {
  size: number
  children: ReactNode
}

const Face = ({ size, children }: Props) => (
  <span
    aria-hidden="true"
    className="face"
    style={{ '--size': `${String(size)}px` } as CSSProperties}
  >
    {children}
  </span>
)

export const FriendFace = ({ name, size = 40 }: { name: string; size?: number }) => (
  <Face size={size}>{initialOf(name)}</Face>
)

export const IconFace = ({ children }: { children: ReactNode }) => <Face size={40}>{children}</Face>
