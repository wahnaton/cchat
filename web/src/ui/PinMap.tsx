import { AttributionControl, Map as StreetMap, Marker, setWorkerUrl } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Spot } from '../state/api.ts'
import { Pin } from './Pin.tsx'

const STYLE = 'https://tiles.openfreemap.org/styles/liberty'
const STREET_ZOOM = 18
const WORLD_ZOOM = 1
const BELOW_PIN_TIP_PX = 4

setWorkerUrl(workerUrl)

interface Props {
  start: Spot
  zoomedOut: boolean
  onPin: (spot: Spot) => void
}

const createPinElement = () => {
  const element = document.createElement('div')
  element.className = 'pin'
  return element
}

export default function PinMap({ start, zoomedOut, onPin }: Props) {
  const container = useRef<HTMLDivElement>(null)
  const [first] = useState({ start, zoom: zoomedOut ? WORLD_ZOOM : STREET_ZOOM })
  const [pin] = useState(createPinElement)

  useEffect(() => {
    if (!container.current) return
    const map = new StreetMap({
      container: container.current,
      style: STYLE,
      center: first.start,
      zoom: first.zoom,
      attributionControl: false,
    })
    map.addControl(new AttributionControl({ compact: false }))
    const marker = new Marker({
      element: pin,
      anchor: 'bottom',
      offset: [0, BELOW_PIN_TIP_PX],
      draggable: true,
    })
      .setLngLat(first.start)
      .addTo(map)
    if (first.zoom === STREET_ZOOM) onPin(first.start)
    marker.on('dragend', () => {
      const { lat, lng } = marker.getLngLat().wrap()
      onPin({ lat, lon: lng })
    })
    return () => {
      map.remove()
    }
  }, [first, pin, onPin])

  return (
    <>
      <div ref={container} className="place-map" />
      {createPortal(<Pin />, pin)}
    </>
  )
}
