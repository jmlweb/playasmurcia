// leaflet.markercluster 2 ships types written for Leaflet 2. This project runs
// Leaflet 1.9, so its README says to keep @types/leaflet.markercluster; this
// file maps the v2 named exports onto those Leaflet 1.9 typings.
/// <reference types="leaflet.markercluster" />

declare module 'leaflet.markercluster' {
  import type * as L from 'leaflet'

  module 'leaflet' {
    // oxlint-disable-next-line typescript/consistent-type-definitions -- must be an interface to merge with @types/leaflet.markercluster
    interface MarkerClusterGroupOptions {
      // Added in 2.0: the cluster icon's accessible name ("N markers" by default)
      clusterLabel?: ((cluster: MarkerCluster) => string) | undefined
    }
  }

  export const MarkerClusterGroup: typeof L.MarkerClusterGroup
  export type MarkerClusterGroup = L.MarkerClusterGroup
  export const MarkerCluster: typeof L.MarkerCluster
  export type MarkerCluster = L.MarkerCluster
}
