import './Badge.css'

export const Badge = ({ count, of = 'unread' }: { count: number; of?: string }) =>
  count > 0 && (
    <span className="badge">
      {count}
      <span className="hidden-label"> {of}</span>
    </span>
  )
