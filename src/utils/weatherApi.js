const API_KEY = import.meta.env.VITE_WEATHER_KEY;
const BASE_URL = "https://api.weatherapi.com/v1/";

import SunnyIcon from "../assets/images/icon-sunny.webp";
import PartlyCloudyIcon from "../assets/images/icon-partly-cloudy.webp";
import CloudyIcon from "../assets/images/icon-partly-cloudy.webp";
import OvercastIcon from "../assets/images/icon-overcast.webp";
import DrizzleIcon from "../assets/images/icon-drizzle.webp";
import RainIcon from "../assets/images/icon-rain.webp";
import StormIcon from "../assets/images/icon-storm.webp";
import SnowIcon from "../assets/images/icon-snow.webp";
import FogIcon from "../assets/images/icon-fog.webp";
import DefaultIcon from "../assets/images/icon-sunny.webp";

function getWeatherIcon(code) {
  if (code === 1000) return SunnyIcon;
  if (code === 1003) return PartlyCloudyIcon;
  if (code === 1006) return CloudyIcon;
  if (code === 1009) return OvercastIcon;
  if ([1063, 1150, 1153].includes(code)) return DrizzleIcon;
  if ([1180, 1183, 1186, 1189].includes(code)) return RainIcon;
  if ([1273, 1276].includes(code)) return StormIcon;
  if (code >= 1210 && code <= 1225) return SnowIcon;
  if (code >= 1135 && code <= 1147) return FogIcon;

  return DefaultIcon;
}

function getDailyForecast(apiForecast, unit) {
  return apiForecast.forecastday.slice(0, 7).map((d) => ({
    day: new Date(d.date).toLocaleDateString("en-US", { weekday: "short" }),
    icon: getWeatherIcon(d.day.condition.code),
    high: Math.round(d.day[unit === "metric" ? "maxtemp_c" : "maxtemp_f"]),
    low: Math.round(d.day[unit === "metric" ? "mintemp_c" : "mintemp_f"]),
  }));
}

function formatApiData(current, forecast, unit) {
  const hourly = forecast.forecast.forecastday[0].hour.map((h) => ({
    time: h.time.split(" ")[1],
    dayName: new Date(h.time).toLocaleDateString("en-US", {
      weekday: "long",
    }),
    temp: Math.round(unit === "metric" ? h.temp_c : h.temp_f),
    icon: getWeatherIcon(h.condition.code),
  }));

  const daily = getDailyForecast(forecast.forecast, unit);

  return {
    location: `${current.location.name}, ${current.location.country}`,
    date: new Date().toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "short",
      day: "numeric",
    }),
    temperature: Math.round(
      unit === "metric" ? current.current.temp_c : current.current.temp_f
    ),
    feelsLike: Math.round(
      unit === "metric"
        ? current.current.feelslike_c
        : current.current.feelslike_f
    ),
    humidity: current.current.humidity,
    wind: Math.round(
      unit === "metric" ? current.current.wind_kph : current.current.wind_mph
    ),
    windUnit: unit === "metric" ? "km/h" : "mph",
    precipitation: current.current.precip_mm,
    precipitationUnit: unit === "metric" ? "mm" : "in",
    icon: getWeatherIcon(current.current.condition.code),
    hourly,
    daily,
  };
}

export async function fetchWeatherData(location, unit = "metric") {
  if (!API_KEY) {
    throw new Error("API Key is missing. Check your .env file.");
  }

  const url = `${BASE_URL}forecast.json?key=${API_KEY}&q=${location}&days=7&aqi=no&alerts=no`;

  const res = await fetch(url);
  if (!res.ok) throw new Error("Location not found.");

  const data = await res.json();

  return formatApiData(data, data, unit);
}
