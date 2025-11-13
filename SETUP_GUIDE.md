# FarmChatAI - Complete Setup Guide

## Overview

FarmChatAI now supports:
1. **Vision Analysis** - Plant disease detection and crop health assessment (Gemini Vision)
2. **OCR (Text Extraction)** - Extract text from images using DeepSeek-OCR (Optional)

## Quick Start

### 1. Main Application (Required)

```bash
# Install dependencies
npm install

# Set up environment variables
# Create .env.local with:
GOOGLE_GENAI_API_KEY=your_gemini_api_key

# Run the app
npm run dev
```

App runs on: **http://localhost:9004**

### 2. OCR Service (Optional)

The OCR service is only needed if you want to extract text from images.

```bash
cd ocr_service

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Activate (Linux/Mac)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run OCR service
python app.py
```

OCR service runs on: **http://localhost:5000**

**Note:** First run downloads ~3GB model, takes 10-20 minutes.

## Features

### Vision Analysis (Default)
- Upload plant images
- AI analyzes for diseases, pests, nutrient deficiencies
- Get treatment recommendations
- No additional setup needed

### OCR Mode (Optional)
- Upload image with text (labels, documents)
- Extract text using DeepSeek-OCR
- AI analyzes extracted text
- Requires OCR service running

## How to Use

1. **Vision Analysis (Default):**
   - Click camera icon
   - Upload/take photo
   - Send message
   - AI analyzes the image

2. **OCR Mode:**
   - Click camera icon
   - Upload image with text
   - Click the document icon (appears after image selection)
   - Send message
   - Text is extracted, then analyzed

## Environment Variables

### Main App (.env.local)
```env
GOOGLE_GENAI_API_KEY=your_gemini_api_key
OCR_SERVICE_URL=http://localhost:5000  # Optional, defaults to localhost:5000
```

### OCR Service (ocr_service/.env) - Optional
```env
PORT=5000
```

## Troubleshooting

### Vision Analysis Not Working
- Check Gemini API key is set correctly
- Check server logs for errors
- Ensure image is valid format (JPEG, PNG)

### OCR Service Not Working
- Ensure Python service is running on port 5000
- Check OCR service logs
- Verify model downloaded successfully
- Try: `curl http://localhost:5000/health`

### Both Services
- Check firewall isn't blocking ports
- Ensure Node.js and Python are installed
- Check all dependencies installed

## Architecture

```
Frontend (Next.js) → API Routes → Backend Services
                              ├─ Gemini Vision API (Image Analysis)
                              └─ Python OCR Service (Text Extraction)
```

## Next Steps

1. Start main app: `npm run dev`
2. (Optional) Start OCR service: `cd ocr_service && python app.py`
3. Open browser: http://localhost:9004
4. Test image upload and analysis!

