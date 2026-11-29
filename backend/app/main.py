from __future__ import annotations

import os
from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware

# Load .env if python-dotenv is installed
try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

from . import flights as flight_service
from .airports import search_airports as _search_airports

allowed_origins_env = os.getenv("ALLOWED_ORIGINS", "*")
allowed_origins = [o.strip() for o in allowed_origins_env.split(",") if o.strip()] or ["*"]

app = FastAPI(title="LFTS – Live Flight Tracking System", version="2.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins if "*" not in allowed_origins else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
async def health() -> dict:
    return {"ok": True, "service": "lfts", "version": "2.0", "timestamp": flight_service.utcnow()}


# ── All live flights (with Level-of-Detail / Regional Bounding Box) ──
@app.get("/api/flights")
async def all_flights(
    zoom: float | None = Query(None, description="Current map zoom level (e.g. 2.5 = globe, 6.0 = regional)"),
    min_lat: float | None = Query(None, description="South latitude bound"),
    max_lat: float | None = Query(None, description="North latitude bound"),
    min_lng: float | None = Query(None, description="West longitude bound"),
    max_lng: float | None = Query(None, description="East longitude bound"),
) -> dict:
    return await flight_service.get_all_flights(
        zoom=zoom, min_lat=min_lat, max_lat=max_lat, min_lng=min_lng, max_lng=max_lng
    )


# ── Search by flight number / callsign / ICAO24 ──
@app.get("/api/flights/search")
async def search_flight(
    q: str = Query(..., min_length=1, description="Flight number (AC42), callsign (ACA42), or ICAO24 hex"),
) -> dict:
    return await flight_service.search_flight(q.strip())


# ── Single flight detail + track ──
@app.get("/api/flights/{icao24}")
async def flight_detail(icao24: str) -> dict:
    return await flight_service.get_flight_detail(icao24.strip().lower())


# ── Route search (city-to-city with optional date) ──
@app.get("/api/routes")
async def route_search(
    origin: str = Query(..., alias="from", min_length=1, description="Origin city, airport code, or country"),
    destination: str = Query(..., alias="to", min_length=1, description="Destination city, airport code, or country"),
    date: str | None = Query(None, description="Date in YYYY-MM-DD format (defaults to today)"),
) -> dict:
    return await flight_service.search_route(origin.strip(), destination.strip(), date)


# ── Airport search (for autocomplete) ──
@app.get("/api/airports/search")
async def airport_search(
    q: str = Query(..., min_length=1, description="City, country, airport name, or IATA/ICAO code"),
) -> dict:
    results = _search_airports(q.strip())
    return {
        "query": q,
        "airports": results[:20],
        "count": len(results[:20]),
        "timestamp": flight_service.utcnow(),
    }


# ── Airport arrivals / departures ──
@app.get("/api/airport/{icao}/arrivals")
async def airport_arrivals(icao: str) -> dict:
    return await flight_service.airport_flights(icao.strip().upper(), "arrival")


@app.get("/api/airport/{icao}/departures")
async def airport_departures(icao: str) -> dict:
    return await flight_service.airport_flights(icao.strip().upper(), "departure")


# ── Stats ──
@app.get("/api/stats")
async def stats() -> dict:
    return await flight_service.stats()


# ── Serve Built Frontend in Production (Single-Service Deployment) ──
from pathlib import Path
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

dist_dirs = [
    Path(__file__).resolve().parent.parent.parent / "frontend" / "dist",
    Path(__file__).resolve().parent.parent / "dist",
    Path("/app/frontend/dist"),
]
dist_dir = next((d for d in dist_dirs if d.is_dir()), None)

if dist_dir and (dist_dir / "index.html").exists():
    if (dist_dir / "assets").is_dir():
        app.mount("/assets", StaticFiles(directory=str(dist_dir / "assets")), name="assets")

    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        if full_path.startswith("api/"):
            return {"error": "API route not found"}
        target = dist_dir / full_path
        if target.is_file():
            return FileResponse(target)
        return FileResponse(dist_dir / "index.html")
