# AI Image Detection System: Methodology and Technical Documentation

## Abstract

This paper presents a comprehensive methodology for implementing an AI-powered image classification system designed to distinguish between AI-generated and human-created images. The system employs a Siglip-based deep learning model with a modern web-based interface, providing real-time classification with confidence scores and probability distributions.

---

## 1. Introduction

### 1.1 Background

The proliferation of AI-generated imagery has created a critical need for automated detection systems. This implementation addresses this challenge through a full-stack application combining state-of-the-art computer vision models with an intuitive user interface.

### 1.2 System Objectives

- Provide accurate binary classification (AI-generated vs. Human-created)
- Deliver real-time inference with confidence metrics
- Present results through an accessible, user-friendly interface
- Ensure cross-platform compatibility and responsive design

---

## 2. System Architecture

### 2.1 Overview

The system follows a client-server architecture with clear separation of concerns:

```
┌─────────────────┐         ┌─────────────────┐
│   Frontend      │         │    Backend      │
│   (React)       │◄───────►│    (Flask)      │
│                 │  HTTP   │                 │
│  - UI/UX        │         │  - Model        │
│  - Validation   │         │  - Inference    │
│  - Display      │         │  - API          │
└─────────────────┘         └─────────────────┘
                                     │
                                     ▼
                            ┌─────────────────┐
                            │  Siglip Model   │
                            │  (.safetensors) │
                            └─────────────────┘
```

### 2.2 Technology Stack

**Frontend:**
- React 19.1.1 (UI framework)
- Vite 7.1.7 (build tool and dev server)
- Modern CSS with CSS Variables for theming

**Backend:**
- Flask (Python web framework)
- PyTorch (deep learning framework)
- Transformers (Hugging Face model library)
- Pillow (image processing)

**Model:**
- Architecture: SiglipForImageClassification
- Format: SafeTensors
- Input size: 224×224 pixels
- Classes: 2 (AI-generated, Human-created)

---

## 3. Deep Learning Model

### 3.1 Model Architecture

**SiglipForImageClassification** is a vision transformer-based model optimized for image classification tasks.

**Key Specifications:**
- **Model Type:** Siglip (Sigmoid Loss for Language Image Pre-training)
- **Hidden Size:** 768 dimensions
- **Attention Heads:** 12
- **Hidden Layers:** 12
- **Patch Size:** 16×16 pixels
- **Image Size:** 224×224 pixels
- **Intermediate Size:** 3072
- **Activation Function:** GELU (Gaussian Error Linear Unit) with PyTorch tanh approximation

### 3.2 Image Preprocessing

The image processor applies the following transformations:

1. **RGB Conversion:** Ensures consistent 3-channel color space
2. **Resizing:** Scales image to 224×224 pixels (bilinear resampling)
3. **Rescaling:** Normalizes pixel values by factor 0.00392 (1/255)
4. **Normalization:**
   - Mean: [0.5, 0.5, 0.5]
   - Std: [0.5, 0.5, 0.5]
   - Formula: `(pixel - mean) / std`

This preprocessing pipeline ensures input data matches the model's training distribution.

### 3.3 Classification Labels

```
id2label = {
  0: "ai",        # AI-generated image
  1: "hum"        # Human-created image
}
```

---

## 4. Backend Implementation

### 4.1 API Architecture

The Flask backend exposes two RESTful endpoints:

#### 4.1.1 Health Check Endpoint
```
GET /health
Response: {
  "status": "healthy",
  "device": "cpu" | "cuda"
}
```

#### 4.1.2 Prediction Endpoint
```
POST /predict
Content-Type: multipart/form-data
Body: { image: <file> }

Response: {
  "prediction": "AI" | "Human",
  "confidence": float (0-1),
  "probabilities": {
    "ai": float (0-1),
    "human": float (0-1)
  }
}
```

### 4.2 Inference Pipeline

**Step 1: Model Loading**
```python
image_processor = AutoImageProcessor.from_pretrained(model_path)
model = AutoModelForImageClassification.from_pretrained(model_path)
model.eval()  # Set to evaluation mode
```

**Step 2: Image Processing**
```python
image = Image.open(io.BytesIO(image_bytes)).convert('RGB')
inputs = image_processor(images=image, return_tensors="pt")
inputs = {k: v.to(device) for k, v in inputs.items()}
```

**Step 3: Inference**
```python
with torch.no_grad():  # Disable gradient computation
    outputs = model(**inputs)
    logits = outputs.logits
    probabilities = torch.nn.functional.softmax(logits, dim=-1)
    predicted_class = torch.argmax(probabilities, dim=-1).item()
```

**Step 4: Post-processing**
- Map predicted class index to human-readable label
- Extract confidence score (maximum probability)
- Format response with all probability distributions

### 4.3 CORS Configuration

