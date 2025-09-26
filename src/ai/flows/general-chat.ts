'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneralChatInputSchema = z.object({
	message: z.string().describe('The user\'s message for a general conversation.'),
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
	prompt: `You are a helpful, safe, and concise general-purpose AI assistant.\n\nUser: {{{message}}}`,
});

const generalChatFlow = ai.defineFlow(
	{
		name: 'generalChatFlow',
		inputSchema: GeneralChatInputSchema,
		outputSchema: GeneralChatOutputSchema,
	},
	async input => {
		const {output} = await prompt(input);
		return output!;
	}
);


