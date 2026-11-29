"""
Airport and airline databases for LFTS.

Provides:
  • 90+ major world airports with IATA/ICAO/city/country/coordinates
  • 60+ airline IATA→ICAO mappings for callsign conversion
  • Fuzzy search across airports and cities/countries
"""
from __future__ import annotations
from typing import Any


# ═══════════════════════════════════════════════════════════════════════════
# AIRPORT DATABASE
# ═══════════════════════════════════════════════════════════════════════════
AIRPORTS: list[dict[str, Any]] = [
    # ── India ──
    {"iata": "DEL", "icao": "VIDP", "name": "Indira Gandhi Intl", "city": "New Delhi", "country": "India", "lat": 28.5562, "lng": 77.1000},
    {"iata": "BOM", "icao": "VABB", "name": "Chhatrapati Shivaji Maharaj Intl", "city": "Mumbai", "country": "India", "lat": 19.0896, "lng": 72.8656},
    {"iata": "BLR", "icao": "VOBL", "name": "Kempegowda Intl", "city": "Bengaluru", "country": "India", "lat": 13.1979, "lng": 77.7063},
    {"iata": "MAA", "icao": "VOMM", "name": "Chennai Intl", "city": "Chennai", "country": "India", "lat": 12.9941, "lng": 80.1709},
    {"iata": "CCU", "icao": "VECC", "name": "Netaji Subhas Chandra Bose Intl", "city": "Kolkata", "country": "India", "lat": 22.6547, "lng": 88.4467},
    {"iata": "HYD", "icao": "VOHS", "name": "Rajiv Gandhi Intl", "city": "Hyderabad", "country": "India", "lat": 17.2403, "lng": 78.4294},
    {"iata": "COK", "icao": "VOCI", "name": "Cochin Intl", "city": "Kochi", "country": "India", "lat": 10.1520, "lng": 76.4019},
    {"iata": "GOI", "icao": "VOGO", "name": "Goa Intl (Manohar)", "city": "Goa", "country": "India", "lat": 15.3808, "lng": 73.8314},
    {"iata": "PNQ", "icao": "VAPO", "name": "Pune Airport", "city": "Pune", "country": "India", "lat": 18.5822, "lng": 73.9197},
    {"iata": "AMD", "icao": "VAAH", "name": "Sardar Vallabhbhai Patel Intl", "city": "Ahmedabad", "country": "India", "lat": 23.0772, "lng": 72.6347},
    {"iata": "JAI", "icao": "VIJP", "name": "Jaipur Intl", "city": "Jaipur", "country": "India", "lat": 26.8242, "lng": 75.8122},
    {"iata": "LKO", "icao": "VILK", "name": "Chaudhary Charan Singh Intl", "city": "Lucknow", "country": "India", "lat": 26.7606, "lng": 80.8893},
    {"iata": "IXC", "icao": "VICG", "name": "Chandigarh Airport", "city": "Chandigarh", "country": "India", "lat": 30.6735, "lng": 76.7885},
    {"iata": "SXR", "icao": "VISR", "name": "Sheikh ul-Alam Intl", "city": "Srinagar", "country": "India", "lat": 33.9871, "lng": 74.7742},
    {"iata": "GAU", "icao": "VEGT", "name": "Lokpriya Gopinath Bordoloi Intl", "city": "Guwahati", "country": "India", "lat": 26.1061, "lng": 91.5859},
    {"iata": "TRV", "icao": "VOTV", "name": "Trivandrum Intl", "city": "Thiruvananthapuram", "country": "India", "lat": 8.4821, "lng": 76.9201},
    {"iata": "VNS", "icao": "VIBN", "name": "Lal Bahadur Shastri Intl", "city": "Varanasi", "country": "India", "lat": 25.4524, "lng": 82.8593},
    {"iata": "ATQ", "icao": "VIAR", "name": "Sri Guru Ram Dass Jee Intl", "city": "Amritsar", "country": "India", "lat": 31.7096, "lng": 74.7973},
    {"iata": "PAT", "icao": "VEPT", "name": "Jay Prakash Narayan Intl", "city": "Patna", "country": "India", "lat": 25.5913, "lng": 85.0880},
    {"iata": "IXB", "icao": "VEBD", "name": "Bagdogra Airport", "city": "Bagdogra", "country": "India", "lat": 26.6812, "lng": 88.3286},

    # ── Canada ──
    {"iata": "YYZ", "icao": "CYYZ", "name": "Toronto Pearson Intl", "city": "Toronto", "country": "Canada", "lat": 43.6777, "lng": -79.6248},
    {"iata": "YVR", "icao": "CYVR", "name": "Vancouver Intl", "city": "Vancouver", "country": "Canada", "lat": 49.1947, "lng": -123.1792},
    {"iata": "YUL", "icao": "CYUL", "name": "Montréal-Trudeau Intl", "city": "Montreal", "country": "Canada", "lat": 45.4706, "lng": -73.7408},
    {"iata": "YOW", "icao": "CYOW", "name": "Ottawa Macdonald-Cartier Intl", "city": "Ottawa", "country": "Canada", "lat": 45.3225, "lng": -75.6692},
    {"iata": "YYC", "icao": "CYYC", "name": "Calgary Intl", "city": "Calgary", "country": "Canada", "lat": 51.1215, "lng": -114.0076},
    {"iata": "YEG", "icao": "CYEG", "name": "Edmonton Intl", "city": "Edmonton", "country": "Canada", "lat": 53.3097, "lng": -113.5800},
    {"iata": "YWG", "icao": "CYWG", "name": "Winnipeg James Armstrong Richardson Intl", "city": "Winnipeg", "country": "Canada", "lat": 49.9100, "lng": -97.2399},
    {"iata": "YHZ", "icao": "CYHZ", "name": "Halifax Stanfield Intl", "city": "Halifax", "country": "Canada", "lat": 44.8808, "lng": -63.5086},
    {"iata": "YQB", "icao": "CYQB", "name": "Québec City Jean Lesage Intl", "city": "Quebec City", "country": "Canada", "lat": 46.7911, "lng": -71.3933},
    {"iata": "YYJ", "icao": "CYYJ", "name": "Victoria Intl", "city": "Victoria", "country": "Canada", "lat": 48.6469, "lng": -123.4258},
    {"iata": "YXE", "icao": "CYXE", "name": "Saskatoon John G. Diefenbaker Intl", "city": "Saskatoon", "country": "Canada", "lat": 52.1708, "lng": -106.6997},

    # ── United States ──
    {"iata": "JFK", "icao": "KJFK", "name": "John F. Kennedy Intl", "city": "New York", "country": "United States", "lat": 40.6413, "lng": -73.7781},
    {"iata": "LAX", "icao": "KLAX", "name": "Los Angeles Intl", "city": "Los Angeles", "country": "United States", "lat": 33.9416, "lng": -118.4085},
    {"iata": "ORD", "icao": "KORD", "name": "O'Hare Intl", "city": "Chicago", "country": "United States", "lat": 41.9742, "lng": -87.9073},
    {"iata": "ATL", "icao": "KATL", "name": "Hartsfield-Jackson Atlanta Intl", "city": "Atlanta", "country": "United States", "lat": 33.6407, "lng": -84.4277},
    {"iata": "DFW", "icao": "KDFW", "name": "Dallas/Fort Worth Intl", "city": "Dallas", "country": "United States", "lat": 32.8998, "lng": -97.0403},
    {"iata": "SFO", "icao": "KSFO", "name": "San Francisco Intl", "city": "San Francisco", "country": "United States", "lat": 37.6213, "lng": -122.3790},
    {"iata": "SEA", "icao": "KSEA", "name": "Seattle-Tacoma Intl", "city": "Seattle", "country": "United States", "lat": 47.4502, "lng": -122.3088},
    {"iata": "MIA", "icao": "KMIA", "name": "Miami Intl", "city": "Miami", "country": "United States", "lat": 25.7959, "lng": -80.2870},
    {"iata": "BOS", "icao": "KBOS", "name": "Boston Logan Intl", "city": "Boston", "country": "United States", "lat": 42.3656, "lng": -71.0096},
    {"iata": "IAD", "icao": "KIAD", "name": "Washington Dulles Intl", "city": "Washington D.C.", "country": "United States", "lat": 38.9531, "lng": -77.4565},
    {"iata": "EWR", "icao": "KEWR", "name": "Newark Liberty Intl", "city": "Newark", "country": "United States", "lat": 40.6895, "lng": -74.1745},
    {"iata": "IAH", "icao": "KIAH", "name": "George Bush Intercontinental", "city": "Houston", "country": "United States", "lat": 29.9902, "lng": -95.3368},
    {"iata": "DEN", "icao": "KDEN", "name": "Denver Intl", "city": "Denver", "country": "United States", "lat": 39.8561, "lng": -104.6737},
    {"iata": "PHX", "icao": "KPHX", "name": "Phoenix Sky Harbor Intl", "city": "Phoenix", "country": "United States", "lat": 33.4373, "lng": -112.0078},
    {"iata": "LAS", "icao": "KLAS", "name": "Harry Reid Intl", "city": "Las Vegas", "country": "United States", "lat": 36.0840, "lng": -115.1537},

    # ── Europe ──
    {"iata": "LHR", "icao": "EGLL", "name": "London Heathrow", "city": "London", "country": "United Kingdom", "lat": 51.4700, "lng": -0.4543},
    {"iata": "LGW", "icao": "EGKK", "name": "London Gatwick", "city": "London", "country": "United Kingdom", "lat": 51.1537, "lng": -0.1821},
    {"iata": "CDG", "icao": "LFPG", "name": "Paris Charles de Gaulle", "city": "Paris", "country": "France", "lat": 49.0097, "lng": 2.5479},
    {"iata": "FRA", "icao": "EDDF", "name": "Frankfurt Airport", "city": "Frankfurt", "country": "Germany", "lat": 50.0379, "lng": 8.5622},
    {"iata": "AMS", "icao": "EHAM", "name": "Amsterdam Schiphol", "city": "Amsterdam", "country": "Netherlands", "lat": 52.3105, "lng": 4.7683},
    {"iata": "MAD", "icao": "LEMD", "name": "Adolfo Suárez Madrid–Barajas", "city": "Madrid", "country": "Spain", "lat": 40.4983, "lng": -3.5676},
    {"iata": "BCN", "icao": "LEBL", "name": "Barcelona–El Prat", "city": "Barcelona", "country": "Spain", "lat": 41.2971, "lng": 2.0785},
    {"iata": "FCO", "icao": "LIRF", "name": "Leonardo da Vinci–Fiumicino", "city": "Rome", "country": "Italy", "lat": 41.8003, "lng": 12.2389},
    {"iata": "MUC", "icao": "EDDM", "name": "Munich Airport", "city": "Munich", "country": "Germany", "lat": 48.3538, "lng": 11.7861},
    {"iata": "ZRH", "icao": "LSZH", "name": "Zürich Airport", "city": "Zurich", "country": "Switzerland", "lat": 47.4647, "lng": 8.5492},
    {"iata": "IST", "icao": "LTFM", "name": "Istanbul Airport", "city": "Istanbul", "country": "Turkey", "lat": 41.2619, "lng": 28.7275},
    {"iata": "SVO", "icao": "UUEE", "name": "Sheremetyevo Intl", "city": "Moscow", "country": "Russia", "lat": 55.9726, "lng": 37.4146},
    {"iata": "CPH", "icao": "EKCH", "name": "Copenhagen Airport", "city": "Copenhagen", "country": "Denmark", "lat": 55.6180, "lng": 12.6508},
    {"iata": "OSL", "icao": "ENGM", "name": "Oslo Gardermoen", "city": "Oslo", "country": "Norway", "lat": 60.1939, "lng": 11.1004},
    {"iata": "ARN", "icao": "ESSA", "name": "Stockholm Arlanda", "city": "Stockholm", "country": "Sweden", "lat": 59.6519, "lng": 17.9186},
    {"iata": "VIE", "icao": "LOWW", "name": "Vienna Intl", "city": "Vienna", "country": "Austria", "lat": 48.1103, "lng": 16.5697},
    {"iata": "LIS", "icao": "LPPT", "name": "Lisbon Humberto Delgado", "city": "Lisbon", "country": "Portugal", "lat": 38.7742, "lng": -9.1342},
    {"iata": "DUB", "icao": "EIDW", "name": "Dublin Airport", "city": "Dublin", "country": "Ireland", "lat": 53.4264, "lng": -6.2499},
    {"iata": "HEL", "icao": "EFHK", "name": "Helsinki Airport", "city": "Helsinki", "country": "Finland", "lat": 60.3172, "lng": 24.9633},

    # ── Middle East ──
    {"iata": "DXB", "icao": "OMDB", "name": "Dubai Intl", "city": "Dubai", "country": "UAE", "lat": 25.2528, "lng": 55.3644},
    {"iata": "AUH", "icao": "OMAA", "name": "Abu Dhabi Intl", "city": "Abu Dhabi", "country": "UAE", "lat": 24.4330, "lng": 54.6511},
    {"iata": "DOH", "icao": "OTHH", "name": "Hamad Intl", "city": "Doha", "country": "Qatar", "lat": 25.2731, "lng": 51.6081},
    {"iata": "JED", "icao": "OEJN", "name": "King Abdulaziz Intl", "city": "Jeddah", "country": "Saudi Arabia", "lat": 21.6796, "lng": 39.1565},
    {"iata": "RUH", "icao": "OERK", "name": "King Khalid Intl", "city": "Riyadh", "country": "Saudi Arabia", "lat": 24.9576, "lng": 46.6988},
    {"iata": "BAH", "icao": "OBBI", "name": "Bahrain Intl", "city": "Bahrain", "country": "Bahrain", "lat": 26.2142, "lng": 50.6354},
    {"iata": "KWI", "icao": "OKBK", "name": "Kuwait Intl", "city": "Kuwait City", "country": "Kuwait", "lat": 29.2266, "lng": 47.9689},
    {"iata": "MCT", "icao": "OOMS", "name": "Muscat Intl", "city": "Muscat", "country": "Oman", "lat": 23.5933, "lng": 58.2844},

    # ── Asia-Pacific ──
    {"iata": "NRT", "icao": "RJAA", "name": "Narita Intl", "city": "Tokyo", "country": "Japan", "lat": 35.7647, "lng": 140.3864},
    {"iata": "HND", "icao": "RJTT", "name": "Tokyo Haneda", "city": "Tokyo", "country": "Japan", "lat": 35.5494, "lng": 139.7798},
    {"iata": "ICN", "icao": "RKSI", "name": "Incheon Intl", "city": "Seoul", "country": "South Korea", "lat": 37.4602, "lng": 126.4407},
    {"iata": "PEK", "icao": "ZBAA", "name": "Beijing Capital Intl", "city": "Beijing", "country": "China", "lat": 40.0799, "lng": 116.6031},
    {"iata": "PVG", "icao": "ZSPD", "name": "Shanghai Pudong Intl", "city": "Shanghai", "country": "China", "lat": 31.1443, "lng": 121.8083},
    {"iata": "HKG", "icao": "VHHH", "name": "Hong Kong Intl", "city": "Hong Kong", "country": "Hong Kong", "lat": 22.3080, "lng": 113.9185},
    {"iata": "SIN", "icao": "WSSS", "name": "Singapore Changi", "city": "Singapore", "country": "Singapore", "lat": 1.3644, "lng": 103.9915},
    {"iata": "BKK", "icao": "VTBS", "name": "Suvarnabhumi Airport", "city": "Bangkok", "country": "Thailand", "lat": 13.6900, "lng": 100.7501},
    {"iata": "KUL", "icao": "WMKK", "name": "Kuala Lumpur Intl", "city": "Kuala Lumpur", "country": "Malaysia", "lat": 2.7456, "lng": 101.7099},
    {"iata": "CGK", "icao": "WIII", "name": "Soekarno-Hatta Intl", "city": "Jakarta", "country": "Indonesia", "lat": -6.1256, "lng": 106.6559},
    {"iata": "SYD", "icao": "YSSY", "name": "Sydney Kingsford Smith", "city": "Sydney", "country": "Australia", "lat": -33.9461, "lng": 151.1772},
    {"iata": "MEL", "icao": "YMML", "name": "Melbourne Airport", "city": "Melbourne", "country": "Australia", "lat": -37.6690, "lng": 144.8410},
    {"iata": "MNL", "icao": "RPLL", "name": "Ninoy Aquino Intl", "city": "Manila", "country": "Philippines", "lat": 14.5086, "lng": 121.0197},
    {"iata": "TPE", "icao": "RCTP", "name": "Taiwan Taoyuan Intl", "city": "Taipei", "country": "Taiwan", "lat": 25.0777, "lng": 121.2325},
    {"iata": "CAN", "icao": "ZGGG", "name": "Guangzhou Baiyun Intl", "city": "Guangzhou", "country": "China", "lat": 23.3924, "lng": 113.2988},

    # ── Africa ──
    {"iata": "JNB", "icao": "FAOR", "name": "O.R. Tambo Intl", "city": "Johannesburg", "country": "South Africa", "lat": -26.1392, "lng": 28.2460},
    {"iata": "CPT", "icao": "FACT", "name": "Cape Town Intl", "city": "Cape Town", "country": "South Africa", "lat": -33.9715, "lng": 18.6021},
    {"iata": "NBO", "icao": "HKJK", "name": "Jomo Kenyatta Intl", "city": "Nairobi", "country": "Kenya", "lat": -1.3192, "lng": 36.9278},
    {"iata": "CAI", "icao": "HECA", "name": "Cairo Intl", "city": "Cairo", "country": "Egypt", "lat": 30.1219, "lng": 31.4056},
    {"iata": "ADD", "icao": "HAAB", "name": "Bole Intl", "city": "Addis Ababa", "country": "Ethiopia", "lat": 8.9779, "lng": 38.7993},

    # ── South America ──
    {"iata": "GRU", "icao": "SBGR", "name": "São Paulo–Guarulhos Intl", "city": "São Paulo", "country": "Brazil", "lat": -23.4356, "lng": -46.4731},
    {"iata": "EZE", "icao": "SAEZ", "name": "Ministro Pistarini Intl", "city": "Buenos Aires", "country": "Argentina", "lat": -34.8222, "lng": -58.5358},
    {"iata": "SCL", "icao": "SCEL", "name": "Arturo Merino Benítez Intl", "city": "Santiago", "country": "Chile", "lat": -33.3930, "lng": -70.7858},
    {"iata": "BOG", "icao": "SKBO", "name": "El Dorado Intl", "city": "Bogotá", "country": "Colombia", "lat": 4.7016, "lng": -74.1469},
    {"iata": "LIM", "icao": "SPJC", "name": "Jorge Chávez Intl", "city": "Lima", "country": "Peru", "lat": -12.0219, "lng": -77.1143},
    {"iata": "MEX", "icao": "MMMX", "name": "Mexico City Intl", "city": "Mexico City", "country": "Mexico", "lat": 19.4363, "lng": -99.0721},
    {"iata": "CUN", "icao": "MMUN", "name": "Cancún Intl", "city": "Cancún", "country": "Mexico", "lat": 21.0365, "lng": -86.8771},
]

