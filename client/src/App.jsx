import { useState, useRef } from 'react'
import './App.css'

function App() {
  const [selectedImage, setSelectedImage] = useState(null)
  const [preview, setPreview] = useState(null)
  const [prediction, setPrediction] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const fileInputRef = useRef(null)

  const handleImageSelect = (e) => {
    const file = e.target.files[0]
    if (file && file.type.startsWith('image/')) {
      setSelectedImage(file)
      setError(null)
      setPrediction(null)

      const reader = new FileReader()
      reader.onloadend = () => {
        setPreview(reader.result)
      }
      reader.readAsDataURL(file)
    } else {
      setError('Please select a valid image file')
    }
  }

  const handleUpload = async () => {
    if (!selectedImage) {
      setError('Please select an image first')
      return
    }

    setLoading(true)
    setError(null)
    setPrediction(null)

    try {
      const formData = new FormData()
      formData.append('image', selectedImage)

      const response = await fetch('http://localhost:5001/predict', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        throw new Error('Failed to get prediction')
      }

      const data = await response.json()
      setPrediction(data)
    } catch (err) {
      setError(err.message || 'An error occurred during prediction')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setSelectedImage(null)
    setPreview(null)
    setPrediction(null)
    setError(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="container">
      <div className="card">
        <div className="header-section">
          <h1 className="title">AI Image Detector</h1>
          <p className="subtitle">Upload an image to detect if it's AI-generated or human-created</p>
        </div>

        <div className="content-wrapper">
          <div className="left-section">
            <div className="upload-area">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                className="file-input"
                id="file-upload"
              />
              <label htmlFor="file-upload" className="upload-label">
                <div className="upload-icon">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" y1="3" x2="12" y2="15" />
                  </svg>
                </div>
                <p className="upload-text">
                  {selectedImage ? selectedImage.name : 'Click to upload or drag and drop'}
                </p>
                <p className="upload-hint">PNG, JPG, WEBP up to 10MB</p>
              </label>
            </div>

            <div className="button-group">
              {!prediction ? (
                <button
                  onClick={handleUpload}
                  disabled={!selectedImage || loading}
                  className="btn btn-primary"
                >
                  {loading ? (
                    <>
                      <span className="spinner"></span>
                      Analyzing...
                    </>
                  ) : (
                    'Analyze Image'
                  )}
                </button>
              ) : (
                <button onClick={handleReset} className="btn btn-secondary">
                  Analyze Another
                </button>
              )}
            </div>

            {error && (
              <div className="error-message">
                {error}
              </div>
            )}
          </div>

          <div className="right-section">
            {preview && (
              <div className="preview-container">
                <img src={preview} alt="Preview" className="preview-image" />
              </div>
            )}

            {prediction && (
              <div className="result-container">
                <div className="result-header">
                  <span className={`result-badge ${prediction.prediction.toLowerCase()}`}>
                    {prediction.prediction}
                  </span>
                  <span className="confidence">
                    {(prediction.confidence * 100).toFixed(2)}% confident
                  </span>
                </div>
                <div className="probability-bars">
                  <div className="probability-item">
                    <div className="probability-label">
                      <span>Human</span>
                      <span>{(prediction.probabilities.human * 100).toFixed(2)}%</span>
                    </div>
                    <div className="probability-bar">
                      <div
                        className="probability-fill human"
                        style={{ width: `${prediction.probabilities.human * 100}%` }}
                      />
                    </div>
                  </div>
                  <div className="probability-item">
                    <div className="probability-label">
                      <span>AI Generated</span>
                      <span>{(prediction.probabilities.ai * 100).toFixed(2)}%</span>
                    </div>
                    <div className="probability-bar">
                      <div
                        className="probability-fill ai"
                        style={{ width: `${prediction.probabilities.ai * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
