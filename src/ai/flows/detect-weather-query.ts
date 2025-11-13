'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const WeatherQueryInputSchema = z.object({
	query: z.string().describe('The user query about weather'),
});

const WeatherQueryOutputSchema = z.object({
	isWeatherQuery: z.boolean().describe('Whether the query is asking about weather'),
	location: z.string().describe('The location mentioned in the query, or empty string'),
});

export async function detectWeatherQuery(query: string): Promise<{ isWeatherQuery: boolean; location: string }> {
	try {
		const weatherDetector = ai.definePrompt({
			name: 'weatherDetector',
			input: { schema: WeatherQueryInputSchema },
			output: { schema: WeatherQueryOutputSchema },
			prompt: `Analyze if the user is asking about weather. If yes, extract the location name.

Examples:
- "What is the weather in Delhi?" -> isWeatherQuery: true, location: "Delhi"
- "How is the weather in Mumbai?" -> isWeatherQuery: true, location: "Mumbai"
- "What's the temperature in Bangalore today?" -> isWeatherQuery: true, location: "Bangalore"
- "Tell me about crops in Punjab" -> isWeatherQuery: false, location: ""
- "weather" -> isWeatherQuery: true, location: ""

User query: {{{query}}}

Return JSON with isWeatherQuery and location fields.`,
		});

		const result = await weatherDetector({ query });
		const output = result.output as any;
		
		return {
			isWeatherQuery: output?.isWeatherQuery || false,
			location: output?.location || '',
		};
	} catch (error) {
		console.error('Error detecting weather query:', error);
		return { isWeatherQuery: false, location: '' };
	}
}