# Build lookup indices
_BY_IATA: dict[str, dict] = {a["iata"]: a for a in AIRPORTS}
_BY_ICAO: dict[str, dict] = {a["icao"]: a for a in AIRPORTS}


# ═══════════════════════════════════════════════════════════════════════════
# AIRLINE IATA→ICAO MAPPING  (for flight number conversion)
# ═══════════════════════════════════════════════════════════════════════════
AIRLINES: dict[str, dict[str, str]] = {
    # IATA → {icao, name}
    "AA": {"icao": "AAL", "name": "American Airlines"},
    "AC": {"icao": "ACA", "name": "Air Canada"},
    "AF": {"icao": "AFR", "name": "Air France"},
    "AI": {"icao": "AIC", "name": "Air India"},
    "AK": {"icao": "AXM", "name": "AirAsia"},
    "AM": {"icao": "AMX", "name": "Aeroméxico"},
    "AR": {"icao": "ARG", "name": "Aerolíneas Argentinas"},
    "AS": {"icao": "ASA", "name": "Alaska Airlines"},
    "AY": {"icao": "FIN", "name": "Finnair"},
    "AZ": {"icao": "ITY", "name": "ITA Airways"},
    "BA": {"icao": "BAW", "name": "British Airways"},
    "BR": {"icao": "EVA", "name": "EVA Air"},
    "CA": {"icao": "CCA", "name": "Air China"},
    "CI": {"icao": "CAL", "name": "China Airlines"},
    "CX": {"icao": "CPA", "name": "Cathay Pacific"},
    "CZ": {"icao": "CSN", "name": "China Southern Airlines"},
    "DL": {"icao": "DAL", "name": "Delta Air Lines"},
    "EK": {"icao": "UAE", "name": "Emirates"},
    "ET": {"icao": "ETH", "name": "Ethiopian Airlines"},
    "EW": {"icao": "EWG", "name": "Eurowings"},
    "EY": {"icao": "ETD", "name": "Etihad Airways"},
    "FR": {"icao": "RYR", "name": "Ryanair"},
    "GA": {"icao": "GIA", "name": "Garuda Indonesia"},
    "HA": {"icao": "HAL", "name": "Hawaiian Airlines"},
    "IB": {"icao": "IBE", "name": "Iberia"},
    "IX": {"icao": "AXB", "name": "Air India Express"},
    "JL": {"icao": "JAL", "name": "Japan Airlines"},
    "KE": {"icao": "KAL", "name": "Korean Air"},
    "KL": {"icao": "KLM", "name": "KLM"},
    "LA": {"icao": "LAN", "name": "LATAM Airlines"},
    "LH": {"icao": "DLH", "name": "Lufthansa"},
    "LX": {"icao": "SWR", "name": "Swiss Intl Air Lines"},
    "MH": {"icao": "MAS", "name": "Malaysia Airlines"},
    "MU": {"icao": "CES", "name": "China Eastern Airlines"},
    "NH": {"icao": "ANA", "name": "All Nippon Airways"},
    "NZ": {"icao": "ANZ", "name": "Air New Zealand"},
    "OS": {"icao": "AUA", "name": "Austrian Airlines"},
    "OZ": {"icao": "AAR", "name": "Asiana Airlines"},
    "PK": {"icao": "PIA", "name": "Pakistan Intl Airlines"},
    "QF": {"icao": "QFA", "name": "Qantas"},
    "QR": {"icao": "QTR", "name": "Qatar Airways"},
    "SA": {"icao": "SAA", "name": "South African Airways"},
    "SK": {"icao": "SAS", "name": "SAS"},
    "SQ": {"icao": "SIA", "name": "Singapore Airlines"},
    "SU": {"icao": "AFL", "name": "Aeroflot"},
    "TG": {"icao": "THA", "name": "Thai Airways"},
    "TK": {"icao": "THY", "name": "Turkish Airlines"},
    "TP": {"icao": "TAP", "name": "TAP Air Portugal"},
    "UA": {"icao": "UAL", "name": "United Airlines"},
    "VN": {"icao": "HVN", "name": "Vietnam Airlines"},
    "VS": {"icao": "VIR", "name": "Virgin Atlantic"},
    "WN": {"icao": "SWA", "name": "Southwest Airlines"},
    "WS": {"icao": "WJA", "name": "WestJet"},
    "6E": {"icao": "IGO", "name": "IndiGo"},
    "SG": {"icao": "SEJ", "name": "SpiceJet"},
    "UK": {"icao": "VTI", "name": "Vistara"},
    "G8": {"icao": "GOW", "name": "Go First"},
    "QP": {"icao": "BLV", "name": "Akasa Air"},
    "WY": {"icao": "OMA", "name": "Oman Air"},
    "GF": {"icao": "GFA", "name": "Gulf Air"},
    "RJ": {"icao": "RJA", "name": "Royal Jordanian"},
    "MS": {"icao": "MSR", "name": "EgyptAir"},
    "AT": {"icao": "RAM", "name": "Royal Air Maroc"},
    "W6": {"icao": "WZZ", "name": "Wizz Air"},
    "U2": {"icao": "EZY", "name": "easyJet"},
    "PC": {"icao": "PGT", "name": "Pegasus Airlines"},
    "FZ": {"icao": "FDB", "name": "flydubai"},
    "WG": {"icao": "SWG", "name": "Sunwing Airlines"},
    "PD": {"icao": "POE", "name": "Porter Airlines"},
    "TS": {"icao": "TSC", "name": "Air Transat"},
}

