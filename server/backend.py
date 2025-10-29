from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image
import torch
from transformers import AutoModelForImageClassification, AutoImageProcessor
import io
import os

app = Flask(__name__)
CORS(app)

# Global variables for model and image processor
model = None
image_processor = None
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

def load_model():
    """Load the Siglip model from the safetensors file"""
    global model, image_processor

    model_path = "./model"

    try:
        # Load the Siglip image processor and model
        image_processor = AutoImageProcessor.from_pretrained(model_path)
        model = AutoModelForImageClassification.from_pretrained(model_path)
        model = model.to(device)
        model.eval()
        print(f"Model loaded successfully on {device}")
        print(f"Model type: {model.config.model_type}")
        print(f"Labels: {model.config.id2label}")
    except Exception as e:
        print(f"Error loading model: {e}")
        print("Please ensure the model directory contains config.json and preprocessor_config.json")
        raise

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({"status": "healthy", "device": str(device)})

@app.route('/predict', methods=['POST'])
def predict():
    """Predict if an image is AI-generated or human-created"""
    try:
        if 'image' not in request.files:
            return jsonify({"error": "No image provided"}), 400

        file = request.files['image']

        # Read and process the image
        image_bytes = file.read()
        image = Image.open(io.BytesIO(image_bytes)).convert('RGB')

        # Preprocess the image
        inputs = image_processor(images=image, return_tensors="pt")
        inputs = {k: v.to(device) for k, v in inputs.items()}

        # Make prediction
        with torch.no_grad():
            outputs = model(**inputs)
            logits = outputs.logits
            probabilities = torch.nn.functional.softmax(logits, dim=-1)
            predicted_class = torch.argmax(probabilities, dim=-1).item()
            confidence = probabilities[0][predicted_class].item()

        # Map class index to label based on model config
        # Model config: 0="ai", 1="hum"
        id2label = model.config.id2label
        prediction_label = id2label.get(predicted_class) or id2label.get(str(predicted_class))

        # Convert to user-friendly format
        prediction = "AI" if prediction_label == "ai" else "Human"

        return jsonify({
            "prediction": prediction,
            "confidence": float(confidence),
            "probabilities": {
                "ai": float(probabilities[0][0]),
                "human": float(probabilities[0][1])
            }
        })

    except Exception as e:
        print(f"Error during prediction: {e}")
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    print("Loading model...")
    load_model()
    print("Starting Flask server on port 5001...")
    app.run(host='0.0.0.0', port=5001, debug=True)
