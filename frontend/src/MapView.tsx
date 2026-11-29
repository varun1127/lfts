import { useEffect, useRef, useState } from "react";
import maplibregl, { GeoJSONSource, Map } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Flight, TrackPoint, RouteFlight, FlightSchedule } from "./api";

type Props = {
  projection: "globe" | "mercator";
  satellite: boolean;
  flights: Flight[];
  selectedFlight: Flight | null;
  trackPoints: TrackPoint[];
  schedule?: FlightSchedule | null;
  routeFlights: RouteFlight[];
  onFlightClick: (flight: Flight) => void;
  onReady: (map: Map) => void;
  filters: { commercial: boolean; private: boolean; military: boolean };
  onVisibleCountChange?: (count: number, isRegional: boolean) => void;
};

function fc(features: GeoJSON.Feature[]): GeoJSON.FeatureCollection {
  return { type: "FeatureCollection", features };
}

function pt(
  id: string,
  lat: number,
  lng: number,
  props: Record<string, unknown>
): GeoJSON.Feature {
  return {
    type: "Feature",
    id,
    properties: { ...props, _id: id },
    geometry: { type: "Point", coordinates: [lng, lat] },
  };
}

export default function MapView(props: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<Map | null>(null);

  const {
    projection,
    satellite,
    flights,
    selectedFlight,
    trackPoints,
    schedule,
    routeFlights,
    onFlightClick,
    onReady,
    filters,
    onVisibleCountChange,
  } = props;

  const [zoomLevel, setZoomLevel] = useState<number>(2.5);
  const [viewBounds, setViewBounds] = useState<maplibregl.LngLatBounds | null>(null);

  // ── init map ──
  useEffect(() => {
    if (!ref.current || mapRef.current) return;
    const map = new maplibregl.Map({
      container: ref.current,
      style: {
        version: 8,
        sources: {
          osm: {
            type: "raster",
            tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
            tileSize: 256,
            attribution: "&copy; OpenStreetMap contributors",
            maxzoom: 19,
          },
          sat: {
            type: "raster",
            tiles: [
              "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
            ],
            tileSize: 256,
            attribution: "Tiles &copy; Esri",
          },
        },
        layers: [
          {
            id: "background",
            type: "background",
            paint: { "background-color": "#080c14" },
          },
          {
            id: "osm-dark",
            type: "raster",
            source: "osm",
            paint: {
              "raster-brightness-min": 0.0,
              "raster-brightness-max": 0.22,
              "raster-saturation": -0.9,
              "raster-contrast": 0.6,
            },
          },
          {
            id: "sat",
            type: "raster",
            source: "sat",
            layout: { visibility: "none" },
          },
        ],
        glyphs:
          "https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf",
      },
      center: [20, 25],
      zoom: 2.2,
      pitch: 0,
    });

    map.on("load", () => {
      try {
        map.setProjection({ type: "globe" });
        map.setPitch(45);
      } catch {
        /* older runtime */
      }

      // ── Sources ──
      const empty = fc([]);
      map.addSource("flights-src", { type: "geojson", data: empty });
      map.addSource("selected-src", { type: "geojson", data: empty });
      map.addSource("track-src", { type: "geojson", data: empty });
      map.addSource("route-src", { type: "geojson", data: empty });
      map.addSource("route-flown-src", { type: "geojson", data: empty });
      map.addSource("route-remaining-src", { type: "geojson", data: empty });
      map.addSource("airports-src", { type: "geojson", data: empty });

      // ── Flight circles ──
      map.addLayer({
        id: "flights-circle",
        type: "circle",
        source: "flights-src",
        paint: {
          "circle-radius": [
            "interpolate",
            ["linear"],
            ["zoom"],
            1, 2.8,
            3, 3.8,
            6, 5.2,
            9, 7.5,
          ],
          "circle-color": [
            "match",
            ["get", "kind"],
            "commercial", "#00d4ff",
            "military", "#ff4d6d",
            "private", "#c9b6ff",
            "#00d4ff",
          ],
          "circle-stroke-width": 0.8,
          "circle-stroke-color": "rgba(0,0,0,0.7)",
          "circle-opacity": 0.95,
        },
      });

      // ── Flight labels (high zoom) ──
      map.addLayer({
        id: "flights-label",
        type: "symbol",
        source: "flights-src",
        minzoom: 6,
        layout: {
          "text-field": ["get", "callsign"],
          "text-size": 10,
          "text-offset": [0, 1.4],
          "text-anchor": "top",
          "text-font": ["Open Sans Regular"],
        },
        paint: {
          "text-color": "#c0ddf0",
          "text-halo-color": "#000",
          "text-halo-width": 1,
        },
      });

      // ── Route flight markers (larger, gold) ──
      map.addLayer({
        id: "route-circle",
        type: "circle",
        source: "route-src",
        paint: {
          "circle-radius": 8,
          "circle-color": "#ffd700",
          "circle-stroke-width": 2,
          "circle-stroke-color": "#000",
          "circle-opacity": 0.95,
        },
      });
      map.addLayer({
        id: "route-label",
        type: "symbol",
        source: "route-src",
        layout: {
          "text-field": ["get", "callsign"],
          "text-size": 12,
          "text-offset": [0, 1.6],
          "text-anchor": "top",
          "text-font": ["Open Sans Regular"],
        },
        paint: {
          "text-color": "#ffd700",
          "text-halo-color": "#000",
          "text-halo-width": 1.5,
        },
      });

      // ── Selected flight highlight ──
      map.addLayer({
        id: "selected-pulse",
        type: "circle",
        source: "selected-src",
        paint: {
          "circle-radius": 16,
          "circle-color": "transparent",
          "circle-stroke-width": 3,
          "circle-stroke-color": "#ffd700",
        },
      });
      map.addLayer({
        id: "selected-label",
        type: "symbol",
        source: "selected-src",
        layout: {
          "text-field": ["get", "callsign"],
          "text-size": 13,
          "text-offset": [0, -2],
          "text-anchor": "bottom",
          "text-font": ["Open Sans Regular"],
        },
        paint: {
          "text-color": "#ffd700",
          "text-halo-color": "#000",
          "text-halo-width": 1.5,
        },
      });

      // ── Track line ──
      map.addLayer({
        id: "track-line",
        type: "line",
        source: "track-src",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": "#ffd700",
          "line-width": 2.5,
          "line-opacity": 0.8,
          "line-dasharray": [2, 3],
        },
      });

      // ── Flight Traveling Route: Flown Path (Solid Cyan Glow) ──
      map.addLayer({
        id: "route-flown-glow",
        type: "line",
        source: "route-flown-src",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": "#00d4ff",
          "line-width": 7,
          "line-opacity": 0.35,
          "line-blur": 3,
        },
      });
      map.addLayer({
        id: "route-flown-line",
        type: "line",
        source: "route-flown-src",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": "#00d4ff",
          "line-width": 3,
          "line-opacity": 0.95,
        },
      });

      // ── Flight Traveling Route: Remaining Path (Dashed Warm Amber/Coral) ──
      map.addLayer({
        id: "route-remaining-line",
        type: "line",
        source: "route-remaining-src",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": "#f28b82",
          "line-width": 2.5,
          "line-opacity": 0.85,
          "line-dasharray": [3, 3],
        },
      });

      // ── Origin & Destination Airport Markers ──
      map.addLayer({
        id: "airports-circle",
        type: "circle",
        source: "airports-src",
        paint: {
          "circle-radius": 7,
          "circle-color": [
            "match",
            ["get", "type"],
            "origin", "#00d4ff",
            "destination", "#f28b82",
            "#ffd700",
          ],
          "circle-stroke-width": 2.5,
          "circle-stroke-color": "#ffffff",
        },
      });
      map.addLayer({
        id: "airports-label",
        type: "symbol",
        source: "airports-src",
        layout: {
          "text-field": ["get", "label"],
          "text-size": 13,
          "text-offset": [0, -1.8],
          "text-anchor": "bottom",
          "text-font": ["Open Sans Regular"],
        },
        paint: {
          "text-color": "#ffffff",
          "text-halo-color": "#000000",
          "text-halo-width": 2.5,
        },
      });
      map.addLayer({
        id: "airports-sublabel",
        type: "symbol",
        source: "airports-src",
        layout: {
          "text-field": ["get", "city"],
          "text-size": 10.5,
          "text-offset": [0, 1.6],
          "text-anchor": "top",
          "text-font": ["Open Sans Regular"],
        },
        paint: {
          "text-color": "#94a3b8",
          "text-halo-color": "#000000",
          "text-halo-width": 1.5,
        },
      });

      // ── Click handler ──
      map.on("click", "flights-circle", (e) => {
        const f = e.features?.[0];
        if (!f || !f.properties) return;
        const flight: Flight = {
          icao24: f.properties._id as string,
          callsign: f.properties.callsign as string,
          origin_country: f.properties.origin_country as string,
          lat: (f.geometry as GeoJSON.Point).coordinates[1],
          lng: (f.geometry as GeoJSON.Point).coordinates[0],
          baro_altitude: f.properties.baro_altitude as number | null,
          on_ground: f.properties.on_ground as boolean,
          velocity: f.properties.velocity as number | null,
          true_track: f.properties.true_track as number | null,
          vertical_rate: f.properties.vertical_rate as number | null,
          geo_altitude: f.properties.geo_altitude as number | null,
          squawk: f.properties.squawk as string | null,
          kind: f.properties.kind as "commercial" | "private" | "military",
          airline: f.properties.airline as string | null,
          speed_kmh: f.properties.speed_kmh as number | null,
          altitude_ft: f.properties.altitude_ft as number | null,
        };
        onFlightClick(flight);
      });

      map.on("mouseenter", "flights-circle", () => {
        map.getCanvas().style.cursor = "pointer";
      });
      map.on("mouseleave", "flights-circle", () => {
        map.getCanvas().style.cursor = "";
      });
      map.on("mouseenter", "route-circle", () => {
        map.getCanvas().style.cursor = "pointer";
      });
      map.on("mouseleave", "route-circle", () => {
        map.getCanvas().style.cursor = "";
      });

      // ── Level-of-Detail / Regional zoom listeners ──
      map.on("zoom", () => {
        setZoomLevel(map.getZoom());
      });
      map.on("moveend", () => {
        setZoomLevel(map.getZoom());
        try {
          setViewBounds(map.getBounds());
        } catch {
          /* ignore */
        }
      });

      onReady(map);
    });

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── projection ──
  useEffect(() => {
    const map = mapRef.current;
    if (!map?.isStyleLoaded()) return;
    try {
      map.setProjection({
        type: projection === "globe" ? "globe" : "mercator",
      });
    } catch {
      /* ignore */
    }
    map.setPitch(projection === "globe" ? 45 : 0);
  }, [projection]);

  // ── satellite toggle ──
  useEffect(() => {
    const map = mapRef.current;
    if (!map?.getLayer("sat")) return;
    map.setLayoutProperty("sat", "visibility", satellite ? "visible" : "none");
    // Hide/show the dark OSM layer
    if (map.getLayer("osm-dark")) {
      map.setLayoutProperty("osm-dark", "visibility", satellite ? "none" : "visible");
    }
  }, [satellite]);

  // ── update flight markers (LOD from upper region & all flights when zoomed into a region) ──
  useEffect(() => {
    const map = mapRef.current;
    if (!map?.getSource("flights-src")) return;

    const isUpperRegion = zoomLevel < 4.2;

    const visible = flights.filter((f) => {
      // 1. Kind filters
      if (f.kind === "commercial" && !filters.commercial) return false;
      if (f.kind === "private" && !filters.private) return false;
      if (f.kind === "military" && !filters.military) return false;

      // 2. Always keep selected flight visible
      if (selectedFlight && f.icao24 === selectedFlight.icao24) return true;

      // 3. Upper Region / 3D Globe Mode (Zoom < 4.2):
      // Show fewer curated high-altitude flights (lod_tier === 1) for 60fps smooth rendering
      if (isUpperRegion) {
        return f.lod_tier === 1;
      }

      // 4. Zoomed into a Region (Zoom >= 4.2):
      // Show ALL flights inside the visible regional viewport (with buffer)
      if (viewBounds) {
        const west = viewBounds.getWest() - 0.75;
        const east = viewBounds.getEast() + 0.75;
        const south = viewBounds.getSouth() - 0.75;
        const north = viewBounds.getNorth() + 0.75;

        if (west < east) {
          if (f.lng < west || f.lng > east) return false;
        }
        if (f.lat < south || f.lat > north) return false;
      }

      return true;
    });

    onVisibleCountChange?.(visible.length, !isUpperRegion);

    const features = visible.map((f) =>
      pt(f.icao24, f.lat, f.lng, {
        callsign: f.callsign,
        kind: f.kind,
        origin_country: f.origin_country,
        baro_altitude: f.baro_altitude,
        on_ground: f.on_ground,
        velocity: f.velocity,
        true_track: f.true_track,
        vertical_rate: f.vertical_rate,
        geo_altitude: f.geo_altitude,
        squawk: f.squawk,
        airline: f.airline,
        speed_kmh: f.speed_kmh,
        altitude_ft: f.altitude_ft,
      })
    );
    (map.getSource("flights-src") as GeoJSONSource).setData(fc(features));
  }, [flights, filters, zoomLevel, viewBounds, selectedFlight, onVisibleCountChange]);

  // ── highlight selected flight ──
  useEffect(() => {
    const map = mapRef.current;
    if (!map?.getSource("selected-src")) return;

    if (selectedFlight) {
      const feature = pt(selectedFlight.icao24, selectedFlight.lat, selectedFlight.lng, {
        callsign: selectedFlight.callsign,
      });
      (map.getSource("selected-src") as GeoJSONSource).setData(fc([feature]));
    } else {
      (map.getSource("selected-src") as GeoJSONSource).setData(fc([]));
    }
  }, [selectedFlight]);

  // ── draw track line ──
  useEffect(() => {
    const map = mapRef.current;
    if (!map?.getSource("track-src")) return;

    if (trackPoints.length > 1) {
      const coords = trackPoints.map((tp) => [tp.lng, tp.lat] as [number, number]);
      const geojson: GeoJSON.FeatureCollection = {
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            properties: {},
            geometry: { type: "LineString", coordinates: coords },
          },
        ],
      };
      (map.getSource("track-src") as GeoJSONSource).setData(geojson);
    } else {
      (map.getSource("track-src") as GeoJSONSource).setData(fc([]));
    }
  }, [trackPoints]);

  // ── show route flights on map ──
  useEffect(() => {
    const map = mapRef.current;
    if (!map?.getSource("route-src")) return;

    const airborne = routeFlights.filter((rf) => rf.live_position);
    const features = airborne.map((rf) =>
      pt(rf.icao24, rf.live_position!.lat, rf.live_position!.lng, {
        callsign: rf.callsign,
        airline: rf.airline,
      })
    );
    (map.getSource("route-src") as GeoJSONSource).setData(fc(features));
  }, [routeFlights]);

  // ── draw complete traveling path & airport pins for selected flight ──
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const flownSrc = map.getSource("route-flown-src") as GeoJSONSource | undefined;
    const remSrc = map.getSource("route-remaining-src") as GeoJSONSource | undefined;
    const aptSrc = map.getSource("airports-src") as GeoJSONSource | undefined;

    if (!selectedFlight) {
      flownSrc?.setData(fc([]));
      remSrc?.setData(fc([]));
      aptSrc?.setData(fc([]));
      return;
    }

    // 1. Flown Path (Solid Cyan Glow)
    if (schedule?.flown_path && schedule.flown_path.length > 1) {
      flownSrc?.setData({
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            properties: {},
            geometry: { type: "LineString", coordinates: schedule.flown_path },
          },
        ],
      });
    } else {
      flownSrc?.setData(fc([]));
    }

    // 2. Remaining Path (Dashed Coral/Amber)
    if (schedule?.remaining_path && schedule.remaining_path.length > 1) {
      remSrc?.setData({
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            properties: {},
            geometry: { type: "LineString", coordinates: schedule.remaining_path },
          },
        ],
      });
    } else {
      remSrc?.setData(fc([]));
    }

    // 3. Origin & Destination Airport pins
    if (
      schedule?.origin_lat != null &&
      schedule?.origin_lng != null &&
      schedule?.dest_lat != null &&
      schedule?.dest_lng != null
    ) {
      const airportFeatures: GeoJSON.Feature[] = [
        {
          type: "Feature",
          id: "origin",
          properties: {
            type: "origin",
            label: `DEP: ${schedule.origin_iata}`,
            city: schedule.origin_city || schedule.origin_name,
          },
          geometry: {
            type: "Point",
            coordinates: [schedule.origin_lng, schedule.origin_lat],
          },
        },
        {
          type: "Feature",
          id: "destination",
          properties: {
            type: "destination",
            label: `ARR: ${schedule.dest_iata}`,
            city: schedule.dest_city || schedule.dest_name,
          },
          geometry: {
            type: "Point",
            coordinates: [schedule.dest_lng, schedule.dest_lat],
          },
        },
      ];
      aptSrc?.setData(fc(airportFeatures));

      // 4. Smoothly frame traveling route on map/globe
      const spanLng = Math.abs(schedule.dest_lng - schedule.origin_lng);
      if (spanLng < 170) {
        const minLng = Math.min(schedule.origin_lng, schedule.dest_lng, selectedFlight.lng);
        const maxLng = Math.max(schedule.origin_lng, schedule.dest_lng, selectedFlight.lng);
        const minLat = Math.min(schedule.origin_lat, schedule.dest_lat, selectedFlight.lat);
        const maxLat = Math.max(schedule.origin_lat, schedule.dest_lat, selectedFlight.lat);
        map.fitBounds(
          [
            [minLng, minLat],
            [maxLng, maxLat],
          ],
          {
            padding: { top: 130, bottom: 130, left: 160, right: 380 },
            maxZoom: 6,
            duration: 1800,
          }
        );
      }
    } else {
      aptSrc?.setData(fc([]));
    }
  }, [schedule, selectedFlight]);

  return <div className="map" ref={ref} />;
}
