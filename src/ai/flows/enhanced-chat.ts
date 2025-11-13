'use server';

import { generalChat } from './general-chat';
import { classifyQuery, fetchWeatherForLocation, fetchCommodityPrices } from './query-classifier';

export async function enhancedChat(message: string, image?: string): Promise<{ reply: string }> {
  try {
    console.log('Enhanced chat called with:', { message: message.substring(0, 50), hasImage: !!image });

    // Step 1: Classify the query
    const classification = await classifyQuery(message);
    console.log('Query classified as:', classification);

    // Step 2: Handle specific query types
    let response = '';

    if (classification.type === 'weather') {
      if (classification.location) {
        console.log('Fetching weather for:', classification.location);
        response = await fetchWeatherForLocation(classification.location);
      } else {
        // User asked for weather but no location specified - ask for it
        response = `🌤️ I'd be happy to help with weather information! 

However, I need to know which location you'd like weather data for. Could you please specify a city name? For example:
- "What's the weather in Delhi?"
- "Tell me the forecast for Bangalore"
- "How's the weather in Mumbai today?"

You can ask about weather in any Indian city, and I'll provide you with:
- Current temperature and conditions
- Humidity and wind speed
- 3-day forecast
- Agricultural weather insights`;
      }
    } else if (classification.type === 'price') {
      if (classification.commodity) {
        console.log('Fetching prices for:', classification.commodity);
        response = await fetchCommodityPrices(classification.commodity);
      } else {
        // User asked for prices but no commodity specified
        response = `💰 I can help you check commodity prices! 

However, I need to know which commodity you're interested in. I can provide prices for:
- 🌾 **Grains:** Rice, Wheat, Maize
- 🌱 **Cash Crops:** Cotton, Sugarcane
- 🥗 **Vegetables:** Onion, Tomato, Potato, Brinjal
- 🥛 **Dairy:** Milk
- 🌿 **Others:** Turmeric, Spices

Try asking:
- "What are rice prices?"
- "Tell me cotton prices in Maharashtra"
- "Show me current wheat market rates"`;
      }
    } else {
      // For crop, disease, and general queries, use the general AI chat
      console.log('Using general chat for:', classification.type);
      const result = await generalChat({ message, image });
      response = result.reply;
    }

    return { reply: response };
  } catch (error: any) {
    console.error('Error in enhanced chat:', error);
    return {
      reply: 'Sorry, I encountered an error. Please try again.',
    };
  }
}
