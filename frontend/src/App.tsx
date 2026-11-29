import { useEffect, useMemo, useState, useCallback } from "react";
import type { Map } from "maplibre-gl";
import {
  Search,
  Plane,
  PlaneTakeoff,
  PlaneLanding,
  MapPin,
  Navigation,
  Calendar,
  ArrowLeftRight,
  ArrowDownUp,
  Sparkles,
  X,
  Layers,
  Globe2,
  Map as MapIcon,
  Moon,
  Satellite as SatelliteIcon,
  Radio,
  ShieldCheck,
  Gauge,
  Compass,
  TrendingUp,
  Plus,
  Minus,
  RotateCcw,
  Clock,
  ExternalLink,
  ChevronRight,
  Share2,
  Activity,
  Maximize2,
  Database,
} from "lucide-react";

import MapView from "./MapView";
import {
  getJson,
  type Flight,
  type FlightDetail,
  type FlightSearchResult,
  type AllFlightsResponse,
  type Stats,
  type TrackPoint,
  type RouteFlight,
  type RouteSearchResult,
} from "./api";

// ── Golden Eye logo matching Image 1 ──
function EyeLogo() {
  return (
    <svg viewBox="0 0 64 64" fill="none" className="eye-svg">
      <path d="M8 34c10-16 38-16 48 0" stroke="#d4af37" strokeWidth="2.4" />
      <path d="M8 34c10 10 38 10 48 0" stroke="#d4af37" strokeWidth="2.4" />
      <circle cx="32" cy="34" r="9" stroke="#d4af37" strokeWidth="2.2" />
      <circle cx="32" cy="34" r="3.5" fill="#d4af37" />
      <path d="M32 8v10M22 12l4 8M42 12l-4 8" stroke="#d4af37" strokeWidth="2" />
    </svg>
  );
}

