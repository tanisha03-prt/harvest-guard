const express = require('express');
const multer = require('multer');
const cors = require('cors');
const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// --- Multer storage setup ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname);
  },
});

const upload = multer({ storage: storage });

// --- APIs ---
app.get('/', (req, res) => {
  res.send('Backend is running!');
});

app.get('/api/sensor-data', (req, res) => {
  const data = {
    soil_moisture: 68,
    air_temperature: 24,
    humidity: 75,
    status: 'good',
  };
  res.json(data);
});

// NEW: Image Upload API and Mock AI Logic
app.post('/api/upload-image', upload.single('cropImage'), (req, res) => {
  if (!req.file) {
    return res.status(400).send('No file uploaded.');
  }

  // **** Mock AI Logic ****
  let cropStatus = 'healthy';
  let recommendation = 'Continue regular monitoring.';

  if (req.file.originalname.includes('diseased')) {
    cropStatus = 'diseased';
    recommendation = 'Apply neem oil solution to control pest spread.';
  } else if (req.file.originalname.includes('stress')) {
    cropStatus = 'stressed';
    recommendation = 'Increase water intake and check soil moisture.';
  }

  res.json({
    message: 'Image uploaded and processed successfully!',
    cropHealth: cropStatus,
    pestRisk: cropStatus === 'diseased' ? 'High' : 'Low',
    recommendation: recommendation,
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});