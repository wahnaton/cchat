import type { Toilet } from '../state/api.ts'
import { toiletMove, type ToiletMove } from '../state/dates.ts'
import { pathTo } from '../state/route.ts'
import '../ui/Card.css'
import { IconFace } from '../ui/Face.tsx'
import { Icon } from '../ui/Icon.tsx'
import { Page } from '../ui/Page.tsx'
import { useNow } from '../ui/useNow.ts'
import './Toilets.css'

const describe = (move: ToiletMove) => {
  switch (move.kind) {
    case 'fix':
      return `Can fix until ${move.until}`
    case 'change':
      return 'Can change now'
    case 'wait':
      return `Can change on ${move.until}`
  }
}

const ToiletRow = ({ place, changed_at }: Toilet) => {
  const move = toiletMove(changed_at, useNow())
  const row = (
    <>
      <IconFace>
        <Icon name={place === 'home' ? 'house' : 'briefcase'} size={20} />
      </IconFace>
      <span className="row-text">
        <span>
          <strong>{place === 'home' ? 'Home' : 'Work'}</strong>
          {describe(move)}
        </span>
        {move.kind !== 'wait' && <Icon name="chevron" size={15} />}
      </span>
    </>
  )
  return move.kind === 'wait' ? (
    <div className="row toilet-row">{row}</div>
  ) : (
    <a className="row toilet-row" href={pathTo({ name: 'toilet', place })}>
      {row}
    </a>
  )
}

export const Toilets = ({ toilets }: { toilets: Toilet[] }) => (
  <Page tab="toilets">
    <h1>Toilets</h1>
    <p className="page-status">The “Number 2” app</p>
    <ul className="card">
      {toilets
        .toSorted((a, b) => a.place.localeCompare(b.place))
        .map((toilet) => (
          <li key={toilet.place}>
            <ToiletRow {...toilet} />
          </li>
        ))}
    </ul>
    <p className="toilets-rule">You can change each toilet once a year.</p>
  </Page>
)
