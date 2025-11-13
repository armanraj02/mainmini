'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {GoogleGenerativeAI} from '@google/generative-ai';

const GeneralChatInputSchema = z.object({
	message: z.string().describe('The user\'s message for a general conversation.'),
	image: z.string().optional().describe('Base64 encoded image data (data:image/... format)'),
});
export type GeneralChatInput = z.infer<typeof GeneralChatInputSchema>;

const GeneralChatOutputSchema = z.object({
	reply: z.string().describe('The assistant\'s helpful reply.'),
});
export type GeneralChatOutput = z.infer<typeof GeneralChatOutputSchema>;

export async function generalChat(input: GeneralChatInput): Promise<GeneralChatOutput> {
	return generalChatFlow(input);
}

const prompt = ai.definePrompt({
	name: 'generalChatPrompt',
	input: {schema: GeneralChatInputSchema},
	output: {schema: GeneralChatOutputSchema},
	prompt: `You are an expert agricultural AI assistant specializing in farming, crop management, soil health, pest control, and agricultural best practices. Provide helpful, accurate, and practical advice to farmers.

Your expertise includes:
- Crop management and cultivation techniques
- Soil health and nutrient management
- Pest and disease identification and treatment (especially from images)
- Weather interpretation for farming decisions
- Fertilizer recommendations
- Irrigation and water management
- Harvest timing and crop rotation
- Organic and sustainable farming practices

When analyzing images:
- Identify plant diseases, pests, or nutrient deficiencies
- Assess crop health and growth stage
- Provide specific treatment recommendations
- Estimate severity and urgency of issues
- Suggest preventive measures

Always provide actionable, region-appropriate advice when possible. If asked about non-agricultural topics, politely redirect to farming-related subjects or provide brief helpful responses.

User: {{{message}}}`,
});

