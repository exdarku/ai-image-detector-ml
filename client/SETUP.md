# AI Image Detector - Setup Guide

A dark mode minimalist frontend for detecting AI-generated vs human-created images.

## Prerequisites

- Node.js (v16 or higher)
- Python 3.8+
- pip

## Setup Instructions

### 1. Install Python Dependencies

First, install the required Python packages:

```bash
pip install -r requirements.txt
```

### 2. Configure the Model

The model directory (`./model/`) should contain:
- `model.safetensors` (already present)
- `config.json` - Model configuration
- `preprocessor_config.json` - Image preprocessing configuration

If these config files are missing, you'll need to add them based on your model's architecture.

### 3. Install Frontend Dependencies

The Node dependencies should already be installed. If not:

```bash
npm install
# or
pnpm install
```

## Running the Application

### Start the Backend (Terminal 1)

```bash
python backend.py
```

The Flask backend will start on `http://localhost:5000`

### Start the Frontend (Terminal 2)

```bash
npm run dev
```

The React frontend will start on `http://localhost:5173` (or another port if 5173 is busy)

## Usage

1. Open your browser to the frontend URL (typically http://localhost:5173)
2. Click the upload area or drag and drop an image
3. Click "Analyze Image" to get the prediction
4. View the results showing whether the image is AI-generated or human-created
5. Click "Analyze Another" to test a different image

## Features

- Dark mode minimalist design
- Image preview before analysis
- Confidence scores and probability bars
- Support for PNG, JPG, WEBP formats
- Responsive design for mobile and desktop

## Troubleshooting

### Backend Issues

If the model fails to load:
- Ensure `config.json` and `preprocessor_config.json` exist in the `./model/` directory
- Check that the model architecture matches the config files
- Verify all Python dependencies are installed correctly

### Frontend Issues

If the frontend can't connect to the backend:
- Ensure the backend is running on port 5000
- Check for CORS errors in the browser console
- Verify the API endpoint in `src/App.jsx` matches your backend URL

### Model Configuration

If your model requires specific configuration, you may need to:
- Adjust the label mapping in `backend.py` (currently assumes 0=Human, 1=AI)
- Update the feature extractor loading logic
- Modify the preprocessing steps

## API Endpoints

- `GET /health` - Health check endpoint
- `POST /predict` - Upload image for prediction
  - Accepts: `multipart/form-data` with `image` field
  - Returns: JSON with prediction, confidence, and probabilities
