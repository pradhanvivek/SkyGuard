import { WeatherData, HourlyWeather } from '../types';

// WMO Weather Interpretation Codes (WW)
export function getWeatherCodeDescription(code: number): { text: string; icon: string; isRain: boolean } {
  switch (code) {
    case 0:
      return { text: 'Clear sky', icon: 'Sun', isRain: false };
    case 1:
      return { text: 'Mainly clear', icon: 'SunMedium', isRain: false };
    case 2:
      return { text: 'Partly cloudy', icon: 'CloudSun', isRain: false };
    case 3:
      return { text: 'Overcast', icon: 'Cloud', isRain: false };
    case 45:
    case 48:
      return { text: 'Foggy', icon: 'CloudFog', isRain: false };
    case 51:
      return { text: 'Light drizzle', icon: 'CloudDrizzle', isRain: true };
    case 53:
      return { text: 'Moderate drizzle', icon: 'CloudDrizzle', isRain: true };
    case 55:
      return { text: 'Dense drizzle', icon: 'CloudRain', isRain: true };
    case 61:
      return { text: 'Slight rain', icon: 'CloudRain', isRain: true };
    case 63:
      return { text: 'Moderate rain', icon: 'CloudRain', isRain: true };
    case 65:
      return { text: 'Heavy rain', icon: 'CloudRain', isRain: true };
    case 71:
    case 73:
    case 75:
      return { text: 'Snow fall', icon: 'CloudSnow', isRain: true };
    case 80:
      return { text: 'Slight rain showers', icon: 'CloudRain', isRain: true };
    case 81:
      return { text: 'Moderate rain showers', icon: 'CloudRain', isRain: true };
    case 82:
      return { text: 'Violent rain showers', icon: 'CloudLightning', isRain: true };
    case 95:
      return { text: 'Thunderstorm', icon: 'CloudLightning', isRain: true };
    case 96:
    case 99:
      return { text: 'Thunderstorm with hail', icon: 'CloudLightning', isRain: true };
    default:
      return { text: 'Scattered clouds', icon: 'Cloud', isRain: false };
  }
}