const generalChatFlow = ai.defineFlow(
	{
		name: 'generalChatFlow',
		inputSchema: GeneralChatInputSchema,
		outputSchema: GeneralChatOutputSchema,
	},
	async input => {
		console.log('generalChatFlow called:', { 
			hasMessage: !!input.message, 
			hasImage: !!input.image,
			imageType: typeof input.image,
			imageLength: input.image?.length || 0,
			imagePreview: input.image?.substring(0, 50) || 'none',
			messagePreview: input.message?.substring(0, 50) || 'none',
			imageIsTruthy: !!input.image,
			imageIsString: typeof input.image === 'string',
			imageStartsWith: input.image?.substring(0, 30) || 'none'
		});

		// If there's an image, use generate with media
		// Check for image more carefully - it might be an empty string or undefined
		if (input.image && typeof input.image === 'string' && input.image.length > 0) {
			console.log('Image detected, processing with Gemini Vision API...');
			try {
				console.log('Processing image...');
				// Extract base64 data (remove data:image/...;base64, prefix)
				if (!input.image || typeof input.image !== 'string') {
					throw new Error('Invalid image data');
				}
				
				const base64Data = input.image.includes(',') 
					? input.image.split(',')[1] 
					: input.image;
				
				// Determine MIME type from the data URL
				const mimeMatch = input.image.match(/data:([^;]+)/);
				const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
				
				// Convert base64 to buffer
				const imageBuffer = Buffer.from(base64Data, 'base64');
				
				console.log('Calling Gemini API with image:', { 
					mimeType, 
					bufferSize: imageBuffer.length,
					message: input.message?.substring(0, 50) 
				});

				// Use Google Generative AI SDK directly for better image support
				const apiKey = process.env.GOOGLE_GENAI_API_KEY || process.env.GEMINI_API_KEY;
				console.log('API Key check:', {
					hasKey: !!apiKey,
					keyLength: apiKey?.length || 0,
					keyPrefix: apiKey?.substring(0, 10) || 'none'
				});
				
				if (!apiKey) {
					throw new Error('Google AI API key not found. Please set GOOGLE_GENAI_API_KEY or GEMINI_API_KEY in your environment variables.');
				}

				const genAI = new GoogleGenerativeAI(apiKey);
				// Use gemini-1.5-flash which is more stable and widely available
				const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
				console.log('Gemini model initialized: gemini-1.5-flash');

				const promptText = `You are an expert agricultural AI assistant specializing in farming, crop management, soil health, pest control, and agricultural best practices.

When analyzing images:
- Identify plant diseases, pests, or nutrient deficiencies
- Assess crop health and growth stage
- Provide specific treatment recommendations
- Estimate severity and urgency of issues
- Suggest preventive measures

User message: ${input.message || 'Please analyze this image and provide agricultural insights.'}

Provide a detailed analysis of the image with specific recommendations.`;

				// Convert buffer to base64 for Gemini API
				const base64Image = imageBuffer.toString('base64');
				
				console.log('Sending to Gemini API...');
				
				// Retry logic for API calls
				let result;
				let retries = 3;
				let lastError;
				
				while (retries > 0) {
					try {
						result = await model.generateContent([
							promptText,
							{
								inlineData: {
									data: base64Image,
									mimeType: mimeType,
								}
							}
						]);
						break; // Success, exit retry loop
					} catch (error: any) {
						lastError = error;
						retries--;
						
						if (error?.message?.includes('503') || error?.message?.includes('overloaded')) {
							console.log(`API overloaded, retrying... (${retries} attempts left)`);
							if (retries > 0) {
								// Wait before retry (exponential backoff)
								await new Promise(resolve => setTimeout(resolve, 2000 * (3 - retries)));
								continue;
							}
						}
						
						// If not a retryable error or no retries left, throw
						throw error;
					}
				}
				
				if (!result) {
					throw lastError || new Error('Failed to generate content after retries');
				}

				const response = await result.response;
				const text = response.text();

				console.log('Image analysis response received:', { 
					hasText: !!text,
					textLength: text?.length || 0
				});

				return {
					reply: text || 'I analyzed the image but couldn\'t generate a response. Please try again.',
				};
			} catch (error: any) {
				console.error('Error processing image:', error);
				console.error('Error details:', {
					message: error?.message,
					code: error?.code,
					status: error?.status,
					stack: error?.stack?.substring(0, 200)
				});
				
				// Provide helpful error message
				let errorMessage = 'Unable to analyze the image at this time. ';
				
				if (error?.message?.includes('503') || error?.message?.includes('overloaded') || error?.message?.includes('unavailable')) {
					errorMessage += 'The AI service is currently overloaded. Please try again in a few moments.';
				} else if (error?.message?.includes('API key') || error?.message?.includes('401') || error?.message?.includes('403')) {
					errorMessage += 'API configuration error. Please check your API key settings.';
				} else if (error?.message?.includes('429') || error?.message?.includes('rate limit')) {
					errorMessage += 'Too many requests. Please wait a moment and try again.';
				} else if (error?.message?.includes('quota') || error?.message?.includes('billing')) {
					errorMessage += 'API quota exceeded. Please check your Google Cloud billing.';
				} else {
					errorMessage += `Error: ${error?.message || 'Unknown error occurred'}. Please try again or describe the image in text.`;
				}
				
				// Fallback to text-only if image processing fails
				try {
					const {output} = await prompt({ 
						message: input.message || `I tried to analyze an image but encountered an error: ${errorMessage}. Please describe what you see in the image and I'll help you.` 
					});
					return output!;
				} catch (fallbackError) {
					return {
						reply: errorMessage
					};
				}
			}
		} else {
			// Text-only conversation
			// Wrap prompt() in a small retry loop to handle transient upstream errors (503, overloaded, rate-limit)
			const callPromptWithRetry = async (p: typeof prompt, arg: GeneralChatInput) => {
				let attempts = 3;
				let lastErr: any = null;
				while (attempts > 0) {
					try {
						const res = await p(arg);
						return res;
					} catch (err: any) {
						lastErr = err;
						attempts--;
						const msg = String(err?.message || err);
						if (attempts > 0 && (msg.includes('503') || msg.includes('overloaded') || msg.includes('rate limit') || msg.includes('429') || msg.includes('unavailable'))) {
							console.log(`Prompt call failed (will retry). Attempts left: ${attempts}. Err: ${msg.substring(0,200)}`);
							// exponential backoff
							const waitMs = 1000 * Math.pow(2, 3 - attempts);
							await new Promise(r => setTimeout(r, waitMs));
							continue;
						}
						// Non-retryable or no attempts left
						throw err;
					}
				}
				throw lastErr;
			};

			const {output} = await callPromptWithRetry(prompt, input);
			return output!;
		}
	}
);


