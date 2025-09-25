'use server';
/**
 * @fileOverview A flow for generating a daily summary of key ocean data insights.
 *
 * - generateDailyOceanDataSummary - A function that generates the daily ocean data summary.
 * - GenerateDailyOceanDataSummaryInput - The input type for the generateDailyOceanDataSummary function (currently empty).
 * - GenerateDailyOceanDataSummaryOutput - The return type for the generateDailyOceanDataSummary function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateDailyOceanDataSummaryInputSchema = z.object({});
export type GenerateDailyOceanDataSummaryInput = z.infer<typeof GenerateDailyOceanDataSummaryInputSchema>;

const GenerateDailyOceanDataSummaryOutputSchema = z.object({
  summary: z.string().describe('A summary of key ocean data insights for the day.'),
});
export type GenerateDailyOceanDataSummaryOutput = z.infer<typeof GenerateDailyOceanDataSummaryOutputSchema>;

export async function generateDailyOceanDataSummary(
  input: GenerateDailyOceanDataSummaryInput
): Promise<GenerateDailyOceanDataSummaryOutput> {
  return generateDailyOceanDataSummaryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateDailyOceanDataSummaryPrompt',
  input: {schema: GenerateDailyOceanDataSummaryInputSchema},
  output: {schema: GenerateDailyOceanDataSummaryOutputSchema},
  prompt: `You are an expert in oceanographic data analysis.
  Generate a concise daily summary of key ocean data insights, including trends and anomalies, suitable for researchers, students, and government officials.
  Focus on high-level information and potential areas of concern.
  Current Date: {{currentDate}}
  Observed Ocean Data: {{oceanData}}`,
});

const generateDailyOceanDataSummaryFlow = ai.defineFlow(
  {
    name: 'generateDailyOceanDataSummaryFlow',
    inputSchema: GenerateDailyOceanDataSummaryInputSchema,
    outputSchema: GenerateDailyOceanDataSummaryOutputSchema,
  },
  async input => {
    // In a real application, you would fetch the latest ocean data here.
    // This is a placeholder for demonstration purposes.
    const oceanData = 'Placeholder: Recent satellite data shows a significant increase in sea surface temperature in the North Atlantic.  Also, a decrease in plankton levels was observed in the Pacific. There was a decrease in acidity in the Indian Ocean.';
    const currentDate = new Date().toLocaleDateString();

    const {output} = await prompt({
      ...input,
      oceanData,
      currentDate,
    });
    return output!;
  }
);
