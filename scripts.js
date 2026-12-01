const searchForm = document.querySelector("#searchForm");
const cityInput = document.querySelector("#search");
const searchButton = document.querySelector("#searchBtn");
const weatherPanel = document.querySelector("#weather");

searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    getWeather();
});

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function getWeatherDescription(code) {
    const conditions = {
        0: ["Clear sky", "☀️"],
        1: ["Mainly clear", "🌤️"],
        2: ["Partly cloudy", "⛅"],
        3: ["Overcast", "☁️"],
        45: ["Fog", "🌫️"],
        48: ["Rime fog", "🌫️"],
        51: ["Light drizzle", "🌦️"],
        53: ["Moderate drizzle", "🌦️"],
        55: ["Dense drizzle", "🌧️"],
        56: ["Freezing drizzle", "🌧️"],
        57: ["Heavy freezing drizzle", "🌧️"],
        61: ["Slight rain", "🌦️"],
        63: ["Moderate rain", "🌧️"],
        65: ["Heavy rain", "🌧️"],
        66: ["Freezing rain", "🌧️"],
        67: ["Heavy freezing rain", "🌧️"],
        71: ["Slight snow", "🌨️"],
        73: ["Moderate snow", "❄️"],
        75: ["Heavy snow", "❄️"],
        77: ["Snow grains", "❄️"],
        80: ["Rain showers", "🌦️"],
        81: ["Moderate showers", "🌧️"],
        82: ["Violent showers", "⛈️"],
        85: ["Snow showers", "🌨️"],
        86: ["Heavy snow showers", "❄️"],
        95: ["Thunderstorm", "⛈️"],
        96: ["Thunderstorm with hail", "⛈️"],
        99: ["Heavy thunderstorm with hail", "⛈️"]
    };

    return conditions[code] || ["Weather unavailable", "🌍"];
}

function showMessage(title, message, icon = "🌤️") {
    weatherPanel.innerHTML = `
        <div class="empty-state message-state">
            <div class="empty-icon" aria-hidden="true">${icon}</div>
            <h2>${escapeHTML(title)}</h2>
            <p>${escapeHTML(message)}</p>
        </div>
    `;
}

async function getWeather() {
    const city = cityInput.value.trim();

    if (!city) {
        showMessage("Enter a city", "Please type a city name to search.", "🔎");
        cityInput.focus();
        return;
    }

    setLoading(true);
    weatherPanel.setAttribute("aria-busy", "true");
    showMessage("Finding your forecast", "Fetching the latest weather information...", "⏳");

    try {
        const locationURL = new URL("https://geocoding-api.open-meteo.com/v1/search");
        locationURL.search = new URLSearchParams({
            name: city,
            count: "1",
            language: "en",
            format: "json"
        });

        const locationResponse = await fetch(locationURL);
        if (!locationResponse.ok) throw new Error("We couldn't search for that city. Please try again.");

        const locationData = await locationResponse.json();
        if (!locationData.results || locationData.results.length === 0) {
            showMessage("City not found", "Check the spelling or try searching for another city.", "🧭");
            return;
        }

        const location = locationData.results[0];
        const weatherURL = new URL("https://api.open-meteo.com/v1/forecast");
        weatherURL.search = new URLSearchParams({
            latitude: location.latitude,
            longitude: location.longitude,
            current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m",
            daily: "temperature_2m_max,temperature_2m_min",
            timezone: "auto",
            forecast_days: "1"
        });

        const weatherResponse = await fetch(weatherURL);
        if (!weatherResponse.ok) throw new Error("Weather data is temporarily unavailable. Please try again.");

        const weatherData = await weatherResponse.json();
        if (!weatherData.current || !weatherData.daily) {
            throw new Error("We received incomplete weather data. Please try again.");
        }

        displayWeather(location, weatherData);
    } catch (error) {
        showMessage("Something went wrong", error.message || "Please check your internet connection and try again.", "⚠️");
    } finally {
        setLoading(false);
        weatherPanel.setAttribute("aria-busy", "false");
    }
}

function setLoading(isLoading) {
    searchButton.disabled = isLoading;
    searchButton.innerHTML = isLoading ? "Searching..." : 'Search <span aria-hidden="true">→</span>';
    searchButton.setAttribute("aria-busy", String(isLoading));
}

function displayWeather(location, data) {
    const current = data.current;
    const daily = data.daily;
    const [condition, icon] = getWeatherDescription(current.weather_code);
    const isDay = current.is_day === 1;
    const placeName = [location.name, location.admin1, location.country].filter(Boolean).join(", ");
    const localTime = new Intl.DateTimeFormat("en", {
        weekday: "long",
        hour: "numeric",
        minute: "2-digit",
        timeZone: data.timezone
    }).format(new Date());

    document.body.classList.toggle("night", !isDay);

    weatherPanel.innerHTML = `
        <div class="weather-heading">
            <div>
                <p class="eyebrow">CURRENT WEATHER</p>
                <h2>${escapeHTML(location.name)}</h2>
                <p class="location-detail">📍 ${escapeHTML([location.admin1, location.country].filter(Boolean).join(", "))}</p>
            </div>
            <div class="local-time">
                <span class="day-pill">${isDay ? "☀️ Daytime" : "🌙 Nighttime"}</span>
                <span>${escapeHTML(localTime)}</span>
            </div>
        </div>

        <div class="current-weather">
            <div class="temperature-block">
                <span class="main-weather-icon" aria-hidden="true">${icon}</span>
                <div>
                    <p class="temperature">${Math.round(current.temperature_2m)}<span>°C</span></p>
                    <p class="condition">${escapeHTML(condition)}</p>
                </div>
            </div>
            <p class="feels-like">Feels like <strong>${Math.round(current.apparent_temperature)}°C</strong></p>
        </div>

        <div class="section-heading">
            <h3>Today's highlights</h3>
            <span>Live conditions</span>
        </div>
        <div class="weather-grid">
            <article class="weather-card">
                <span class="card-icon">💧</span>
                <p>Humidity</p>
                <strong>${current.relative_humidity_2m}<small>%</small></strong>
            </article>
            <article class="weather-card">
                <span class="card-icon">💨</span>
                <p>Wind speed</p>
                <strong>${Math.round(current.wind_speed_10m)}<small> km/h</small></strong>
            </article>
            <article class="weather-card">
                <span class="card-icon">🌧️</span>
                <p>Precipitation</p>
                <strong>${current.precipitation}<small> mm</small></strong>
            </article>
            <article class="weather-card">
                <span class="card-icon">🌡️</span>
                <p>Feels like</p>
                <strong>${Math.round(current.apparent_temperature)}<small>°C</small></strong>
            </article>
        </div>

        <div class="temperature-range">
            <div>
                <span>↗</span>
                <p>Today's high</p>
                <strong>${Math.round(daily.temperature_2m_max[0])}°C</strong>
            </div>
            <div>
                <span>↘</span>
                <p>Today's low</p>
                <strong>${Math.round(daily.temperature_2m_min[0])}°C</strong>
            </div>
        </div>
        <p class="updated-note">Weather information for ${escapeHTML(placeName)} · Local time zone: ${escapeHTML(data.timezone)}</p>
    `;
}