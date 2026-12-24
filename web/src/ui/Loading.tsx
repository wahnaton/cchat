import './Loading.css'
import { Plate } from './Plate.tsx'

export const Loading = () => (
  <div className="loading" role="status">
    <Plate icon="toilet" size={120} />
    Vibecrapping…
  </div>
)
