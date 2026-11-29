// ─── API helpers & types ───
export async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`${path} ${response.status}`);
  return response.json() as Promise<T>;
}

export type Flight = {
  icao24: string;
  callsign: string;
  origin_country: string;
  lat: number;
  lng: number;
  baro_altitude: number | null;
  on_ground: boolean;
  velocity: number | null;
  true_track: number | null;
  vertical_rate: number | null;
  geo_altitude: number | null;
  squawk: string | null;
  kind: "commercial" | "private" | "military";
  airline: string | null;
  speed_kmh: number | null;
  altitude_ft: number | null;
  lod_tier?: number;
};

export type TrackPoint = {
  time: number;
  lat: number;
  lng: number;
  baro_altitude: number | null;
  true_track: number | null;
  on_ground: boolean;
};

export type FlightSchedule = {
  flight_no: string;
  airline: string;
  status: string;
  origin_iata: string;
  origin_name: string;
  origin_city: string;
  origin_country: string;
  dest_iata: string;
  dest_name: string;
  dest_city: string;
  dest_country: string;
  origin_date: string;
  dest_date: string;
  dep_time: string;
  dep_sched: string;
  dep_terminal: string;
  dep_gate: string;
  arr_time: string;
  arr_sched: string;
  arr_terminal: string;
  arr_gate: string;
  progress_percent: number;
  origin_lat?: number;
  origin_lng?: number;
  dest_lat?: number;
  dest_lng?: number;
  full_path?: [number, number][];
  flown_path?: [number, number][];
  remaining_path?: [number, number][];
};

export type FlightDetail = {
  flight: Flight;
  track: TrackPoint[];
  track_points: number;
  schedule?: FlightSchedule;
  timestamp: string;
  error?: string;
};

export type FlightSearchResult = {
  query: string;
  search_terms: string[];
  results: Flight[];
  count: number;
  timestamp: string;
};

export type AllFlightsResponse = {
  flights: {
    commercial: Flight[];
    private: Flight[];
    military: Flight[];
  };
  total: number;
  commercial_count: number;
  private_count: number;
  military_count: number;
  timestamp: string;
  error?: string;
};

export type Stats = {
  stats: {
    total_flights: number;
    commercial: number;
    private: number;
    military: number;
  };
  opensky_auth: string;
  redis_active?: boolean;
  rate_limited?: boolean;
  timestamp: string;
};

export type Airport = {
  iata: string;
  icao: string;
  name: string;
  city: string;
  country: string;
  lat: number;
  lng: number;
};

export type RouteFlight = {
  icao24: string;
  callsign: string;
  airline: string | null;
  departure_airport: string;
  departure_name: string;
  departure_city: string;
  arrival_airport: string;
  arrival_name: string;
  arrival_city: string;
  first_seen: number | null;
  last_seen: number | null;
  status: "airborne" | "landed" | "departed" | "en_route" | "unknown";
  live_position: {
    lat: number;
    lng: number;
    altitude_ft: number | null;
    speed_kmh: number | null;
    true_track: number | null;
  } | null;
};

export type RouteSearchResult = {
  origin: string;
  destination: string;
  date: string;
  origin_airports: Airport[];
  destination_airports: Airport[];
  flights: RouteFlight[];
  count: number;
  timestamp: string;
  error?: string;
};
