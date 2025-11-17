const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
require('dotenv').config();

const hospitalsRouter = require('./routes/hospitals');
const doctorsRouter = require('./routes/doctors');
const insuranceRouter = require('./routes/insurance');
const patientsRouter = require('./routes/patients');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(compression());
app.use(cors({
  origin: process.env.NODE_ENV === 'production' ? 'https://your-domain.com' : 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/hospitals', hospitalsRouter);
app.use('/api/doctors', doctorsRouter);
app.use('/api/insurance', insuranceRouter);
app.use('/api/patients', patientsRouter);

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'Healthcare API Server',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      hospitals: '/api/hospitals?state=CA&limit=5',
      doctors: '/api/doctors?state=CA&limit=5',
      insurance: '/api/insurance',
      specialties: '/api/doctors/specialties'
    },
    documentation: 'Visit the endpoints above to get healthcare data'
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Test endpoint
app.get('/api/test-doctors', async (req, res) => {
  try {
    const apiService = require('./services/apiService');
    const doctors = apiService.generateDoctorData('Test Hospital', 'CA', 'Test City', 'TEST-001');
    res.json({ success: true, count: doctors.length, data: doctors.slice(0, 2) });
  } catch (error) {
    res.json({ success: false, error: error.message, stack: error.stack });
  }
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`🚀 Healthcare API Server running on port ${PORT}`);
});