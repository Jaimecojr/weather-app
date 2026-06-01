# Atmósfera Editorial — Weather App

An editorial-style weather dashboard that shows current conditions and a 24-hour hourly forecast for any city in the world. Powered by the **Open-Meteo API** (no API key required) and built entirely with **Vanilla HTML, CSS, and JavaScript**.

---

## Tech Stack

![HTML5](https://img.shields.io/badge/HTML5-Semantic-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-Native-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla_ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Open-Meteo](https://img.shields.io/badge/Open--Meteo_API-Free-00B4D8?style=for-the-badge&logo=cloud&logoColor=white)
![Material Symbols](https://img.shields.io/badge/Material_Symbols-Icons-4285F4?style=for-the-badge&logo=google&logoColor=white)

---

## Features

- **City search** with live autocomplete suggestions (geocoding API)
- **Current weather panel** — temperature, feels-like, humidity, wind speed, weather icon
- **24-hour forecast** — horizontally scrollable hourly slider with temperature and icons
- **Save cities** — bookmark locations to your sidebar; click any saved city to reload its weather instantly
- **Duplicate prevention** — saved cities list never stores the same location twice
- **Map preview** — embedded map iframe shows the selected city location
- **localStorage persistence** — saved cities survive browser restarts
- **Responsive bento-grid layout** — sidebar collapses on smaller screens
- **Material Symbols icons** — icon set reflects weather conditions (sunny, cloudy, rainy, etc.)

---

## Prerequisites

Just a modern web browser. No Node.js, no API key, no build tools required.

---

## How to Run

```bash
# Option 1 — Open directly in browser
# Double-click index.html

# Option 2 — Serve with a local static server
npx serve .
# Then open http://localhost:3000
```

---

## APIs Used

| API | Purpose | Auth |
|-----|---------|------|
| [Open-Meteo](https://open-meteo.com/) | Current weather + hourly forecast | None |
| [Open-Meteo Geocoding](https://open-meteo.com/en/docs/geocoding-api) | City search & autocomplete | None |

All APIs are **completely free** with no account or API key required.

---

## Project Structure

```
04-tiempo/
├── index.html              # Full app markup (semantic HTML5, ARIA)
├── assets/
│   ├── css/
│   │   └── style.css       # All styles (CSS Grid bento layout, rem units)
│   └── js/
│       └── main.js         # Geocoding, weather fetch, DOM rendering, localStorage
└── design/
    ├── prototipo-diseño-en-formato-web.html   # Original HTML prototype
    └── prototipo-diseño-mockup.png            # Visual mockup reference
```

---

## What I Learned

This project focused on **orchestrating multiple API calls and building a data-driven UI from scratch**:

- **Chained async API calls** — first geocoding to resolve city coordinates, then a second fetch to the weather API using those coordinates
- **WMO weather code mapping** — translating numeric weather codes (e.g. `61` = light rain) into human-readable descriptions and matching Material Symbols icons
- **CSS Grid bento layouts** — creating a magazine-style asymmetric dashboard grid with named areas
- **Horizontal scroll sliders** — building a touch-friendly carousel with scroll-snap and JavaScript-driven arrow buttons
- **Modal management** — coordinating multiple overlays (search modal, saved-cities sidebar) with focus trapping and backdrop clicks
- **`localStorage` for complex objects** — storing and querying an array of city objects (name, lat, lng) without a database
