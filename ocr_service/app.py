from flask import Flask, request, jsonify
from flask_cors import CORS
from transformers import pipeline
import os
import base64
from io import BytesIO
from PIL import Image
import logging

app = Flask(__name__)
CORS(app)  # Enable CORS for Next.js frontend

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize OCR pipeline
model_name = "deepseek-ai/DeepSeek-OCR"
ocr_pipeline = None

def load_model():
    """Load the OCR model on startup"""
    global ocr_pipeline
    try:
        logger.info(f"Loading OCR model: {model_name}")
        ocr_pipeline = pipeline("image-to-text", model=model_name)
        logger.info("OCR model loaded successfully")
    except Exception as e:
        logger.error(f"Error loading OCR model: {e}")
        # Fallback to a simpler model if DeepSeek-OCR fails
        try:
            logger.info("Trying fallback model...")
            ocr_pipeline = pipeline("image-to-text", model="Salesforce/blip-image-captioning-base")
        except Exception as e2:
            logger.error(f"Fallback model also failed: {e2}")
            ocr_pipeline = None

@app.route("/health", methods=["GET"])
def health():
    """Health check endpoint"""
    return jsonify({
        "status": "healthy",
        "model_loaded": ocr_pipeline is not None
    })

@app.route("/ocr", methods=["POST"])
def ocr_endpoint():
    """OCR endpoint that accepts base64 image data"""
    try:
        if ocr_pipeline is None:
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
        image = Image.open(BytesIO(image_bytes))

        # Run OCR
        logger.info("Running OCR on image...")
        result = ocr_pipeline(image)
        
        # Extract text from result
        if isinstance(result, list) and len(result) > 0:
            if isinstance(result[0], dict):
                extracted_text = result[0].get('generated_text', result[0].get('text', ''))
            else:
                extracted_text = str(result[0])
        else:
            extracted_text = str(result)

        logger.info(f"OCR completed. Extracted {len(extracted_text)} characters.")

        return jsonify({
            "success": True,
            "text": extracted_text,
            "model": model_name
        })

    except Exception as e:
        logger.error(f"Error processing OCR request: {e}")
        return jsonify({
            "error": f"Error processing image: {str(e)}"
        }), 500

if __name__ == "__main__":
    # Load model on startup
    load_model()
    
    # Run Flask app
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)

