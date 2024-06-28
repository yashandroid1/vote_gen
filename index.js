const express = require('express');
const axios = require('axios');
const path = require('path');
const winston = require('winston');
const cors = require('cors');

// ETIMEDOUT 117.239.179.149:443


const app = express();
const port = 3000;

// Middleware to parse JSON bodies
app.use(express.json());
app.use(express.static('public'));
app.use(cors());
app.use((req, res, next) => {
    logger.info(`HTTP ${req.method} ${req.url}`);
    next();
  });

const logger = winston.createLogger({
    level: 'info',
    format: winston.format.combine(
      winston.format.timestamp(),
      winston.format.json()
    ),
    transports: [
      new winston.transports.Console(),
      new winston.transports.File({ filename: 'combined.log' })
    ]
  });

// GET API to generate captcha
app.get('/generate-captcha', async (req, res) => {
  try {
    const response = await axios.get('https://gateway-voters.eci.gov.in/api/v1/captcha-service/generateCaptcha');
    res.json(response.data);
  } catch (error) {
    logger.error('Error generating captcha', { error: error.message });
    res.status(500).json({ error: 'Error generating captcha' });
  }
});

// POST API to search by epic number
app.post('/search-by-epic', async (req, res) => {
  const { isPortal, epicNumber, captchaId, captchaData, securityKey } = req.body;
  
  if (!isPortal || !epicNumber || !captchaId || !captchaData || !securityKey) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const response = await axios.post('https://gateway.eci.gov.in/api/v1/elastic/search-by-epic-from-national-display', {
      isPortal,
      epicNumber,
      captchaId,
      captchaData,
      securityKey
    });
    res.json(response.data);
  } catch (error) {
    logger.error('Error generating captcha', { error: error.message });
    res.status(500).json({ error: 'Error searching by epic number' });
  }
});

// Serve the HTML file
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(process.env.PORT||port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
