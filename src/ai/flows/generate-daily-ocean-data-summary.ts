'use server';
/**
 * @fileOverview A flow for generating a daily summary of key farm and agricultural data insights.
 *
 * - generateDailyFarmDataSummary - A function that generates the daily farm data summary.
 * - GenerateDailyFarmDataSummaryInput - The input type for the generateDailyFarmDataSummary function (currently empty).
 * - GenerateDailyFarmDataSummaryOutput - The return type for the generateDailyFarmDataSummary function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateDailyFarmDataSummaryInputSchema = z.object({});
export type GenerateDailyFarmDataSummaryInput = z.infer<typeof GenerateDailyFarmDataSummaryInputSchema>;

const GenerateDailyFarmDataSummaryOutputSchema = z.object({
  summary: z.string().describe('A summary of key farm and agricultural data insights for the day.'),
});
export type GenerateDailyFarmDataSummaryOutput = z.infer<typeof GenerateDailyFarmDataSummaryOutputSchema>;

export async function generateDailyFarmDataSummary(
  input: GenerateDailyFarmDataSummaryInput
): Promise<GenerateDailyFarmDataSummaryOutput> {
  return generateDailyFarmDataSummaryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateDailyFarmDataSummaryPrompt',
  input: {schema: GenerateDailyFarmDataSummaryInputSchema},
  output: {schema: GenerateDailyFarmDataSummaryOutputSchema},
  prompt: `You are an expert in agricultural data analysis and farm management.
  Generate a concise daily summary of key farm data insights, including crop health, soil conditions, weather patterns, and market trends, suitable for farmers, agricultural advisors, and farm managers.
  Focus on actionable insights, potential issues, and recommendations for the day.
  Current Date: {{currentDate}}
  Observed Farm Data: {{farmData}}`,
});

const generateDailyFarmDataSummaryFlow = ai.defineFlow(
  {
    name: 'generateDailyFarmDataSummaryFlow',
    inputSchema: GenerateDailyFarmDataSummaryInputSchema,
    outputSchema: GenerateDailyFarmDataSummaryOutputSchema,
  },
  async input => {
    // In a real application, you would fetch the latest farm data here.
    // This is a placeholder for demonstration purposes.
    const farmData = 'Placeholder: Recent data shows optimal soil moisture levels across most fields. Wheat fields show healthy growth with 85% of crops in good condition. Soil pH levels are within optimal range (6.5-7.0). Weather forecast indicates favorable conditions for the next 3 days. Market prices for wheat have increased by 5% this week.';
    const currentDate = new Date().toLocaleDateString();

    const {output} = await prompt({
      ...input,
      farmData,
      currentDate,
    });
    return output!;
  }
);