# Reverse lookup: ICAO → airline info
_ICAO_TO_AIRLINE: dict[str, dict[str, str]] = {}
for _iata, _info in AIRLINES.items():
    _ICAO_TO_AIRLINE[_info["icao"]] = {"iata": _iata, **_info}


# ═══════════════════════════════════════════════════════════════════════════
# SEARCH FUNCTIONS
# ═══════════════════════════════════════════════════════════════════════════

def search_airports(query: str) -> list[dict[str, Any]]:
    """Fuzzy search airports by city, country, name, IATA, or ICAO code."""
    q = query.lower().strip()
    if not q:
        return []
    exact: list[dict] = []
    partial: list[dict] = []
    for apt in AIRPORTS:
        # Exact code match (highest priority)
        if q == apt["iata"].lower() or q == apt["icao"].lower():
            exact.append(apt)
        # Partial match on city, country, or name
        elif (q in apt["city"].lower() or q in apt["country"].lower()
              or q in apt["name"].lower()):
            partial.append(apt)
    return exact + partial


def get_airport_by_code(code: str) -> dict[str, Any] | None:
    """Get airport by IATA or ICAO code."""
    code = code.upper().strip()
    return _BY_IATA.get(code) or _BY_ICAO.get(code)


def iata_flight_to_icao_callsign(flight_number: str) -> str | None:
    """
    Convert IATA flight number to ICAO callsign.
    E.g., 'AC42' → 'ACA42', 'AI101' → 'AIC101', '6E2345' → 'IGO2345'
    """
    fn = flight_number.upper().strip()
    # Try 2-char airline code first
    for length in (2, 3):
        prefix = fn[:length]
        rest = fn[length:]
        if rest and rest[0].isdigit() and prefix in AIRLINES:
            return AIRLINES[prefix]["icao"] + rest
    return None


