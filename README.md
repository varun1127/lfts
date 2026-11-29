# LFTS — Live Flight Tracking System

A real-time flight tracking application displaying live aircraft positions on an interactive 3D Globe and 2D Map. Users can search for flights by flight number (e.g., **AC42**, **AI101**), transponder callsigns, or search routes between cities/countries (e.g., **New Delhi to Canada**) according to dates.

---

## What was Fixed & Added

1. **Clean Dark Map (No Watermarks)**:
   - Replaced CARTO tiles (which started requiring an API key and displaying "API KEY REQUIRED" watermarks) with styled high-contrast dark OpenStreetMap raster tiles and Esri Satellite imagery.
   - Works fully offline or online without requiring a paid map key.

2. **Flight Number Search (e.g. `AC42`)**:
   - Supports searching by commercial flight numbers like **`AC42`** (Air Canada), **`AI101`** (Air India), **`BA123`** (British Airways), etc.
   - Built-in airline IATA ➔ ICAO callsign converter (`AC` ➔ `ACA`, `AI` ➔ `AIC`, `6E` ➔ `IGO`, etc.) automatically finds the aircraft even when ADS-B transponders only broadcast ICAO callsigns.

3. **Route Search (e.g. New Delhi ➔ Canada by Date)**:
   - Search flights between origin and destination cities or countries.
   - E.g. **From:** `New Delhi` (or `DEL`), **To:** `Canada` (or `Toronto`, `YYZ`, `Vancouver`), **Date:** `YYYY-MM-DD`.
   - Resolves all corresponding international airports and retrieves all departing/arriving flights within that date window from OpenSky.
   - Shows live status: indicates whether each flight is currently **AIRBORNE** (with live coordinates, altitude, speed highlighted on the map) or departed/landed.

4. **Live OpenSky API Key / Credentials**:
   - Works anonymously out-of-the-box (~10 requests/min).
   - To use your own free OpenSky credentials (for 100 requests/min live tracking):
     Create a `c:\lfts\backend\.env` file:
     ```env
     OPENSKY_USERNAME=your_username
     OPENSKY_PASSWORD=your_password
     ```

5. **Redis Geospatial Caching**:
   - Integrated Redis caching via `aioredis` supporting `REDIS_URL`.
   - Caches flight streams, geospatial sets (`GEOADD`/`GEOSEARCH`), and lock states with automated TTL.
   - Transparent, graceful in-memory fallback if Redis is offline or not installed.

6. **Level-of-Detail (LOD) & Smooth Regional Zooming**:
   - **Upper Region View (3D Globe / Zoom < 4.2):** Renders a curated high-altitude global selection (~400–500 flights evenly distributed across continents) delivering silky-smooth 60 FPS globe rotation without GPU lag or visual clutter.
   - **Regional Zoom View (Zoom >= 4.2):** Dynamically reveals **100% of all flights** within that specific region (commercial, regional, private, military).

---

## Architecture

- **Frontend:** React 19, TypeScript, Vite, MapLibre GL JS
- **Backend:** FastAPI, httpx, python-dotenv, uvicorn
- **Data Source:** OpenSky Network (live ADS-B state vectors & tracks)

---

## How to Run

### 1. Backend

```powershell
cd c:\lfts\backend
python -m venv .venv
.\.venv\Scripts\pip install -r requirements.txt
.\.venv\Scripts\python -m uvicorn app.main:app --reload --port 8000
```

### 2. Frontend

```powershell
cd c:\lfts\frontend
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## Deployment & Database FAQ

### Do I need a database for this project?
**No, you do not need a database.** 
- **Ephemeral ADS-B Data:** Aircraft transponder pings change every second. Storing thousands of live coordinates in a database would create unnecessary disk I/O and latency for data that expires in 15–30 seconds.
- **In-Memory StaleTtlCache:** The backend features a custom thread-safe in-memory cache with Stale-While-Revalidate and fallback snapshot mechanisms, delivering sub-millisecond query responses.
- **Embedded Aviation Metadata:** Over 90+ major international airports and 60+ airline IATA/ICAO codes with geodesic route calculations are embedded directly into `app/airports.py`.

*(You would only need a database if you plan to add user accounts, saved favorite flights, or multi-year historical flight playback.)*

---

## Deployment Options

### Option 1: Render / Railway (Recommended, Single Service)
1. Push your repository to GitHub.
2. In [Render](https://render.com) or [Railway](https://railway.app):
   - Choose **New Web Service** and connect your GitHub repo.
   - **Environment:** Docker (it will automatically detect the root `Dockerfile`).
   - Add Environment Variables:
     - `OPENSKY_USERNAME` = your OpenSky account username
     - `OPENSKY_PASSWORD` = your OpenSky account password
   - Click **Deploy**. Your frontend and backend will be live under a single HTTPS domain!

### Option 2: Docker / VPS Deployment
Run with Docker Compose:
```bash
docker compose up -d --build
```
Your app will be available on `http://YOUR_SERVER_IP:8000`.

### Option 3: Split Deployment (Vercel + Render/Railway)
- **Frontend on Vercel:** Point build directory to `frontend`, build command `npm run build`, output directory `dist`. Set rewrite in `vercel.json` pointing `/api/:path*` to your backend URL.
- **Backend on Render:** Deploy `backend` as a Python web service running `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.

| Endpoint | Description |
|---|---|
| `GET /api/flights` | All current airborne flights (commercial, private, military) |
| `GET /api/flights/search?q=AC42` | Search flight by flight number (`AC42`), callsign (`ACA42`), or ICAO24 hex |
| `GET /api/flights/{icao24}` | Detailed flight metrics + recorded path waypoints on globe |
| `GET /api/routes?from=New Delhi&to=Canada&date=2026-11-28` | Query flights traveling between cities/countries on a date |
| `GET /api/airports/search?q=delhi` | Autocomplete / lookup for airports and cities |
| `GET /api/stats` | Real-time tracking statistics and API auth status |
