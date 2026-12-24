import type { ReactNode } from 'react'
import type { Person } from '../state/api.ts'
import { FriendFace } from './Face.tsx'
import './PersonRow.css'

export const PersonRow = ({ person, children }: { person: Person; children: ReactNode }) => (
  <li className="row">
    <FriendFace person={person.id} />
    <span className="row-text">
      <span className="person">
        <span className="row-name">{person.name}</span>
        <span className="person-username">@{person.username}</span>
      </span>
      <span className="person-actions">{children}</span>
    </span>
  </li>
)
