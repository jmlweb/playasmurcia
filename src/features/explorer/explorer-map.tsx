import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { type MarkerCluster, MarkerClusterGroup } from 'leaflet.markercluster'
import { useEffect, useRef } from 'react'

import {
  mapboxAttribution,
  mapboxUrl,
  markerIcon,
  removeLeafletMap,
} from '@/features/beaches/leaflet-map'

export type ExplorerMapMarker = {
  code: string
  name: string
  slug: string
  coordinates: [number, number]
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

// flex! because Leaflet's unlayered `.leaflet-marker-icon { display: block }`
// beats Tailwind's layered utilities
const ClusterClass =
  'flex! items-center justify-center rounded-full bg-ocean-600 text-sm font-semibold text-white tabular-nums shadow-md ring-2 ring-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean-500'

function clusterIcon(cluster: MarkerCluster) {
  return L.divIcon({
    className: ClusterClass,
    iconSize: L.point(44, 44),
    html: `<span aria-hidden="true">${cluster.getChildCount()}</span>`,
  })
}

// The plugin sets this as the cluster icon's aria-label, which replaces any
// screen-reader text inside the icon, so the Spanish name has to live here
function clusterLabel(cluster: MarkerCluster) {
  return `${cluster.getChildCount()} playas, ampliar zona`
}

export function ExplorerMap({ markers }: { markers: ExplorerMapMarker[] }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const layerRef = useRef<MarkerClusterGroup | null>(null)

  useEffect(() => {
    if (!containerRef.current) return
    const map = L.map(containerRef.current, {
      center: [37.7, -1.0],
      zoom: 9,
      scrollWheelZoom: false,
      // One finger keeps scrolling the page; two fingers move the map
      dragging: !window.matchMedia('(pointer: coarse)').matches,
    })
    L.tileLayer(mapboxUrl, {
      attribution: mapboxAttribution,
      maxZoom: 19,
      detectRetina: true,
    }).addTo(map)
    layerRef.current = new MarkerClusterGroup({
      maxClusterRadius: 50,
      iconCreateFunction: clusterIcon,
      clusterLabel,
    }).addTo(map)
    mapRef.current = map
    return () => {
      removeLeafletMap(map)
      mapRef.current = null
      layerRef.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    const layer = layerRef.current
    if (!map || !layer) return
    layer.clearLayers()
    for (const marker of markers) {
      L.marker(marker.coordinates, {
        alt: marker.name,
        icon: markerIcon,
        title: marker.name,
      })
        .bindPopup(
          `<a href="/playas/${encodeURIComponent(marker.slug)}">${escapeHtml(marker.name)}</a>`,
        )
        .addTo(layer)
    }
    if (markers.length > 0) {
      map.fitBounds(L.latLngBounds(markers.map((m) => m.coordinates)), {
        padding: [30, 30],
        maxZoom: 13,
      })
    }
  }, [markers])

  return (
    <>
      <div
        ref={containerRef}
        aria-label="Mapa de playas"
        className="z-0 w-full overflow-hidden rounded-2xl ring-1 ring-gray-200/60"
        role="region"
        style={{ height: 'min(640px, 70vh)' }}
      />
      <p className="mt-2 hidden text-sm text-gray-600 pointer-coarse:block">
        Usa dos dedos para mover el mapa.
      </p>
    </>
  )
}