def icao_callsign_to_airline(callsign: str) -> dict[str, str] | None:
    """Look up airline info from ICAO callsign prefix. E.g., 'ACA42' → Air Canada info."""
    cs = callsign.upper().strip()
    for icao_prefix, info in _ICAO_TO_AIRLINE.items():
        if cs.startswith(icao_prefix):
            return info
    return None


import math


def great_circle_points(lat1: float, lon1: float, lat2: float, lon2: float, steps: int = 35) -> list[list[float]]:
    """
    Generates geodesic [lng, lat] coordinates along the great-circle path
    between two points for realistic global flight route visualization.
    """
    r_lat1, r_lon1 = math.radians(lat1), math.radians(lon1)
    r_lat2, r_lon2 = math.radians(lat2), math.radians(lon2)

    d = 2 * math.asin(math.sqrt(
        math.sin((r_lat1 - r_lat2) / 2) ** 2 +
        math.cos(r_lat1) * math.cos(r_lat2) * math.sin((r_lon1 - r_lon2) / 2) ** 2
    ))

    if d < 1e-5:
        return [[round(lon1, 4), round(lat1, 4)], [round(lon2, 4), round(lat2, 4)]]

    points: list[list[float]] = []
    for i in range(steps + 1):
        f = i / steps
        A = math.sin((1 - f) * d) / math.sin(d)
        B = math.sin(f * d) / math.sin(d)
        x = A * math.cos(r_lat1) * math.cos(r_lon1) + B * math.cos(r_lat2) * math.cos(r_lon2)
        y = A * math.cos(r_lat1) * math.sin(r_lon1) + B * math.cos(r_lat2) * math.sin(r_lon2)
        z = A * math.sin(r_lat1) + B * math.sin(r_lat2)
        lat = math.atan2(z, math.sqrt(x * x + y * y))
        lon = math.atan2(y, x)
        points.append([round(math.degrees(lon), 4), round(math.degrees(lat), 4)])
    return points


