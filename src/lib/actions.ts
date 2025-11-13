// @/lib/actions.ts
'use server';
import { generalChat } from '@/ai/flows/general-chat';

export async function handleUserQuery(query: string, imageBase64?: string) {
  console.log('handleUserQuery called:', { 
    hasQuery: !!query, 
    hasImage: !!imageBase64, 
    imageLength: imageBase64?.length || 0,
    imagePreview: imageBase64?.substring(0, 50) || 'none',
    imageType: typeof imageBase64,
    imageIsString: typeof imageBase64 === 'string',
    imageStartsWith: imageBase64?.substring(0, 30) || 'none'
  });

  // Validate image if provided
  if (imageBase64 && typeof imageBase64 !== 'string') {
    console.error('Invalid image type:', typeof imageBase64);
    return {
      success: false,
      message: 'Invalid image format. Please try uploading the image again.',
    };
  }

  // Check if image is a valid base64 data URL
  if (imageBase64 && !imageBase64.startsWith('data:image/')) {
    console.warn('Image does not start with data:image/, but proceeding anyway:', imageBase64.substring(0, 50));
  }

  if (!query && !imageBase64) {
    return {
      success: false,
      message: 'Please enter a query or upload an image.',
    };
  }

  try {
    // Ensure image is passed correctly
    const imageToSend = imageBase64 && typeof imageBase64 === 'string' ? imageBase64 : undefined;
    console.log('Calling generalChat with:', {
      hasMessage: !!query,
      hasImage: !!imageToSend,
      imageLength: imageToSend?.length || 0
    });
    
    const result = await generalChat({ 
      message: query || 'Please analyze this image and provide agricultural insights.',
      image: imageToSend 
    });
    return {
      success: true,
      message: result.reply,
    };
  } catch (error: any) {
    console.error('Error interpreting query:', error);
    
    // Provide more helpful error messages
    let errorMessage = 'Sorry, I had trouble processing your request.';
    
    if (error?.message?.includes('503') || error?.message?.includes('overloaded')) {
      errorMessage = 'The AI service is currently busy. Please try again in a few moments.';
    } else if (error?.message?.includes('API key') || error?.message?.includes('401') || error?.message?.includes('403')) {
      errorMessage = 'API configuration error. Please check your API key settings.';
    } else if (error?.message?.includes('429') || error?.message?.includes('rate limit')) {
      errorMessage = 'Too many requests. Please wait a moment and try again.';
    }
    
    return {
      success: false,
      message: errorMessage,
    };
  }
}
