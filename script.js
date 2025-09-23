// DOM Elements
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const currentLocationBtn = document.getElementById("currentLocationBtn");
const weatherInfo = document.getElementById("weatherInfo");
const forecastInfo = document.getElementById("forecastInfo"); // new div

// OpenWeatherMap API key
const API_KEY = "dd7a5f002fc934c3407b4ef443e6eb6e";

// Fetch weather by city
async function getWeatherByCity(city) {
  if (!city) return alert("Please enter a city name");
  weatherInfo.innerHTML = "Loading...";
  forecastInfo.innerHTML = "";

  try {
    // Current weather
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`
    );
    const data = await response.json();
    displayWeather(data);

    // Forecast
    const forecastRes = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`
    );
    const forecastData = await forecastRes.json();
    displayForecast(forecastData);

  } catch (error) {
    weatherInfo.innerHTML = "<p>Error fetching weather data</p>";
    console.error("Fetch error:", error);
  }
}

// Fetch weather by coordinates
async function getWeatherByCoords(lat, lon) {
  weatherInfo.innerHTML = "Loading...";
  forecastInfo.innerHTML = "";

  try {
    // Current weather
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`
    );
    const weatherData = await response.json();
    displayWeather(weatherData);

    // Forecast
    const forecastRes = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`
    );
    const forecastData = await forecastRes.json();
    displayForecast(forecastData);

  } catch (error) {
    weatherInfo.innerHTML = "<p>Error fetching weather data</p>";
    console.error("Fetch error:", error);
  }
}

// Display current weather
function displayWeather(data) {
  if (data.cod !== 200) {
    weatherInfo.innerHTML = `<p>${data.message}</p>`;
    return;
  }

  weatherInfo.innerHTML = `
    <h2>${data.name}, ${data.sys.country}</h2>
    <p><strong>Temperature:</strong> ${data.main.temp}°C</p>
    <p><strong>Condition:</strong> ${data.weather[0].description}</p>
    <p><strong>Humidity:</strong> ${data.main.humidity}%</p>
    <p><strong>Wind:</strong> ${data.wind.speed} m/s</p>
    <img src="https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png" alt="Weather icon">
  `;
}

// Display forecast (5 days)
function displayForecast(data) {
  if (data.cod !== "200") {
    forecastInfo.innerHTML = `<p>${data.message}</p>`;
    return;
  }

  // Pick one forecast per day at 12:00
  const daily = data.list.filter(item => item.dt_txt.includes("12:00:00"));

  forecastInfo.innerHTML = "<h3>5-Day Forecast</h3>";
  forecastInfo.innerHTML += `<div style="display:flex;gap:10px;flex-wrap:wrap;">`;

  daily.forEach(day => {
    const date = new Date(day.dt_txt).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric"
    });

    forecastInfo.innerHTML += `
      <div style="border:1px solid #ccc;padding:10px;border-radius:8px;text-align:center;min-width:100px;">
        <p><strong>${date}</strong></p>
        <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png" alt="icon">
        <p>${day.main.temp}°C</p>
        <p>${day.weather[0].description}</p>
      </div>
    `;
  });

  forecastInfo.innerHTML += "</div>";
}

// Event listeners
searchBtn.addEventListener("click", () => getWeatherByCity(cityInput.value));
cityInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") getWeatherByCity(cityInput.value);
});
currentLocationBtn.addEventListener("click", () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        getWeatherByCoords(latitude, longitude);
      },
      () => alert("Unable to retrieve your location")
    );
  } else {
    alert("Geolocation not supported by this browser");
  }
});
