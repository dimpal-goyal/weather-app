# SkyCast — Weather Dashboard

A responsive weather dashboard built with **HTML, CSS and Vanilla JavaScript**. Search for a city to explore its current weather, temperature, humidity, wind speed and daily high/low.

## Preview

Add a screenshot of the application here:

`![SkyCast weather dashboard](./assets/weather-app-preview.png)`

## Features

- Search weather by city name.
- Submit a search using the Enter key.
- View current temperature and feels-like temperature.
- See humidity, wind speed and precipitation.
- Check today's expected high and low temperatures.
- View the city's local day and time.
- Weather condition descriptions and emoji icons.
- Responsive layout for desktop, tablet and mobile.
- Loading, empty, not-found and error states.
- No API key required.

## Built With

- HTML5
- CSS3
- JavaScript (ES6+)
- Fetch API and async/await
- [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api)
- [Open-Meteo Forecast API](https://open-meteo.com/en/docs)

## Getting Started

1. Clone this repository:

   ```bash
   git clone https://github.com/dimpal-goyal/weather-app.git
   ```

2. Open the project folder.
3. Open `index.html` in your browser, or use the Live Server extension in VS Code.
4. Search for a city and explore its weather.

## Project Structure

```text
weather-app/
├── index.html
├── styles.css
├── scripts.js
└── README.md
```

## How It Works

1. The user searches for a city.
2. The Geocoding API finds the city's latitude and longitude.
3. The Forecast API uses those coordinates to return current and daily weather data.
4. JavaScript updates the dashboard with the returned information.
5. The interface adapts its background to the local day or night status.

## Learning Outcomes

This project helped me practise working with third-party APIs, asynchronous JavaScript, JSON, DOM updates, form handling, error handling and responsive CSS.

## Author

**Dimpal Goyal**

- GitHub: [@dimpal-goyal](https://github.com/dimpal-goyal)

---

Weather data provided by [Open-Meteo](https://open-meteo.com/).