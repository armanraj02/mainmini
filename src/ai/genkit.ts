import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

// Get API key from environment variables
const apiKey = process.env.GOOGLE_GENAI_API_KEY || process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.warn('GOOGLE_GENAI_API_KEY or GEMINI_API_KEY not set - AI features may not work');
}

export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: apiKey,
    }),
  ],
  // Use gemini-2.5-flash which is available on most accounts
  model: 'googleai/gemini-2.5-flash',
});