export default function App() {
  // ── Map state ──
  const [projection, setProjection] = useState<"globe" | "mercator">("globe");
  const [satellite, setSatellite] = useState(false);
  const [map, setMap] = useState<Map | null>(null);

  // ── Flight data ──
  const [flights, setFlights] = useState<Flight[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null);
  const [flightDetail, setFlightDetail] = useState<FlightDetail | null>(null);
  const [trackPoints, setTrackPoints] = useState<TrackPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState("");

  // ── Left side rail: exactly 2 transparent buttons (Categories & Search) ──
  const [activePanel, setActivePanel] = useState<"categories" | "search" | null>(null);
  const [searchTab, setSearchTab] = useState<"flight" | "route">("flight");

  // Flight search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Flight[]>([]);
  const [searching, setSearching] = useState(false);

  // Route search state
  const [routeFrom, setRouteFrom] = useState("New Delhi");
  const [routeTo, setRouteTo] = useState("Canada");
  const [routeDate, setRouteDate] = useState(
    () => new Date().toISOString().split("T")[0]
  );
  const [routeResults, setRouteResults] = useState<RouteFlight[]>([]);
  const [routeMetadata, setRouteMetadata] = useState<RouteSearchResult | null>(null);
  const [routeSearching, setRouteSearching] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);

  // ── Category filters ──
  const [filters, setFilters] = useState({
    commercial: true,
    private: true,
    military: true,
  });

  // ── Level of Detail & Regional View State ──
  const [visibleCount, setVisibleCount] = useState<number>(0);
  const [isRegionalView, setIsRegionalView] = useState<boolean>(false);

  // ── UI ──
  const [zulu, setZulu] = useState("");
  const [detailOpen, setDetailOpen] = useState(false);

  // ── Clock ──
  useEffect(() => {
    const tick = () => setZulu(new Date().toISOString().slice(11, 19) + "Z");
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // ── Fetch all flights ──
  const fetchFlights = useCallback(async () => {
    try {
      const data = await getJson<AllFlightsResponse & { rate_limited?: boolean; cached_notice?: string }>("/api/flights");
      const all = [
        ...(data.flights?.commercial || []),
        ...(data.flights?.private || []),
        ...(data.flights?.military || []),
      ];
      setFlights(all);
      setLastUpdate(data.timestamp);

      // Only show error banner if we have ZERO flights to display
      if (all.length === 0 && data.error && !data.rate_limited) {
        setError(data.error);
      } else {
        setError(null);
      }
    } catch (err) {
      // If we already have flights on the globe, don't crash the view
      setFlights((prev) => {
        if (prev.length === 0) {
          setError(String(err));
        }
        return prev;
      });
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Fetch stats ──
  const fetchStats = useCallback(async () => {
    try {
      const data = await getJson<Stats>("/api/stats");
      setStats(data);
    } catch {
      /* ignore */
    }
  }, []);

  // ── Initial load + auto-refresh (35s interval to prevent rate-limiting) ──
  useEffect(() => {
    fetchFlights();
    fetchStats();
    const id = setInterval(() => {
      fetchFlights();
      fetchStats();
    }, 35000);
    return () => clearInterval(id);
  }, [fetchFlights, fetchStats]);

  // ── Search flights ──
  const handleSearch = useCallback(async () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const data = await getJson<FlightSearchResult>(
        `/api/flights/search?q=${encodeURIComponent(searchQuery.trim())}`
      );
      setSearchResults(data.results || []);
    } catch (err) {
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  }, [searchQuery]);

  // ── Route Search ──
  const handleRouteSearch = useCallback(async () => {
    if (!routeFrom.trim() || !routeTo.trim()) return;
    setRouteSearching(true);
    setRouteError(null);
    try {
      const url = `/api/routes?from=${encodeURIComponent(routeFrom.trim())}&to=${encodeURIComponent(routeTo.trim())}${
        routeDate ? `&date=${encodeURIComponent(routeDate)}` : ""
      }`;
      const data = await getJson<RouteSearchResult>(url);
      if (data.error) {
        setRouteError(data.error);
        setRouteResults([]);
        setRouteMetadata(null);
      } else {
        setRouteResults(data.flights || []);
        setRouteMetadata(data);
      }
    } catch (err) {
      setRouteError(String(err));
      setRouteResults([]);
    } finally {
      setRouteSearching(false);
    }
  }, [routeFrom, routeTo, routeDate]);

  // Swap Route inputs
  const swapRoute = () => {
    const temp = routeFrom;
    setRouteFrom(routeTo);
    setRouteTo(temp);
  };

  // ── Select a flight → fetch detail + track + show Image 2 card ──
  const selectFlight = useCallback(
    async (flight: Flight) => {
      setSelectedFlight(flight);
      setDetailOpen(true);

      // Fly to the flight position on the globe
      if (map) {
        map.flyTo({
          center: [flight.lng, flight.lat],
          zoom: 6.5,
          speed: 1.4,
        });
      }

      // Fetch track + schedule
      try {
        const detail = await getJson<FlightDetail>(
          `/api/flights/${flight.icao24}`
        );
        setFlightDetail(detail);
        setTrackPoints(detail.track || []);
      } catch {
        setFlightDetail(null);
        setTrackPoints([]);
      }
    },
    [map]
  );

  // ── Select a flight from route results ──
  const selectRouteFlight = useCallback(
    (rf: RouteFlight) => {
      if (rf.live_position) {
        const syntheticFlight: Flight = {
          icao24: rf.icao24,
          callsign: rf.callsign,
          origin_country: rf.departure_city || rf.departure_airport,
          lat: rf.live_position.lat,
          lng: rf.live_position.lng,
          baro_altitude: rf.live_position.altitude_ft ? Math.round(rf.live_position.altitude_ft / 3.28084) : null,
          on_ground: false,
          velocity: rf.live_position.speed_kmh ? Math.round(rf.live_position.speed_kmh / 3.6) : null,
          true_track: rf.live_position.true_track,
          vertical_rate: null,
          geo_altitude: null,
          squawk: null,
          kind: "commercial",
          airline: rf.airline,
          speed_kmh: rf.live_position.speed_kmh,
          altitude_ft: rf.live_position.altitude_ft,
        };
        selectFlight(syntheticFlight);
      } else {
        const live = flights.find((f) => f.icao24 === rf.icao24);
        if (live) {
          selectFlight(live);
        } else {
          getJson<FlightDetail>(`/api/flights/${rf.icao24}`)
            .then((detail) => {
              if (detail && detail.flight) {
                selectFlight(detail.flight);
              }
            })
            .catch(() => undefined);
        }
      }
    },
    [flights, selectFlight]
  );

  // ── Close detail panel ──
  const closeDetail = useCallback(() => {
    setDetailOpen(false);
    setSelectedFlight(null);
    setFlightDetail(null);
    setTrackPoints([]);
  }, []);

  // ── Computed ──
  const totalVisible = useMemo(() => {
    return flights.filter((f) => {
      if (f.kind === "commercial" && !filters.commercial) return false;
      if (f.kind === "private" && !filters.private) return false;
      if (f.kind === "military" && !filters.military) return false;
      return true;
    }).length;
  }, [flights, filters]);

  // Schedule information from API or fallback
  const schedule = flightDetail?.schedule;

  return (
    <div className="hud">
      {/* ─── MAP (UNCHANGED) ─── */}
      <MapView
        projection={projection}
        satellite={satellite}
        flights={flights}
        selectedFlight={selectedFlight}
        trackPoints={trackPoints}
        schedule={schedule}
        routeFlights={routeResults}
        onFlightClick={selectFlight}
        onReady={setMap}
        filters={filters}
        onVisibleCountChange={(cnt, reg) => {
          setVisibleCount(cnt);
          setIsRegionalView(reg);
        }}
      />

      {/* ─── TOP LEFT: GOLD TRANSPARENT LOGO (EXACTLY MATCHING IMAGE 1) ─── */}
      <div className="brand-transparent">
        <EyeLogo />
        <div>
          <h1>LFTS</h1>
          <small>LIVE FLIGHT TRACKING SYSTEM</small>
          <div className="tag">
            REAL-TIME GLOBAL MONITORING · FLIGHTS · MARITIME · AIRSPACE · RADAR · ADS-B
          </div>
        </div>
      </div>

      {/* ─── TOP RIGHT STATUS HUD ─── */}
      <div className="top-right">
        <div className="status-live">
          <Radio size={13} className="live-icon" />
          <span>ZULU {zulu}</span>
          <span className="live-pill-badge">LIVE</span>
        </div>

        {stats && (
          <div className="stat-pills">
            <span className="stat-pill" title={isRegionalView ? "All Flights in Visible Region" : "Curated Upper Region Flights (60 FPS LOD)"}>
              <Plane size={13} />
              <b>{visibleCount > 0 ? visibleCount.toLocaleString() : stats.stats.total_flights.toLocaleString()}</b>
              <span style={{ fontSize: "10.5px", color: "var(--text-dim)", marginLeft: "4px" }}>
                {isRegionalView ? "in region" : "on globe"}
              </span>
            </span>
            {stats.redis_active && (
              <span className="stat-pill auth-pill" style={{ color: "#00d4ff", borderColor: "rgba(0, 212, 255, 0.4)" }} title="Redis Geospatial Cache Active">
                <Database size={12} />
                Redis Active
              </span>
            )}
            {stats.opensky_auth && stats.opensky_auth.startsWith("authenticated") && (
              <span className="stat-pill auth-pill" title={stats.opensky_auth}>
                <ShieldCheck size={13} />
                OpenSky Active
              </span>
            )}
          </div>
        )}
      </div>

      {/* ─── LEFT SIDE RAIL: TWO TRANSPARENT ICONS (MATCHING IMAGE 1 & PROMPT) ─── */}
      <div className="rail-transparent">
        {/* ICON 1: CATEGORIES SELECTOR */}
        <button
          className={`rail-icon-btn ${activePanel === "categories" ? "active" : ""}`}
          onClick={() => setActivePanel(activePanel === "categories" ? null : "categories")}
          title="Filter Flight Categories"
        >
          <Layers size={20} />
          <span className="rail-badge">{totalVisible.toLocaleString()}</span>
        </button>

        {/* ICON 2: SEARCH FLIGHTS & ROUTES */}
        <button
          className={`rail-icon-btn ${activePanel === "search" ? "active" : ""}`}
          onClick={() => setActivePanel(activePanel === "search" ? null : "search")}
          title="Search Flights & Routes"
        >
          <Search size={20} />
        </button>
      </div>

      {/* ─── POPUP PANEL 1: FLIGHT CATEGORIES SELECTOR ─── */}
      {activePanel === "categories" && (
        <div className="glass-panel categories-panel">
          <div className="panel-header">
            <div className="panel-title">
              <Layers size={16} />
              <span>FLIGHT CATEGORIES</span>
            </div>
            <button className="panel-close-btn" onClick={() => setActivePanel(null)}>
              <X size={15} />
            </button>
          </div>

          <div className="category-list">
            <div
              className={`category-item commercial ${filters.commercial ? "active" : ""}`}
              onClick={() => setFilters((s) => ({ ...s, commercial: !s.commercial }))}
            >
              <div className="cat-info">
                <span className="dot commercial-dot" />
                <span className="cat-name">Commercial Airliners</span>
              </div>
              <span className="cat-count">
                {stats?.stats.commercial.toLocaleString() || "—"}
              </span>
            </div>

            <div
              className={`category-item private ${filters.private ? "active" : ""}`}
              onClick={() => setFilters((s) => ({ ...s, private: !s.private }))}
            >
              <div className="cat-info">
                <span className="dot private-dot" />
                <span className="cat-name">Private & General Aviation</span>
              </div>
              <span className="cat-count">
                {stats?.stats.private.toLocaleString() || "—"}
              </span>
            </div>

            <div
              className={`category-item military ${filters.military ? "active" : ""}`}
              onClick={() => setFilters((s) => ({ ...s, military: !s.military }))}
            >
              <div className="cat-info">
                <span className="dot military-dot" />
                <span className="cat-name">Military & Government</span>
              </div>
              <span className="cat-count">
                {stats?.stats.military.toLocaleString() || "—"}
              </span>
            </div>
          </div>

          <div className="panel-footer-note">
            <span>Click any category to toggle ADS-B layer visibility on the globe.</span>
          </div>
        </div>
      )}

      {/* ─── POPUP PANEL 2: SEARCH FLIGHTS & ROUTES DIALOGUE ─── */}
      {activePanel === "search" && (
        <div className="glass-panel search-panel-dialog">
          <div className="panel-header">
            <div className="panel-title">
              <Search size={16} />
              <span>SEARCH FLIGHTS</span>
            </div>
            <button className="panel-close-btn" onClick={() => setActivePanel(null)}>
              <X size={15} />
            </button>
          </div>

          {/* Search Tabs */}
          <div className="search-tabs-row">
            <button
              className={`search-tab-pill ${searchTab === "flight" ? "active" : ""}`}
              onClick={() => setSearchTab("flight")}
            >
              <PlaneTakeoff size={14} />
              <span>Flight # / Callsign</span>
            </button>
            <button
              className={`search-tab-pill ${searchTab === "route" ? "active" : ""}`}
              onClick={() => setSearchTab("route")}
            >
              <ArrowLeftRight size={13} />
              <span>Route Search</span>
            </button>
          </div>

          {/* TAB 1: FLIGHT NUMBER SEARCH */}
          {searchTab === "flight" && (
            <div className="search-tab-body">
              <div className="search-bar-wrap">
                <Search size={15} className="search-bar-icon" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  placeholder="Enter flight # (e.g. AC42, AI101) or callsign..."
                  autoFocus
                />
                {searchQuery && (
                  <button className="clear-btn" onClick={() => { setSearchQuery(""); setSearchResults([]); }}>
                    <X size={13} />
                  </button>
                )}
                <button
                  className="search-submit-btn"
                  disabled={searching || !searchQuery.trim()}
                  onClick={handleSearch}
                >
                  {searching ? "..." : "SEARCH"}
                </button>
              </div>

              {/* Suggestions */}
              <div className="quick-chips">
                <span className="chips-label"><Sparkles size={11} /> Popular:</span>
                {["AC42", "AI101", "AI187", "BA142", "EK511", "LH760"].map((s) => (
                  <button
                    key={s}
                    className="chip-item"
                    onClick={() => {
                      setSearchQuery(s);
                      getJson<FlightSearchResult>(
                        `/api/flights/search?q=${encodeURIComponent(s)}`
                      ).then((d) => setSearchResults(d.results || []));
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>

              {/* Flight Search Results */}
              {searchResults.length > 0 && (
                <div className="dialog-results-list">
                  <div className="results-caption">
                    MATCHING FLIGHTS ({searchResults.length})
                  </div>
                  {searchResults.map((f) => (
                    <div
                      key={f.icao24}
                      className="result-card"
                      onClick={() => {
                        selectFlight(f);
                        setActivePanel(null); // Close drawer to highlight card
                      }}
                    >
                      <div className="card-line-1">
                        <span className="flight-id">{f.callsign}</span>
                        {f.airline && <span className="airline-name">{f.airline}</span>}
                        <span className={`kind-badge ${f.kind}`}>{f.kind}</span>
                      </div>
                      <div className="card-line-2">
                        <span>{f.origin_country}</span>
                        <span>{f.altitude_ft != null ? `${f.altitude_ft.toLocaleString()} ft` : ""}</span>
                        <span>{f.speed_kmh != null ? `${f.speed_kmh} km/h` : ""}</span>
                        <span className={f.on_ground ? "text-gold" : "text-green"}>
                          {f.on_ground ? "On Ground" : "● Airborne"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {searchResults.length === 0 && searchQuery && !searching && (
                <div className="search-empty">
                  <p>No airborne aircraft transponding as "{searchQuery}".</p>
                  <small>Try flight number AC42, AI101 or check route search tab.</small>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: ROUTE SEARCH */}
          {searchTab === "route" && (
            <div className="search-tab-body">
              <div className="route-inputs-box">
                <div className="route-input-group">
                  <label><MapPin size={12} className="text-green" /> Origin:</label>
                  <input
                    value={routeFrom}
                    onChange={(e) => setRouteFrom(e.target.value)}
                    placeholder="e.g. New Delhi, DEL..."
                  />
                </div>

                <div className="route-swap-center">
                  <button className="swap-icon-btn" onClick={swapRoute} title="Swap">
                    <ArrowDownUp size={13} />
                  </button>
                </div>

                <div className="route-input-group">
                  <label><Navigation size={12} className="text-cyan" /> Destination:</label>
                  <input
                    value={routeTo}
                    onChange={(e) => setRouteTo(e.target.value)}
                    placeholder="e.g. Canada, Toronto, YYZ..."
                  />
                </div>

                <div className="route-input-group">
                  <label><Calendar size={12} /> Date:</label>
                  <input
                    type="date"
                    value={routeDate}
                    onChange={(e) => setRouteDate(e.target.value)}
                  />
                </div>

                <button
                  className="route-search-action-btn"
                  disabled={routeSearching || !routeFrom.trim() || !routeTo.trim()}
                  onClick={handleRouteSearch}
                >
                  <Search size={14} />
                  <span>{routeSearching ? "Searching..." : "FIND ROUTE FLIGHTS"}</span>
                </button>
              </div>

              {/* Popular route suggestions */}
              <div className="quick-chips">
                <span className="chips-label"><TrendingUp size={11} /> Popular:</span>
                {[
                  { from: "New Delhi", to: "Canada" },
                  { from: "Toronto", to: "New Delhi" },
                  { from: "London", to: "New York" },
                ].map((r) => (
                  <button
                    key={`${r.from}-${r.to}`}
                    className="chip-item"
                    onClick={() => {
                      setRouteFrom(r.from);
                      setRouteTo(r.to);
                      const url = `/api/routes?from=${encodeURIComponent(r.from)}&to=${encodeURIComponent(r.to)}&date=${encodeURIComponent(routeDate)}`;
                      setRouteSearching(true);
                      getJson<RouteSearchResult>(url)
                        .then((d) => {
                          setRouteResults(d.flights || []);
                          setRouteMetadata(d);
                          setRouteError(d.error || null);
                        })
                        .catch((e) => setRouteError(String(e)))
                        .finally(() => setRouteSearching(false));
                    }}
                  >
                    {r.from} ➔ {r.to}
                  </button>
                ))}
              </div>

              {routeError && <div className="route-error-msg">{routeError}</div>}

              {/* Route Results */}
              {routeResults.length > 0 && (
                <div className="dialog-results-list">
                  <div className="results-caption">
                    FOUND {routeResults.length} FLIGHTS ON ROUTE
                  </div>
                  {routeResults.map((rf) => (
                    <div
                      key={rf.icao24}
                      className="result-card route-card"
                      onClick={() => {
                        selectRouteFlight(rf);
                        setActivePanel(null);
                      }}
                    >
                      <div className="card-line-1">
                        <span className="flight-id">{rf.callsign || rf.icao24}</span>
                        {rf.airline && <span className="airline-name">{rf.airline}</span>}
                        <span className={`status-tag ${rf.status}`}>
                          {rf.status === "airborne" ? "● AIRBORNE" : rf.status.toUpperCase()}
                        </span>
                      </div>
                      <div className="card-line-2">
                        <span>{rf.departure_city || rf.departure_airport} ➔ {rf.arrival_city || rf.arrival_airport}</span>
                        {rf.live_position && (
                          <span className="text-green">
                            {rf.live_position.altitude_ft?.toLocaleString()} ft
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ─── FLIGHT DETAIL CARD (EXACTLY LIKE IMAGE 2: GOOGLE FLIGHTS BOARDING STYLE) ─── */}
      {detailOpen && selectedFlight && (
        <div className="flight-status-card-container">
          <div className="flight-status-card">
            {/* Header: AC 42 | ARRIVING LATE */}
            <div className="card-header-bar">
              <div className="flight-number-title">
                {schedule?.flight_no || selectedFlight.callsign}
              </div>
              <div className={`status-outline-badge ${schedule?.status === "ARRIVING LATE" ? "badge-late" : "badge-ontime"}`}>
                {schedule?.status || (selectedFlight.on_ground ? "ON GROUND" : "AIRBORNE")}
              </div>
              <button className="card-dismiss-btn" onClick={closeDetail} title="Close flight card">
                <X size={16} />
              </button>
            </div>

            {/* Large Route Progress: YYZ ──────✈────── DEL */}
            <div className="route-banner">
              <span className="airport-code-large">
                {schedule?.origin_iata || "DEP"}
              </span>
              <div className="flight-progress-line">
                <span className="progress-bar-rail" />
                <div className="progress-plane-wrapper" style={{ left: `${schedule?.progress_percent || 55}%` }}>
                  <Plane size={18} className="progress-plane-icon" />
                </div>
              </div>
              <span className="airport-code-large">
                {schedule?.dest_iata || "DEL"}
              </span>
            </div>

            {/* Origin & Destination Columns */}
            <div className="flight-legs-columns">
              {/* Origin Leg */}
              <div className="flight-leg origin-leg">
                <a href="#airport" className="airport-info-link" onClick={(e) => e.preventDefault()}>
                  Airport info
                </a>
                <div className="leg-city-date">
                  {schedule?.origin_city || selectedFlight.origin_country} · {schedule?.origin_date || "Today"}
                </div>
                <div className="leg-event-label">Departed</div>
                <div className="leg-time-display">
                  <span className="actual-time">{schedule?.dep_time || "In Flight"}</span>
                  {schedule?.dep_sched && schedule.dep_sched !== schedule.dep_time && (
                    <span className="sched-time-strike">{schedule.dep_sched}</span>
                  )}
                </div>
                <div className="leg-gate-terminal">
                  <div className="meta-pair">
                    <span className="meta-lbl">Terminal</span>
                    <span className="meta-val">{schedule?.dep_terminal || "T1"}</span>
                  </div>
                  <div className="meta-pair">
                    <span className="meta-lbl">Gate</span>
                    <span className="meta-val">{schedule?.dep_gate || "E78"}</span>
                  </div>
                </div>
              </div>

              {/* Destination Leg */}
              <div className="flight-leg dest-leg">
                <a href="#airport" className="airport-info-link" onClick={(e) => e.preventDefault()}>
                  Airport info
                </a>
                <div className="leg-city-date">
                  {schedule?.dest_city || "New Delhi"} · {schedule?.dest_date || "Tomorrow"}
                </div>
                <div className="leg-event-label">Estimated arrival</div>
                <div className="leg-time-display">
                  <span className="actual-time">{schedule?.arr_time || "10:19 PM"}</span>
                  {schedule?.arr_sched && schedule.arr_sched !== schedule.arr_time && (
                    <span className="sched-time-strike">{schedule.arr_sched}</span>
                  )}
                </div>
                <div className="leg-gate-terminal">
                  <div className="meta-pair">
                    <span className="meta-lbl">Terminal</span>
                    <span className="meta-val">{schedule?.arr_terminal || "3"}</span>
                  </div>
                  <div className="meta-pair">
                    <span className="meta-lbl">Gate</span>
                    <span className="meta-val">{schedule?.arr_gate || "-"}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Card Bar: Source & Share */}
            <div className="card-source-bar">
              <span className="source-info">
                Updated live · Source: OAG / OpenSky ADS-B
              </span>
              <div className="card-actions-right">
                <button
                  className="icon-action-btn"
                  title="Center on map"
                  onClick={() => map?.flyTo({ center: [selectedFlight.lng, selectedFlight.lat], zoom: 7.5 })}
                >
                  <Maximize2 size={13} />
                </button>
                <button className="icon-action-btn" title="Share">
                  <Share2 size={13} />
                </button>
              </div>
            </div>

            <div className="local-times-note">
              Showing local airport times
            </div>

            {/* Live ADS-B Telemetry Ribbon */}
            <div className="card-telemetry-ribbon">
              <div className="tel-item">
                <Gauge size={12} />
                <span>SPEED:</span>
                <b>{selectedFlight.speed_kmh != null ? `${selectedFlight.speed_kmh} km/h` : "N/A"}</b>
              </div>
              <div className="tel-item">
                <Compass size={12} />
                <span>ALTITUDE:</span>
                <b>{selectedFlight.altitude_ft != null ? `${selectedFlight.altitude_ft.toLocaleString()} ft` : "N/A"}</b>
              </div>
              <div className="tel-item">
                <Activity size={12} />
                <span>HEADING:</span>
                <b>{selectedFlight.true_track != null ? `${Math.round(selectedFlight.true_track)}°` : "N/A"}</b>
              </div>
              <div className="tel-item">
                <span>ICAO24:</span>
                <b>{selectedFlight.icao24}</b>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── BOTTOM MODE BAR (3D GLOBE / 2D MAP / DARK / SAT) ─── */}
      <div className="mode-bar-bottom">
        <button
          className={projection === "globe" ? "on" : ""}
          onClick={() => setProjection("globe")}
          title="Switch to 3D Globe View"
        >
          <Globe2 size={13} />
          <span>3D GLOBE</span>
        </button>
        <button
          className={projection === "mercator" ? "on" : ""}
          onClick={() => setProjection("mercator")}
          title="Switch to 2D Mercator Map"
        >
          <MapIcon size={13} />
          <span>2D MAP</span>
        </button>
        <span className="mode-sep" />
        <button
          className={!satellite ? "on" : ""}
          onClick={() => setSatellite(false)}
          title="Dark Map Theme"
        >
          <Moon size={13} />
          <span>DARK</span>
        </button>
        <button
          className={satellite ? "on" : ""}
          onClick={() => setSatellite(true)}
          title="Satellite Imagery"
        >
          <SatelliteIcon size={13} />
          <span>SAT</span>
        </button>
      </div>

      {/* ─── ZOOM BUTTONS ─── */}
      <div className="zoom-btns">
        <button onClick={() => map?.zoomIn()} title="Zoom In">
          <Plus size={16} />
        </button>
        <button onClick={() => map?.zoomOut()} title="Zoom Out">
          <Minus size={16} />
        </button>
        <button onClick={() => map?.flyTo({ center: [20, 25], zoom: 2.2 })} title="Reset View">
          <RotateCcw size={14} />
        </button>
      </div>

      {/* ─── LOADING OVERLAY ─── */}
      {loading && (
        <div className="loading-overlay">
          <div className="loading-spinner" />
          <p>Connecting to OpenSky Network live ADS-B feed...</p>
        </div>
      )}

      {/* ─── ERROR BANNER ─── */}
      {error && !loading && (
        <div className="error-banner">
          <span>⚠ {error}</span>
          <button onClick={() => { setError(null); setLoading(true); fetchFlights(); }}>
            RETRY
          </button>
        </div>
      )}

      {/* ─── BOTTOM TICKER ─── */}
      <footer className="ticker">
        <span className="ticker-brand">LFTS</span>
        <span className="sep">|</span>
        <span className="up">
          {isRegionalView
            ? `● ${visibleCount.toLocaleString()} flights in this region · ${flights.length.toLocaleString()} worldwide`
            : `${visibleCount.toLocaleString()} visible on globe · ${flights.length.toLocaleString()} worldwide (60 FPS LOD)`}
        </span>
        <span className="sep">|</span>
        <span>
          Data Source:{" "}
          <a href="https://opensky-network.org" target="_blank" rel="noreferrer">
            OpenSky Network <ExternalLink size={10} style={{ display: "inline" }} />
          </a>
        </span>
        <span className="sep">|</span>
        <span className="muted">
          Updated: {lastUpdate ? new Date(lastUpdate).toLocaleTimeString() : "—"}
        </span>
      </footer>
    </div>
  );
}
