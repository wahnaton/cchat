import { Component, type ReactNode } from 'react'
import { WideButton } from './buttons.tsx'
import { Plate } from './Plate.tsx'
import { Say } from './Say.tsx'

const reload = () => {
  location.reload()
}

export class MapBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  override render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="centered">
        <Say plate={<Plate icon="location" size={160} />} title="The Map Didn’t Load">
          Check your connection, or try another browser.
        </Say>
        <WideButton onClick={reload}>Try Again</WideButton>
      </div>
    )
  }
}