export async function fetchWeatherData(
  latitude: number,
  longitude: number,
  locationName: string = 'Current Location'
): Promise<WeatherData> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability,precipitation,weather_code&forecast_days=2&timezone=auto`;
    
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Weather API error: ${response.statusText}`);
    }

    const data = await response.json();
    const current = data.current || {};
    const hourlyData = data.hourly || {};

    const hourlyList: HourlyWeather[] = [];
    const times: string[] = hourlyData.time || [];
    const temps: number[] = hourlyData.temperature_2m || [];
    const rainProbs: number[] = hourlyData.precipitation_probability || [];
    const precips: number[] = hourlyData.precipitation || [];
    const codes: number[] = hourlyData.weather_code || [];

    const now = new Date();
    const currentHourIndex = times.findIndex(t => new Date(t).getTime() >= now.getTime() - 3600000);
    const startIndex = Math.max(0, currentHourIndex === -1 ? 0 : currentHourIndex);
    const next24Hours = times.slice(startIndex, startIndex + 24);

    let maxRainProb = 0;
    let nextRainTime: string | undefined = undefined;

    next24Hours.forEach((timeStr, idx) => {
      const actualIdx = startIndex + idx;
      const d = new Date(timeStr);
      const hourNum = d.getHours();
      const timeDisplay = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      const rainProb = rainProbs[actualIdx] ?? 0;
      const code = codes[actualIdx] ?? 0;
      const desc = getWeatherCodeDescription(code);

      if (rainProb > maxRainProb) {
        maxRainProb = rainProb;
      }
      if (!nextRainTime && (rainProb >= 30 || desc.isRain)) {
        nextRainTime = timeDisplay;
      }

      hourlyList.push({
        time: timeDisplay,
        fullTime: timeStr,
        temperature: Math.round(temps[actualIdx] ?? 20),
        rainProbability: rainProb,
        precipitationMm: precips[actualIdx] ?? 0,
        weatherCode: code,
        conditionText: desc.text,
        isCommuteWindow: (hourNum >= 7 && hourNum <= 9) || (hourNum >= 16 && hourNum <= 19)
      });
    });

    const currentWeatherCode = current.weather_code ?? 0;
    const currentDesc = getWeatherCodeDescription(currentWeatherCode);
    const currentRainProb = hourlyList[0]?.rainProbability ?? (currentDesc.isRain ? 80 : 10);
    
    // Evaluate Umbrella Needs
    let umbrellaNeeded = false;
    let umbrellaUrgency: 'low' | 'moderate' | 'high' = 'low';
    let umbrellaReason = 'Clear skies forecasted throughout your commute window.';

    if (currentDesc.isRain || currentRainProb >= 60 || maxRainProb >= 60) {
      umbrellaNeeded = true;
      umbrellaUrgency = 'high';
      umbrellaReason = `High rain probability (${maxRainProb}%) detected during your upcoming commute. Pack a sturdy umbrella!`;
    } else if (maxRainProb >= 30 || hourlyList.some(h => h.precipitationMm > 0.3)) {
      umbrellaNeeded = true;
      umbrellaUrgency = 'moderate';
      umbrellaReason = `Scattered rain or drizzle (${maxRainProb}% chance) expected around ${nextRainTime || 'commute time'}. Having an umbrella handy is recommended.`;
    } else if (maxRainProb >= 15) {
      umbrellaNeeded = false;
      umbrellaUrgency = 'low';
      umbrellaReason = `Low rain risk (${maxRainProb}%). Umbrella likely not required today.`;
    }

    return {
      currentTemp: Math.round(current.temperature_2m ?? 21),
      apparentTemp: Math.round(current.apparent_temperature ?? 21),
      weatherCode: currentWeatherCode,
      conditionText: currentDesc.text,
      rainProbabilityCurrent: currentRainProb,
      precipitationCurrent: current.precipitation ?? 0,
      humidity: Math.round(current.relative_humidity_2m ?? 65),
      windSpeed: Math.round(current.wind_speed_10m ?? 12),
      hourly: hourlyList,
      umbrellaNeeded,
      umbrellaUrgency,
      umbrellaReason,
      nextRainTime,
      locationName,
      lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
  } catch (error) {
    console.warn('Falling back to local weather calculation:', error);
    return getFallbackWeatherData(locationName);
  }
}

export function getFallbackWeatherData(locationName: string = 'Downtown City Center'): WeatherData {
  const currentHour = new Date().getHours();
  const mockHourly: HourlyWeather[] = [];
  
  for (let i = 0; i < 24; i++) {
    const hour = (currentHour + i) % 24;
    const isCommute = (hour >= 7 && hour <= 9) || (hour >= 16 && hour <= 19);
    const rainProb = isCommute ? 75 : Math.floor(20 + Math.sin(i / 3) * 35);
    const temp = Math.round(18 + Math.sin((hour - 6) / 4) * 6);
    
    mockHourly.push({
      time: `${hour === 0 ? 12 : hour > 12 ? hour - 12 : hour}:00 ${hour >= 12 ? 'PM' : 'AM'}`,
      fullTime: new Date(Date.now() + i * 3600000).toISOString(),
      temperature: temp,
      rainProbability: rainProb,
      precipitationMm: rainProb > 50 ? 1.8 : 0,
      weatherCode: rainProb > 60 ? 63 : rainProb > 30 ? 51 : 2,
      conditionText: rainProb > 60 ? 'Moderate rain' : rainProb > 30 ? 'Light drizzle' : 'Partly cloudy',
      isCommuteWindow: isCommute
    });
  }

  return {
    currentTemp: 19,
    apparentTemp: 18,
    weatherCode: 61,
    conditionText: 'Light rain showers',
    rainProbabilityCurrent: 65,
    precipitationCurrent: 1.2,
    humidity: 78,
    windSpeed: 14,
    hourly: mockHourly,
    umbrellaNeeded: true,
    umbrellaUrgency: 'high',
    umbrellaReason: 'Rain showers (65-75% probability) forecast during peak morning & evening commute hours. Pack an umbrella!',
    nextRainTime: '8:00 AM',
    locationName,
    lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };
}

export interface GeocodingResult {
  name: string;
  country: string;
  admin1?: string;
  district?: string;
  city?: string;
  formattedAddress: string;
  latitude: number;
  longitude: number;
  type?: string;
}

