import { useState, useEffect } from 'react'

// Willow Spring, NC coordinates
const LAT = 35.5368
const LON = -78.6897

const WMO_CODES = {
  0:  { label: 'Clear Sky',        icon: '☀️' },
  1:  { label: 'Mainly Clear',     icon: '🌤️' },
  2:  { label: 'Partly Cloudy',    icon: '⛅' },
  3:  { label: 'Overcast',         icon: '☁️' },
  45: { label: 'Foggy',            icon: '🌫️' },
  48: { label: 'Icy Fog',          icon: '🌫️' },
  51: { label: 'Light Drizzle',    icon: '🌦️' },
  53: { label: 'Drizzle',          icon: '🌦️' },
  55: { label: 'Heavy Drizzle',    icon: '🌧️' },
  61: { label: 'Light Rain',       icon: '🌧️' },
  63: { label: 'Rain',             icon: '🌧️' },
  65: { label: 'Heavy Rain',       icon: '🌧️' },
  71: { label: 'Light Snow',       icon: '🌨️' },
  73: { label: 'Snow',             icon: '❄️' },
  75: { label: 'Heavy Snow',       icon: '❄️' },
  77: { label: 'Snow Grains',      icon: '🌨️' },
  80: { label: 'Rain Showers',     icon: '🌦️' },
  81: { label: 'Heavy Showers',    icon: '🌧️' },
  82: { label: 'Violent Showers',  icon: '⛈️' },
  85: { label: 'Snow Showers',     icon: '🌨️' },
  86: { label: 'Heavy Snow Shwrs', icon: '❄️' },
  95: { label: 'Thunderstorm',     icon: '⛈️' },
  96: { label: 'Thunderstorm',     icon: '⛈️' },
  99: { label: 'Severe Storm',     icon: '🌩️' },
}

function getWeatherInfo(code) {
  return WMO_CODES[code] || { label: 'Unknown', icon: '🌡️' }
}

function getDayLabel(dateStr, idx) {
  if (idx === 0) return 'Today'
  if (idx === 1) return 'Tomorrow'
  const d = new Date(dateStr + 'T12:00:00')
  return d.toLocaleDateString('en-US', { weekday: 'short' })
}

export default function Weather() {
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  useEffect(() => {
    const url =
      `https://api.open-meteo.com/v1/forecast` +
      `?latitude=${LAT}&longitude=${LON}` +
      `&current=temperature_2m,weathercode,windspeed_10m,apparent_temperature` +
      `&daily=temperature_2m_max,temperature_2m_min,weathercode` +
      `&temperature_unit=fahrenheit&windspeed_unit=mph` +
      `&timezone=America%2FNew_York&forecast_days=6`

    fetch(url)
      .then(r => r.json())
      .then(data => {
        setWeather(data)
        setLoading(false)
      })
      .catch(() => {
        setError('Could not load weather data.')
        setLoading(false)
      })
  }, [])

  if (loading) return (
    <div>
      <div className="compact-title">🌤️ Weather</div>
      <div className="weather-loading">Loading weather…</div>
    </div>
  )

  if (error) return (
    <div>
      <div className="compact-title">🌤️ Weather</div>
      <div className="weather-error">{error}</div>
    </div>
  )

  const cur     = weather.current
  const daily   = weather.daily
  const curInfo = getWeatherInfo(cur.weathercode)

  return (
    <div>
      <div className="compact-title">🌤️ Weather</div>

      <div className="weather-header">
        <div className="weather-current">
          <span className="weather-icon">{curInfo.icon}</span>
          <div>
            <div className="weather-temp">{Math.round(cur.temperature_2m)}°F</div>
            <div className="weather-desc">{curInfo.label}</div>
            <div className="weather-wind">Feels {Math.round(cur.apparent_temperature)}° · Wind {Math.round(cur.windspeed_10m)} mph</div>
          </div>
        </div>
        <div className="weather-location">
          📍 Willow Spring, NC
        </div>
      </div>

      <div className="weather-forecast">
        {daily.time.slice(0, 6).map((date, i) => {
          const info = getWeatherInfo(daily.weathercode[i])
          return (
            <div key={date} className="forecast-day">
              <span className="forecast-label">{getDayLabel(date, i)}</span>
              <span className="forecast-icon">{info.icon}</span>
              <div className="forecast-temps">
                <div className="forecast-high">{Math.round(daily.temperature_2m_max[i])}°</div>
                <div className="forecast-low">{Math.round(daily.temperature_2m_min[i])}°</div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
