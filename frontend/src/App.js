import React, { useState, useEffect } from 'react'; // <--- Yeh line bahut zaroori hai
import './App.css';

// Uske baad aapka function App() { ... } start hoga
function App() {
  const [sensorData, setSensorData] = useState({});
  const [selectedFile, setSelectedFile] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('http://localhost:5000/api/sensor-data')
      .then(response => response.json())
      .then(data => {
        setSensorData(data);
      })
      .catch(error => console.error('Error fetching sensor data:', error));
  }, []);

  const handleFileChange = (event) => {
    setSelectedFile(event.target.files[0]);
    setAnalysisResult(null);
  };

  const handleSubmit = async () => {
    if (!selectedFile) {
      alert('Please select an image file first!');
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('cropImage', selectedFile);

    try {
      const response = await fetch('http://localhost:5000/api/upload-image', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      setAnalysisResult(data);
    } catch (error) {
      console.error('Error uploading image for analysis:', error);
      setAnalysisResult({ error: 'Failed to get analysis. Check console.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Smart Agriculture Advisory</h1>
      </header>

      <div className="content-container">
        {/* Sensor Data Display */}
        <div className="info-box">
          <h2>Current Sensor Data</h2>
          {sensorData.status ? (
            <div>
              <p>Soil Moisture: <span>{sensorData.soil_moisture}%</span></p>
              <p>Air Temperature: <span>{sensorData.air_temperature}°C</span></p>
              <p>Humidity: <span>{sensorData.humidity}%</span></p>
              <p>Overall Status: <span className={sensorData.status}>{sensorData.status.toUpperCase()}</span></p>
            </div>
          ) : (
            <p className="loading-message">Loading sensor data...</p>
          )}
        </div>

        {/* Image Upload and Analysis Section */}
        <div className="info-box">
          <h2>Crop Health Analysis</h2>
          <div className="file-input-wrapper">
            <input type="file" accept="image/*" onChange={handleFileChange} />
            <button onClick={handleSubmit} disabled={loading || !selectedFile} className="analyze-button">
              {loading ? 'Analyzing...' : 'Analyze Crop Image'}
            </button>
          </div>

          {selectedFile && <p className="selected-file-name">Selected: {selectedFile.name}</p>}

          {analysisResult && (
            <div className="analysis-results">
              <h3>Analysis Results:</h3>
              {analysisResult.error ? (
                <p style={{ color: 'red' }}>Error: {analysisResult.error}</p>
              ) : (
                <>
                  <p>Crop Health: <strong className={analysisResult.cropHealth}>{analysisResult.cropHealth.toUpperCase()}</strong></p>
                  <p>Pest Risk: <strong>{analysisResult.pestRisk.toUpperCase()}</strong></p>
                  <p>Recommendation: <em>{analysisResult.recommendation}</em></p>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;