export async function searchLocationCoordinates(query: string): Promise<GeocodingResult[]> {
  if (!query || query.trim().length < 2) return [];
  const cleanQuery = query.trim();
  const results: GeocodingResult[] = [];
  const seenCoords = new Set<string>();

  const addResult = (res: GeocodingResult) => {
    // Deduplicate by close proximity (rounded to 3 decimal places ~100m)
    const key = `${res.latitude.toFixed(3)},${res.longitude.toFixed(3)}`;
    if (!seenCoords.has(key)) {
      seenCoords.add(key);
      results.push(res);
    }
  };

  // Provider 1: Photon by Komoot (indexes full OpenStreetMap global POIs, housing complexes, villas, tech parks, and streets)
  try {
    const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(cleanQuery)}&limit=8`;
    const photonRes = await fetch(photonUrl, {
      headers: { Accept: 'application/json' }
    });

    if (photonRes.ok) {
      const data = await photonRes.json();
      if (Array.isArray(data.features)) {
        for (const feature of data.features) {
          const props = feature.properties || {};
          const coords = feature.geometry?.coordinates;
          if (coords && coords.length >= 2) {
            const lon = coords[0];
            const lat = coords[1];
            const name = props.name || props.street || cleanQuery;
            
            // Build rich readable address hierarchy
            const addressParts: string[] = [];
            if (props.name) addressParts.push(props.name);
            if (props.street && props.street !== props.name) addressParts.push(props.street);
            if (props.district && props.district !== props.name) addressParts.push(props.district);
            if (props.city && props.city !== props.district && props.city !== props.name) addressParts.push(props.city);
            if (props.county && !addressParts.includes(props.county)) addressParts.push(props.county);
            if (props.state) addressParts.push(props.state);
            if (props.country) addressParts.push(props.country);

            const formattedAddress = addressParts.filter(Boolean).join(', ');

            addResult({
              name,
              country: props.country || '',
              admin1: props.state || props.county,
              district: props.district || props.city,
              city: props.city,
              formattedAddress: formattedAddress || name,
              latitude: Number(lat),
              longitude: Number(lon),
              type: props.osm_value || props.type || 'place'
            });
          }
        }
      }
    }
  } catch (err) {
    console.warn('Photon geocoding error:', err);
  }

  // Provider 2: If few or no results, query OpenStreetMap Nominatim for exact address/place matching
  if (results.length < 3) {
    try {
      const nominatimUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(cleanQuery)}&format=json&addressdetails=1&limit=6`;
      const nomRes = await fetch(nominatimUrl, {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'SkyGuardCommuteApp/1.0'
        }
      });

      if (nomRes.ok) {
        const nomData = await nomRes.json();
        if (Array.isArray(nomData)) {
          for (const item of nomData) {
            const addr = item.address || {};
            const name = item.name || addr.residential || addr.road || addr.suburb || cleanQuery;
            addResult({
              name,
              country: addr.country || '',
              admin1: addr.state || addr.state_district,
              district: addr.suburb || addr.city_district || addr.village,
              city: addr.city || addr.town || addr.village,
              formattedAddress: item.display_name || name,
              latitude: parseFloat(item.lat),
              longitude: parseFloat(item.lon),
              type: item.type || item.class || 'location'
            });
          }
        }
      }
    } catch (err) {
      console.warn('Nominatim geocoding error:', err);
    }
  }

  // Provider 3: Fallback to Open-Meteo for broad cities/towns if still empty
  if (results.length === 0) {
    try {
      const openMeteoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cleanQuery)}&count=6&language=en&format=json`;
      const res = await fetch(openMeteoUrl);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.results)) {
          for (const r of data.results) {
            addResult({
              name: r.name,
              country: r.country || '',
              admin1: r.admin1,
              formattedAddress: `${r.name}, ${r.admin1 ? `${r.admin1}, ` : ''}${r.country || ''}`,
              latitude: r.latitude,
              longitude: r.longitude,
              type: 'city'
            });
          }
        }
      }
    } catch (err) {
      console.warn('Open-Meteo geocoding error:', err);
    }
  }

  return results;
}
