require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const videoRoutes = require('./routes/videoRoutes'); // 1. Import your routes

const app = express();
app.use(cors());
app.use(express.json());
app.use('/videos', express.static(path.join(__dirname, 'videos')));

// 2. Send any request starting with /api to videoRoutes
app.use('/api', videoRoutes);


app.listen(5000, () => {
  console.log('Server running at http://localhost:5000');
});
