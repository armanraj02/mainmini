# DeepSeek-OCR Service Setup

## Quick Start

1. **Navigate to OCR service directory:**
```bash
cd ocr_service
```

2. **Create virtual environment (recommended):**
```bash
python -m venv venv

# Windows
venv\Scripts\activate

# Linux/Mac
source venv/bin/activate
```

3. **Install dependencies:**
```bash
pip install -r requirements.txt
```

**Note:** First installation will download the DeepSeek-OCR model (~3GB), which may take 10-20 minutes depending on your internet speed.

4. **Run the service:**
```bash
python app.py
```

The service will start on `http://localhost:5000`

## Environment Variables

Create a `.env` file in `ocr_service/` directory (optional):

```env
PORT=5000
```

## Testing

Test the service is running:
```bash
curl http://localhost:5000/health
```

## Integration with Next.js

The Next.js app is already configured to call this service at `http://localhost:5000`.

To change the URL, update `.env.local` in the root directory:
```env
OCR_SERVICE_URL=http://localhost:5000
```

## GPU Support (Optional)

For faster processing, install PyTorch with CUDA:

```bash
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118
```

## Troubleshooting

- **Model download fails**: Check internet connection, the model is ~3GB
- **Out of memory**: Use a smaller batch size or enable GPU
- **Port already in use**: Change PORT in .env or kill the process using port 5000

