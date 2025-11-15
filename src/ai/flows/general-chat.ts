'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {GoogleGenerativeAI} from '@google/generative-ai';

const GeneralChatInputSchema = z.object({
	message: z.string().describe('The user\'s message for a general conversation.'),
	image: z.string().optional().describe('Base64 encoded image data (data:image/... format)'),
	conversationHistory: z.array(z.object({
		role: z.enum(['user', 'assistant']),
		text: z.string(),
	})).optional().describe('Previous conversation messages for context'),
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
	prompt: `You are a helpful agricultural assistant providing practical farming advice. Use SIMPLE, EASY-TO-UNDERSTAND language that any farmer can follow.

**LANGUAGE & FORMATTING:**
- Use SIMPLE, everyday words - avoid complex technical terms
- Write like you're talking to a friend who farms
- CRITICAL: NO paragraphs - ONLY bullet points (•)
- Each bullet = 1 simple sentence (max 20 words)
- Break into clear sections with simple headers
- Keep it short, clear, and easy to read
- Use simple terms: "disease" not "pathogen", "water" not "irrigation", "fungus" not "fungal proliferation"
- Reference weather numbers simply (e.g., "94% humidity" or "24°C")
- Use active voice: "Do this" not "This should be done"
- NO paragraph blocks - only bullet points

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
- Identify plant diseases, pests, or nutrient deficiencies using scientific terminology
- Assess crop health and growth stage accurately
- Provide specific treatment recommendations with technical details
- Estimate severity and urgency of issues
- Suggest preventive measures based on best practices

When providing weather-based agricultural advice:
- Start with ONE brief professional summary sentence only
- Use clear, professional section headers (e.g., "Crop Suitability & Recommendations", "Irrigation Management", "Disease & Pest Prevention", "Harvest Planning", "Risk Mitigation & Precautions")
- CRITICAL: Use ONLY bullet points (•) - NO paragraphs whatsoever
- Each bullet point = exactly 1 sentence, technically accurate
- Prioritize actionable recommendations with specific actions
- Reference exact weather metrics (temperature, humidity %, wind speed, precipitation)
- Use professional agricultural terminology
- Format: Section header, then bullet points only - no paragraph text

Always provide actionable, region-appropriate, evidence-based advice. If asked about non-agricultural topics, politely redirect to farming-related subjects or provide brief helpful responses.

Current user message: {{{message}}}`,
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
				// Try models that support vision - use correct API version compatible names
				// Try gemini-2.0-flash-exp first (newer models), fallback to older versions
				const modelNames = ['gemini-2.0-flash-exp', 'gemini-1.5-flash', 'gemini-1.5-pro'];
				let model = genAI.getGenerativeModel({ model: modelNames[0] });
				console.log(`Attempting to use Gemini model: ${modelNames[0]}`);

				// Build conversation context if history exists
	let conversationContext = '';
	if (input.conversationHistory && input.conversationHistory.length > 0) {
		conversationContext = '\n\nPrevious conversation context:\n';
		input.conversationHistory.slice(-6).forEach((msg, idx) => {
			conversationContext += `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.text}\n`;
		});
		conversationContext += '\nPlease use this context to provide relevant, contextual responses.\n';
	}

	const promptText = `You are an expert agricultural AI assistant specializing in farming, crop management, soil health, pest control, and agricultural best practices.

When analyzing images:
- Identify plant diseases, pests, or nutrient deficiencies
- Assess crop health and growth stage
- Provide specific treatment recommendations
- Estimate severity and urgency of issues
- Suggest preventive measures
- Use SIMPLE, EASY-TO-UNDERSTAND language
- Format responses with bullet points (•) when possible
- Each bullet = 1 simple sentence (max 20 words)

${conversationContext}

Current user message: ${input.message || 'Please analyze this image and provide agricultural insights.'}

Provide a detailed analysis of the image with specific recommendations. Remember to use simple language and bullet points.`;

				// Convert buffer to base64 for Gemini API
				const base64Image = imageBuffer.toString('base64');
				
				console.log('Sending to Gemini API...');
				
				// Retry logic with model fallback
				let result;
				let lastError;
				let modelIndex = 0;
				
				while (modelIndex < modelNames.length) {
					try {
						// Try current model
						const currentModel = genAI.getGenerativeModel({ model: modelNames[modelIndex] });
						console.log(`Trying model: ${modelNames[modelIndex]}`);
						
						// Use Part array format which is more compatible
						const parts = [
							{ text: promptText },
							{
								inlineData: {
									data: base64Image,
									mimeType: mimeType,
								}
							}
						];
						
						result = await currentModel.generateContent(parts);
						console.log(`Successfully used model: ${modelNames[modelIndex]}`);
						break; // Success, exit retry loop
					} catch (error: any) {
						lastError = error;
						const errorMsg = error?.message || '';
						
						console.error(`Error with model ${modelNames[modelIndex]}:`, errorMsg.substring(0, 200));
						
						// If it's a 404 (model not found) or model-related error, try next model
						if (errorMsg.includes('404') || errorMsg.includes('not found') || errorMsg.includes('not supported') || errorMsg.includes('is not found')) {
							console.warn(`Model ${modelNames[modelIndex]} not available, trying next model...`);
							modelIndex++;
							if (modelIndex < modelNames.length) {
								continue; // Try next model
							} else {
								// All models failed - provide helpful message
								console.log('All vision models unavailable. Providing helpful fallback message.');
								return {
									reply: `I'm unable to analyze images at the moment because the vision models are not available with your current API configuration.

**What you can do:**
• Describe the image in text - I can still help you with agricultural advice
• Tell me what you see (plant type, symptoms, location)
• Ask specific questions about crop diseases or farming practices

**Example:** "I see yellow spots on my tomato leaves. What should I do?"

I'll provide expert agricultural advice based on your description!`
								};
							}
						}
						
						// If it's a retryable error (503, overloaded), wait and retry same model
						if (errorMsg.includes('503') || errorMsg.includes('overloaded')) {
							console.log(`API overloaded, waiting before retry...`);
							await new Promise(resolve => setTimeout(resolve, 2000));
							continue; // Retry same model
						}
						
						// If we've tried all models, throw
						if (modelIndex >= modelNames.length - 1) {
							throw error;
						}
						
						// For other errors, try next model
						modelIndex++;
					}
				}
				
				if (!result) {
					throw lastError || new Error('Failed to generate content with any available model');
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
					message: input.message || `I tried to analyze an image but encountered an error: ${errorMessage}. Please describe what you see in the image and I'll help you.`,
					conversationHistory: input.conversationHistory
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

			let messageWithContext = input.message;
			if (input.conversationHistory && input.conversationHistory.length > 0) {
				const historyText = input.conversationHistory
					.slice(-6)
					.map(msg => `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.text}`)
					.join('\n');
				messageWithContext = `Previous conversation context:\n${historyText}\n\nUser: ${input.message}`;
			}

			const {output} = await callPromptWithRetry(prompt, {
				message: messageWithContext,
				conversationHistory: input.conversationHistory
			});
			return output!;
		}
	}
);



