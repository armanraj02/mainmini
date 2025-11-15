import { NextRequest, NextResponse } from 'next/server';
import { generalChat } from '@/ai/flows/general-chat';

export const maxDuration = 60; // 60 seconds
export const runtime = 'nodejs';

// Max image size: 5MB
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function isBase64String(s: string) {
  return /^[A-Za-z0-9+/=\r\n]+$/.test(s);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { query, image, conversationHistory } = body;

    console.log('API /api/chat called:', {
      hasQuery: !!query,
      hasImage: !!image,
      imageLength: image?.length || 0,
      imageType: typeof image,
      imageStartsWith: image?.substring(0, 30) || 'none'
    });

    if (!query && !image) {
      return NextResponse.json(
        { success: false, message: 'Please enter a query or upload an image.' },
        { status: 400 }
      );
    }

    // Normalize and validate image if provided
    let normImage: string | undefined = undefined;
    if (image) {
      if (typeof image !== 'string') {
        console.error('Invalid image type:', typeof image);
        return NextResponse.json(
          { success: false, message: 'Invalid image format. Please try uploading the image again.' },
          { status: 400 }
        );
      }

      const img = image.trim();

      if (img.startsWith('data:')) {
        const m = img.match(/^data:([^;]+);base64,(.+)$/);
        if (!m) {
          return NextResponse.json({ success: false, message: 'Invalid data URL format for image.' }, { status: 400 });
        }
        const mime = m[1];
        const base64 = m[2].replace(/\s+/g, '');
        if (!isBase64String(base64)) {
          return NextResponse.json({ success: false, message: 'Image is not valid base64.' }, { status: 400 });
        }
        const byteLength = Buffer.from(base64, 'base64').length;
        if (byteLength > MAX_IMAGE_BYTES) {
          return NextResponse.json({ success: false, message: 'Image exceeds maximum size of 5MB.' }, { status: 413 });
        }
        normImage = `data:${mime};base64,${base64}`;
      } else {
        // Plain base64 assumed
        const cleaned = img.replace(/\s+/g, '');
        if (!isBase64String(cleaned)) {
          return NextResponse.json({ success: false, message: 'Invalid image format. Expected data URL or base64 string.' }, { status: 400 });
        }
        const byteLength = Buffer.from(cleaned, 'base64').length;
        if (byteLength > MAX_IMAGE_BYTES) {
          return NextResponse.json({ success: false, message: 'Image exceeds maximum size of 5MB.' }, { status: 413 });
        }
        normImage = `data:image/jpeg;base64,${cleaned}`;
      }
    }

    try {
      const result = await generalChat({
        message: query || 'Please analyze this image and provide agricultural insights.',
        image: normImage,
        conversationHistory: conversationHistory || []
      });

      return NextResponse.json({
        success: true,
        message: result.reply,
      });
    } catch (error: any) {
      console.error('Error in generalChat:', error);
      
      let errorMessage = 'Sorry, I had trouble processing your request.';
      
      if (error?.message?.includes('503') || error?.message?.includes('overloaded')) {
        errorMessage = 'The AI service is currently busy. Please try again in a few moments.';
      } else if (error?.message?.includes('API key') || error?.message?.includes('401') || error?.message?.includes('403')) {
        errorMessage = 'API configuration error. Please check your API key settings.';
      } else if (error?.message?.includes('429') || error?.message?.includes('rate limit')) {
        errorMessage = 'Too many requests. Please wait a moment and try again.';
      }

      return NextResponse.json(
        { success: false, message: errorMessage },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error('Error in /api/chat:', error);
    return NextResponse.json(
      { success: false, message: error?.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
