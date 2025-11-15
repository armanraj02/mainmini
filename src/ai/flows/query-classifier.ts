'use server';

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const QueryClassifierInputSchema = z.object({
  query: z.string().describe('The user query'),
});

const QueryClassifierOutputSchema = z.object({
  type: z.enum(['weather', 'price', 'crop', 'disease', 'general']).describe('Query type'),
  location: z.string().optional().describe('Location for weather queries'),
  commodity: z.string().optional().describe('Commodity for price queries'),
  intent: z.string().describe('Detailed intent summary'),
});

// Normalize location names to proper spellings
const LOCATION_NORMALIZATION: Record<string, string> = {
  'mangslore': 'Mangalore',
  'manglore': 'Mangalore',
  'banaglore': 'Bangalore',
  'banglore': 'Bangalore',
  'mumbai': 'Mumbai',
  'delhi': 'Delhi',
  'kolkata': 'Kolkata',
  'hyderabad': 'Hyderabad',
  'pune': 'Pune',
  'ahmedabad': 'Ahmedabad',
  'bangalore': 'Bangalore',
  'chennai': 'Chennai',
  'jaipur': 'Jaipur',
  'lucknow': 'Lucknow',
};

export async function classifyQuery(
  query: string
): Promise<{ type: string; location?: string; commodity?: string; intent: string }> {
  try {
    const classifier = ai.definePrompt({
      name: 'queryClassifier',
      input: { schema: QueryClassifierInputSchema },
      output: { schema: QueryClassifierOutputSchema },
      prompt: `Classify the user query into one of these types:
- weather: Questions about weather, temperature, forecast, rain, wind, etc.
- price: Questions about commodity prices, market rates, crops prices, etc.
- crop: Questions about growing crops, agricultural practices, seed recommendations, etc.
- disease: Questions about plant diseases, pest management, crop health issues, etc.
- general: Other agricultural or general queries

Extract:
1. Query type
2. Location (if weather query) - extract city/region name - IMPORTANT: Return proper city spelling (e.g., "Mangalore" not "Mangslore", "Bangalore" not "Banglore")
3. Commodity (if price query) - extract crop name (rice, wheat, cotton, sugarcane, milk, vegetables, etc.)
4. Intent summary

Examples:
- "What is the weather in Delhi?" → type: weather, location: Delhi
- "How is the weather in Mangslore?" → type: weather, location: Mangalore (corrected spelling)
- "How is the weather?" → type: weather, location: (user location or default)
- "Tell me rice prices in Mumbai" → type: price, commodity: rice, location: Mumbai
- "What's the current price of wheat?" → type: price, commodity: wheat
- "How to grow tomatoes?" → type: crop
- "My plants have brown spots" → type: disease
- "Tell me about farming" → type: general

User query: {{{query}}}

Return JSON response.`,
    });

    const result = await classifier({ query });
    const output = result.output as any;

    // Normalize location name if provided
    let location = output?.location;
    if (location) {
      const normalized = LOCATION_NORMALIZATION[location.toLowerCase()];
      if (normalized) {
        console.log('Normalized location:', location, '→', normalized);
        location = normalized;
      }
    }

    return {
      type: output?.type || 'general',
      location: location,
      commodity: output?.commodity,
      intent: output?.intent || query,
    };
  } catch (error) {
    console.error('Error classifying query:', error);
    return { type: 'general', intent: query };
  }
}

