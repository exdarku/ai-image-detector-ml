# AI Image Detector

A modern, dark-mode web application that uses deep learning to detect whether an image is AI-generated or human-created. Built with React and Flask, featuring a minimalist landscape-optimized interface.

![AI Image Detector](https://img.shields.io/badge/React-19.1.1-61DAFB?style=flat-square&logo=react)
![Flask](https://img.shields.io/badge/Flask-latest-000000?style=flat-square&logo=flask)
![PyTorch](https://img.shields.io/badge/PyTorch-latest-EE4C2C?style=flat-square&logo=pytorch)

## Features

- 🎨 **Dark Mode Minimalist UI** - Clean, modern interface optimized for landscape displays
- 🤖 **AI-Powered Detection** - Uses Siglip vision transformer model for accurate classification
- 📊 **Confidence Scores** - Visual probability bars showing AI vs Human likelihood
- 🖼️ **Real-time Preview** - Instant image preview before analysis
- 📱 **Responsive Design** - Works seamlessly on desktop, tablet, and mobile devices
- ⚡ **Fast Inference** - Quick predictions with optimized model loading
- 🎯 **Side-by-Side Layout** - Upload and results visible simultaneously without scrolling


## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16 or higher)
- **Python** 3.8+
- **pip** (Python package manager)
- **npm** or **pnpm** (Node package manager)

## Installation

### 1. Clone the Repository

```bash
cd "/Users/yourname/Documents/School/Machine Learning"
```

### 2. Install Backend Dependencies

```bash
cd server
pip install -r requirements.txt
```

**Required Python packages:**
- flask
- flask-cors
- torch
- torchvision
- transformers
- pillow
- safetensors

### 3. Install Frontend Dependencies

```bash
cd ../client
npm install
# or
pnpm install
```

### 4. Verify Model Files

Ensure your `server/model/` directory contains:
- `model.safetensors` (372 MB)
- `config.json`
- `preprocessor_config.json`

## Usage

### Starting the Application

You'll need two terminal windows:

#### Terminal 1: Start the Backend

```bash
cd server
python3 backend.py
```

Expected output:
```
Loading model...
Model loaded successfully on cpu
Model type: siglip
Labels: {0: 'ai', 1: 'hum'}
Starting Flask server on port 5001...
 * Running on http://0.0.0.0:5001
```

#### Terminal 2: Start the Frontend

```bash
cd client
npm run dev
```

Expected output:
```
  VITE v7.1.7  ready in XXX ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

### Using the Application

1. **Open your browser** to `http://localhost:5173`
2. **Upload an image** by clicking the upload area or dragging and dropping
3. **Click "Analyze Image"** to get the prediction
4. **View results** showing:
   - Classification (AI or Human)
   - Confidence percentage
   - Probability distribution with visual bars
5. **Click "Analyze Another"** to test a different image

## Project Structure

```
.
├── client/                         # Frontend React application
│   ├── src/
│   │   ├── App.jsx                # Main React component
│   │   ├── App.css                # Component styles (landscape layout)
│   │   ├── index.css              # Global styles (dark theme)
│   │   └── main.jsx               # Application entry point
│   ├── public/                    # Static assets
│   ├── package.json               # Node.js dependencies
│   ├── vite.config.js             # Vite configuration
│   ├── README.md                  # This file
│   └── METHODOLOGY.md             # Technical documentation
│
└── server/                         # Backend Flask application
    ├── backend.py                 # Flask API server
    ├── requirements.txt           # Python dependencies
    └── model/
        ├── model.safetensors      # Siglip model weights (372 MB)
        ├── config.json            # Model configuration
        └── preprocessor_config.json  # Image preprocessing config
```

## API Documentation

### Endpoints

#### Health Check

```http
GET http://localhost:5001/health
```

**Response:**
```json
{
  "status": "healthy",
  "device": "cpu"
}
```

#### Predict Image

```http
POST http://localhost:5001/predict
Content-Type: multipart/form-data
```

**Request:**
- `image`: Image file (PNG, JPG, WEBP)

**Response:**
```json
{
  "prediction": "AI",
  "confidence": 0.875,
  "probabilities": {
    "ai": 0.875,
    "human": 0.125
  }
}
```

## Technology Stack

### Frontend
- **React 19.1.1** - UI framework with hooks
- **Vite 7.1.7** - Fast build tool and dev server
- **CSS3** - Custom styling with CSS variables

### Backend
- **Flask** - Lightweight Python web framework
- **PyTorch** - Deep learning framework
- **Transformers** - Hugging Face model library
- **Pillow** - Image processing library

### Model
- **Architecture:** SiglipForImageClassification
- **Parameters:**
  - Hidden size: 768
  - Attention heads: 12
  - Image size: 224×224
  - Patch size: 16×16
- **Format:** SafeTensors
- **Classes:** Binary (AI-generated, Human-created)

## Configuration

### Backend Port

Default port is **5001**. To change:

**server/backend.py:**
```python
app.run(host='0.0.0.0', port=5001, debug=True)
```

**client/src/App.jsx:**
```javascript
const response = await fetch('http://localhost:5001/predict', {
```

### Model Settings

Edit `server/model/config.json` to adjust model parameters (not recommended unless you know what you're doing).

## Troubleshooting

### Backend Issues

**Problem:** Port 5000 is already in use
```
Solution: The backend now uses port 5001.
If still having issues, disable AirPlay Receiver
(System Preferences → General → AirDrop & Handoff)
```

**Problem:** Model fails to load
```
Solution: Ensure config.json and preprocessor_config.json
are in the server/model/ directory
```

**Problem:** Out of memory errors
```
Solution: The model runs on CPU by default.
For faster inference, use a machine with CUDA-compatible GPU
```

### Frontend Issues

**Problem:** Cannot connect to backend
```
Solution:
1. Verify backend is running on port 5001
2. Check browser console for CORS errors
3. Ensure fetch URL matches backend port
```

**Problem:** Image upload fails
```
Solution:
1. Verify file is a valid image format (PNG, JPG, WEBP)
2. Check file size (recommended < 10MB)
3. Check browser console for errors
```

### Performance Issues

**Problem:** Slow predictions
```
Solution:
1. Use GPU if available (CUDA)
2. Reduce image resolution before upload
3. Consider model quantization for production
```

## Development

### Running in Development Mode

Both frontend and backend support hot reloading:

**Backend:**
```bash
# Flask debug mode enabled by default
python3 backend.py
```

**Frontend:**
```bash
# Vite dev server with HMR
npm run dev
```

### Building for Production

**Frontend:**
```bash
npm run build
# Outputs to client/dist/
```

**Backend:**
```bash
# Use production WSGI server
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5001 backend:app
```

## Customization

### Changing Theme Colors

Edit `client/src/index.css`:

```css
:root {
  --bg-primary: #0a0a0a;      /* Main background */
  --accent: #3b82f6;          /* Primary accent color */
  --success: #10b981;         /* Human classification */
  /* ... more variables */
}
```

### Adjusting Layout

The layout switches to single-column at 1024px width. To adjust:

**client/src/App.css:**
```css
@media (max-width: 1024px) {
  .content-wrapper {
    grid-template-columns: 1fr; /* Change breakpoint here */
  }
}
```

## Performance Benchmarks

| Operation | Time (CPU) | Time (GPU) |
|-----------|-----------|-----------|
| Model Loading | ~5s | ~3s |
| Single Inference | ~1-2s | ~0.2-0.5s |
| Image Upload | ~0.1s | ~0.1s |

*Benchmarks may vary based on hardware*

## Security Considerations

⚠️ **Important for Production:**

1. **CORS:** Restrict to specific origins in `backend.py`
2. **File Size Limits:** Implement max upload size
3. **Rate Limiting:** Add request throttling
4. **Authentication:** Add user authentication
5. **HTTPS:** Use SSL certificates
6. **Input Validation:** Sanitize all inputs

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## Known Limitations

- Binary classification only (AI vs Human)
- Single image processing (no batch support)
- Large model size (372 MB)
- CPU inference can be slow

## License

This project is for educational purposes. Please ensure you have the rights to use the model and comply with its license terms.

## Acknowledgments

- **Hugging Face** - For the Transformers library
- **Siglip** - For the vision transformer model
- **React Team** - For the React framework
- **Flask Team** - For the lightweight web framework

## Contact

For questions, issues, or suggestions, please open an issue on the repository.

---

**Built with ❤️ for AI Image Detection**

*Last Updated: October 29, 2025*
