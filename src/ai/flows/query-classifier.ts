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
    const response = await fetch(
      `/api/weather?location=${encodeURIComponent(location)}`,
      { cache: 'no-store' }
    );
    if (!response.ok) throw new Error('Failed to fetch weather');

    const data = (await response.json()) as any;

    // Format weather response
    return `**Weather in ${data.location}${data.country ? `, ${data.country}` : ''}**

🌡️ **Temperature:** ${data.temperature}°C (Feels like ${data.feelsLike}°C)
📊 **Condition:** ${data.condition}${data.description ? ` - ${data.description}` : ''}
💧 **Humidity:** ${data.humidity}%
🌬️ **Wind Speed:** ${data.windSpeed} km/h
👁️ **Visibility:** ${data.visibility} km
🔹 **Pressure:** ${data.pressure} hPa

**3-Day Forecast:**
${data.forecast
  .map(
    (f: any) =>
      `• ${f.day}: ${f.high}°C / ${f.low}°C - ${f.condition}`
  )
  .join('\n')}`;
  } catch (error) {
    console.error('Error fetching weather:', error);
    return `Sorry, I couldn't fetch weather data for ${location}. Please check the location name and try again.`;
  }
}

export async function fetchCommodityPrices(commodity: string): Promise<string> {
  try {
    const response = await fetch(
      `/api/prices?commodity=${encodeURIComponent(commodity)}`,
      { cache: 'no-store' }
    );
    if (!response.ok) throw new Error('Failed to fetch prices');

    const data = (await response.json()) as any;

    // Format price response
    const trendIcon = data.priceChange >= 0 ? '📈' : '📉';
    const trendColor = data.priceChange >= 0 ? 'green' : 'red';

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