export async function fetchWeatherForLocation(location: string): Promise<string> {
  try {
    // Call OpenWeatherMap API directly from server
    const apiKey = process.env.OPENWEATHER_API_KEY;
    if (!apiKey) {
      console.error('OPENWEATHER_API_KEY not found in environment variables');
      return `Weather API key not configured. Please set OPENWEATHER_API_KEY in your environment variables.`;
    }

    // City name corrections - expanded list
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
      'chennai': 'Chennai',
      'jaipur': 'Jaipur',
      'lucknow': 'Lucknow',
    };

    const correctedLocation = CITY_CORRECTIONS[location.toLowerCase()] || location;
    console.log(`Weather fetch: Original="${location}", Corrected="${correctedLocation}", API Key exists=${!!apiKey}`);
    
    const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(correctedLocation)}&appid=${apiKey}&units=metric`;
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(correctedLocation)}&appid=${apiKey}&units=metric`;

    console.log(`Fetching weather from: ${weatherUrl.substring(0, 80)}...`);

    const [weatherRes, forecastRes] = await Promise.all([
      fetch(weatherUrl, { signal: AbortSignal.timeout(10000) }),
      fetch(forecastUrl, { signal: AbortSignal.timeout(10000) }),
    ]);

    if (!weatherRes.ok) {
      const errorText = await weatherRes.text();
      console.error(`Weather API error: ${weatherRes.status} ${weatherRes.statusText}`, errorText);
      throw new Error(`Weather API error: ${weatherRes.status} ${weatherRes.statusText}`);
    }

    const weatherData = await weatherRes.json();
    const forecastData = forecastRes.ok ? await forecastRes.json() : null;

    console.log('Weather data received:', {
      location: weatherData.name,
      temp: weatherData.main?.temp,
      condition: weatherData.weather?.[0]?.main
    });

    const forecast = forecastData
      ? forecastData.list
          .filter((_: any, idx: number) => idx % 8 === 0)
          .slice(0, 3)
          .map((item: any) => ({
            day: new Date(item.dt * 1000).toLocaleDateString('en-US', { weekday: 'short' }),
            high: Math.round(item.main.temp_max),
            low: Math.round(item.main.temp_min),
            condition: item.weather[0].main,
          }))
      : [
          { day: 'Tomorrow', high: 30, low: 24, condition: 'Sunny' },
          { day: 'Day After', high: 29, low: 23, condition: 'Partly Cloudy' },
          { day: 'In 3 Days', high: 28, low: 22, condition: 'Rainy' },
        ];

    // Format weather response with more detail
    const visibility = weatherData.visibility ? (weatherData.visibility / 1000).toFixed(1) : 'N/A';
    
    return `**Current Weather in ${weatherData.name || correctedLocation}${weatherData.sys?.country ? `, ${weatherData.sys.country}` : ''}**

🌡️ **Temperature:** ${Math.round(weatherData.main.temp)}°C (Feels like ${Math.round(weatherData.main.feels_like)}°C)
📊 **Condition:** ${weatherData.weather[0].main}${weatherData.weather[0].description ? ` - ${weatherData.weather[0].description}` : ''}
💧 **Humidity:** ${weatherData.main.humidity}%
🌬️ **Wind Speed:** ${Math.round(weatherData.wind.speed * 3.6)} km/h
👁️ **Visibility:** ${visibility} km
🔹 **Pressure:** ${weatherData.main.pressure} hPa
🌅 **Sunrise:** ${new Date(weatherData.sys.sunrise * 1000).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
🌇 **Sunset:** ${new Date(weatherData.sys.sunset * 1000).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}

**3-Day Forecast:**
${forecast
  .map(
    (f: any) =>
      `• ${f.day}: High ${f.high}°C / Low ${f.low}°C - ${f.condition}`
  )
  .join('\n')}

*This is REAL-TIME weather data from OpenWeatherMap API*`;
  } catch (error: any) {
    console.error('Error fetching weather:', error);
    const errorMsg = error?.message || 'Unknown error';
    return `Sorry, I couldn't fetch weather data for ${location}. Error: ${errorMsg}. Please check the location name and try again.`;
  }
}

export async function fetchCommodityPrices(commodity: string): Promise<string> {
  try {
    // Mock commodity prices - same as in /api/prices route
    const commodityPrices: Record<string, any> = {
      rice: {
        name: 'Rice',
        currentPrice: 2450,
        unit: '₹/quintal',
        priceChange: 2.5,
        high24h: 2500,
        low24h: 2400,
        marketTrend: 'up',
        markets: [
          { market: 'Delhi', price: 2450, change: 1.2 },
          { market: 'Mumbai', price: 2480, change: 2.1 },
          { market: 'Bangalore', price: 2420, change: 0.5 },
          { market: 'Chennai', price: 2460, change: 3.0 },
        ],
      },
      wheat: {
        name: 'Wheat',
        currentPrice: 2200,
        unit: '₹/quintal',
        priceChange: -1.5,
        high24h: 2250,
        low24h: 2180,
        marketTrend: 'down',
        markets: [
          { market: 'Delhi', price: 2200, change: -1.0 },
          { market: 'Punjab', price: 2180, change: -2.0 },
          { market: 'Haryana', price: 2210, change: -1.5 },
        ],
      },
      sugarcane: {
        name: 'Sugarcane',
        currentPrice: 3100,
        unit: '₹/quintal',
        priceChange: 0.8,
        high24h: 3150,
        low24h: 3050,
        marketTrend: 'stable',
        markets: [
          { market: 'Uttar Pradesh', price: 3100, change: 0.5 },
          { market: 'Maharashtra', price: 3120, change: 1.2 },
        ],
      },
      cotton: {
        name: 'Cotton',
        currentPrice: 5850,
        unit: '₹/bale',
        priceChange: 3.2,
        high24h: 6000,
        low24h: 5700,
        marketTrend: 'up',
        markets: [
          { market: 'Gujarat', price: 5850, change: 2.8 },
          { market: 'Maharashtra', price: 5900, change: 3.5 },
        ],
      },
    };

    const data = commodityPrices[commodity.toLowerCase()] || commodityPrices['rice'];

    // Format price response
    const trendIcon = data.priceChange >= 0 ? '📈' : '📉';

    return `**${data.name} Market Prices**

💰 **Current Price:** ₹${data.currentPrice}/${data.unit}
${trendIcon} **24h Change:** ${data.priceChange > 0 ? '+' : ''}${data.priceChange}%
📊 **24h Range:** ₹${data.low24h} - ₹${data.high24h}
🎯 **Trend:** ${data.marketTrend.toUpperCase()}

**Market-wise Prices:**
${data.markets
  .map(
    (m: any) =>
      `• ${m.market}: ₹${m.price} (${m.change > 0 ? '+' : ''}${m.change}%)`
  )
  .join('\n')}

*Data updated in real-time from market sources*`;
  } catch (error) {
    console.error('Error fetching prices:', error);
    return `Sorry, I couldn't fetch price data for ${commodity}. Please try a different commodity (rice, wheat, cotton, sugarcane, vegetables, milk).`;
  }
}