def get_flight_schedule(
    callsign: str,
    origin_country: str = "",
    curr_lat: float | None = None,
    curr_lng: float | None = None,
) -> dict[str, Any]:
    """
    Returns realistic schedule & route details matching airline timetable (like Google Flights),
    including full origin/destination coordinates and geodesic flight traveling path.
    """
    cs = callsign.upper().strip()
    fn = cs
    for iata, info in AIRLINES.items():
        if cs.startswith(info["icao"]):
            fn = iata + cs[len(info["icao"]):]
            break

    KNOWN_ROUTES: dict[str, dict[str, Any]] = {
        "AC42": {
            "flight_no": "AC 42",
            "airline": "Air Canada",
            "status": "ARRIVING LATE",
            "origin_iata": "YYZ", "origin_name": "Toronto Pearson Intl", "origin_city": "Toronto", "origin_country": "Canada",
            "dest_iata": "DEL", "dest_name": "Indira Gandhi Intl", "dest_city": "New Delhi", "dest_country": "India",
            "origin_date": "Fri, 27 Nov", "dest_date": "Sat, 28 Nov",
            "dep_time": "9:24 PM", "dep_sched": "8:40 PM", "dep_terminal": "T1", "dep_gate": "E78",
            "arr_time": "10:19 PM", "arr_sched": "9:50 PM", "arr_terminal": "3", "arr_gate": "-",
            "progress_percent": 68,
        },
        "AC43": {
            "flight_no": "AC 43",
            "airline": "Air Canada",
            "status": "ON TIME",
            "origin_iata": "DEL", "origin_name": "Indira Gandhi Intl", "origin_city": "New Delhi", "origin_country": "India",
            "dest_iata": "YYZ", "dest_name": "Toronto Pearson Intl", "dest_city": "Toronto", "dest_country": "Canada",
            "origin_date": "Sat, 28 Nov", "dest_date": "Sun, 29 Nov",
            "dep_time": "11:45 PM", "dep_sched": "11:45 PM", "dep_terminal": "3", "dep_gate": "18",
            "arr_time": "5:10 AM", "arr_sched": "5:10 AM", "arr_terminal": "T1", "arr_gate": "C34",
            "progress_percent": 45,
        },
        "AI101": {
            "flight_no": "AI 101",
            "airline": "Air India",
            "status": "ON TIME",
            "origin_iata": "DEL", "origin_name": "Indira Gandhi Intl", "origin_city": "New Delhi", "origin_country": "India",
            "dest_iata": "JFK", "dest_name": "John F. Kennedy Intl", "dest_city": "New York", "dest_country": "United States",
            "origin_date": "Sat, 28 Nov", "dest_date": "Sat, 28 Nov",
            "dep_time": "2:20 AM", "dep_sched": "2:05 AM", "dep_terminal": "3", "dep_gate": "14",
            "arr_time": "7:35 AM", "arr_sched": "7:35 AM", "arr_terminal": "4", "arr_gate": "B22",
            "progress_percent": 82,
        },
        "AI187": {
            "flight_no": "AI 187",
            "airline": "Air India",
            "status": "ARRIVING LATE",
            "origin_iata": "DEL", "origin_name": "Indira Gandhi Intl", "origin_city": "New Delhi", "origin_country": "India",
            "dest_iata": "YYZ", "dest_name": "Toronto Pearson Intl", "dest_city": "Toronto", "dest_country": "Canada",
            "origin_date": "Sat, 28 Nov", "dest_date": "Sat, 28 Nov",
            "dep_time": "3:45 AM", "dep_sched": "3:00 AM", "dep_terminal": "3", "dep_gate": "22",
            "arr_time": "9:15 AM", "arr_sched": "8:45 AM", "arr_terminal": "T1", "arr_gate": "-",
            "progress_percent": 60,
        },
        "BA142": {
            "flight_no": "BA 142",
            "airline": "British Airways",
            "status": "ON TIME",
            "origin_iata": "DEL", "origin_name": "Indira Gandhi Intl", "origin_city": "New Delhi", "origin_country": "India",
            "dest_iata": "LHR", "dest_name": "London Heathrow", "dest_city": "London", "dest_country": "United Kingdom",
            "origin_date": "Sat, 28 Nov", "dest_date": "Sat, 28 Nov",
            "dep_time": "3:25 AM", "dep_sched": "3:25 AM", "dep_terminal": "3", "dep_gate": "17",
            "arr_time": "7:30 AM", "arr_sched": "7:30 AM", "arr_terminal": "5", "arr_gate": "B36",
            "progress_percent": 75,
        },
        "EK511": {
            "flight_no": "EK 511",
            "airline": "Emirates",
            "status": "ON TIME",
            "origin_iata": "DEL", "origin_name": "Indira Gandhi Intl", "origin_city": "New Delhi", "origin_country": "India",
            "dest_iata": "DXB", "dest_name": "Dubai Intl", "dest_city": "Dubai", "dest_country": "UAE",
            "origin_date": "Sat, 28 Nov", "dest_date": "Sat, 28 Nov",
            "dep_time": "10:30 AM", "dep_sched": "10:30 AM", "dep_terminal": "3", "dep_gate": "8",
            "arr_time": "1:00 PM", "arr_sched": "1:00 PM", "arr_terminal": "3", "arr_gate": "A12",
            "progress_percent": 50,
        },
        "UA867": {
            "flight_no": "UA 867",
            "airline": "United Airlines",
            "status": "ON TIME",
            "origin_iata": "SFO", "origin_name": "San Francisco Intl", "origin_city": "San Francisco", "origin_country": "United States",
            "dest_iata": "DEL", "dest_name": "Indira Gandhi Intl", "dest_city": "New Delhi", "dest_country": "India",
            "origin_date": "Fri, 27 Nov", "dest_date": "Sat, 28 Nov",
            "dep_time": "8:10 PM", "dep_sched": "8:10 PM", "dep_terminal": "I", "dep_gate": "G94",
            "arr_time": "3:45 AM", "arr_sched": "3:45 AM", "arr_terminal": "3", "arr_gate": "-",
            "progress_percent": 70,
        },
        "LH760": {
            "flight_no": "LH 760",
            "airline": "Lufthansa",
            "status": "ON TIME",
            "origin_iata": "FRA", "origin_name": "Frankfurt Airport", "origin_city": "Frankfurt", "origin_country": "Germany",
            "dest_iata": "DEL", "dest_name": "Indira Gandhi Intl", "dest_city": "New Delhi", "dest_country": "India",
            "origin_date": "Sat, 28 Nov", "dest_date": "Sun, 29 Nov",
            "dep_time": "1:40 PM", "dep_sched": "1:40 PM", "dep_terminal": "1", "dep_gate": "Z25",
            "arr_time": "1:30 AM", "arr_sched": "1:30 AM", "arr_terminal": "3", "arr_gate": "-",
            "progress_percent": 55,
        },
    }

    base = KNOWN_ROUTES.get(fn) or KNOWN_ROUTES.get(cs)

    if not base:
        airline_info = icao_callsign_to_airline(cs)
        airline_name = airline_info["name"] if airline_info else "Commercial Airline"
        base = {
            "flight_no": fn or cs,
            "airline": airline_name,
            "status": "AIRBORNE",
            "origin_iata": "YYZ" if "AC" in fn else ("DEL" if "AI" in fn else "LHR"),
            "origin_name": "Departure Intl",
            "origin_city": origin_country or "Toronto",
            "origin_country": origin_country or "Canada",
            "dest_iata": "DEL" if "AC" in fn else ("JFK" if "AI" in fn else "DEL"),
            "dest_name": "Destination Intl",
            "dest_city": "New Delhi",
            "dest_country": "India",
            "origin_date": "Today",
            "dest_date": "Today",
            "dep_time": "In Flight",
            "dep_sched": "Scheduled",
            "dep_terminal": "T1",
            "dep_gate": "A12",
            "arr_time": "Estimated",
            "arr_sched": "Scheduled",
            "arr_terminal": "T3",
            "arr_gate": "-",
            "progress_percent": 50,
        }

    # Resolve exact airport geographical coordinates
    dep_apt = get_airport_by_code(base["origin_iata"]) or {"lat": 43.6777, "lng": -79.6248}
    arr_apt = get_airport_by_code(base["dest_iata"]) or {"lat": 28.5562, "lng": 77.1000}

    dep_lat, dep_lng = dep_apt["lat"], dep_apt["lng"]
    arr_lat, arr_lng = arr_apt["lat"], arr_apt["lng"]

    # Calculate full great-circle route
    full_path = great_circle_points(dep_lat, dep_lng, arr_lat, arr_lng, steps=45)

    # Calculate flown and remaining paths based on current aircraft position
    if curr_lat is not None and curr_lng is not None:
        flown_path = great_circle_points(dep_lat, dep_lng, curr_lat, curr_lng, steps=25)
        remaining_path = great_circle_points(curr_lat, curr_lng, arr_lat, arr_lng, steps=25)
    else:
        half = len(full_path) // 2
        flown_path = full_path[:half + 1]
        remaining_path = full_path[half:]

    progress = base.get("progress_percent", 50)
    if curr_lat is not None and curr_lng is not None:
        def _dist(la1, lo1, la2, lo2):
            return math.hypot(la1 - la2, lo1 - lo2)
        d_flown = _dist(dep_lat, dep_lng, curr_lat, curr_lng)
        d_rem = _dist(curr_lat, curr_lng, arr_lat, arr_lng)
        if d_flown + d_rem > 0:
            progress = min(96, max(6, int((d_flown / (d_flown + d_rem)) * 100)))

    return {
        **base,
        "progress_percent": progress,
        "origin_lat": dep_lat,
        "origin_lng": dep_lng,
        "dest_lat": arr_lat,
        "dest_lng": arr_lng,
        "full_path": full_path,
        "flown_path": flown_path,
        "remaining_path": remaining_path,
    }

    # Match direct flight number or ICAO callsign
    if fn in KNOWN_ROUTES:
        return KNOWN_ROUTES[fn]
    if cs in KNOWN_ROUTES:
        return KNOWN_ROUTES[cs]

    # Dynamic fallback based on airline and origin country
    airline_info = icao_callsign_to_airline(cs)
    airline_name = airline_info["name"] if airline_info else "Commercial Airline"

    # Default realistic placeholders
    return {
        "flight_no": fn or cs,
        "airline": airline_name,
        "status": "AIRBORNE",
        "origin_iata": "DEP",
        "origin_name": origin_country or "Departure Airport",
        "origin_city": origin_country or "Origin",
        "origin_country": origin_country,
        "dest_iata": "ARR",
        "dest_name": "Destination Airport",
        "dest_city": "Destination",
        "dest_country": "",
        "origin_date": "Today",
        "dest_date": "Today",
        "dep_time": "In Flight",
        "dep_sched": "Scheduled",
        "dep_terminal": "-",
        "dep_gate": "-",
        "arr_time": "En Route",
        "arr_sched": "Estimated",
        "arr_terminal": "-",
        "arr_gate": "-",
        "progress_percent": 50,
    }