Cross-Origin Resource Sharing (CORS) is enabled to allow frontend-backend communication:
```python
CORS(app)  # Permits requests from any origin
```

In production, this should be restricted to specific origins.

---

## 5. Frontend Implementation

### 5.1 Component Architecture

The frontend is implemented as a single-page application (SPA) using React functional components with hooks.

**State Management:**
```javascript
const [selectedImage, setSelectedImage] = useState(null)    // File object
const [preview, setPreview] = useState(null)                // Base64 preview
const [prediction, setPrediction] = useState(null)          // API response
const [loading, setLoading] = useState(false)               // Request state
const [error, setError] = useState(null)                    // Error messages
const fileInputRef = useRef(null)                           // DOM reference
```

### 5.2 User Interaction Flow

**1. Image Selection**
```javascript
handleImageSelect(event) {
  - Validate file type (must be image/*)
  - Store file object
  - Generate base64 preview using FileReader API
  - Reset previous prediction and errors
}
```

**2. Prediction Request**
```javascript
handleUpload() {
  - Create FormData object
  - Append image file
  - POST to /predict endpoint
  - Handle response or error
  - Update UI with results
}
```

**3. Result Display**
- Badge showing classification (AI/Human)
- Confidence percentage
- Probability bars with visual representation
- Color-coded results (green for Human, blue for AI)

**4. Reset Flow**
```javascript
handleReset() {
  - Clear all state variables
  - Reset file input element
  - Return to initial state
}
```

### 5.3 Layout Design

**Landscape-Optimized Grid Layout:**
```
┌─────────────────────────────────────────────┐
│              Header (Title)                 │
├──────────────────┬──────────────────────────┤
│   Left Section   │     Right Section        │
│                  │                          │
│  • Upload Area   │  • Image Preview         │
│  • Action Button │  • Results Display       │
│  • Error Display │    - Classification      │
│                  │    - Confidence          │
│                  │    - Probability Bars    │
└──────────────────┴──────────────────────────┘
```

**Responsive Breakpoints:**
- Desktop (>1024px): Two-column grid
- Tablet (640-1024px): Single column, optimized spacing
- Mobile (<640px): Compact single column

### 5.4 Styling System

**CSS Architecture:**
- CSS Variables for theming and maintainability
- Dark mode as default (minimalist design)
- Fluid typography and spacing

**Color Palette:**
```css
--bg-primary: #0a0a0a      /* Main background */
--bg-secondary: #1a1a1a    /* Card background */
--text-primary: #ffffff    /* Primary text */
--text-secondary: #a0a0a0  /* Secondary text */
--accent: #3b82f6          /* Primary accent (blue) */
--success: #10b981         /* Success state (green) */
--danger: #ef4444          /* Error state (red) */
--border: #2a2a2a          /* Border color */
```

**Design Principles:**
- Minimalist aesthetic with high contrast
- Smooth transitions (0.3s ease)
- Hover states for interactive elements
- Loading states with spinner animation
- Accessibility considerations (contrast ratios, focus states)

---

## 6. Data Flow

### 6.1 Complete Request-Response Cycle

```
1. User selects image file
   ↓
2. Frontend validates file type
   ↓
3. Preview generated (FileReader API)
   ↓
4. User clicks "Analyze Image"
   ↓
5. FormData created with image
   ↓
6. HTTP POST to /predict endpoint
   ↓
7. Backend receives multipart/form-data
   ↓
8. Image converted to PIL Image object
   ↓
9. Image preprocessed by SiglipImageProcessor
   ↓
10. Tensor forwarded through model
   ↓
11. Logits converted to probabilities (softmax)
   ↓
12. Predicted class and confidence extracted
   ↓
13. JSON response formatted
   ↓
14. Frontend receives response
   ↓
15. UI updated with results
```

### 6.2 Error Handling

**Frontend Error Scenarios:**
- Invalid file type
- Network request failure
- Backend error response
- Malformed API response

**Backend Error Scenarios:**
- Missing image in request
- Invalid image format
- Model inference failure
- Out of memory errors

All errors are caught and displayed to the user with descriptive messages.

---

## 7. Performance Considerations

### 7.1 Model Optimization

- **Evaluation Mode:** `model.eval()` disables dropout and batch normalization training behavior
- **No Gradient Computation:** `torch.no_grad()` reduces memory usage and speeds up inference
- **Device Detection:** Automatically uses CUDA if available, falls back to CPU

### 7.2 Frontend Optimization

- **Lazy Loading:** Image preview only generated when file is selected
- **Debouncing:** Single active request at a time (loading state)
- **Efficient Re-renders:** React hooks minimize unnecessary component updates
- **Asset Optimization:** Vite bundles and minifies production builds

### 7.3 Network Optimization

- **Multipart Upload:** Efficient binary file transfer
- **JSON Responses:** Minimal payload size
- **Error Early Return:** Failed requests don't proceed to model inference

