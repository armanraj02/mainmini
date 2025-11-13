import { NextResponse } from 'next/server';

// City name corrections for common misspellings
const CITY_CORRECTIONS: Record<string, string> = {
  'mangslore': 'Mangalore',
  'manglore': 'Mangalore',
  'mangalore': 'Mangalore',
  'banaglore': 'Bangalore',
  'banglore': 'Bangalore',
  'bangalore': 'Bangalore',
  'mumbai': 'Mumbai',
  'delhi': 'Delhi',
  'kolkata': 'Kolkata',
  'hyderabad': 'Hyderabad',
  'pune': 'Pune',
  'ahmedabad': 'Ahmedabad',
};

// OpenWeatherMap API endpoint - uses real weather data
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    let location = searchParams.get('location') || 'Delhi';
    const apiKey = process.env.OPENWEATHER_API_KEY;

    if (!apiKey) {
      console.warn('Weather API key not configured');
      return NextResponse.json(getMockWeatherData(location));
    }

    // Correct common misspellings
    const correctedLocation = CITY_CORRECTIONS[location.toLowerCase()] || location;
    console.log('Original location:', location, '→ Corrected:', correctedLocation);

    // Fetch current weather from OpenWeatherMap
    const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(correctedLocation)}&appid=${apiKey}&units=metric`;
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(correctedLocation)}&appid=${apiKey}&units=metric`;

    console.log('Fetching weather for:', correctedLocation);

    const [weatherRes, forecastRes] = await Promise.all([
      fetch(weatherUrl, { signal: AbortSignal.timeout(8000) }),
      fetch(forecastUrl, { signal: AbortSignal.timeout(8000) }),
    ]);

    if (!weatherRes.ok) {
      console.error('Weather API error:', weatherRes.statusText, correctedLocation);
      // Check if it's a not found error
      if (weatherRes.status === 404) {
        console.error('City not found:', correctedLocation);
      }
      // Fallback to mock data if API fails
      return NextResponse.json(getMockWeatherData(location));
    }

    const weatherData = await weatherRes.json();
    const forecastData = forecastRes.ok ? await forecastRes.json() : null;

    // Transform OpenWeatherMap response to our format
    const forecast = forecastData
      ? forecastData.list
          .filter((_: any, idx: number) => idx % 8 === 0) // Get 1 forecast per day (every 8 entries = 24 hours)
          .slice(0, 3) // Get next 3 days
          .map((item: any) => ({
            day: new Date(item.dt * 1000).toLocaleDateString('en-US', { weekday: 'short' }),
            high: Math.round(item.main.temp_max),
            low: Math.round(item.main.temp_min),
            condition: item.weather[0].main,
          }))
      : [];

    const response = {
      location: weatherData.name || location,
      country: weatherData.sys?.country,
      temperature: Math.round(weatherData.main.temp),
      condition: weatherData.weather[0].main,
      description: weatherData.weather[0].description,
      humidity: weatherData.main.humidity,
      windSpeed: Math.round(weatherData.wind.speed * 3.6), // Convert m/s to km/h
      feelsLike: Math.round(weatherData.main.feels_like),
      uvIndex: 6, // Note: UV index requires separate API call
      visibility: (weatherData.visibility / 1000).toFixed(1), // Convert meters to km
      pressure: weatherData.main.pressure,
      icon: weatherData.weather[0].icon,
      forecast: forecast.length > 0 ? forecast : getDefaultForecast(),
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Weather API error:', error);
    const location = new URL(request.url).searchParams.get('location') || 'Delhi';
    return NextResponse.json(getMockWeatherData(location));
  }
}

function getMockWeatherData(location: string) {
  return {
    location,
    country: 'IN',
    temperature: 28,
    condition: 'Partly Cloudy',
    description: 'scattered clouds',
    humidity: 65,
    windSpeed: 12,
    feelsLike: 30,
    uvIndex: 6,
    visibility: 10,
    pressure: 1013,
    icon: '02d',
    forecast: getDefaultForecast(),
  };
}

function getDefaultForecast() {
  return [
    { day: 'Tomorrow', high: 30, low: 24, condition: 'Sunny' },
    { day: 'Day After', high: 29, low: 23, condition: 'Partly Cloudy' },
    { day: 'In 3 Days', high: 28, low: 22, condition: 'Rainy' },
  ];
}

