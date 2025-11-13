# DeepSeek-OCR Service

Python Flask service for OCR (Optical Character Recognition) using DeepSeek-OCR model.

## Setup

1. Install Python dependencies:
```bash
pip install -r requirements.txt
```

2. Run the service:
```bash
python app.py
```

The service will run on `http://localhost:5000`

## Endpoints

### Health Check
```
GET /health
```

### OCR
```
POST /ocr
Content-Type: application/json

{
  "image": "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
}
```

Response:
```json
{
  "success": true,
  "text": "Extracted text from image",
  "model": "deepseek-ai/DeepSeek-OCR"
}
```

## Environment Variables

- `PORT`: Server port (default: 5000)

## Note

- First run will download the model (~3GB), which may take time
- GPU recommended for faster processing
- Model loads on startup