---

## 8. Security Considerations

### 8.1 Input Validation

**Frontend:**
- File type validation (image/* MIME types)
- Visual file size hint (10MB recommendation)

**Backend:**
- Image format validation via PIL
- Exception handling for malformed images

### 8.2 Production Recommendations

1. **CORS Policy:** Restrict to specific frontend origin
2. **Rate Limiting:** Implement request throttling
3. **File Size Limits:** Enforce maximum upload size
4. **Input Sanitization:** Validate all user inputs
5. **HTTPS:** Encrypt data in transit
6. **Authentication:** Add user authentication for production deployments

---

## 9. Deployment

### 9.1 Development Environment

**Backend:**
```bash
pip install -r requirements.txt
python backend.py
# Server runs on http://localhost:5001
```

**Frontend:**
```bash
npm install
npm run dev
# Development server on http://localhost:5173
```

### 9.2 Production Considerations

**Backend:**
- Use production WSGI server (Gunicorn, uWSGI)
- Enable model caching
- Configure logging
- Set up monitoring

**Frontend:**
```bash
npm run build
# Outputs optimized static files to dist/
```
- Serve via CDN or static hosting
- Configure environment variables for API endpoint
- Enable caching headers

---

## 10. Testing Methodology

### 10.1 Model Testing

- Test with known AI-generated images
- Test with known human-created images
- Evaluate edge cases (low resolution, noise, compression)
- Measure inference time across different hardware

### 10.2 API Testing

- Health check endpoint availability
- Prediction endpoint with valid images
- Error handling with invalid inputs
- Response format validation

### 10.3 UI Testing

- File upload functionality
- Error state display
- Loading state behavior
- Responsive design across devices
- Cross-browser compatibility

---

## 11. Limitations and Future Work

### 11.1 Current Limitations

1. **Binary Classification:** Only distinguishes AI vs. Human, no granular detection
2. **Single Image:** Batch processing not supported
3. **Model Dependency:** Requires specific Siglip model architecture
4. **Resource Intensive:** Large model size (372MB)

### 11.2 Potential Improvements

1. **Multi-class Classification:** Detect specific AI generators (DALL-E, Midjourney, etc.)
2. **Batch Processing:** Analyze multiple images simultaneously
3. **Model Quantization:** Reduce model size for faster inference
4. **Explainability:** Add heatmaps showing detection regions
5. **User Feedback:** Collect corrections to improve model
6. **API Rate Limiting:** Implement token-based access control
7. **Result History:** Store and retrieve past analyses

---

## 12. Conclusion

This system demonstrates a complete implementation of an AI image detection pipeline, from model inference to user interaction. The modular architecture allows for easy extension and modification, while the responsive design ensures accessibility across devices. The methodology presented provides a foundation for deploying production-grade computer vision applications in web environments.

---

## Appendices

### Appendix A: File Structure

```
├── client/                    # Frontend application
│   ├── src/
│   │   ├── App.jsx           # Main React component
│   │   ├── App.css           # Component styles
│   │   ├── index.css         # Global styles
│   │   └── main.jsx          # Application entry point
│   ├── public/               # Static assets
│   ├── package.json          # Node dependencies
│   └── vite.config.js        # Build configuration
│
├── server/                    # Backend application
│   ├── backend.py            # Flask server
│   ├── requirements.txt      # Python dependencies
│   └── model/
│       ├── model.safetensors           # Model weights
│       ├── config.json                 # Model configuration
│       └── preprocessor_config.json    # Preprocessing config
│
└── METHODOLOGY.md            # This document
```

### Appendix B: API Request Examples

**cURL Example:**
```bash
curl -X POST http://localhost:5001/predict \
  -F "image=@/path/to/image.jpg"
```

**JavaScript Fetch Example:**
```javascript
const formData = new FormData()
formData.append('image', imageFile)

const response = await fetch('http://localhost:5001/predict', {
  method: 'POST',
  body: formData
})

const data = await response.json()
console.log(data.prediction) // "AI" or "Human"
```

### Appendix C: Model Configuration

**Complete config.json:**
```json
{
  "architectures": ["SiglipForImageClassification"],
  "id2label": { "0": "ai", "1": "hum" },
  "label2id": { "ai": 0, "hum": 1 },
  "model_type": "siglip",
  "problem_type": "single_label_classification",
  "vision_config": {
    "hidden_size": 768,
    "image_size": 224,
    "num_attention_heads": 12,
    "num_hidden_layers": 12,
    "patch_size": 16
  }
}
```

---

## References

1. Hugging Face Transformers Documentation
2. Flask Web Framework Documentation
3. React Documentation
4. PyTorch Documentation
5. Siglip: Sigmoid Loss for Language Image Pre-training

---

**Document Version:** 1.0
**Last Updated:** October 29, 2025
**Authors:** AI Image Detection System Development Team
