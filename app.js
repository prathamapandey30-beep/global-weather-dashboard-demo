const citySearch = document.getElementById('city-search');
const searchResults = document.getElementById('search-results');
const weatherInfo = document.getElementById('weather-info');
const loadingSpinner = document.getElementById('loading-spinner');

// DOM Elements to update
const cityNameEl = document.getElementById('city-name');
const countryNameEl = document.getElementById('country-name');
const temperatureEl = document.getElementById('temperature');
const weatherConditionEl = document.getElementById('weather-condition');
const windSpeedEl = document.getElementById('wind-speed');
const humidityEl = document.getElementById('humidity');
const apparentTempEl = document.getElementById('apparent-temp');

// Weather code interpretation (WMO Weather interpretation codes)
function getWeatherDescription(code) {
    const weatherCodes = {
        0: 'Clear sky',
        1: 'Mainly clear',
        2: 'Partly cloudy',
        3: 'Overcast',
        45: 'Fog',
        48: 'Depositing rime fog',
        51: 'Light drizzle',
        53: 'Moderate drizzle',
        55: 'Dense drizzle',
        56: 'Light freezing drizzle',
        57: 'Dense freezing drizzle',
        61: 'Slight rain',
        63: 'Moderate rain',
        65: 'Heavy rain',
        66: 'Light freezing rain',
        67: 'Heavy freezing rain',
        71: 'Slight snow fall',
        73: 'Moderate snow fall',
        75: 'Heavy snow fall',
        77: 'Snow grains',
        80: 'Slight rain showers',
        81: 'Moderate rain showers',
        82: 'Violent rain showers',
        85: 'Slight snow showers',
        86: 'Heavy snow showers',
        95: 'Thunderstorm',
        96: 'Thunderstorm with slight hail',
        99: 'Thunderstorm with heavy hail'
    };
    return weatherCodes[code] || 'Unknown';
}

async function fetchWeather(lat, lon, city, country) {
    // Show loading state
    weatherInfo.classList.add('hidden');
    loadingSpinner.classList.remove('hidden');

    try {
        // Open-Meteo current weather API
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&timezone=auto`;

        const response = await fetch(url);
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }

        const data = await response.json();
        const current = data.current;

        // Update UI
        cityNameEl.textContent = city;
        countryNameEl.textContent = country;

        temperatureEl.textContent = `${Math.round(current.temperature_2m)}°`;
        weatherConditionEl.textContent = getWeatherDescription(current.weather_code);

        windSpeedEl.textContent = `${current.wind_speed_10m} km/h`;
        humidityEl.textContent = `${current.relative_humidity_2m} %`;
        apparentTempEl.textContent = `${Math.round(current.apparent_temperature)}°`;

        // Hide loading, show content
        loadingSpinner.classList.add('hidden');
        weatherInfo.classList.remove('hidden');

    } catch (error) {
        console.error('Error fetching weather:', error);
        loadingSpinner.textContent = 'Failed to load weather data.';
    }
}

let searchTimeout = null;

citySearch.addEventListener('input', (e) => {
    const query = e.target.value.trim();
    if (searchTimeout) clearTimeout(searchTimeout);
    
    if (query.length < 2) {
        searchResults.innerHTML = '';
        searchResults.classList.add('hidden');
        return;
    }
    
    searchTimeout = setTimeout(() => searchCities(query), 500);
});

document.addEventListener('click', (e) => {
    if (!citySearch.contains(e.target) && !searchResults.contains(e.target)) {
        searchResults.classList.add('hidden');
    }
});

async function searchCities(query) {
    try {
        const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`;
        const response = await fetch(url);
        const data = await response.json();
        displaySearchResults(data.results || []);
    } catch (error) {
        console.error('Error fetching cities:', error);
    }
}

function displaySearchResults(results) {
    searchResults.innerHTML = '';
    if (results.length === 0) {
        const li = document.createElement('li');
        li.textContent = 'No matching cities';
        li.style.pointerEvents = 'none';
        li.style.color = '#aaa';
        searchResults.appendChild(li);
    } else {
        results.forEach(city => {
            const li = document.createElement('li');
            const locationStr = [city.name, city.admin1, city.country].filter(Boolean).join(', ');
            li.textContent = locationStr;
            li.addEventListener('click', () => {
                citySearch.value = locationStr;
                searchResults.classList.add('hidden');
                fetchWeather(city.latitude, city.longitude, city.name, city.country || '');
            });
            searchResults.appendChild(li);
        });
    }
    searchResults.classList.remove('hidden');
}

// Fetch for Kathmandu, Nepal on load
fetchWeather(27.7172, 85.3240, 'Kathmandu', 'Nepal');
