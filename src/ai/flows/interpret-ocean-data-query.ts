// This file is machine-generated - edit at your own risk!

'use server';

/**
 * @fileOverview An AI agent that interprets user queries and fetches relevant agricultural and farm data through n8n workflows.
 *
 * - interpretOceanDataQuery - A function that interprets the agricultural/farm data query.
 * - InterpretOceanDataQueryInput - The input type for the interpretOceanDataQuery function.
 * - InterpretOceanDataQueryOutput - The return type for the interpretOceanDataQuery function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const InterpretOceanDataQueryInputSchema = z.object({
  query: z.string().describe('The user query about agricultural or farm data.'),
});
export type InterpretOceanDataQueryInput = z.infer<typeof InterpretOceanDataQueryInputSchema>;

const InterpretOceanDataQueryOutputSchema = z.object({
  n8nWorkflowPayload: z
    .string()
    .describe(
      'The payload to send to the n8n workflow, containing the interpreted query and any other relevant information.'
    ),
});
export type InterpretOceanDataQueryOutput = z.infer<typeof InterpretOceanDataQueryOutputSchema>;

export async function interpretOceanDataQuery(
  input: InterpretOceanDataQueryInput
): Promise<InterpretOceanDataQueryOutput> {
  return interpretOceanDataQueryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'interpretOceanDataQueryPrompt',
  input: {schema: InterpretOceanDataQueryInputSchema},
  output: {schema: InterpretOceanDataQueryOutputSchema},
  prompt: `You are an expert in interpreting user queries related to agricultural and farm data, converting them into payloads suitable for an n8n workflow.

  The n8n workflow expects a JSON payload that specifies the data to fetch and how to process it.
  Consider the user's query about farm data (crop yields, soil conditions, weather, market prices, etc.), understand the intent, and generate the appropriate JSON payload for the n8n workflow.
  The n8n workflow is capable of fetching agricultural data, filtering, aggregating, performing calculations, and generating visualizations.
  Make sure that the n8nWorkflowPayload contains ALL the information required to fulfil the user's request.
  User Query: {{{query}}}`,
});

const interpretOceanDataQueryFlow = ai.defineFlow(
  {
    name: 'interpretOceanDataQueryFlow',
    inputSchema: InterpretOceanDataQueryInputSchema,
    outputSchema: InterpretOceanDataQueryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
