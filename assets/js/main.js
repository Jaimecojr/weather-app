// main.js

document.addEventListener('DOMContentLoaded', () => {

    /* --- DOM Elements --- */
    const searchInput = document.getElementById('city-search');
    const searchForm = document.getElementById('search-form');
    const searchSuggestions = document.getElementById('search-suggestions');
    const suggestionsList = document.getElementById('suggestions-list');

    const initialMessage = document.getElementById('initial-message');
    const weatherDashboard = document.getElementById('weather-dashboard');

    const modalEmptyState = document.getElementById('modal-empty-state');
    const savedLocationsList = document.getElementById('saved-locations-list');
    const btnSaveCity = document.getElementById('btn-save-city');
    const btnFocusSearch = document.getElementById('btn-focus-search');

    const searchModalOverlay = document.getElementById('search-location-modal');
    const btnCloseSearchModal = document.getElementById('btn-close-search-modal');
    const modalSearchInput = document.getElementById('modal-city-search');
    const modalSearchResults = document.getElementById('modal-search-results');

    /* Weather UI Elements */
    const elCityName = document.getElementById('current-city-name');
    const elDescription = document.getElementById('current-description');
    const elTemp = document.getElementById('current-temp');
    const elIcon = document.getElementById('current-icon');
    const elWeatherText = document.getElementById('current-weather-text');
    const elFeelsLike = document.getElementById('current-feels-like');
    const elHumidity = document.getElementById('current-humidity');
    const elWind = document.getElementById('current-wind');
    const elHourlyList = document.getElementById('hourly-list');
    const elMapIframe = document.getElementById('city-map-iframe');
    const btnScrollLeft = document.getElementById('btn-scroll-left');
    const btnScrollRight = document.getElementById('btn-scroll-right');

    /* --- State --- */
    let currentCity = null; // { name, lat, lon }
    let savedCities = JSON.parse(localStorage.getItem('savedCities')) || [];
    let isDayGlobal = 1; // 1 = dia, 0 = noche (para iconos al buscar global)

    /* --- Utils & Mappings --- */
    
    // WMO Weather interpretation (Open-Meteo)
    const getWeatherTranslation = (code, isDay = 1) => {
        const d = isDay ? 1 : 0;
        const codes = {
            0: { texts: ["Cielo despejado", "Cielo despejado"], icons: ["clear_night", "wb_sunny"] },
            1: { texts: ["Mayormente despejado", "Mayormente despejado"], icons: ["partly_cloudy_night", "partly_cloudy_day"] },
            2: { texts: ["Parcialmente nublado", "Parcialmente nublado"], icons: ["partly_cloudy_night", "partly_cloudy_day"] },
            3: { texts: ["Nublado", "Nublado"], icons: ["cloud", "cloud"] },
            45: { texts: ["Niebla", "Niebla"], icons: ["foggy", "foggy"] },
            48: { texts: ["Niebla escarchada", "Niebla escarchada"], icons: ["foggy", "foggy"] },
            51: { texts: ["Llovizna ligera", "Llovizna ligera"], icons: ["rainy", "rainy"] },
            53: { texts: ["Llovizna moderada", "Llovizna moderada"], icons: ["rainy", "rainy"] },
            55: { texts: ["Llovizna densa", "Llovizna densa"], icons: ["rainy", "rainy"] },
            56: { texts: ["Llovizna helada ligera", "Llovizna helada ligera"], icons: ["rainy_snow", "rainy_snow"] },
            57: { texts: ["Llovizna helada densa", "Llovizna helada densa"], icons: ["rainy_snow", "rainy_snow"] },
            61: { texts: ["Lluvia ligera", "Lluvia ligera"], icons: ["rainy", "rainy"] },
            63: { texts: ["Lluvia moderada", "Lluvia moderada"], icons: ["rainy", "rainy"] },
            65: { texts: ["Lluvia intensa", "Lluvia intensa"], icons: ["heavy_rain", "heavy_rain"] },
            66: { texts: ["Lluvia helada", "Lluvia helada"], icons: ["weather_snowy", "weather_snowy"] },
            67: { texts: ["Lluvia helada fuerte", "Lluvia helada fuerte"], icons: ["weather_snowy", "weather_snowy"] },
            71: { texts: ["Nieve ligera", "Nieve ligera"], icons: ["cloudy_snowing", "cloudy_snowing"] },
            73: { texts: ["Nieve moderada", "Nieve moderada"], icons: ["cloudy_snowing", "cloudy_snowing"] },
            75: { texts: ["Nieve intensa", "Nieve intensa"], icons: ["cloudy_snowing", "cloudy_snowing"] },
            77: { texts: ["Granos de nieve", "Granos de nieve"], icons: ["cloudy_snowing", "cloudy_snowing"] },
            80: { texts: ["Chubascos ligeros", "Chubascos ligeros"], icons: ["rainy", "rainy"] },
            81: { texts: ["Chubascos moderados", "Chubascos moderados"], icons: ["rainy", "rainy"] },
            82: { texts: ["Chubascos violentos", "Chubascos violentos"], icons: ["heavy_rain", "heavy_rain"] },
            85: { texts: ["Chubascos de nieve", "Chubascos de nieve"], icons: ["weather_snowy", "weather_snowy"] },
            86: { texts: ["Chubascos fuertes de nieve", "Chubascos fuertes de nieve"], icons: ["weather_snowy", "weather_snowy"] },
            95: { texts: ["Tormenta", "Tormenta electrica"], icons: ["thunderstorm", "thunderstorm"] },
            96: { texts: ["Tormenta con granizo", "Tormenta con granizo"], icons: ["thunderstorm", "thunderstorm"] },
            99: { texts: ["Tormenta severa", "Tormenta severa"], icons: ["thunderstorm", "thunderstorm"] },
        };
        const p = codes[code] || { texts: ["Desconocido", "Desconocido"], icons: ["cloud", "cloud"] };
        return { text: p.texts[d], icon: p.icons[d] };
    };

    /* --- API Functions --- */

    let debounceTimer;
    const fetchCitySuggestions = (query) => {
        clearTimeout(debounceTimer);
        if (query.length < 2) {
            searchSuggestions.classList.add('hidden');
            return;
        }
        debounceTimer = setTimeout(async () => {
            try {
                const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&language=es&count=5`);
                const data = await res.json();
                renderSuggestions(data.results || []);
            } catch (error) {
                console.error("Error al buscar ciudades:", error);
            }
        }, 500);
    };

    const fetchWeather = async (lat, lon, cityName) => {
        try {
            // endpoint: current y hourly proximas 24 hr.
            const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,wind_speed_10m,weather_code&hourly=temperature_2m,weather_code&timezone=auto&forecast_days=2`;
            const res = await fetch(url);
            const data = await res.json();
            
            // Actualizar estado para que sea "la ciudad actual" guardable
            currentCity = { name: cityName, lat, lon };
            isDayGlobal = data.current.is_day; // para background futuro si se desea
            updateWeatherUI(data, cityName);
        } catch (error) {
            console.error("Error al obtener clima:", error);
        }
    };

    /* --- DOM Updates --- */

    const renderSuggestions = (results) => {
        suggestionsList.innerHTML = ''; // safe enough for internal loops, but let's stick to appendChild
        while (suggestionsList.firstChild) {
            suggestionsList.removeChild(suggestionsList.firstChild);
        }

        if (results.length === 0) {
            searchSuggestions.classList.add('hidden');
            return;
        }

        results.forEach(city => {
            const btn = document.createElement('button');
            btn.className = 'suggestion-btn';
            
            const spanName = document.createElement('span');
            spanName.className = 'suggestion-name';
            const locationPart = city.admin1 ? `, ${city.admin1}` : '';
            const countryPart = city.country ? ` (${city.country})` : '';
            spanName.textContent = `${city.name}${locationPart}${countryPart}`;
            
            const spanIcon = document.createElement('span');
            spanIcon.className = 'material-symbols-outlined suggestion-icon';
            spanIcon.textContent = 'north_west';
            
            btn.appendChild(spanName);
            btn.appendChild(spanIcon);
            
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const displayName = `${city.name}${city.country ? ', ' + city.country : ''}`;
                searchInput.value = displayName;
                searchSuggestions.classList.add('hidden');
                fetchWeather(city.latitude, city.longitude, displayName);
            });
            
            suggestionsList.appendChild(btn);
        });
        
        searchSuggestions.classList.remove('hidden');
    };

    const updateWeatherUI = (data, cityName) => {
        initialMessage.classList.add('hidden');
        weatherDashboard.classList.remove('hidden');

        if (currentCity) {
            elMapIframe.src = `https://maps.google.com/maps?q=${currentCity.lat},${currentCity.lon}&z=11&output=embed`;
        }

        const { current, hourly } = data;
        const wInfo = getWeatherTranslation(current.weather_code, current.is_day);

        elCityName.textContent = cityName;
        elDescription.textContent = wInfo.text; // o algo basado en precipitation
        elTemp.textContent = `${Math.round(current.temperature_2m)}°`;
        elIcon.textContent = wInfo.icon;
        elWeatherText.textContent = wInfo.text;
        elFeelsLike.textContent = `${Math.round(current.apparent_temperature)}°C`;
        elHumidity.textContent = `${current.relative_humidity_2m}%`;
        elWind.textContent = `${current.wind_speed_10m} km/h`;

        // Llenar pronóstico por hora (proximas 24hrs)
        while (elHourlyList.firstChild) elHourlyList.removeChild(elHourlyList.firstChild);

        // encontrar index de hora actual
        // El api de hourly retorna listados array paralelos en data.hourly.time y data.hourly.temperature_2m...
        const currentTimeISO = data.current.time.slice(0, 13) + ":00"; // aproximación
        let startIndex = hourly.time.findIndex(t => t.startsWith(currentTimeISO));
        if (startIndex === -1) startIndex = 0;

        const maxHoursToRender = 24;
        for (let i = startIndex; i < startIndex + maxHoursToRender; i++) {
            if (i >= hourly.time.length) break;

            const timeStr = hourly.time[i]; // ej: "2024-05-18T15:00"
            const dateObj = new Date(timeStr);
            const isNow = i === startIndex;
            const hourLabel = isNow ? 'Ahora' : `${dateObj.getHours().toString().padStart(2, '0')}:00`;
            
            // Asumir dia o noche basandose en la hora (6 a 18 day?) rough approx.
            const isHDay = (dateObj.getHours() >= 6 && dateObj.getHours() < 19) ? 1 : 0;
            const hInfo = getWeatherTranslation(hourly.weather_code[i], isHDay);

            const divItem = document.createElement('div');
            divItem.className = isNow ? 'hourly-item active' : 'hourly-item';

            const spanTime = document.createElement('span');
            spanTime.className = 'hourly-time';
            spanTime.textContent = hourLabel;

            const spanIcon = document.createElement('span');
            spanIcon.className = 'material-symbols-outlined hourly-icon' + (isNow ? ' icon-fill' : '');
            spanIcon.textContent = hInfo.icon;

            const spanTemp = document.createElement('span');
            spanTemp.className = 'hourly-temp';
            spanTemp.textContent = `${Math.round(hourly.temperature_2m[i])}°`;

            divItem.appendChild(spanTime);
            divItem.appendChild(spanIcon);
            divItem.appendChild(spanTemp);

            elHourlyList.appendChild(divItem);
        }
        
        // Revisar si ya está guardada para cambiar UI de boton
        checkIfSaved();
    };


    /* --- LocalStorage & Modal Logic --- */

    const saveCitiesToStorage = () => {
        localStorage.setItem('savedCities', JSON.stringify(savedCities));
    };

    const checkIfSaved = () => {
        if (!currentCity) return;
        const index = savedCities.findIndex(c => c.name === currentCity.name);
        if (index > -1) {
            btnSaveCity.innerHTML = '';
            const i = document.createElement('span');
            i.className = 'material-symbols-outlined icon-fill';
            i.textContent = 'bookmark_added';
            btnSaveCity.appendChild(i);
            btnSaveCity.appendChild(document.createTextNode(' Ciudad Guardada'));
            btnSaveCity.style.opacity = '0.8';
        } else {
            btnSaveCity.innerHTML = '';
            const i = document.createElement('span');
            i.className = 'material-symbols-outlined icon-fill';
            i.textContent = 'bookmark';
            btnSaveCity.appendChild(i);
            btnSaveCity.appendChild(document.createTextNode(' Guardar Ciudad'));
            btnSaveCity.style.opacity = '1';
        }
    };

    const renderSavedList = async () => {
        while (savedLocationsList.firstChild) {
            savedLocationsList.removeChild(savedLocationsList.firstChild);
        }

        if (savedCities.length === 0) {
            modalEmptyState.classList.remove('hidden');
        } else {
            modalEmptyState.classList.add('hidden');
            
            // Promise.all to fetch basic weather info for each saved city
            const weatherPromises = savedCities.map(city => 
                fetch(`https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,weather_code,is_day&timezone=auto`)
                .then(r => r.json())
                .catch(() => null)
            );

            const results = await Promise.all(weatherPromises);
            
            savedCities.forEach((city, index) => {
                const data = results[index];

                const item = document.createElement('div');
                item.className = 'saved-location-item';
                
                // Click to load weather
                item.addEventListener('click', (e) => {
                    if (e.target.closest('.btn-delete')) return;
                    searchInput.value = city.name;
                    fetchWeather(city.lat, city.lon, city.name);
                });

                // Icon Wrapper
                const iconWrapper = document.createElement('div');
                iconWrapper.className = 'location-icon-wrapper';
                const iconMap = document.createElement('span');
                iconMap.className = 'material-symbols-outlined';
                iconMap.textContent = 'location_city';
                iconWrapper.appendChild(iconMap);

                // Main Info (Name and Country)
                const mainInfo = document.createElement('div');
                mainInfo.className = 'location-info-main';
                const nameNode = document.createElement('span');
                nameNode.className = 'location-name';
                const nameParts = city.name.split(', ');
                nameNode.textContent = nameParts[0] || city.name;
                mainInfo.appendChild(nameNode);
                
                if (nameParts.length > 1) {
                    const countryNode = document.createElement('span');
                    countryNode.className = 'location-country';
                    countryNode.textContent = nameParts[nameParts.length - 1]; // Toma el último como país (ej: "Madrid, España")
                    mainInfo.appendChild(countryNode);
                }

                // Weather Block (Temp & Desc)
                const weatherBlock = document.createElement('div');
                weatherBlock.className = 'location-weather';
                
                if (data && data.current) {
                    const wTemp = document.createElement('span');
                    wTemp.className = 'weather-temp';
                    wTemp.textContent = `${Math.round(data.current.temperature_2m)}°`;

                    const wDesc = document.createElement('span');
                    wDesc.className = 'weather-desc';
                    const wi = getWeatherTranslation(data.current.weather_code, data.current.is_day);
                    wDesc.textContent = wi.text;

                    weatherBlock.appendChild(wTemp);
                    weatherBlock.appendChild(wDesc);
                }

                // Delete Button
                const btnDel = document.createElement('button');
                btnDel.className = 'btn-delete';
                btnDel.title = 'Eliminar';
                const delIcon = document.createElement('span');
                delIcon.className = 'material-symbols-outlined';
                delIcon.textContent = 'delete';
                btnDel.appendChild(delIcon);

                btnDel.addEventListener('click', (e) => {
                    e.stopPropagation();
                    savedCities = savedCities.filter(c => c.name !== city.name);
                    saveCitiesToStorage();
                    renderSavedList();
                    checkIfSaved();
                });

                item.appendChild(iconWrapper);
                item.appendChild(mainInfo);
                item.appendChild(weatherBlock);
                item.appendChild(btnDel);

                savedLocationsList.appendChild(item);
            });
        }
    };

    // Render list immediately on load load
    renderSavedList();

    /* --- Event Listeners --- */

    searchInput.addEventListener('input', (e) => {
        fetchCitySuggestions(e.target.value);
    });

    searchForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        // Si hay un query que el usuario tipeó y presionó enter sin usar sugerencia
        // intentar hacer búsqueda rápida. Para un mejor UX, requerimos elegir una sugerencia, 
        // pero podemos intentar usar el texto como geocoding query al 1er resultado si deseamos
        searchSuggestions.classList.add('hidden');
        const query = searchInput.value;
        if(query.length >= 2){
            try {
                const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&language=es&count=1`);
                const data = await res.json();
                if(data.results && data.results.length > 0) {
                    const c = data.results[0];
                    const displayName = `${c.name}${c.country ? ', ' + c.country : ''}`;
                    searchInput.value = displayName;
                    fetchWeather(c.latitude, c.longitude, displayName);
                }
            } catch(e) { console.error(e) }
        }
    });

    // Close suggestions clicking outside
    document.addEventListener('click', (e) => {
        if (!searchContainer.contains(e.target)) {
            searchSuggestions.classList.add('hidden');
        }
    });
    const searchContainer = document.querySelector('.search-container');

    // Save current city
    btnSaveCity.addEventListener('click', () => {
        if (!currentCity) return;
        const exists = savedCities.some(c => c.name === currentCity.name);
        if (exists) {
            // Remove if already saved (toggle behavior for UX)
            savedCities = savedCities.filter(c => c.name !== currentCity.name);
        } else {
            savedCities.push(currentCity);
        }
        saveCitiesToStorage();
        checkIfSaved();
        renderSavedList();
    });

    // Modal Añadir Ubicación
    if (btnFocusSearch) {
        btnFocusSearch.addEventListener('click', () => {
            if (searchModalOverlay) {
                searchModalOverlay.classList.remove('hidden');
                modalSearchInput.value = '';
                modalSearchResults.innerHTML = '';
                setTimeout(() => modalSearchInput.focus(), 100);
            } else {
                searchInput.focus(); // fallback
            }
        });
    }

    const closeSearchModal = () => {
        if(searchModalOverlay) searchModalOverlay.classList.add('hidden');
    };

    if (btnCloseSearchModal) btnCloseSearchModal.addEventListener('click', closeSearchModal);
    if (searchModalOverlay) searchModalOverlay.addEventListener('click', (e) => {
        if (e.target === searchModalOverlay) closeSearchModal();
    });

    let modalDebounceTimer;
    if (modalSearchInput) {
        modalSearchInput.addEventListener('input', (e) => {
            clearTimeout(modalDebounceTimer);
            const query = e.target.value;
            if (query.length < 2) {
                modalSearchResults.innerHTML = '';
                return;
            }
            modalDebounceTimer = setTimeout(async () => {
                try {
                    const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&language=es&count=5`);
                    const data = await res.json();
                    
                    modalSearchResults.innerHTML = '';
                    if (!data.results) return;

                    data.results.forEach(city => {
                        const btn = document.createElement('button');
                        btn.className = 'suggestion-btn';
                        
                        const spanName = document.createElement('span');
                        spanName.className = 'suggestion-name';
                        const locationPart = city.admin1 ? `, ${city.admin1}` : '';
                        const countryPart = city.country ? ` (${city.country})` : '';
                        spanName.textContent = `${city.name}${locationPart}${countryPart}`;
                        
                        const spanIcon = document.createElement('span');
                        spanIcon.className = 'material-symbols-outlined suggestion-icon';
                        spanIcon.textContent = 'add_circle';
                        
                        btn.appendChild(spanName);
                        btn.appendChild(spanIcon);
                        
                        btn.addEventListener('click', (ev) => {
                            ev.preventDefault();
                            const displayName = `${city.name}${city.country ? ', ' + city.country : ''}`;
                            
                            closeSearchModal();
                            
                            // Visualizar y buscar
                            searchInput.value = displayName;
                            fetchWeather(city.latitude, city.longitude, displayName);

                            // Guardar automáticamente
                            const exists = savedCities.some(c => c.name === displayName);
                            if (!exists) {
                                savedCities.push({ name: displayName, lat: city.latitude, lon: city.longitude });
                                saveCitiesToStorage();
                                renderSavedList(); // Reactividad instántanea al sidebar
                            }
                        });
                        
                        modalSearchResults.appendChild(btn);
                    });
                } catch (error) {
                    console.error("Error al buscar desde modal:", error);
                }
            }, 300);
        });
    }

    // Slider
    btnScrollLeft.addEventListener('click', () => {
        elHourlyList.scrollBy({ left: -300, behavior: 'smooth' });
    });
    btnScrollRight.addEventListener('click', () => {
        elHourlyList.scrollBy({ left: 300, behavior: 'smooth' });
    });
});
