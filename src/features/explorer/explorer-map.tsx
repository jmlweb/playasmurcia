import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { type MarkerCluster, MarkerClusterGroup } from 'leaflet.markercluster'
import { useEffect, useRef } from 'react'

import {
  getMapboxAttribution,
  mapboxUrl,
  markerIcon,
  removeLeafletMap,
} from '@/features/beaches/leaflet-map'
import { useLocale } from '@/i18n/locale-context'
import { listingMessages } from '@/i18n/messages/listing'
import { localizeHref } from '@/i18n/paths'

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

export function ExplorerMap({ markers }: { markers: ExplorerMapMarker[] }) {
  const locale = useLocale()
  // One object per locale, so it is stable for the life of the page
  const messages = listingMessages[locale].map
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
      attribution: getMapboxAttribution(locale),
      maxZoom: 19,
      detectRetina: true,
    }).addTo(map)
    layerRef.current = new MarkerClusterGroup({
      maxClusterRadius: 50,
      iconCreateFunction: clusterIcon,
      // The plugin sets this as the cluster icon's aria-label, which replaces any
      // screen-reader text inside the icon, so the translated name has to live here
      clusterLabel: (cluster: MarkerCluster) =>
        messages.clusterLabel(cluster.getChildCount()),
    }).addTo(map)
    mapRef.current = map
    return () => {
      removeLeafletMap(map)
      mapRef.current = null
      layerRef.current = null
    }
  }, [messages, locale])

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
          // A raw anchor: the router does not rewrite it to the English path
          `<a href="${localizeHref(`/playas/${encodeURIComponent(marker.slug)}`, locale)}">${escapeHtml(marker.name)}</a>`,
        )
        .addTo(layer)
    }
    if (markers.length > 0) {
      map.fitBounds(L.latLngBounds(markers.map((m) => m.coordinates)), {
        padding: [30, 30],
        maxZoom: 13,
      })
    }
  }, [markers, locale])

  return (
    <>
      <div
        ref={containerRef}
        aria-label={messages.region}
        className="z-0 w-full overflow-hidden rounded-2xl ring-1 ring-gray-200/60"
        role="region"
        style={{ height: 'min(640px, 70vh)' }}
      />
      <p className="mt-2 hidden text-sm text-gray-600 pointer-coarse:block">
        {messages.touchHint}
      </p>
    </>
  )
}
