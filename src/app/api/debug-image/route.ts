import { NextRequest, NextResponse } from 'next/server';

export const maxDuration = 60;
export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { image, message } = body;

    console.log('Debug endpoint - received:', {
      hasImage: !!image,
      imageLength: image?.length || 0,
      imageType: typeof image,
      message: message?.substring(0, 50) || 'none',
      imageStartsWith: image?.substring(0, 50) || 'none',
    });

    if (!image) {
      return NextResponse.json({
        success: false,
        message: 'No image provided',
        received: { hasImage: false }
      });
    }

    // Extract base64 data
    const base64Data = image.includes(',') ? image.split(',')[1] : image;
    const mimeMatch = image.match(/data:([^;]+)/);
    const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';

    console.log('Image processing:', {
      mimeType,
      base64Length: base64Data.length,
      isValidBase64: /^[A-Za-z0-9+/=]+$/.test(base64Data),
    });

    // Try to create a buffer from the base64
    try {
      const imageBuffer = Buffer.from(base64Data, 'base64');
      console.log('Buffer created successfully:', {
        bufferSize: imageBuffer.length,
        byteStart: imageBuffer.slice(0, 10).toString('hex'),
      });
    } catch (bufferError) {
      console.error('Buffer creation error:', bufferError);
      return NextResponse.json({
        success: false,
        message: 'Failed to process image data',
        error: String(bufferError)
      }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: 'Image received and validated successfully',
      details: {
        mimeType,
        base64Length: base64Data.length,
        validated: true,
      }
    });
  } catch (error) {
    console.error('Debug endpoint error:', error);
    return NextResponse.json({
      success: false,
      message: 'Error processing request',
      error: String(error)
    }, { status: 500 });
  }
}
