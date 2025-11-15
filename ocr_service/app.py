from flask import Flask, request, jsonify
from flask_cors import CORS
from transformers import AutoModel, AutoProcessor
import os
import base64
from io import BytesIO
from PIL import Image
import logging
import torch
import requests

app = Flask(__name__)
CORS(app)  # Enable CORS for Next.js frontend

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize DeepSeek OCR
model_name = "deepseek-ai/DeepSeek-OCR"
model = None
processor = None
device = None

def load_model():
    """Load the DeepSeek OCR model on startup"""
    global model, processor, device
    try:
        logger.info(f"Loading DeepSeek OCR model: {model_name}")
        device = "cuda" if torch.cuda.is_available() else "cpu"
        logger.info(f"Using device: {device}")
        
        # Load model and processor
        model = AutoModel.from_pretrained(
            model_name, 
            trust_remote_code=True,
            torch_dtype=torch.float16 if device == "cuda" else torch.float32
        ).to(device)
        processor = AutoProcessor.from_pretrained(model_name, trust_remote_code=True)
        
        model.eval()  # Set to evaluation mode
        logger.info("DeepSeek OCR model loaded successfully")
    except Exception as e:
        logger.error(f"Error loading DeepSeek OCR model: {e}")
        logger.exception(e)
        model = None
        processor = None

@app.route("/health", methods=["GET"])
def health():
    """Health check endpoint"""
    return jsonify({
        "status": "healthy",
        "model_loaded": model is not None and processor is not None,
        "device": device if device else "unknown"
    })

@app.route("/ocr", methods=["POST"])
def ocr_endpoint():
    """OCR endpoint that accepts base64 image data"""
    try:
        if model is None or processor is None:
            return jsonify({
                "error": "OCR model not loaded. Please check server logs."
            }), 500

        data = request.get_json()
        
        if not data or 'image' not in data:
            return jsonify({
                "error": "No image data provided. Send JSON with 'image' field containing base64 data URL."
            }), 400

        # Extract base64 data from data URL
        image_data = data['image']
        if ',' in image_data:
            # Remove data:image/...;base64, prefix
            base64_data = image_data.split(',')[1]
        else:
            base64_data = image_data

        # Decode base64 to image
        image_bytes = base64.b64decode(base64_data)
        image = Image.open(BytesIO(image_bytes)).convert("RGB")

        # Run DeepSeek OCR
        logger.info("Running DeepSeek OCR on image...")
        inputs = processor(images=image, return_tensors="pt").to(device)
        
        with torch.no_grad():
            outputs = model(**inputs)
        
        # Decode the output
        extracted_text = processor.decode(outputs)
        
        logger.info(f"OCR completed. Extracted {len(extracted_text)} characters.")

        return jsonify({
            "success": True,
            "text": extracted_text.strip(),
            "model": model_name
        })

    except Exception as e:
        logger.error(f"Error processing OCR request: {e}")
        logger.exception(e)
        return jsonify({
            "error": f"Error processing image: {str(e)}"
        }), 500

if __name__ == "__main__":
    # Load model on startup
    load_model()
    
    # Run Flask app
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)

