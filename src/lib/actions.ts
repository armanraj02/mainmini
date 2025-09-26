// @/lib/actions.ts
'use server';
import { generalChat } from '@/ai/flows/general-chat';

export async function handleUserQuery(query: string) {
  if (!query) {
    return {
      success: false,
      message: 'Please enter a query.',
    };
  }

  try {
    const result = await generalChat({ message: query });
    return {
      success: true,
      message: result.reply,
    };
  } catch (error) {
    console.error('Error interpreting query:', error);
    return {
      success: false,
      message: 'Sorry, I had trouble with that. Could you please rephrase?',
    };
  }
}
