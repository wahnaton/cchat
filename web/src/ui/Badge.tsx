import './Badge.css'

export const Badge = ({ count }: { count: number }) =>
  count > 0 && (
    <span className="badge">
      {count}
      <span className="hidden-label"> unread</span>
    </span>
  )
