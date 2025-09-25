// @/lib/actions.ts
'use server';
import { interpretOceanDataQuery } from '@/ai/flows/interpret-ocean-data-query';

export async function handleUserQuery(query: string) {
  if (!query) {
    return {
      success: false,
      message: 'Please enter a query.',
    };
  }

  try {
    const result = await interpretOceanDataQuery({ query });
    // In a real app, this payload would be sent to an n8n workflow.
    // For this demo, we'll return a stringified version of the payload.
    return {
      success: true,
      message: `I've interpreted your request. Here is the data payload that would be sent to our workflow system for processing:\n\n\`\`\`json\n${result.n8nWorkflowPayload}\n\`\`\``,
    };
  } catch (error) {
    console.error('Error interpreting query:', error);
    return {
      success: false,
      message: 'Sorry, I had trouble understanding that. Could you please rephrase your request?',
    };
  }
}
