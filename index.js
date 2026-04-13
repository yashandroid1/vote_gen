const express = require('express');
const axios = require('axios');
const path = require('path');
const winston = require('winston');
const cors = require('cors');

const app = express();
const port = 3000;

app.use(express.json());
app.use(express.static('public'));
app.use(cors());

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

app.use((req, res, next) => {
    logger.info(`HTTP ${req.method} ${req.url}`);
    next();
});

// GET API to generate captcha (Headers Added)
app.get('/generate-captcha', async (req, res) => {
    try {
        const captchaUrl = "https://gateway-voters.eci.gov.in/api/v1/captcha-service/generateCaptcha";
        const response = await axios.get(captchaUrl, {
            headers: {
                'Host': 'gateway-voters.eci.gov.in',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:149.0) Gecko/20100101 Firefox/149.0',
                'Accept': 'application/json, text/plain, */*',
                'applicationName': 'ELECTORAL-SEARCH',
                'Origin': 'https://electoralsearch.eci.gov.in',
                'Referer': 'https://electoralsearch.eci.gov.in/'
            }
        });
        res.json(response.data);
    } catch (error) {
        logger.error('Error generating captcha', { error: error.message });
        res.status(500).json({ error: error.message });
    }
});

app.post('/search-by-epic', async (req, res) => {
    const { isPortal, epicNumber, captchaId, captchaData, securityKey } = req.body;
    
    if (isPortal === undefined || !epicNumber || !captchaId || !captchaData || !securityKey) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    try {
        const url = "https://gateway.eci.gov.in/api/v1/elastic/search-by-epic-from-national-display";
        const response = await axios.post(url, {
            isPortal,
            epicNumber,
            captchaId,
            captchaData,
            securityKey
        }, {
            headers: {
                'Content-Type': 'application/json',
                'applicationName': 'ELECTORAL-SEARCH',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:149.0) Gecko/20100101 Firefox/149.0'
            }
        });
        res.json(response.data);
    } catch (error) {
        logger.error('error in search-by-epic', { error: error.message });
        res.status(500).json({ error: error.message });
    }
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(process.env.PORT || port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});