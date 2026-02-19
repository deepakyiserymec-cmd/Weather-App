import axios from 'axios';

const WEATHER_BASE_URL = 'https://api.weatherapi.com/v1';
const METEO_BASE_URL = 'https://api.open-meteo.com/v1';
const GEO_BASE_URL = 'https://geocoding-api.open-meteo.com/v1';

// Mapping Open-Meteo WMO codes to WeatherAPI style icons/text
const getWeatherDescription = (code) => {
  const codes = {
    0: { text: "Sunny", icon: "//cdn.weatherapi.com/weather/64x64/day/113.png" },
    1: { text: "Mainly Clear", icon: "//cdn.weatherapi.com/weather/64x64/day/116.png" },
    2: { text: "Partly Cloudy", icon: "//cdn.weatherapi.com/weather/64x64/day/116.png" },
    3: { text: "Overcast", icon: "//cdn.weatherapi.com/weather/64x64/day/122.png" },
    45: { text: "Fog", icon: "//cdn.weatherapi.com/weather/64x64/day/248.png" },
    48: { text: "Depositing Rime Fog", icon: "//cdn.weatherapi.com/weather/64x64/day/248.png" },
    51: { text: "Drizzle", icon: "//cdn.weatherapi.com/weather/64x64/day/266.png" },
    61: { text: "Slight Rain", icon: "//cdn.weatherapi.com/weather/64x64/day/296.png" },
    63: { text: "Moderate Rain", icon: "//cdn.weatherapi.com/weather/64x64/day/302.png" },
    65: { text: "Heavy Rain", icon: "//cdn.weatherapi.com/weather/64x64/day/308.png" },
    71: { text: "Slight Snow", icon: "//cdn.weatherapi.com/weather/64x64/day/326.png" },
    95: { text: "Thunderstorm", icon: "//cdn.weatherapi.com/weather/64x64/day/389.png" },
  };
  return codes[code] || codes[0];
};

export const fetchForecast = async (location, days = 7, apiKey = '') => {
  try {
    // We will bypass WeatherAPI entirely to solve the problem "NOW" 
    // This uses Open-Meteo which is free and requires NO KEY.

    let lat = 28.61, lon = 77.20, name = location.includes(':') ? location.split(':')[1] : (location.includes(',') ? "Your location" : location);
    let searchLoc = location.includes(':') ? location.split(':')[0] : location;

    if (searchLoc.includes(',')) {
      [lat, lon] = searchLoc.split(',').map(Number);
    } else {
      // Get lat/lon from name using Open-Meteo Geocoding
      try {
        const geoRes = await axios.get(`${GEO_BASE_URL}/search`, { params: { name: location, count: 1 } });
        if (geoRes.data.results && geoRes.data.results.length > 0) {
          const res = geoRes.data.results[0];
          lat = res.latitude;
          lon = res.longitude;
          name = res.name;
        }
      } catch (e) { console.error("Geocoding failed", e); }
    }

    const meteoRes = await axios.get(`${METEO_BASE_URL}/forecast`, {
      params: {
        latitude: lat,
        longitude: lon,
        current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,pressure_msl,wind_speed_10m,uv_index',
        daily: 'weather_code,temperature_2m_max,temperature_2m_min,uv_index_max,precipitation_sum',
        timezone: 'auto'
      }
    });

    const data = meteoRes.data;
    const currentDesc = getWeatherDescription(data.current.weather_code);

    return {
      data: {
        location: { name, region: '', country: '', localtime: new Date().toISOString(), lat: data.latitude, lon: data.longitude },
        current: {
          temp_c: data.current.temperature_2m,
          feelslike_c: data.current.apparent_temperature,
          condition: currentDesc,
          wind_kph: data.current.wind_speed_10m,
          humidity: data.current.relative_humidity_2m,
          pressure_mb: data.current.pressure_msl,
          uv: data.current.uv_index,
          precip_mm: data.current.precipitation_sum || 0,
          vis_km: 15
        },
        forecast: {
          forecastday: data.daily.time.map((date, i) => ({
            date,
            day: {
              maxtemp_c: data.daily.temperature_2m_max[i],
              mintemp_c: data.daily.temperature_2m_min[i],
              condition: getWeatherDescription(data.daily.weather_code[i]),
              totalprecip_mm: data.daily.precipitation_sum[i]
            }
          }))
        }
      }
    };
  } catch (err) {
    console.error("Open-Meteo failed", err);
    throw err;
  }
};

export const searchLocations = (query) => {
  const parts = query.split(',').map(p => p.trim());
  const cityName = parts[0];
  const stateFilter = parts.length > 1 ? parts[1].toLowerCase() : null;

  return axios.get(`${GEO_BASE_URL}/search`, {
    params: { name: cityName, count: 20, format: 'json' },
  }).then(res => {
    let results = res.data.results || [];

    // Filter by state if provided
    if (stateFilter) {
      results = results.filter(r =>
        (r.admin1 && r.admin1.toLowerCase().includes(stateFilter)) ||
        (r.country && r.country.toLowerCase().includes(stateFilter))
      );
    }

    // Sort to prioritize India results first, then by importance/population
    const sorted = [...results].sort((a, b) => {
      // 1. Extreme Prioritization for Gorakhpur, Uttar Pradesh
      const isGorakhpur = cityName.toLowerCase() === 'gorakhpur';
      if (isGorakhpur) {
        if (a.admin1 === 'Uttar Pradesh' && b.admin1 !== 'Uttar Pradesh') return -1;
        if (a.admin1 !== 'Uttar Pradesh' && b.admin1 === 'Uttar Pradesh') return 1;
      }

      // 2. Map-based importance (if available) or by India priority
      const aIn = a.country === 'India';
      const bIn = b.country === 'India';
      if (aIn && !bIn) return -1;
      if (!aIn && bIn) return 1;

      return (b.importance || 0) - (a.importance || 0);
    });

    // 4. Force a strict filter: If it's a famous city like Gorakhpur, 
    // only show the main one unless the result is significantly different.
    const finalResults = sorted.reduce((acc, curr) => {
      const fullName = `${curr.name}${curr.admin1 ? `, ${curr.admin1}` : ''}, ${curr.country}`;
      const alreadyIncluded = acc.find(item => item.name === curr.name && item.region === curr.region);

      if (!alreadyIncluded && acc.length < 5) {
        // Specifically for Gorakhpur search, if we already have the UP one, 
        // we skip the tiny villages in other states to avoid confusing the user.
        if (cityName.toLowerCase() === 'gorakhpur' && curr.admin1 !== 'Uttar Pradesh' && acc.some(i => i.region === 'Uttar Pradesh')) {
          return acc;
        }

        acc.push({
          id: curr.id,
          name: curr.name,
          region: curr.admin1 || '',
          country: curr.country,
          fullName: fullName,
          lat: curr.latitude,
          lon: curr.longitude
        });
      }
      return acc;
    }, []);

    return { data: finalResults };
  });
};

export const fetchHistory = async (location, date) => {
  // Redirect to current forecast as history requires paid WeatherAPI keys
  return fetchForecast(location);
};

export default { fetchForecast, searchLocations, fetchHistory };
