const express = require('express');
const router = express.Router();
const { convertVideo, getAnalysis } = require('../controllers/VerficationPage/videoController'); // Import controller function

// When POST /api/convert is hit, run convertVideo
router.post('/convert', convertVideo);
router.get('/analyses/:id', getAnalysis);

module.exports = router;
