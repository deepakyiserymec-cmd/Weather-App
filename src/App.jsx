import React, { useState, useEffect } from 'react';
import { Cloud, MapPin, Loader2, Navigation } from 'lucide-react';
import WeatherSearch from './components/WeatherSearch';
import CurrentWeather from './components/CurrentWeather';
import Forecast from './components/Forecast';
import WeatherHistory from './components/WeatherHistory';
import WeatherMap from './components/WeatherMap';
import GlassCard from './components/GlassCard';
import { fetchForecast } from './api/weatherApi';

const DUMMY_DATA = {
  location: { name: 'London', region: 'City of London', country: 'UK', localtime: '2026-02-19 22:00', lat: 51.517, lon: -0.106 },
  current: {
    temp_c: 12, feelslike_c: 10, condition: { text: 'Partly Cloudy', icon: '//cdn.weatherapi.com/weather/64x64/night/116.png' },
    wind_kph: 15, humidity: 70, precip_mm: 0, pressure_mb: 1012, vis_km: 10, uv: 1
  },
  forecast: {
    forecastday: [
      { date: '2026-02-20', day: { maxtemp_c: 14, mintemp_c: 8, avgtemp_c: 11, condition: { text: 'Sunny', icon: '//cdn.weatherapi.com/weather/64x64/day/113.png' }, maxwind_kph: 12, totalprecip_mm: 0 } },
      { date: '2026-02-21', day: { maxtemp_c: 13, mintemp_c: 7, avgtemp_c: 10, condition: { text: 'Cloudy', icon: '//cdn.weatherapi.com/weather/64x64/day/119.png' }, maxwind_kph: 10, totalprecip_mm: 0 } },
      { date: '2026-02-22', day: { maxtemp_c: 15, mintemp_c: 9, avgtemp_c: 12, condition: { text: 'Patchy rain possible', icon: '//cdn.weatherapi.com/weather/64x64/day/176.png' }, maxwind_kph: 20, totalprecip_mm: 1.2 } },
      { date: '2026-02-23', day: { maxtemp_c: 11, mintemp_c: 6, avgtemp_c: 9, condition: { text: 'Partly Cloudy', icon: '//cdn.weatherapi.com/weather/64x64/day/116.png' }, maxwind_kph: 15, totalprecip_mm: 0.5 } },
      { date: '2026-02-24', day: { maxtemp_c: 12, mintemp_c: 5, avgtemp_c: 8, condition: { text: 'Sunny', icon: '//cdn.weatherapi.com/weather/64x64/day/113.png' }, maxwind_kph: 10, totalprecip_mm: 0 } },
    ]
  }
};

function App() {
  const [location, setLocation] = useState('New Delhi');
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [apiKey, setApiKey] = useState(localStorage.getItem('weather_api_key') || '7dadc00151f843d97a56842c5362e6fe');

  const getWeatherData = async (loc, name) => {
    setLoading(true);
    setError(null);
    try {
      // Pass coordinates and name together if both exist
      const response = await fetchForecast(name ? `${loc}:${name}` : loc);
      setWeatherData(response.data);
      // Prefer the display name we passed, otherwise use what API returned
      setLocation(name || response.data.location.name);
    } catch (err) {
      console.error(err);
      setError('Connection issue. Please check your internet or try another city.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchInitialLocation = async () => {
      setLoading(true);

      // 1. Try Browser Geolocation (most accurate)
      if (navigator.geolocation) {
        try {
          const position = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              timeout: 5000,
              maximumAge: 60000
            });
          });
          const coords = `${position.coords.latitude},${position.coords.longitude}`;
          await getWeatherData(coords);
          return;
        } catch (err) {
          console.warn('Browser geolocation failed/denied, trying Auto-IP...');
        }
      }

      // 2. Fallback to WeatherAPI's native auto:ip detection
      try {
        await getWeatherData('auto:ip');
      } catch (err) {
        // 3. Final Fallback
        await getWeatherData('New Delhi');
      }
    };

    fetchInitialLocation();
  }, []);

  const handleLocationSelect = (newLocation, displayName) => {
    getWeatherData(newLocation, displayName);
  };

  const updateKey = (newKey) => {
    localStorage.setItem('weather_api_key', newKey);
    setApiKey(newKey);
    window.location.reload(); // Refresh to apply
  };

  return (
    <div className="app-container">
      <header className="relative">
        <div className="flex items-center gap-3">
          <div className="glass p-3 bg-accent/20">
            <Cloud className="text-white w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">SkyCast</h1>
            <p className="text-text-secondary text-sm font-medium">Glassmorphic Weather API</p>
          </div>
        </div>

        <div className="search-container">
          <WeatherSearch onSelectLocation={handleLocationSelect} />
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => {
              if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition((pos) => {
                  getWeatherData(`${pos.coords.latitude},${pos.coords.longitude}`);
                });
              }
            }}
            className="glass px-6 py-3 flex items-center gap-2 hover:bg-white/10 transition-colors"
          >
            <Navigation className="w-4 h-4 text-accent" />
            <span className="font-semibold hidden sm:inline">My Location</span>
          </button>
        </div>
      </header>

      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[400px]">
          <Loader2 className="w-12 h-12 text-accent animate-spin mb-4" />
          <p className="text-text-secondary animate-pulse text-lg">Predicting the skies...</p>
        </div>
      ) : error ? (
        <div className="text-center py-20 max-w-lg mx-auto">
          <GlassCard className="border-red-500/30">
            <h2 className="text-2xl font-bold text-red-500 mb-2">Service Temporarily Unavailable</h2>
            <p className="text-text-secondary mb-6">{error}</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => getWeatherData(location)}
                className="glass-dark px-8 py-3 hover:bg-white/10 font-bold"
              >
                Retry Connection
              </button>
              <button
                onClick={() => {
                  setWeatherData(DUMMY_DATA);
                  setError(null);
                  setLoading(false);
                }}
                className="glass-dark bg-accent/20 px-8 py-3 hover:bg-accent/40 font-bold text-accent"
              >
                Launch Demo Mode
              </button>
            </div>
          </GlassCard>
        </div>
      ) : (
        <main className="main-content">
          <CurrentWeather weather={weatherData} />
          <Forecast forecast={weatherData.forecast} />
          <WeatherMap location={weatherData.location} />
          <WeatherHistory location={weatherData.location.name} />
        </main>
      )}

      <footer className="text-center text-text-secondary text-sm py-10 border-t border-white/5 mt-10">
        <p>© 2026 SkyCast Weather Hub • Built with React & Weather API</p>
      </footer>
    </div>
  );
}

export default App;
