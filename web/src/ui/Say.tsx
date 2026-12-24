import type { ReactNode } from 'react'
import './Say.css'

interface Props {
  plate: ReactNode
  title: string
  children: ReactNode
}

export const Say = ({ plate, title, children }: Props) => (
  <div className="say">
    {plate}
    <h2>{title}</h2>
    <p>{children}</p>
  </div>
)
